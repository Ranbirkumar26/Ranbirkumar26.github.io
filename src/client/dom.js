export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const { api, status: statusUrl, assistant: assistantUrl } = document.body.dataset;
export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
// Written by the build: achievements, and each window's title and size.
export const os = JSON.parse($("#os-data").textContent);
