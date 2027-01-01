/* Research-themed background visualisations for teufels.eu
   Usage: MathBG.mount(hostElement, "edge" | "lightcone" | "bohm" | "gas" | "butterfly" | "spins" | "bands", {paused, strong})
   Returns {pause(bool), strong(bool), destroy()}. The site picker is in assets/bg-site.js.
   - draws into a canvas that fills the host (host needs position:relative or fixed)
   - low contrast (more with strong, used while the page content is hidden), ~24 fps, pauses when off screen or in a hidden tab
   - prefers-reduced-motion: draws one still frame and stops */
(function () {
  "use strict";
  const INK = [31, 27, 24], RED = [165, 30, 55], GOLD = [154, 130, 71], BLUE = [36, 92, 138];
  const rgba = (c, a) => "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a.toFixed(3) + ")";
  const TAU = Math.PI * 2;
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let q = Math.imul(seed ^ seed >>> 15, 1 | seed); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; }; }
  function layer(W, H, dpr, paint) {
    const c = document.createElement("canvas"); c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
    const x = c.getContext("2d"); x.setTransform(dpr, 0, 0, dpr, 0, 0); paint(x); return c;
  }

  /* 1 ─ Chiral edge states: honeycomb strip, packets run along both edges in opposite directions */
  function edge(W, H, dpr) {
    const a = W < 600 ? 11 : 14, S3 = Math.sqrt(3), R = rng(7);
    const ph = [R() * TAU, R() * TAU, R() * TAU, R() * TAU];
    const yT = x => H * 0.2 + H * 0.06 * Math.sin(x / W * TAU * 0.9 + ph[0]) + H * 0.025 * Math.sin(x / W * TAU * 2.3 + ph[1]);
    const yB = x => H * 0.8 + H * 0.06 * Math.sin(x / W * TAU * 0.7 + ph[2]) + H * 0.025 * Math.sin(x / W * TAU * 2.9 + ph[3]);
    const sites = [], key = new Map();
    const jmax = Math.ceil(H / (1.5 * a)) + 1, imax = Math.ceil(W / (S3 * a)) + jmax;
    for (let j = -1; j <= jmax; j++) for (let i = -jmax; i <= imax; i++) for (let b = 0; b < 2; b++) {
      const x = i * S3 * a + j * S3 * a / 2, y = j * 1.5 * a + b * a;
      if (x < -a || x > W + a) continue;
      if (y > yT(x) && y < yB(x)) { key.set(i + "," + j + "," + b, sites.length); sites.push({ x, y, i, j, b, n: [] }); }
    }
    // neighbours: A(i,j,0) ~ B(i,j,1)? use geometry via key lookup
    for (const s of sites) {
      const cand = s.b === 0 ? [[s.i, s.j - 1, 1], [s.i + 1, s.j - 1, 1], [s.i, s.j, 1]] : [[s.i, s.j + 1, 0], [s.i - 1, s.j + 1, 0], [s.i, s.j, 0]];
      for (const c of cand) { const k = key.get(c.join(",")); if (k !== undefined) s.n.push(k); }
    }
    let alive = sites.map(s => true);
    for (let pass = 0; pass < 3; pass++) alive = sites.map((s, k) => alive[k] && s.n.filter(m => alive[m]).length >= 2);
    const bonds = [];
    sites.forEach((s, k) => { if (alive[k]) for (const m of s.n) if (m > k && alive[m]) bonds.push([k, m]); });
    const deg = sites.map((s, k) => alive[k] ? s.n.filter(m => alive[m]).length : 0);
    const rim = sites.map((s, k) => alive[k] && (deg[k] < 3 || s.n.some(m => alive[m] && deg[m] < 3) && deg[k] < 3));
    const xi = 1.1 * a, near = [];
    sites.forEach((s, k) => {
      if (!alive[k]) return;
      const dT = s.y - yT(s.x), dB = yB(s.x) - s.y;
      const top = dT < dB, d = Math.max(0, (top ? dT : dB) - 0.4 * a);
      if (d < 4 * xi) near.push({ x: s.x, y: s.y, top, f: Math.exp(-d / xi) });
    });
    const base = layer(W, H, dpr, c => {
      c.strokeStyle = rgba(INK, 0.1); c.lineWidth = 0.8; c.beginPath();
      for (const [p, q] of bonds) { c.moveTo(sites[p].x, sites[p].y); c.lineTo(sites[q].x, sites[q].y); }
      c.stroke();
      c.fillStyle = rgba(INK, 0.17);
      sites.forEach((s, k) => { if (alive[k]) { c.beginPath(); c.arc(s.x, s.y, 1.15, 0, TAU); c.fill(); } });
      // static highlight of the sample edge, where the currents flow
      c.strokeStyle = rgba(RED, 0.32); c.lineWidth = 1.2; c.beginPath();
      for (const [p, q] of bonds) if (rim[p] && rim[q]) { c.moveTo(sites[p].x, sites[p].y); c.lineTo(sites[q].x, sites[q].y); }
      c.stroke();
      c.fillStyle = rgba(RED, 0.38);
      sites.forEach((s, k) => { if (rim[k]) { c.beginPath(); c.arc(s.x, s.y, 1.4, 0, TAU); c.fill(); } });
    });
    const v = 34, L = Math.max(320, W * 0.32), sg = 46;
    const yTi = x => yT(x) + 0.75 * a, yBi = x => yB(x) - 0.75 * a, gap = 120, topP = [], botP = [];
    for (let x = -10; x <= W + 10; x += 6) { topP.push([x, yTi(x)]); botP.push([x, yBi(x)]); }
    const prof = u => { u = ((u % L) + L) % L - L / 2; return Math.exp(-u * u / (2 * sg * sg)); };
    return {
      still: 6,
      draw(c, t) {
        c.drawImage(base, 0, 0, W, H);
        // edge currents: dashes and arrowheads flowing along both edges (top: leftwards, bottom: rightwards)
        c.lineWidth = 1.3; c.setLineDash([9, 15]); c.strokeStyle = rgba(RED, 0.3);
        for (const [path, dir] of [[topP, -1], [botP, 1]]) {
          c.lineDashOffset = -dir * v * 1.4 * t; c.beginPath();
          path.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke();
        }
        c.setLineDash([]); c.fillStyle = rgba(RED, 0.4);
        for (const [f, dir] of [[yTi, -1], [yBi, 1]]) {
          const sh = ((dir * v * 1.4 * t) % gap + gap) % gap;
          for (let x0 = sh - gap; x0 < W + gap; x0 += gap) {
            const y0 = f(x0), sl = (f(x0 + 1) - f(x0 - 1)) / 2, ang = Math.atan2(sl, 1) + (dir < 0 ? Math.PI : 0);
            c.save(); c.translate(x0, y0); c.rotate(ang); c.beginPath(); c.moveTo(5, 0); c.lineTo(-3, -3.5); c.lineTo(-1.5, 0); c.lineTo(-3, 3.5); c.closePath(); c.fill(); c.restore();
          }
        }
        for (const p of near) {
          const w = p.f * (p.top ? prof(p.x + v * t + L * 0.31) : prof(p.x - v * t));
          if (w < 0.03) continue;
          c.fillStyle = rgba(RED, 0.1 * w); c.beginPath(); c.arc(p.x, p.y, 6, 0, TAU); c.fill();
          c.fillStyle = rgba(RED, 0.7 * w); c.beginPath(); c.arc(p.x, p.y, 2, 0, TAU); c.fill();
        }
      }
    };
  }

  /* 3 ─ Lieb–Robinson light cones: space-time diagram of a spin chain, time runs downwards */
  function lightcone(W, H, dpr) {
    const g = W < 600 ? 9 : 10, cols = Math.ceil(W / g) + 1, rows = Math.ceil(H / g) + 2;
    const speed = 2.2, vel = 0.75, ell = 1.3, life = 46, every = 10;
    const base = layer(W, (rows + 1) * g, dpr, c => {
      c.fillStyle = rgba(INK, 0.085);
      for (let r = 0; r <= rows; r++) for (let i = 0; i < cols; i++) c.fillRect(i * g + g / 2 - 0.6, r * g + g / 2 - 0.6, 1.2, 1.2);
    });
    const ev = k => { const R = rng(1000 + k); return { j: k * every + Math.floor(R() * 6), i: Math.floor(R() * cols), A: 0.7 + 0.3 * R() }; };
    return {
      still: 40,
      draw(c, t) {
        const top = t * speed, j0 = Math.floor(top), off = (top - j0) * g;
        c.drawImage(base, 0, -off, W, (rows + 1) * g);
        const kMin = Math.max(0, Math.floor((j0 - life * 1.6) / every) - 1), kMax = Math.floor((j0 + rows) / every) + 1;
        const E = []; for (let k = kMin; k <= kMax; k++) E.push(ev(k));
        for (let r = 0; r < rows; r++) {
          const j = j0 + r, y = r * g + g / 2 - off;
          for (const e of E) {
            const tau = j - e.j; if (tau < 0 || tau > life * 1.6) continue;
            const dec = e.A * Math.exp(-tau / life), front = vel * tau;
            const iLo = Math.max(0, Math.floor(e.i - front - 5 * ell)), iHi = Math.min(cols - 1, Math.ceil(e.i + front + 5 * ell));
            for (let i = iLo; i <= iHi; i++) {
              const d = Math.abs(i - e.i) - front;
              const I = dec * (d > 0 ? Math.exp(-d / ell) : 0.25 + 0.75 * Math.exp(d / 3));
              if (I < 0.05) continue;
              c.fillStyle = rgba(RED, Math.min(0.75, 0.8 * I));
              const s = 1.3 + 1.8 * I; c.fillRect(i * g + g / 2 - s / 2, y - s / 2, s, s);
            }
          }
        }
      }
    };
  }

  /* 4 ─ Bohmian trajectories behind a double slit (free Gaussian packets, ħ = m = 1) */
  function bohm(W, H, dpr) {
    const s0 = 0.4, a = 5, T = 34, N = W < 600 ? 60 : 100, steps = 3400, dt = T / steps;
    function vel(x, t) {
      const tau = t / (2 * s0 * s0), den = 4 * s0 * s0 * (1 + tau * tau);
      let zr = [], zi = [], br = [], bi = [], mx = -Infinity;
      for (const xj of [-a, a]) {
        const u = x - xj; // z = -u²(1 - iτ)/den ; ψ'/ψ term = -u(1 - iτ)/(2 s0²(1+τ²))
        const r = -u * u / den; zr.push(r); zi.push(u * u * tau / den); mx = Math.max(mx, r);
        const k = -u / (2 * s0 * s0 * (1 + tau * tau)); br.push(k); bi.push(-k * tau);
      }
      let nr = 0, ni = 0, dr = 0, di = 0;
      for (let q = 0; q < 2; q++) {
        const m = Math.exp(zr[q] - mx), er = m * Math.cos(zi[q]), ei = m * Math.sin(zi[q]);
        dr += er; di += ei; nr += br[q] * er - bi[q] * ei; ni += br[q] * ei + bi[q] * er;
      }
      return (ni * dr - nr * di) / (dr * dr + di * di);
    }
    const inv = p => Math.SQRT2 * erfinv(2 * p - 1);
    function erfinv(x) { const w = -Math.log((1 - x) * (1 + x)); let p;
      if (w < 5) { const z = w - 2.5; p = 2.81022636e-08; p = 3.43273939e-07 + p * z; p = -3.5233877e-06 + p * z; p = -4.39150654e-06 + p * z; p = 0.00021858087 + p * z; p = -0.00125372503 + p * z; p = -0.00417768164 + p * z; p = 0.246640727 + p * z; p = 1.50140941 + p * z; return p * x; }
      const z = Math.sqrt(w) - 3; p = -0.000200214257; p = 0.000100950558 + p * z; p = 0.00134934322 + p * z; p = -0.00367342844 + p * z; p = 0.00573950773 + p * z; p = -0.0076224613 + p * z; p = 0.00943887047 + p * z; p = 1.00167406 + p * z; p = 2.83297682 + p * z; return p * x; }
    const scrX = W - 16, sx = t => Math.pow(t / T, 0.72) * (scrX - 2);
    const scale = t => (H * 0.5) / (a * 2.6) / Math.pow(1 + t / 2.2, 0.55);
    const paths = [];
    for (let q = 0; q < N; q++) {
      const half = N / 2, k = q % half, side = q < half ? -1 : 1;
      let x = side * a + s0 * inv((k + 0.5) / half), t = 0; const P = [[0, H / 2 + x * scale(0)]];
      for (let st = 1; st <= steps; st++) {
        const k1 = vel(x, t), k2 = vel(x + dt / 2 * k1, t + dt / 2), k3 = vel(x + dt / 2 * k2, t + dt / 2), k4 = vel(x + dt * k3, t + dt);
        x += dt / 6 * (k1 + 2 * k2 + 2 * k3 + k4); t += dt;
        if (st % 17 === 0) P.push([sx(t), H / 2 + x * scale(t)]);
      }
      paths.push(P);
    }
    const base = layer(W, H, dpr, c => {
      c.lineWidth = 0.8; c.strokeStyle = rgba(INK, 0.12);
      for (const P of paths) { c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); }
      c.strokeStyle = rgba(GOLD, 0.45); c.lineWidth = 2; const y0 = H / 2, w = a * scale(0), sl = 3 * s0 * scale(0);
      c.beginPath(); c.moveTo(1, 0); c.lineTo(1, y0 - w - sl); c.moveTo(1, y0 - w + sl); c.lineTo(1, y0 + w - sl); c.moveTo(1, y0 + w + sl); c.lineTo(1, H); c.stroke();
    });
    // one particle at a time (a few in flight): random start drawn from |ψ₀|², guided along the
    // Bohmian flow (interpolated between neighbouring precomputed paths, which never cross)
    const hits = layer(W, H, dpr, () => {}), hx = hits.getContext("2d");
    const seed = (Math.random() * 4294967296) >>> 0; // new particle sequence on every page load
    const flight = 2.4, every = 0.8, jit = rng(seed ^ 0x9E3779B9);
    const uOf = k => rng(seed + k * 7919)();
    const at = (u, f) => { // point on the trajectory with initial quantile u at fraction f of the flight
      const fi = Math.min(N - 1, Math.max(0, u * N - 0.5)), q0 = Math.floor(fi), q1 = Math.min(N - 1, q0 + 1), w = fi - q0;
      const P0 = paths[q0], P1 = paths[q1], m = Math.min(P0.length - 1, f * (P0.length - 1)), i = Math.floor(m), g = m - i, j = Math.min(P0.length - 1, i + 1);
      const y0 = P0[i][1] + (P0[j][1] - P0[i][1]) * g, y1 = P1[i][1] + (P1[j][1] - P1[i][1]) * g;
      return [P0[i][0] + (P0[j][0] - P0[i][0]) * g, y0 + (y1 - y0) * w];
    };
    const addHit = k => { const y = at(uOf(k), 1)[1] + (jit() + jit() + jit() - 1.5) * 1.2, x = scrX + 4 + jit() * 8;
      hx.fillStyle = rgba(RED, 0.6); hx.beginPath(); hx.arc(x, y, 2.3, 0, TAU); hx.fill(); };
    let t0 = null, nextHit = 0;
    return {
      still: 9,
      draw(c, t) {
        if (t0 === null) { t0 = t; if (reduce.matches) for (; nextHit < 700; nextHit++) addHit(nextHit); } // still frame: a built-up pattern
        const tt = t - t0;
        while ((nextHit + 1) * every + flight <= tt) { addHit(nextHit); nextHit++;
          if (nextHit % 40 === 0 && nextHit > 600) { hx.save(); hx.setTransform(1, 0, 0, 1, 0, 0); hx.globalCompositeOperation = "destination-out"; hx.fillStyle = "rgba(0,0,0,0.06)"; hx.fillRect(0, 0, hits.width, hits.height); hx.restore(); } }
        c.drawImage(base, 0, 0, W, H);
        c.fillStyle = rgba(INK, 0.05); c.fillRect(scrX, 0, 16, H);
        c.strokeStyle = rgba(GOLD, 0.5); c.lineWidth = 1.5; c.beginPath(); c.moveTo(scrX, 0); c.lineTo(scrX, H); c.stroke();
        c.drawImage(hits, 0, 0, W, H);
        if (reduce.matches) return;
        const kHi = Math.floor(tt / every), kLo = Math.max(0, Math.ceil((tt - flight) / every) - 1);
        for (let k = kLo; k <= kHi; k++) {
          const s = (k + 1) * every, f = (tt - s) / flight;
          if (f < 0) continue;
          if (f >= 1) { const e = (f - 1) * flight / 0.6; if (e < 1) { const y = at(uOf(k), 1)[1]; c.strokeStyle = rgba(RED, 0.5 * (1 - e)); c.lineWidth = 1; c.beginPath(); c.arc(scrX, y, 3 + 9 * e, 0, TAU); c.stroke(); } continue; }
          const [x, y] = at(uOf(k), f);
          c.fillStyle = rgba(RED, 0.14); c.beginPath(); c.arc(x, y, 6, 0, TAU); c.fill();
          c.fillStyle = rgba(RED, 0.75); c.beginPath(); c.arc(x, y, 2.3, 0, TAU); c.fill();
        }
      }
    };
  }

  /* 5 ─ Equilibration: classical hard-disk gas released from the upper left corner */
  function gas(W, H) {
    const r = W < 600 ? 2.6 : 3.2, N = Math.max(70, Math.min(300, Math.round(W * H / 5200)));
    const x = new Float64Array(N), y = new Float64Array(N), vx = new Float64Array(N), vy = new Float64Array(N), tag = new Uint8Array(N);
    const period = 80, cell = 2 * r + 0.5;
    let R, sim = 0, cyc = -1, box = null;
    function reset(k) {
      R = rng(31 + k * 101);
      const sp = 2 * r * 1.15, cols = Math.ceil(Math.sqrt(N * 1.1)), x0 = Math.max(16, W * 0.03), y0 = Math.max(16, H * 0.08);
      for (let i = 0; i < N; i++) {
        x[i] = x0 + (i % cols) * sp + r; y[i] = y0 + Math.floor(i / cols) * sp + r;
        const a = R() * TAU, v = 39 + 39 * R(); vx[i] = v * Math.cos(a); vy[i] = v * Math.sin(a); tag[i] = R() < 0.08 ? 1 : 0;
      }
      box = [x0, y0, cols * sp, Math.ceil(N / cols) * sp]; sim = 0;
    }
    const gx = Math.ceil(W / cell), gy = Math.ceil(H / cell), head = new Int32Array(gx * gy), next = new Int32Array(N);
    function step(dt) {
      for (let i = 0; i < N; i++) {
        x[i] += vx[i] * dt; y[i] += vy[i] * dt;
        if (x[i] < r) { x[i] = r; vx[i] = Math.abs(vx[i]); } else if (x[i] > W - r) { x[i] = W - r; vx[i] = -Math.abs(vx[i]); }
        if (y[i] < r) { y[i] = r; vy[i] = Math.abs(vy[i]); } else if (y[i] > H - r) { y[i] = H - r; vy[i] = -Math.abs(vy[i]); }
      }
      head.fill(-1);
      for (let i = 0; i < N; i++) { const c = Math.min(gx - 1, x[i] / cell | 0) + gx * Math.min(gy - 1, y[i] / cell | 0); next[i] = head[c]; head[c] = i; }
      for (let i = 0; i < N; i++) {
        const cx = Math.min(gx - 1, x[i] / cell | 0), cy = Math.min(gy - 1, y[i] / cell | 0);
        for (let ox = -1; ox <= 1; ox++) for (let oy = -1; oy <= 1; oy++) {
          const X = cx + ox, Y = cy + oy; if (X < 0 || Y < 0 || X >= gx || Y >= gy) continue;
          for (let j = head[X + gx * Y]; j >= 0; j = next[j]) {
            if (j <= i) continue;
            const dx = x[j] - x[i], dy = y[j] - y[i], d2 = dx * dx + dy * dy;
            if (d2 >= 4 * r * r || d2 === 0) continue;
            const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, vn = (vx[j] - vx[i]) * nx + (vy[j] - vy[i]) * ny;
            if (vn < 0) { vx[i] += vn * nx; vy[i] += vn * ny; vx[j] -= vn * nx; vy[j] -= vn * ny; } // elastic, equal masses
            const o = (2 * r - d) / 2; x[i] -= o * nx; y[i] -= o * ny; x[j] += o * nx; y[j] += o * ny;
          }
        }
      }
    }
    let last = null;
    return {
      still: 7,
      draw(c, t) {
        const k = Math.floor(t / period);
        if (k !== cyc) { cyc = k; reset(k); last = k * period; }
        let dt = Math.min(t - last, last === cyc * period ? 30 : 0.1); last = t;
        while (dt > 1e-9) { const h = Math.min(dt, 1 / 90); step(h); dt -= h; }
        const u = t - cyc * period, fade = Math.min(1, u / 1.2, (period - u) / 1.5);
        c.strokeStyle = rgba(GOLD, 0.35 * Math.max(0, 1 - u / 8)); c.setLineDash([3, 4]); c.lineWidth = 1;
        c.strokeRect(box[0] - 3, box[1] - 3, box[2] + 6, box[3] + 6); c.setLineDash([]);
        c.fillStyle = rgba(INK, 0.3 * fade); c.beginPath();
        for (let i = 0; i < N; i++) if (!tag[i]) { c.moveTo(x[i] + r, y[i]); c.arc(x[i], y[i], r, 0, TAU); }
        c.fill();
        c.fillStyle = rgba(RED, 0.65 * fade); c.beginPath();
        for (let i = 0; i < N; i++) if (tag[i]) { c.moveTo(x[i] + r, y[i]); c.arc(x[i], y[i], r, 0, TAU); }
        c.fill();
      }
    };
  }

  /* 6 ─ Hofstadter butterfly: spectrum of the Harper operator against magnetic flux α = p/q;
     every gap is colored by its Hall integer t (red t > 0, blue t < 0, paler for larger |t|). A line sweeps through
     the flux, lights up the bands at that α and shows the integers of the larger gaps */
  function butterfly(W, H, dpr, repaint, frozen) {
    const px = 0.75, cols = Math.ceil(W / px), rows = Math.ceil(H * 0.84 / px), top = H * 0.08;
    const SPEC = 127, small = W < 600; // value of a grid point: SPEC in the spectrum, otherwise the Hall integer of the gap (0 outside)
    const tint = v => rgba(v > 0 ? RED : BLUE, 0.025 + 0.105 / Math.pow(Math.abs(v), 0.8));
    let spec = null, base = null, ready = null, worker = null;
    function done(buf) {
      spec = buf; worker = null;
      base = layer(W, H, dpr, c => {
        for (let ci = 0; ci < cols; ci++) for (let ri = 0; ri < rows;) { // runs of equal value, one rectangle each
          const v = spec[ci * rows + ri], r0 = ri; while (ri < rows && spec[ci * rows + ri] === v) ri++;
          if (!v) continue;
          c.fillStyle = v === SPEC ? rgba(INK, 0.12) : tint(v); c.fillRect(ci * px, top + r0 * px, px, (ri - r0) * px);
        }
      });
      repaint();
    }
    // the spectrum takes about a second: compute it in a worker so the page stays responsive
    try {
      const src = "onmessage=function(e){var r=(" + harper.toString() + ").apply(null,e.data);postMessage(r,[r.buffer]);}";
      const url = URL.createObjectURL(new Blob([src], { type: "text/javascript" }));
      worker = new Worker(url); URL.revokeObjectURL(url);
      worker.onmessage = e => done(e.data);
      worker.onerror = () => { worker = null; done(harper(cols, rows, 2, 128)); };
      worker.postMessage([cols, rows, 2, 128]);
    } catch (e) { setTimeout(() => done(harper(cols, rows, 2, 128)), 0); }
    const dur = 48;
    return {
      still: 20,
      destroy() { if (worker) worker.terminate(); },
      draw(c, t) {
        if (!base) return;
        if (frozen()) ready = t - 1.2; else if (ready === null) ready = t; // no fade-in while time stands still
        const fade = Math.min(1, (t - ready) / 1.2);
        c.globalAlpha = fade; c.drawImage(base, 0, 0, W, H);
        const u = (t / dur) % 1, ci = Math.min(cols - 1, Math.floor((0.5 - 0.5 * Math.cos(Math.PI * 2 * u)) * cols)), x = ci * px + px / 2;
        c.strokeStyle = rgba(INK, 0.15); c.lineWidth = 1; c.beginPath(); c.moveTo(x, top - 6); c.lineTo(x, top + rows * px + 6); c.stroke();
        c.fillStyle = rgba(INK, 0.6);
        for (let k = -1; k <= 1; k++) { const cc = ci + k; if (cc < 0 || cc >= cols) continue; for (let ri = 0; ri < rows; ri++) if (spec[cc * rows + ri] === SPEC) c.fillRect(x - 1.5 + k * px, top + ri * px - 0.25, 3, px + 0.5); }
        // Hall integers of the gaps that are large enough for a number
        const fs = small ? 13 : 16, side = x > W - 40 ? -1 : 1;
        c.font = "600 " + fs + 'px "Source Sans 3", system-ui, sans-serif'; c.textAlign = side > 0 ? "left" : "right"; c.textBaseline = "middle";
        for (let ri = 0; ri < rows;) {
          const v = spec[ci * rows + ri], r0 = ri; while (ri < rows && spec[ci * rows + ri] === v) ri++;
          const h = (ri - r0) * px; if (!v || v === SPEC || h < fs * 1.1) continue;
          c.fillStyle = rgba(v > 0 ? RED : BLUE, 0.45 * Math.min(1, (h / fs - 1.1) / 0.5)); c.fillText((v > 0 ? "+" : "−") + Math.abs(v), x + side * 6, top + (r0 + ri) / 2 * px);
        }
        c.textBaseline = "alphabetic";
        c.globalAlpha = 1;
      }
    };
  }
  /* Harper spectrum on a cols × rows grid (α across, E from 4.2 down to −4.2); self-contained so it can run in a worker.
     For α ≈ p/q (q ≤ Q) and phase ν = π/(2q), E is in the spectrum iff |tr ∏ [[E − 2cos(2πpn/q + ν), −1], [1, 0]]| ≤ 4.
     A gap with r of the q bands below it has the Hall integer t with r = p t (mod q), |t| < q/2 (Thouless et al. 1982). */
  function harper(cols, rows, sub, Q) {
    var out = new Int8Array(cols * rows), TAU = Math.PI * 2;
    for (var ci = 0; ci < cols; ci++) {
      var a = 0.03 + 0.94 * (ci + 0.5) / cols, p = 0, q = 1, be = 1;
      for (var qq = 1; qq <= Q; qq++) { var pp = Math.round(a * qq), e = Math.abs(a - pp / qq); if (e < be - 1e-12) { be = e; p = pp; q = qq; } }
      var nu = Math.PI / (2 * q), cs = new Float64Array(q);
      for (var n = 0; n < q; n++) cs[n] = 2 * Math.cos(TAU * p * (n + 1) / q + nu);
      var f = function (E) { var A = 1, B = 0, C = 0, D = 1; for (var k = 0; k < q; k++) { var m = E - cs[k], A2 = m * A - C, B2 = m * B - D; C = A; D = B; A = A2; B = B2; } return A + D; };
      var prev = f(4.2), pin = Math.abs(prev) <= 4;
      for (var s = 1; s <= rows * sub; s++) {
        var v = f(4.2 - 8.4 * s / (rows * sub)), inn = Math.abs(v) <= 4;
        if (inn || pin || (v > 0) !== (prev > 0)) out[ci * rows + Math.min(rows - 1, Math.floor((s - 0.5) / sub))] = 1;
        prev = v; pin = inn;
      }
      // number of bands below the energy of row i: eigenvalues of the open chain with 8 periods (Sturm sequence), divided by 8
      var below = function (i) {
        var E = 4.2 - 8.4 * (i + 0.5) / rows, d = 1, cnt = 0;
        for (var j = 0; j < 8 * q; j++) { d = cs[j % q] - E - (j ? 1 / d : 0); if (d === 0) d = 1e-12; if (d < 0) cnt++; }
        return Math.round(cnt / 8);
      };
      var o = ci * rows, label = function (i0, r0, i1, r1) { // rows i0..i1 without a band found so far
        if (r0 !== r1) { // bands too thin for the scan lie in between: find them
          if (i1 - i0 < 2) { out[o + i1] = 127; if (i1 > i0) label(i0, r0, i0, r0); return; }
          var im = (i0 + i1) >> 1, rm = below(im); label(i0, r0, im, rm); label(im + 1, below(im + 1), i1, r1); if (rm !== below(im + 1)) out[o + im] = 127; return;
        }
        if (r0 <= 0 || r0 >= q) return;
        for (var u = 1; 2 * u < q; u++) { var w = p * u % q; if (w === r0 || q - w === r0) { out.fill(w === r0 ? u : -u, o + i0, o + i1 + 1); return; } }
      };
      for (var i = 0; i < rows;) {
        if (out[o + i]) { out[o + i] = 127; i++; continue; }
        var i0 = i; while (i < rows && !out[o + i]) i++;
        label(i0, below(i0), i - 1, below(i - 1));
      }
    }
    return out;
  }

  /* 7 ─ Edge spins of the open spin-one Heisenberg chain, odd length above even length.
     A weak field h(t) (gold) acts on the first spin only and turns slowly; the far end follows, along h for
     odd and against h for even length. Red arrows: magnetization in the instantaneous ground state
     (arXiv:2612.48330, Theorem 5.4 and Corollary 4.4),
       <S_j> = ½ (c_j f_left + c_{L+1−j} f_right) ĥ ,
       odd L:  f_left = f_right = 1 ;   even L:  f_left = −f_right = x/√(1+x²),  x = c_1 h/δ_L.
     The bulk is drawn as in the AKLT picture (not the exact Heisenberg ground state): each spin 1 is two spins ½,
     paired into singlets with the neighbours. */
  // ½ c_j from the DMRG data in Figure 3 of the paper
  const PROFILE = [0.532038, -0.320905, 0.373251, -0.265161, 0.262433, -0.199942, 0.185465, -0.146906, 0.131691, -0.106796,
    0.093834, -0.077232, 0.067019, -0.055692, 0.047944, -0.040092, 0.034335, -0.028832, 0.024606, -0.020721, 0.017642,
    -0.014885, 0.012653, -0.010689, 0.009077, -0.007674, 0.006511, -0.005508, 0.004671, -0.003952];
  function spins(W, H, dpr) {
    const small = W < 600, inset = small ? 20 : 34, gap = small ? 22 : 34, g = small ? 13 : 17;
    const label = document.documentElement.lang === "de" ? ["ungerade", "gerade"] : ["odd", "even"];
    let odd = Math.round((W - 2 * inset) / gap) + 1; if (odd % 2 === 0) odd++;
    const far = small || H < 850; // leave room for the explanation box between the chains
    const rows = [[odd, far ? 0.2 : 0.3], [odd - 1, far ? 0.8 : 0.72]].map(([L, f]) => { const d = (W - 2 * inset) / (L - 1); return { L, d, y: H * f, R: Math.min(d * 0.46, 16) }; });
    // Narrow screens show a short chain, in which the true profile would still be large in the middle. There the decay is
    // sped up in proportion, so that the middle site always sits at least 20 sites deep in the profile; signs still alternate.
    const sc = Math.max(1, 40 / (odd - 1));
    const prof = j => {
      const s = j * sc, k = Math.floor(s + 1e-9), u = Math.max(0, s - k); if (k >= PROFILE.length) return 0;
      return (j % 2 ? -1 : 1) * ((1 - u) * Math.abs(PROFILE[k]) + u * Math.abs(PROFILE[k + 1] || 0));
    };
    const base = layer(W, H, dpr, c => {
      for (const { L, d, y } of rows) for (let j = 0; j < L; j++) {
        const x = inset + j * d, q = d * 0.2;
        c.strokeStyle = rgba(INK, 0.13); c.lineWidth = 0.8; c.beginPath(); c.arc(x, y, d * 0.36, 0, TAU); c.stroke();
        if (j < L - 1) { c.strokeStyle = rgba(INK, 0.3); c.lineWidth = 1.6; c.beginPath(); c.moveTo(x + q, y); c.lineTo(x + d - q, y); c.stroke(); }
        c.fillStyle = rgba(INK, 0.38); // the outermost spin ½ at each end has no partner
        for (const s of [-1, 1]) if (!(j === 0 && s < 0) && !(j === L - 1 && s > 0)) { c.beginPath(); c.arc(x + s * q, y, 1.9, 0, TAU); c.fill(); }
      }
    });
    // arrow centred at (x, y) with half-length r along the unit vector (ux, uy)
    function arrow(c, x, y, ux, uy, r, col, a, w) {
      const h = Math.min(r * 0.9, 3.2 + w * 1.4), tx = x + ux * r, ty = y + uy * r;
      c.strokeStyle = c.fillStyle = rgba(col, a); c.lineWidth = w;
      c.beginPath(); c.moveTo(x - ux * r, y - uy * r); c.lineTo(tx - ux * h * 0.8, ty - uy * h * 0.8); c.stroke();
      c.beginPath(); c.moveTo(tx, ty); c.lineTo(tx - ux * h - uy * h * 0.5, ty - uy * h + ux * h * 0.5); c.lineTo(tx - ux * h + uy * h * 0.5, ty - uy * h - ux * h * 0.5); c.closePath(); c.fill();
    }
    return {
      still: 3,
      draw(c, t) {
        // the field strength varies between about 0.3 and 4 times the splitting and never vanishes
        const th = 2.2 * Math.sin(0.13 * t) + 0.8 * Math.sin(0.31 * t), x = Math.exp(0.1 + 1.3 * Math.cos(0.17 * t));
        const hx = Math.sin(th), hy = -Math.cos(th), fe = x / Math.sqrt(1 + x * x);
        c.drawImage(base, 0, 0, W, H);
        c.font = "italic " + (small ? 15 : 18) + 'px "Source Serif 4", Georgia, serif'; c.textAlign = "center";
        rows.forEach(({ L, d, y, R }, r) => {
          const fl = r ? fe : 1, fr = r ? -fe : 1;
          c.fillStyle = rgba(INK, 0.42); c.fillText(label[r], W / 2, y - d * 0.36 - 10);
          for (let a = -2; a <= 3; a++) for (let b = -4; b <= 4; b++) { // field patch around the first site
            const w = Math.exp(-(a * a + (Math.abs(b) - 1.5) ** 2 * 0.9) / 5);
            if (Math.abs(b) > 1 && w > 0.1) arrow(c, inset + a * g, y + b * g * 0.95, hx, hy, 1.8 + 1.5 * x, GOLD, Math.min(1, 1.15 * w), 1.6);
          }
          for (let j = 0; j < L; j++) {
            // arrows only near the ends (about 15 sites, fewer in a short chain), however strong the field is: further inside the magnetization is
            // exponentially small, uniformly in the field strength. The cutoff depends on the site alone.
            const near = Math.min(1, (Math.max(Math.abs(prof(j)), Math.abs(prof(L - 1 - j))) - 0.04) / 0.06);
            if (near <= 0) continue;
            const m = prof(j) * fl + prof(L - 1 - j) * fr, w = Math.min(1, Math.abs(m) / 0.5), s = Math.sign(m);
            arrow(c, inset + j * d, y, s * hx, s * hy, R * w, RED, near * (0.35 + 0.4 * w), 0.9 + 0.8 * w);
          }
        });
      }
    };
  }

  /* 8 ─ Tilted bands: an insulator in a constant electric field, after slow switching (NEASS, upper picture) and in the
     ground state for the same field (lower picture). Model: chain with alternating hoppings 1 and ϑ at half filling.
     Each column shows the energies E(k) = ±√(1 + ϑ² + 2ϑ cos k) of the two bands, shifted by the local potential; filled red
     dots are occupied. Upper picture: the lower band stays filled. Lower picture: everything below the Fermi energy is
     filled (local density approximation). Both were checked against the exact solution of the chain with 30, 60 and 110 cells:
     the occupation of a cell stays 1 up to 0.002 after slow switching, and the ground state follows the local filling. */
  function bands(W, H, dpr) {
    const small = W < 600, th = 0.3, M = 6, gap = 2 * (1 - th), drop = 1.8 * gap; // largest voltage drop: 1.8 times the gap
    const de = document.documentElement.lang === "de";
    const label = de ? ["NEASS bei langsam verändertem Feld", "Grundzustand im selben Feld"] : ["NEASS in a slowly changing field", "ground state in the same field"];
    const dx = small ? 11 : 14, C = Math.floor(W / dx), x0 = (W - (C - 1) * dx) / 2, u = Math.min(H * 0.34, 360) / (2 * (1 + th) + drop);
    const lev = []; for (let m = 0; m < M; m++) lev.push(Math.sqrt(1 + th * th + 2 * th * Math.cos((m + 0.5) / M * Math.PI)));
    const rows = [H * 0.235, H * 0.765], r = small ? 1.9 : 2.4, pol = small ? 2.5 : 3.5;
    const ease = s => { s = Math.min(1, Math.max(0, s)); return s * s * s * (10 - 15 * s + 6 * s * s); };
    const period = 34, field = t => { const s = t % period; return ease((s - 2) / 11) - ease((s - 21) / 11); }; // on, constant, off
    const Y = (y, E) => y - E * u;
    function dbl(c, xa, ya, xb, yb) { // line with an arrowhead at both ends
      const a = Math.atan2(yb - ya, xb - xa), h = 5;
      c.beginPath(); c.moveTo(xa, ya); c.lineTo(xb, yb);
      for (const [x, y, s] of [[xa, ya, 1], [xb, yb, -1]]) for (const o of [-0.45, 0.45]) { c.moveTo(x, y); c.lineTo(x + s * h * Math.cos(a + o), y + s * h * Math.sin(a + o)); }
      c.stroke();
    }
    return {
      still: 17,
      draw(c, t) {
        const f = field(t), D = drop * f, pot = x => D * (x / W - 0.5);
        rows.forEach((y, k) => {
          c.fillStyle = rgba(INK, 0.045);
          for (const s of [-1, 1]) { // the two bands
            c.beginPath(); c.moveTo(0, Y(y, s * (1 - th) - D / 2)); c.lineTo(W, Y(y, s * (1 - th) + D / 2)); c.lineTo(W, Y(y, s * (1 + th) + D / 2)); c.lineTo(0, Y(y, s * (1 + th) - D / 2)); c.fill();
          }
          const ink = [], red = [];
          for (let i = 0; i < C; i++) {
            const x = x0 + i * dx, V = pot(x);
            for (const s of [-1, 1]) for (const e of lev) {
              const E = s * e + V, n = k ? Math.min(1, Math.max(0, 0.5 - E / 0.06)) : s < 0 ? 1 : 0; // occupation
              if (n < 1) ink.push([x, Y(y, E), 1 - n]);
              if (n > 0) red.push([x - pol * f, Y(y, E), n]); // the shift to lower potential energy is exaggerated
            }
          }
          c.lineWidth = 0.9;
          for (const [x, yy, a] of ink) { c.strokeStyle = rgba(INK, 0.3 * a); c.beginPath(); c.arc(x, yy, r - 0.3, 0, TAU); c.stroke(); }
          for (const [x, yy, a] of red) { c.fillStyle = rgba(RED, 0.5 * a); c.beginPath(); c.arc(x, yy, r, 0, TAU); c.fill(); }
          c.strokeStyle = rgba(GOLD, 0.85); c.lineWidth = 1.5;
          if (k) { c.setLineDash([6, 5]); c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); c.setLineDash([]); } // Fermi energy
          else {
            // the two ways out of the lower band: across the gap, or by tunnelling over the distance gap / field
            const xs = W * 0.86, top = Y(y, th - 1 + pot(xs)), len = D > 0 ? gap / D * W : Infinity;
            dbl(c, xs, top - 3, xs, Y(y, 1 - th + pot(xs)) + 3);
            const a = Math.min(1, Math.max(0, (xs - len - 6) / (W * 0.08)));
            if (a > 0) { c.globalAlpha = a; dbl(c, xs - 5, top - 3, xs - len + 4, top - 3); c.globalAlpha = 1; }
          }
          // labels in the corners that the tilted bands leave free: top left and bottom right
          c.font = "italic " + (small ? 15 : 18) + 'px "Source Serif 4", Georgia, serif'; c.textAlign = k ? "right" : "left"; c.fillStyle = rgba(INK, 0.55);
          const m = small ? 14 : 28, off = (1 + th) * u + drop * u * Math.max(0, (m + c.measureText(label[k]).width) / W - 0.5) + 14;
          c.fillText(label[k], k ? W - m : m, k ? y + off + 12 : y - off);
        });
      }
    };
  }

  const SCENES = { edge, lightcone, bohm, gas, butterfly, spins, bands };
  // how often a scene is laid over itself for more contrast when the page content is hidden (the faintest ones twice)
  const STRONG = { edge: 1, lightcone: 2, bohm: 2, gas: 1, butterfly: 2, spins: 1, bands: 1 };
  const reduce = window.matchMedia ? matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };

  function mount(host, name, opts) {
    opts = opts || {};
    if (!SCENES[name]) return { pause() {}, destroy() {} };
    const cv = document.createElement("canvas");
    cv.className = "mathbg"; cv.setAttribute("aria-hidden", "true");
    host.prepend(cv);
    const ctx = cv.getContext("2d");
    let W = 0, H = 0, dpr = 1, scene = null, raf = 0, onScreen = true, last = 0, t = 0, dead = false, paused = !!opts.paused, strong = !!opts.strong;
    const frameMs = 1000 / (opts.fps || 24);
    function build() {
      const r = cv.getBoundingClientRect();
      const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
      if (w === W && Math.abs(h - H) < 2 && scene) return;
      W = w; H = h; dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (scene && scene.destroy) scene.destroy();
      scene = SCENES[name](W, H, dpr, () => { if (!dead) paint(); }, () => paused || reduce.matches);
      if (reduce.matches || (paused && !t)) t = scene.still; // a still frame that shows something
      paint();
    }
    function paint() {
      ctx.clearRect(0, 0, W, H); scene.draw(ctx, t);
      // more contrast: lay the picture over itself, so every opacity a becomes 1 − (1 − a)² (twice: 1 − (1 − a)⁴) in the same colour
      if (strong) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); for (let k = 0; k < STRONG[name]; k++) ctx.drawImage(cv, 0, 0); ctx.restore(); }
    }
    function loop(now) {
      raf = 0; if (dead || !running()) return;
      raf = requestAnimationFrame(loop);
      if (now - last < frameMs) return;
      t += Math.min(0.1, (now - last) / 1000 || 0); last = now; paint();
    }
    const running = () => onScreen && !paused && !document.hidden && !reduce.matches;
    function kick() { if (!raf && running()) { last = performance.now(); raf = requestAnimationFrame(loop); } }
    const ro = new ResizeObserver(() => { build(); kick(); }); ro.observe(cv);
    const io = new IntersectionObserver(es => { onScreen = es[0].isIntersecting; kick(); }); io.observe(cv);
    const vis = () => kick(); document.addEventListener("visibilitychange", vis);
    build(); kick();
    return { pause(b) { paused = !!b; if (paused && scene) paint(); kick(); }, strong(b) { strong = !!b; if (scene) paint(); }, destroy() { dead = true; if (scene && scene.destroy) scene.destroy(); cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", vis); cv.remove(); } };
  }
  window.MathBG = { mount, scenes: Object.keys(SCENES) };
})();
