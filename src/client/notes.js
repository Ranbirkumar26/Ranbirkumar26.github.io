// Achievement cards. One soon after arriving, then at most one every ninety
// seconds and only as apps are opened. The bell turns them off for good.
import { $, $$, phone } from "./dom.js";
import { nextFact } from "./facts.js";

const FIRST = 5000, GAP = 90000, STAY = 10000;
const root = document.documentElement;
const read = (store, key) => { try { return store.getItem(key); } catch { return null; } };
const write = (store, key, value) => { try { store.setItem(key, value); } catch { /* private mode: lasts for this page */ } };

export function initNotes(started) {
  const box = $("#notes"), bells = $$("[data-notes-toggle]");
  let quiet = read(localStorage, "quiet") === "1", last = Number(read(sessionStorage, "noted")) || 0;

  function show() {
    // An app fills a phone, so a card would lie on top of its Back button.
    if (phone.matches && $("#main").hasAttribute("data-busy")) return box.replaceChildren();
    if (quiet || document.hidden || root.classList.contains("saver") || Date.now() - last < GAP) return;
    write(sessionStorage, "noted", last = Date.now());
    const fact = nextFact(), card = $("#note-card").content.firstElementChild.cloneNode(true);
    let timer;
    const close = () => { clearTimeout(timer); card.remove(); };
    const wait = () => { clearTimeout(timer); timer = setTimeout(close, STAY); };
    $("a", card).href = fact.url;
    for (const k of ["kind", "title", "text"]) $(`.note-${k}`, card).textContent = fact[k];
    $("a", card).addEventListener("click", close);
    $(".note-close", card).addEventListener("click", close);
    $(".note-off", card).addEventListener("click", () => { set(true); });
    // Someone reading it, or on its buttons, keeps it there.
    for (const t of ["pointerenter", "focusin"]) card.addEventListener(t, () => clearTimeout(timer));
    for (const t of ["pointerleave", "focusout"]) card.addEventListener(t, wait);
    box.replaceChildren(card);
    wait();
  }
  function draw() {
    for (const b of bells) { b.setAttribute("aria-pressed", String(!quiet)); b.title = `Achievement cards are ${quiet ? "off" : "on"}`; }
  }
  function set(value) {
    quiet = value;
    write(localStorage, "quiet", quiet ? "1" : "0");
    draw();
    if (quiet) box.replaceChildren(); else { last = 0; show(); }
  }
  draw();
  for (const b of bells) b.addEventListener("click", () => set(!quiet));
  document.addEventListener("appopen", show);
  started.then(() => setTimeout(show, FIRST));
}
