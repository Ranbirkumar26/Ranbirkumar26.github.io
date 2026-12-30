// Quick search: Spotlight's place in the dark desktop, KRunner's in the light
// one. A dialog holds it, so focus, Escape and the page behind take care of
// themselves. INDEX and STYLE are written in by the build.
/* global INDEX, STYLE */
import { app } from "../apps.mjs";
import { rank } from "../client/rank.js";
import { appTile, file, glyph } from "../templates/icons.mjs";
import { esc, ext } from "../templates/util.mjs";

const box = document.createElement("dialog");
box.className = "find";
box.setAttribute("aria-label", "Search");
box.innerHTML = `<div class="find-bar">${glyph("search")}<input type="text" role="combobox" aria-label="Search this desktop" aria-expanded="true" aria-controls="find-list" aria-autocomplete="list" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="go" placeholder="Search projects, skills and more"></div><div class="find-list" id="find-list" role="listbox" aria-label="Results"></div>`;
document.head.append(Object.assign(document.createElement("style"), { textContent: STYLE }));
document.body.append(box);
const input = box.querySelector("input"), list = box.querySelector(".find-list");
let go, at = 0;

const icon = (e) => (e.app ? appTile(app(e.app)) : e.file ? file(e.file, e.glyph) : `<span class="find-glyph">${glyph(e.glyph)}</span>`);
function row(e, i) {
  const inner = `${icon(e)}<span class="find-name">${esc(e.title)}</span><span class="find-text">${esc(e.text)}</span><span class="find-kind">${e.kind}</span>`;
  const attrs = `id="find-${i}" role="option" tabindex="-1"`;
  if (e.act) return `<button type="button" ${attrs} data-${e.act}>${inner}</button>`;
  // Files and other sites open in their own tab, as they do elsewhere.
  return `<a ${attrs} href="${esc(e.url)}"${e.url.endsWith("/") && e.url.startsWith("/") || e.url.includes("/#") ? "" : ` ${ext}`}>${inner}</a>`;
}
function mark(i) {
  const rows = [...list.children];
  at = (i + rows.length) % rows.length;
  rows.forEach((r, n) => r.setAttribute("aria-selected", n === at));
  input.setAttribute("aria-activedescendant", rows[at].id);
  rows[at].scrollIntoView({ block: "nearest" });
}
function draw() {
  const typed = input.value.trim(), found = rank(typed, INDEX);
  const ask = { title: `Ask: ${typed}`, kind: "Assistant", text: "", act: "ask-this", app: "ask" };
  list.innerHTML = [...found, ...(typed ? [ask] : [])].map(row).join("");
  mark(0);
}
async function askThis(question) {
  await go("/ask/");
  const field = document.querySelector("#ask-input");
  if (!field) return;
  field.value = question;
  field.form.requestSubmit();
}

input.addEventListener("input", draw);
input.addEventListener("keydown", (e) => {
  const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
  if (step) { e.preventDefault(); mark(at + step); }
  // While an input method is composing, Enter belongs to it.
  if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); list.children[at].click(); }
});
list.addEventListener("pointermove", (e) => { const i = [...list.children].indexOf(e.target.closest("[role=option]")); if (i >= 0 && i !== at) mark(i); });
box.addEventListener("click", (e) => {
  if (e.target === box) return box.close(); // the backdrop
  const pick = e.target.closest("[role=option]");
  if (!pick || e.metaKey || e.ctrlKey || e.shiftKey) return;
  // Links and actions carry on up to the desktop, which already handles them.
  box.close();
  if ("askThis" in pick.dataset) askThis(input.value.trim());
});
box.addEventListener("close", () => {
  // What had focus may be gone, such as a button in a menu that has closed.
  if (document.activeElement === document.body) (document.querySelector(".win.is-front") || document.querySelector("#main")).focus({ preventScroll: true });
});

export function open(goTo) {
  go = goTo;
  if (box.open) return input.select();
  input.value = "";
  draw();
  box.showModal();
  input.focus();
}
