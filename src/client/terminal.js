// Fetches the Terminal once its window exists. A command typed before it has
// arrived runs as soon as it does.
import { $, terminalUrl } from "./dom.js";
import { go } from "./windows.js";

export function initTerminal(scope = document) {
  const form = $("#term-form", scope);
  if (!form) return;
  form.addEventListener("submit", (e) => { e.preventDefault(); form.dataset.waiting = "1"; });
  import(terminalUrl).then((m) => m.mount(form.closest(".win"), go)).catch(() => {
    $("#term-log").append(Object.assign(document.createElement("p"), { textContent: "The Terminal couldn't load. Check your connection, then reload the page." }));
  });
}
