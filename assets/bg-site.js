/* Picks one background at random on each page load, and wires the small switch / pause / hide-content control.
   Names and labels come from data-* attributes set in _includes/footer.html (EN/DE). */
(function () {
  "use strict";
  const host = document.getElementById("bg"), ctl = document.getElementById("bgctl");
  if (!host || !ctl || !window.MathBG || !window.ResizeObserver) { if (ctl) ctl.hidden = true; return; }
  const order = ["edge", "gas", "lightcone", "butterfly", "bohm", "spins"];
  const names = JSON.parse(ctl.dataset.names);
  const next = ctl.querySelector(".bg-next"), pz = ctl.querySelector(".bg-pause"), hd = ctl.querySelector(".bg-hide");
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const info = document.getElementById("bginfo");
  let i = Math.floor(Math.random() * order.length), paused = store.get("bg-paused") === "1", inst = null;
  function show() {
    if (inst) inst.destroy();
    inst = MathBG.mount(host, order[i], { paused });
    ctl.title = names[order[i]];
    if (info) for (const d of info.children) { d.hidden = d.dataset.key !== order[i]; if (!d.hidden) info.dataset.place = d.dataset.place; }
    next.setAttribute("aria-label", ctl.dataset.next + ": " + names[order[(i + 1) % order.length]]);
    next.title = next.getAttribute("aria-label");
  }
  function setPause() {
    pz.setAttribute("aria-pressed", paused);
    pz.setAttribute("aria-label", paused ? ctl.dataset.play : ctl.dataset.pause); pz.title = pz.getAttribute("aria-label");
    pz.classList.toggle("is-paused", paused);
  }
  function setBare(b) { // hide the page content and explain the animation instead; not remembered between pages
    document.documentElement.classList.toggle("bg-only", b);
    if (info) info.hidden = !b; // the box with the explanation takes the place of the content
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
