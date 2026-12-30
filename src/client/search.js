// Opens quick search. The search itself is a separate file, fetched the first
// time someone heads for it.
import { $$, searchUrl } from "./dom.js";
import { go } from "./windows.js";

const mac = /Mac|iP/.test(navigator.platform);
let part;
const load = () => (part ??= import(searchUrl).catch((e) => { part = null; throw e; }));

export async function openSearch() {
  let search;
  // Without it, the folder of everything is the next best place to look.
  try { search = await load(); } catch { return go("/projects/"); }
  search.open(go);
}

export function initSearch() {
  for (const b of $$("[data-search]")) {
    b.title = `Search (${mac ? "⌘" : "Ctrl+"}K)`;
    b.addEventListener("click", openSearch);
    for (const t of ["pointerenter", "focus"]) b.addEventListener(t, () => load().catch(() => {}), { once: true });
  }
  document.addEventListener("keydown", (e) => {
    // On a Mac, Ctrl+K deletes to the end of a line, so only Command counts.
    if (e.key.toLowerCase() !== "k" || e.shiftKey || e.altKey || !(mac ? e.metaKey : e.ctrlKey)) return;
    e.preventDefault();
    openSearch();
  });
}
