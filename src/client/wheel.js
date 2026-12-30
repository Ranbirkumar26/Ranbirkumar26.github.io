// The pointer picks the nearest shot by angle, so nobody has to hit a thin
// target. A mouse click opens it; a tap selects, then the caption is the link.
import { $, $$ } from "./dom.js";
import { go } from "./windows.js";

export let active = null; // the shot being pointed at
export let select = () => {};

export function initWheel() {
  const wheel = $("#wheel");
  const svg = $("svg", wheel), readout = $("#readout");
  const shots = $$(".shot", wheel);
  const parts = $$(".sector, .arc text", wheel);
  select = (shot) => {
    if (shot === active) return;
    active?.classList.remove("on");
    active = shot;
    for (const el of parts) el.classList.toggle("on", el.dataset.field === shot?.dataset.field);
    if (!shot) return;
    shot.classList.add("on");
    readout.href = shot.getAttribute("href");
    $("strong", readout).textContent = shot.dataset.name;
    $("span", readout).textContent = shot.dataset.line;
  };
  const nearest = (e) => {
    const b = svg.getBoundingClientRect();
    const x = e.clientX - b.left - b.width / 2, y = e.clientY - b.top - b.height / 2;
    if (Math.hypot(x, y) > b.width * 0.47 || Math.hypot(x, y) < b.width * 0.05) return null;
    const deg = (Math.atan2(x, -y) * 180 / Math.PI + 360) % 360;
    const gap = (s) => { const d = Math.abs(s.dataset.deg - deg); return Math.min(d, 360 - d); };
    return shots.reduce((a, b2) => (gap(b2) < gap(a) ? b2 : a));
  };
  const point = (e) => { const shot = nearest(e); if (shot) select(shot); };
  svg.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") point(e); });
  svg.addEventListener("click", (e) => {
    // Enter on a focused shot has no position; the link itself is right.
    if (!e.detail) return;
    const shot = nearest(e);
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    if (!shot) return;
    if (e.pointerType === "mouse") go(shot.getAttribute("href"), shot);
    else select(shot);
  });
  select(shots.find((s) => s.dataset.slug === "iora-docqa"));
}
