// Right-click menus for the desktop, its icons, the wheel and title bars. Text
// and links inside windows keep the browser's own menu, where people expect to
// copy, look up or open in a new tab.
import { $, $$, phone, rove } from "./dom.js";
import { openSearch } from "./search.js";
import { toggleTheme } from "./theme.js";
import { active } from "./wheel.js";
import { act, anyVisible, go, showDesktop, windowOf } from "./windows.js";

const root = document.documentElement;
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

// An entry is [label, run, disabled]; null draws a line.
const copy = (href) => ["Copy link", async (button) => {
  let said = "Link copied";
  try { await navigator.clipboard.writeText(new URL(href, location.href).href); } catch { said = "Your browser blocked copying"; }
  button.textContent = said;
  await wait(800);
}];
const forLink = (a, href = a.getAttribute("href")) => [
  ["Open", () => a.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }))],
  ["Open in new tab", () => window.open(href, "_blank", "noopener")],
  null, copy(href),
];
const forWindow = (rec) => [
  rec.min ? ["Restore", () => act("show", rec)] : ["Minimise", () => act("min", rec)],
  [rec.max ? "Restore size" : "Maximise", () => act("max", rec)],
  ["Left half", () => act("left", rec)], ["Right half", () => act("right", rec)],
  null, copy(rec.url), ["Close", () => act("close", rec)],
];
const forDesk = () => [
  ["Search", openSearch], ["Open Terminal", () => go("/terminal/")],
  null, ["Tidy windows", () => act("tidy"), !anyVisible()], ["Show desktop", showDesktop, !anyVisible()],
  null, ["Screensaver", () => $("[data-saver]").click()], [`Switch to the ${root.dataset.theme === "dark" ? "light" : "dark"} desktop`, toggleTheme],
];

function entries(el) {
  const rec = windowOf(el);
  if (rec && (el === rec.el || !rec.el.contains(el) || (el.closest(".bar, .tools") && !el.closest(".tools a")))) return forWindow(rec);
  if (el.closest(".win, input, textarea")) return null;
  const link = el.closest(".icon, .dock-item, .kick-apps a, .readout, .w-actions a");
  if (link) return forLink(link);
  if (active && el.closest("#wheel svg")) return forLink(active);
  return el.closest("#main") && !String(getSelection()) ? forDesk() : null;
}

export function initMenus() {
  const box = $("#ctx");
  let back = null;
  function close(refocus) {
    if (box.hidden) return;
    box.hidden = true;
    if (refocus) back?.focus({ preventScroll: true });
  }
  function open(list, x, y, keyed) {
    if (box.hidden) back = document.activeElement;
    box.replaceChildren(...list.map((entry) => {
      if (!entry) return document.createElement("hr");
      const [label, run, disabled = false] = entry;
      const b = Object.assign(document.createElement("button"), { type: "button", textContent: label, disabled, tabIndex: -1 });
      b.setAttribute("role", "menuitem");
      b.addEventListener("click", async () => {
        if (label === "Copy link") { await run(b); if (b.isConnected) close(true); return; }
        // Focus goes home first, so whatever opens next can move it on.
        close(true);
        run();
      });
      return b;
    }));
    box.hidden = false;
    const { offsetWidth: w, offsetHeight: h } = box;
    box.style.left = `${Math.max(4, Math.min(x, innerWidth - w - 4))}px`;
    // Near the bottom it opens upwards, so it never lies under the pointer.
    box.style.top = `${Math.max(4, y + h > innerHeight - 4 ? y - h : y)}px`;
    (keyed ? $("button:enabled", box) : box).focus({ preventScroll: true });
  }

  document.addEventListener("contextmenu", (e) => {
    if (box.contains(e.target)) return e.preventDefault();
    close();
    const list = !phone.matches && e.pointerType !== "touch" && entries(e.target);
    if (!list) return;
    e.preventDefault();
    const keyed = e.button !== 2 && !e.ctrlKey, at = e.target.getBoundingClientRect();
    if (keyed) open(list, at.left + Math.min(24, at.width / 2), at.top + Math.min(32, at.height), true);
    else open(list, e.clientX, e.clientY);
  });
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".more"), rec = b && windowOf(b);
    if (!rec) return;
    const at = b.getBoundingClientRect();
    open(forWindow(rec), at.left, at.bottom + 4, !e.detail);
  });
  document.addEventListener("pointerdown", (e) => { if (!box.contains(e.target)) close(); }, true);
  box.addEventListener("keydown", (e) => {
    if (e.key === "Escape" || e.key === "Tab") { e.preventDefault(); return close(true); }
    rove(e, $$("button:enabled", box));
  });
  addEventListener("blur", () => close());
  addEventListener("resize", () => close());
}
