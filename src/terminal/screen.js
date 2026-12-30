// Draws the Terminal and passes on what a command asks the desktop to do.
// Fetched when the window opens, since it carries the site's text with it.
import { createShell } from "./shell.mjs";

const $ = (s) => document.querySelector(s);

export function mount(win, go) {
  const log = win.querySelector("#term-log"), form = win.querySelector("#term-form"), input = win.querySelector("#term-input"), ps = win.querySelector(".ps"), pane = win.querySelector(".pane-host");
  const intro = [...log.childNodes];
  let shell = createShell(), back = 0, draft = "";

  const prompt = () => `visitor@ranbir ${shell.cwd()} ${document.documentElement.dataset.theme === "dark" ? "%" : "$"} `;
  const draw = () => { ps.textContent = prompt(); pane.scrollTop = pane.scrollHeight; };
  function add(parts, cls) {
    const p = document.createElement("p");
    if (cls) p.className = cls;
    for (const part of [parts].flat()) {
      if (typeof part === "string") { p.append(part); continue; }
      const a = Object.assign(document.createElement("a"), { textContent: part.text, href: part.url });
      if (/^http|\.pdf$/.test(part.url)) Object.assign(a, { target: "_blank", rel: "noopener" });
      p.append(a);
    }
    log.append(p);
  }
  function reset() { log.replaceChildren(...intro); shell = createShell(); }
  function act({ go: url, act: name, value }) {
    if (url && /^http|\.pdf$/.test(url)) window.open(url, "_blank", "noopener");
    else if (url) go(url, input);
    if (name === "theme" && value !== document.documentElement.dataset.theme) $("[data-theme-toggle]").click();
    if (name === "saver") $("[data-saver]").click();
    if (name === "clear") log.replaceChildren();
    if (name === "exit") { win.querySelector(".close").click(); reset(); }
  }
  function enter() {
    const line = input.value;
    add(prompt() + line, "cmd");
    const result = shell.run(line);
    for (const l of result.out) add(l);
    input.value = "";
    back = 0;
    act(result);
    draw();
  }
  function recall(step) {
    const { typed } = shell, to = back + step;
    if (to < 0 || to > typed.length) return;
    if (!back) draft = input.value;
    back = to;
    input.value = back ? typed.at(-back) : draft;
    input.setSelectionRange(input.value.length, input.value.length);
  }

  form.addEventListener("submit", enter);
  input.addEventListener("keydown", (e) => {
    if (e.isComposing) return;
    if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); recall(e.key === "ArrowUp" ? 1 : -1); }
    // On an empty line Tab still moves on, so nobody is trapped in here.
    if (e.key === "Tab" && !e.shiftKey && input.value) {
      e.preventDefault();
      const { line, options } = shell.complete(input.value);
      if (options.length && line === input.value) { add(prompt() + line, "cmd"); add(options.join("  ")); }
      input.value = line;
      draw();
    }
    if (e.ctrlKey && !e.metaKey && e.key === "l") { e.preventDefault(); log.replaceChildren(); }
    if (e.ctrlKey && !e.metaKey && e.key === "c" && input.selectionStart === input.selectionEnd) { e.preventDefault(); add(`${prompt()}${input.value}^C`, "cmd"); input.value = ""; back = 0; draw(); }
  });
  // Clicking anywhere types, unless it was to select text or follow a link.
  pane.addEventListener("click", (e) => { if (!e.target.closest("a") && !String(getSelection())) input.focus({ preventScroll: true }); });
  new MutationObserver(draw).observe(document.documentElement, { attributeFilter: ["data-theme"] });
  draw();
  if (input.value && form.dataset.waiting) enter();
}
