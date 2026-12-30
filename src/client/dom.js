export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const { api, status: statusUrl, assistant: assistantUrl, searchUrl, terminalUrl } = document.body.dataset;
export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
// The same condition as phone.css: upright phones, and phones on their side.
export const phone = matchMedia("(max-width:760px),(max-height:460px) and (max-width:960px)");
// Written by the build: achievements, and each window's title and size.
export const os = JSON.parse($("#os-data").textContent);
// Arrow keys, Home and End inside an open menu.
export function rove(e, items) {
  const at = items.indexOf(document.activeElement), end = items.length - 1;
  const to = { ArrowDown: at < end ? at + 1 : 0, ArrowUp: at > 0 ? at - 1 : end, Home: 0, End: end }[e.key];
  if (to === undefined) return;
  e.preventDefault();
  items[to]?.focus();
}
