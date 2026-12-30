// The Projects folder: category filter and icon or list view.
import { $, $$ } from "./dom.js";

export function initProjects(scope = document) {
  const filter = $("[data-filter]", scope), list = $("#files", scope);
  if (!filter) return;
  const links = $$("a", filter), files = $$(".file", list);
  const pick = (key) => {
    links.forEach((a) => { const on = a.dataset.field === key; a.classList.toggle("on", on); if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
    files.forEach((f) => { f.hidden = Boolean(key) && f.dataset.field !== key; });
  };
  filter.addEventListener("click", (e) => { const a = e.target.closest("a"); if (a) { e.preventDefault(); pick(a.dataset.field); } });
  pick(links.some((a) => a.dataset.field === location.hash.slice(1)) ? location.hash.slice(1) : "");

  $("[data-view]", scope).addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    list.dataset.as = b.dataset.set;
    $$("[data-set]", scope).forEach((x) => x.setAttribute("aria-pressed", x === b));
  });
}
