/* Research-themed background visualisations for teufels.eu
   Usage: MathBG.mount(hostElement, "edge" | "spectrum" | "lightcone" | "bohm", {paused})
   Returns {pause(bool), destroy()}. The site picker is in assets/bg-site.js.
   - draws into a canvas that fills the host (host needs position:relative or fixed)
   - low contrast, ~24 fps, pauses when off screen or in a hidden tab
   - prefers-reduced-motion: draws one still frame and stops */
(function () {
  "use strict";
  const INK = [31, 27, 24], RED = [165, 30, 55], GOLD = [154, 130, 71];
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

  /* 2 ─ Adiabatic spectrum: eigenvalues of a slowly varying Hamiltonian H(θ); the red state follows its band */
  function spectrum(W, H, dpr) {
    const n = 7, M = Math.max(300, Math.round(W / 3)), R = rng(11);
    const sym = () => { const A = []; for (let i = 0; i < n; i++) { A.push([]); for (let j = 0; j < n; j++) A[i][j] = 0; }
      for (let i = 0; i < n; i++) for (let j = i; j < n; j++) { const r = (R() - 0.5) * 2; A[i][j] = r; A[j][i] = r; } return A; };
    const A = sym(), B = sym(), C = sym(), D = [];
    for (let i = 0; i < n; i++) D.push((i - (n - 1) / 2) * 1.25);
    function eig(Mx) { // cyclic Jacobi, eigenvalues only
      const a = Mx.map(r => r.slice());
      for (let sweep = 0; sweep < 12; sweep++) {
        let off = 0; for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += a[p][q] * a[p][q];
        if (off < 1e-14) break;
        for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
          if (Math.abs(a[p][q]) < 1e-12) continue;
          const th = (a[q][q] - a[p][p]) / (2 * a[p][q]);
          const t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), cs = 1 / Math.sqrt(t * t + 1), sn = t * cs;
          for (let k = 0; k < n; k++) { const akp = a[k][p], akq = a[k][q]; a[k][p] = cs * akp - sn * akq; a[k][q] = sn * akp + cs * akq; }
          for (let k = 0; k < n; k++) { const apk = a[p][k], aqk = a[q][k]; a[p][k] = cs * apk - sn * aqk; a[q][k] = sn * apk + cs * aqk; }
        }
      }
      return a.map((r, i) => r[i]).sort((x, y) => x - y);
    }
    const ev = [];
    for (let m = 0; m <= M; m++) {
      const th = m / M * TAU * 1.15, Hm = [];
      for (let i = 0; i < n; i++) { Hm.push([]); for (let j = 0; j < n; j++) Hm[i][j] = 1.05 * (Math.cos(th) * A[i][j] + Math.sin(th) * B[i][j]) + 0.55 * Math.cos(2 * th + 1) * C[i][j] + (i === j ? D[i] : 0); }
      ev.push(eig(Hm));
    }
    let lo = Infinity, hi = -Infinity; for (const e of ev) { lo = Math.min(lo, e[0]); hi = Math.max(hi, e[n - 1]); }
    const X = m => m / M * W, Y = e => H * 0.9 - (e - lo) / (hi - lo) * H * 0.8;
    const base = layer(W, H, dpr, c => {
      c.lineWidth = 1; c.strokeStyle = rgba(INK, 0.15);
      for (let k = 0; k < n; k++) { c.beginPath(); for (let m = 0; m <= M; m++) { const x = X(m), y = Y(ev[m][k]); m ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
      c.setLineDash([2, 5]); c.strokeStyle = rgba(INK, 0.07);
      for (let g = 1; g < 6; g++) { const x = W * g / 6; c.beginPath(); c.moveTo(x, H * 0.06); c.lineTo(x, H * 0.94); c.stroke(); }
      c.setLineDash([]);
    });
    const period = 26, bands = [2, 4, 1, 5, 3];
    return {
      still: 18,
      draw(c, t) {
        c.drawImage(base, 0, 0, W, H);
        const cyc = Math.floor(t / period), u = (t % period) / period, k = bands[cyc % bands.length];
        const mEnd = Math.min(M, Math.floor(u * 1.12 * M)), fade = u > 0.92 ? (1 - u) / 0.08 : 1;
        // shaded spectral gap around the followed band
        c.fillStyle = rgba(GOLD, 0.05 * fade); c.beginPath();
        for (let m = 0; m <= mEnd; m++) c[m ? "lineTo" : "moveTo"](X(m), Y((ev[m][k] + ev[m][k + 1]) / 2));
        for (let m = mEnd; m >= 0; m--) c.lineTo(X(m), Y((ev[m][k] + ev[m][k - 1]) / 2));
        c.fill();
        const tail = Math.round(M * 0.35);
        for (let m = Math.max(1, mEnd - tail); m <= mEnd; m++) {
          const w = 1 - (mEnd - m) / tail;
          c.strokeStyle = rgba(RED, 0.5 * w * fade); c.lineWidth = 1.6;
          c.beginPath(); c.moveTo(X(m - 1), Y(ev[m - 1][k])); c.lineTo(X(m), Y(ev[m][k])); c.stroke();
        }
        if (mEnd > 0 && mEnd < M) {
          const x = X(mEnd), y = Y(ev[mEnd][k]);
          c.fillStyle = rgba(RED, 0.12 * fade); c.beginPath(); c.arc(x, y, 8, 0, TAU); c.fill();
          c.fillStyle = rgba(RED, 0.7 * fade); c.beginPath(); c.arc(x, y, 2.6, 0, TAU); c.fill();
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
     a red line sweeps through the flux and lights up the bands at that α */
  function butterfly(W, H, dpr) {
    const px = 0.75, cols = Math.ceil(W / px), rows = Math.ceil(H * 0.84 / px), sub = 2, Q = 64, top = H * 0.08;
    const best = a => { let bp = 0, bq = 1, be = 1; for (let q = 1; q <= Q; q++) { const p = Math.round(a * q), e = Math.abs(a - p / q); if (e < be - 1e-12) { be = e; bp = p; bq = q; } } return [bp, bq]; };
    const spec = [];
    for (let ci = 0; ci < cols; ci++) {
      const [p, q] = best(0.03 + 0.94 * (ci + 0.5) / cols), nu = Math.PI / (2 * q), cs = [];
      for (let n = 1; n <= q; n++) cs.push(2 * Math.cos(TAU * p * n / q + nu));
      const f = E => { let a = 1, b = 0, cc = 0, d = 1; // product of [[E - c_n, -1], [1, 0]]
        for (let n = 0; n < q; n++) { const m = E - cs[n], a2 = m * a - cc, b2 = m * b - d; cc = a; d = b; a = a2; b = b2; } return a + d; };
      const col = new Uint8Array(rows); let prev = f(4.2), pin = Math.abs(prev) <= 4;
      for (let s = 1; s <= rows * sub; s++) {
        const E = 4.2 - 8.4 * s / (rows * sub), v = f(E), inn = Math.abs(v) <= 4;
        if (inn || pin || Math.sign(v) !== Math.sign(prev)) col[Math.min(rows - 1, Math.floor((s - 0.5) / sub))] = 1;
        prev = v; pin = inn;
      }
      spec.push(col);
    }
    const base = layer(W, H, dpr, c => {
      c.fillStyle = rgba(INK, 0.13);
      for (let ci = 0; ci < cols; ci++) for (let ri = 0; ri < rows; ri++) if (spec[ci][ri]) c.fillRect(ci * px, top + ri * px, px, px);
    });
    const dur = 48;
    return {
      still: 20,
      draw(c, t) {
        c.drawImage(base, 0, 0, W, H);
        const u = (t / dur) % 1, ci = Math.min(cols - 1, Math.floor((0.5 - 0.5 * Math.cos(Math.PI * 2 * u)) * cols)), x = ci * px + px / 2;
        c.strokeStyle = rgba(RED, 0.18); c.lineWidth = 1; c.beginPath(); c.moveTo(x, top - 6); c.lineTo(x, top + rows * px + 6); c.stroke();
        c.fillStyle = rgba(RED, 0.7);
        for (let k = -1; k <= 1; k++) { const cc = spec[ci + k]; if (!cc) continue; for (let ri = 0; ri < rows; ri++) if (cc[ri]) c.fillRect(x - 1.5 + k * px, top + ri * px - 0.25, 3, px + 0.5); }
      }
    };
  }

  const SCENES = { edge, spectrum, lightcone, bohm, gas, butterfly };
  const reduce = window.matchMedia ? matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };

  function mount(host, name, opts) {
    opts = opts || {};
    if (!SCENES[name]) return { pause(b) { paused = !!b; kick(); }, destroy() {} };
    const cv = document.createElement("canvas");
    cv.className = "mathbg"; cv.setAttribute("aria-hidden", "true");
    host.prepend(cv);
    const ctx = cv.getContext("2d");
    let W = 0, H = 0, dpr = 1, scene = null, raf = 0, onScreen = true, last = 0, t = 0, dead = false, paused = !!opts.paused;
    const frameMs = 1000 / (opts.fps || 24);
    function build() {
      const r = cv.getBoundingClientRect();
      const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
      if (w === W && Math.abs(h - H) < 2 && scene) return;
      W = w; H = h; dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      scene = SCENES[name](W, H, dpr);
      if (reduce.matches) t = scene.still;
      paint();
    }
    function paint() { ctx.clearRect(0, 0, W, H); scene.draw(ctx, t); }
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
    return { pause(b) { paused = !!b; kick(); }, destroy() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", vis); cv.remove(); } };
  }
  window.MathBG = { mount, scenes: Object.keys(SCENES) };
})();
