/* Picks one background at random on each page load, and wires the small switch / pause control.
   Names and labels come from data-* attributes set in _includes/footer.html (EN/DE). */
(function () {
  "use strict";
  const host = document.getElementById("bg"), ctl = document.getElementById("bgctl");
  if (!host || !ctl || !window.MathBG || !window.ResizeObserver) { if (ctl) ctl.hidden = true; return; }
  const order = ["edge", "spectrum", "lightcone", "bohm"];
  const names = JSON.parse(ctl.dataset.names);
  const next = ctl.querySelector(".bg-next"), pz = ctl.querySelector(".bg-pause"), cap = ctl.querySelector(".bg-name");
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  let i = Math.floor(Math.random() * order.length), paused = store.get("bg-paused") === "1", inst = null;
  function show() {
    if (inst) inst.destroy();
    inst = MathBG.mount(host, order[i], { paused });
    cap.textContent = names[order[i]];
    next.setAttribute("aria-label", ctl.dataset.next + ": " + names[order[(i + 1) % order.length]]);
    next.title = next.getAttribute("aria-label");
  }
  function setPause() {
    pz.setAttribute("aria-pressed", paused);
    pz.setAttribute("aria-label", paused ? ctl.dataset.play : ctl.dataset.pause); pz.title = pz.getAttribute("aria-label");
    pz.classList.toggle("is-paused", paused);
  }
  next.addEventListener("click", () => { i = (i + 1) % order.length; show(); });
  pz.addEventListener("click", () => { paused = !paused; store.set("bg-paused", paused ? "1" : "0"); setPause(); if (inst) inst.pause(paused); });
  if (reduce) pz.hidden = true;
  document.documentElement.classList.add("has-bg");
  ctl.hidden = false; setPause(); show();
})();
