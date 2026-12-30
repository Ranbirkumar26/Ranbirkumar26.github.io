// The head script decides whether to play it and CSS runs it, so a slow or
// failed script can never leave a visitor stuck on the startup screen.
import { $ } from "./dom.js";
import { nextFact } from "./facts.js";

const root = document.documentElement;

// Resolves once the desktop is in view.
export function initStartup() {
  document.addEventListener("click", (e) => {
    if (!e.target.closest("[data-restart]")) return;
    try { sessionStorage.removeItem("booted"); } catch { /* it reloads without the show */ }
    location.href = "/";
  });
  const el = $(".startup");
  if (!root.classList.contains("boot")) { el?.remove(); return Promise.resolve(); }
  const fact = nextFact();
  $("p", el).textContent = `${fact.kind}: ${fact.title}`;
  // The class also holds the wheel back until the screen clears, so it stays
  // until the last shot has landed.
  return new Promise((done) => {
    const end = () => { removeEventListener("keydown", skip); el.remove(); done(); };
    const skip = () => {
      root.classList.remove("boot"); // lets the wheel play now, not after the full wait
      el.classList.add("skipped");
      setTimeout(end, 160);
    };
    el.addEventListener("click", skip, { once: true });
    addEventListener("keydown", skip, { once: true });
    el.addEventListener("animationend", (e) => { if (e.target !== el) return; end(); setTimeout(() => root.classList.remove("boot"), 1300); });
  });
}
