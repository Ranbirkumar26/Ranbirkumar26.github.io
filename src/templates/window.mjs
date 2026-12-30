import { readFileSync } from "node:fs";
import { transformSync } from "esbuild";
import { esc } from "./util.mjs";
import { glyph } from "./icons.mjs";

export const projectSize = [900, 620];

// Styles only one app needs travel inside its window, so no other page pays.
export const ownStyle = (name) => `<style>${transformSync(readFileSync(new URL(`../styles/${name}.css`, import.meta.url), "utf8"), { loader: "css", minify: true }).code.trim()}</style>`;

// One window. The same markup is a finished page when opened directly and a
// draggable window when the desktop script picks it up. The close button is a
// real link to the desktop, so it works before (or without) any script.
export function win({ id, url, title, size, icon, nav = "", tools = "", side = "", main, cls = "", named = false }) {
  const name = named ? "p" : "h1";
  return `<article class="win" data-win="${id}" data-url="${url}" data-title="${esc(title)}" tabindex="-1" aria-label="${esc(title)}" style="--w:${size[0]}px;--h:${size[1]}px">
<header class="bar"><div class="ctl"><a class="c close" href="/" aria-label="Close ${esc(title)}" data-to="Home">${glyph("close")}${glyph("back", "g on-phone")}</a><button class="c min" type="button" aria-label="Minimise">${glyph("min")}</button><button class="c max" type="button" aria-label="Maximise">${glyph("max", "g on-plasma")}${glyph("plus", "g on-mac")}</button></div><button class="c more" type="button" aria-label="Window menu" aria-haspopup="menu">${glyph("menu")}</button><${name} class="bar-title">${icon}<span>${esc(title)}</span></${name}><a class="c home" href="/" aria-label="Home">${glyph("home")}</a></header>
<div class="tools">${nav}${tools}</div>
<div class="win-body ${cls}">${side ? `<aside class="side">${side}</aside>` : ""}<div class="pane-host" tabindex="0" role="region" aria-label="${esc(title)} content">${main}</div></div>
</article>`;
}

// Tabs and sidebar lists that show one panel at a time. They are plain anchor
// links in the HTML, so with no script every panel is simply on the page.
export const switcher = (label, items, cls = "seg") => `<nav class="${cls}" data-switch aria-label="${esc(label)}">${items.map(([id, html], i) => `<a href="#${id}"${i ? "" : ` class="on"`}>${html}</a>`).join("")}</nav>`;
export const panel = (id, i, html, cls = "") => `<section class="panel-view${i ? "" : " on"}${cls ? ` ${cls}` : ""}" id="${id}">${html}</section>`;
