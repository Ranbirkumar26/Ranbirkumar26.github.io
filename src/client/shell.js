// Menu bar, launcher, dock and clock. Menus are <details>, so they open without
// this script; it adds the behaviour people expect from a desktop.
import { $, $$ } from "./dom.js";

function menus() {
  const all = $$('details[name="menubar"]');
  const closeAll = () => all.forEach((d) => { d.open = false; });
  document.addEventListener("click", (e) => {
    const inside = e.target.closest('details[name="menubar"]');
    if (!inside || e.target.closest(".menu-list a, .menu-list button, .kick a, .kick button")) closeAll();
  });
  document.addEventListener("keydown", (e) => {
    const open = all.find((d) => d.open);
    if (!open) return;
    if (e.key === "Escape") { closeAll(); $("summary", open).focus(); }
    const items = $$("a, button", open), at = items.indexOf(document.activeElement);
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (step) { e.preventDefault(); items[(at + step + items.length) % items.length].focus(); }
  });
  // Once one menu is open, sliding along the bar opens its neighbours.
  for (const d of $$(".menubar details")) d.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse" && $(".menubar details[open]") && !d.open) { closeAll(); d.open = true; } });
}

function dock() {
  const bar = $(".dock-bar");
  if (!bar || !matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
  const items = $$(".dock-item", bar);
  let frame = 0;
  bar.addEventListener("pointermove", (e) => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      for (const el of items) {
        const gap = Math.abs(e.clientX - (el.offsetLeft + bar.getBoundingClientRect().left + el.offsetWidth / 2));
        el.style.setProperty("--grow", Math.max(0, 1 - gap / 130).toFixed(3));
      }
    });
  });
  bar.addEventListener("pointerleave", () => { cancelAnimationFrame(frame); for (const el of items) el.style.removeProperty("--grow"); });
}

function clocks() {
  const draw = () => {
    const now = new Date();
    for (const el of $$("[data-clock]")) {
      const day = now.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
      const time = now.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
      el.innerHTML = `<span>${day}</span> <span>${time}</span>`;
      el.dateTime = now.toISOString();
    }
    setTimeout(draw, 60000 - (now.getSeconds() * 1000 + now.getMilliseconds()));
  };
  draw();
}

export function initShell() { menus(); dock(); clocks(); }
