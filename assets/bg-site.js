/* Picks one background at random on each page load, and wires the small switch / pause / hide-content control.
   Names and labels come from data-* attributes set in _includes/footer.html (EN/DE). */
(function () {
  "use strict";
  const host = document.getElementById("bg"), ctl = document.getElementById("bgctl");
  if (!host || !ctl || !window.MathBG || !window.ResizeObserver) { if (ctl) ctl.hidden = true; return; }
  const order = ["edge", "gas", "lightcone", "butterfly", "bohm", "spins", "bands"];
  const names = JSON.parse(ctl.dataset.names);
  const next = ctl.querySelector(".bg-next"), pz = ctl.querySelector(".bg-pause"), hd = ctl.querySelector(".bg-hide"), nf = ctl.querySelector(".bg-info");
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const info = document.getElementById("bginfo");
  let i = Math.floor(Math.random() * order.length), paused = store.get("bg-paused") === "1", inst = null;
  function show() {
    if (inst) inst.destroy();
    inst = MathBG.mount(host, order[i], { paused, strong: bare() });
    ctl.title = names[order[i]];
    if (info) {
      const at = moved && !info.hidden ? info.getBoundingClientRect() : null;
      for (const d of info.querySelectorAll("[data-key]")) { d.hidden = d.dataset.key !== order[i]; if (!d.hidden) info.dataset.place = d.dataset.place; }
      if (at) { const r = info.getBoundingClientRect(); move(at.left - r.left, at.top - r.top); } // a box that was moved stays where it is
    }
    next.setAttribute("aria-label", ctl.dataset.next + ": " + names[order[(i + 1) % order.length]]);
    next.title = next.getAttribute("aria-label");
  }
  // the explanation box can be moved: offset from its usual place, limited so that its title stays on the screen
  let ox = 0, oy = 0, moved = false;
  function move(dx, dy) {
    const r = info.getBoundingClientRect(), low = innerWidth <= 1000 ? 118 : 64;
    const x = Math.max(120 - r.width, Math.min(innerWidth - 120, r.left + dx)), y = Math.max(8, Math.min(innerHeight - low, r.top + dy));
    ox += x - r.left; oy += y - r.top; moved = true; info.style.translate = ox + "px " + oy + "px";
  }
  function home() { ox = oy = 0; moved = false; info.style.translate = ""; }
  if (info) {
    let from = null, dragged = false;
    info.addEventListener("pointerdown", e => {
      dragged = false;
      if (!e.isPrimary || e.button) return;
      // mouse: drag at the top of the box, so that the text can still be selected; finger: anywhere, unless the text has to scroll
      const top = e.target.closest(".grip, h2"), scrolls = info.scrollHeight > info.clientHeight + 1;
      if (top || (e.pointerType !== "mouse" && !scrolls)) from = [e.clientX, e.clientY];
    });
    info.addEventListener("pointermove", e => {
      if (!from || !e.isPrimary) return;
      const dx = e.clientX - from[0], dy = e.clientY - from[1];
      if (!dragged) { if (Math.hypot(dx, dy) < 5) return; dragged = true; info.setPointerCapture(e.pointerId); info.classList.add("drag"); }
      from = [e.clientX, e.clientY]; move(dx, dy);
    });
    for (const n of ["pointerup", "pointercancel"]) info.addEventListener(n, () => { from = null; info.classList.remove("drag"); });
    info.addEventListener("click", e => { if (dragged) { e.preventDefault(); dragged = false; } }, true); // no link opens after a drag
    info.querySelector(".grip").addEventListener("keydown", e => {
      const d = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[e.key];
      if (d) { e.preventDefault(); move(d[0], d[1]); }
    });
    // minimize: the box shrinks into the "i" button of the control, which opens it again
    const mini = info.querySelector(".mini");
    function shrink(back) {
      if (reduce || !info.animate) return null;
      const r = nf.getBoundingClientRect(); // the "scale" property uses an origin measured from the box without its offsets
      info.style.transformOrigin = (r.left + r.width / 2 - info.offsetLeft - ox) + "px " + (r.top + r.height / 2 - info.offsetTop - oy) + "px";
      const a = info.animate({ scale: ["1", "0.05"], opacity: [1, 0] }, { duration: 220, easing: "ease-in", direction: back ? "reverse" : "normal", fill: back ? "none" : "forwards" });
      return a;
    }
    mini.addEventListener("click", () => {
      nf.hidden = false; nf.focus({ preventScroll: true });
      const a = shrink(false), end = () => { if (!nf.hidden) info.hidden = true; if (a) a.cancel(); };
      if (a) a.finished.then(end, () => {}); else end();
    });
    nf.addEventListener("click", () => {
      info.hidden = false; if (moved) move(0, 0);
      shrink(true); nf.hidden = true; mini.focus({ preventScroll: true });
    });
    const fit = () => { if (info.hidden) return; info.classList.toggle("scrolls", info.scrollHeight > info.clientHeight + 1); if (moved) move(0, 0); };
    new ResizeObserver(fit).observe(info); addEventListener("resize", fit);
  }
  function setPause() {
    pz.setAttribute("aria-pressed", paused);
    pz.setAttribute("aria-label", paused ? ctl.dataset.play : ctl.dataset.pause); pz.title = pz.getAttribute("aria-label");
    pz.classList.toggle("is-paused", paused);
  }
  function setBare(b) { // hide the page content and explain the animation instead; not remembered between pages
    document.documentElement.classList.toggle("bg-only", b);
    if (inst) inst.strong(b); // more contrast while nothing has to be read on top of the animation
    if (info) { info.hidden = !b; nf.hidden = true; if (!b) home(); } // the box with the explanation takes the place of the content
    hd.setAttribute("aria-label", b ? ctl.dataset.show : ctl.dataset.hide); hd.title = hd.getAttribute("aria-label");
  }
  const bare = () => document.documentElement.classList.contains("bg-only");
  hd.addEventListener("click", () => setBare(!bare()));
  // "Background animations" in the red bar of the home page opens a window that explains the three buttons
  const about = document.getElementById("bgabout"), open = document.querySelector(".bg-open");
  if (about && open && about.showModal) {
    for (const li of about.querySelectorAll("li")) li.prepend(ctl.querySelector("." + li.dataset.icon + " svg").cloneNode(true));
    open.hidden = false;
    open.addEventListener("click", () => about.showModal());
    about.addEventListener("click", e => { if (e.target === about || e.target.closest(".x")) about.close(); }); // Close, or a click beside the window
    about.querySelector(".go").addEventListener("click", () => { about.close(); setBare(true); hd.focus({ preventScroll: true }); });
  }
  document.addEventListener("keydown", e => { if (e.key === "Escape" && bare()) setBare(false); });
  next.addEventListener("click", () => { i = (i + 1) % order.length; show(); });
  pz.addEventListener("click", () => { paused = !paused; store.set("bg-paused", paused ? "1" : "0"); setPause(); if (inst) inst.pause(paused); });
  if (reduce) pz.hidden = true;
  document.documentElement.classList.add("has-bg");
  ctl.hidden = false; setPause(); setBare(false); show();
})();
