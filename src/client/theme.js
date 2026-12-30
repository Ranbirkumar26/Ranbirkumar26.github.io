// The head script already chose a desktop before first paint; this switches it.
import { $, $$ } from "./dom.js";

const root = document.documentElement;
const saved = () => { try { return localStorage.getItem("theme"); } catch { return null; } };

function apply(theme) {
  root.dataset.theme = theme;
  $('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue("--desk").trim();
  for (const b of $$("[data-theme-toggle][aria-label]")) b.setAttribute("aria-label", `Switch to the ${theme === "dark" ? "light" : "dark"} desktop`);
}
export function setTheme(theme, remember = true) {
  root.classList.add("settled");
  if (remember) try { localStorage.setItem("theme", theme); } catch { /* private mode: lasts for this page */ }
  if (document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) document.startViewTransition(() => apply(theme));
  else apply(theme);
}
export const toggleTheme = () => setTheme(root.dataset.theme === "dark" ? "light" : "dark");

export function initTheme() {
  apply(root.dataset.theme);
  document.addEventListener("click", (e) => { if (e.target.closest("[data-theme-toggle]")) toggleTheme(); });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => { if (!saved()) setTheme(e.matches ? "dark" : "light", false); });
}
