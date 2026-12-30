// Everything around the windows. Both desktops share this HTML; mac.css shows
// the menu bar and dock, plasma.css shows the panel and launcher.
import * as p from "../../content/profile.mjs";
import { apps } from "../apps.mjs";
import { projects } from "../../content/projects.mjs";
import { facts } from "../facts.mjs";
import { esc, ext } from "./util.mjs";
import { ownStyle, projectSize } from "./window.mjs";
import { appTile, ball, file, glyph, iconFor, linkTile } from "./icons.mjs";
import { wheel } from "./wheel.mjs";

const c = p.profile;
const menu = (label, items, cls = "") => `<details class="menu ${cls}" name="menubar"><summary>${label}</summary><div class="menu-list">${items.join("")}</div></details>`;
const item = (href, text, attrs = "") => `<a href="${href}"${attrs ? ` ${attrs}` : ""}>${text}</a>`;
const act = (name, text) => `<button type="button" data-win-act="${name}">${text}</button>`;
const themeButton = (cls) => `<button class="${cls}" type="button" data-theme-toggle aria-label="Switch desktop">${glyph("moon", "g to-dark")}${glyph("sun", "g to-light")}</button>`;
const bell = (cls) => `<button class="${cls} bell" type="button" data-notes-toggle aria-pressed="true" aria-label="Achievement cards">${glyph("bell", "g is-on")}${glyph("bell-off", "g is-off")}</button>`;
const saver = `<button type="button" data-saver>Screensaver</button>`, restart = `<button type="button" data-restart>Restart</button>`;
const search = (cls) => `<button class="${cls}" type="button" data-search aria-label="Search">${glyph("search")}</button>`;
const clock = `<time class="clock" data-clock></time>`;

function menubar(title) {
  return `<header class="menubar" aria-label="Menu bar"><div class="menus">
${menu(`${ball}<span class="sr">Ranbir Kumar</span>`, [item("/about/", "About Ranbir"), item(`/${c.resume}`, "Open resume", ext), `<hr>`, saver, restart, `<button type="button" data-theme-toggle>Switch to the light desktop</button>`], "menu-ball")}
<strong class="front" data-front>${esc(title)}</strong>
${menu("Go", apps.map((a) => item(a.url, `${glyph(a.icon)}${esc(a.name)}`)))}
${menu("Window", [act("min", "Minimise"), act("max", "Maximise"), act("left", "Left half"), act("right", "Right half"), act("close", "Close window"), `<hr>`, act("tidy", "Tidy windows"), item("/", "Show desktop"), `<div class="win-list" data-win-list></div>`])}
${menu("Help", [item("/ask/", "Ask a question"), item("/contact/", "Get in touch"), `<hr>`, item(c.github, `${glyph("github")}GitHub`, ext), item(c.linkedin, `${glyph("linkedin")}LinkedIn`, ext)])}
</div><div class="status">${search("stat")}${bell("stat")}${themeButton("stat")}${clock}</div></header>`;
}

function dock(open) {
  const link = (href, tile, name, attrs) => `<a class="dock-item" href="${href}" ${attrs}>${tile}<span class="dock-name">${name}</span></a>`;
  return `<nav class="dock" aria-label="Dock"><div class="dock-bar">${apps.map((a) => link(a.url, appTile(a), a.name, `data-app="${a.id}"${open === a.id ? ` data-open` : ""}`)).join("")}<span class="dock-rule"></span><span class="dock-shelf" data-shelf></span>${link(c.github, linkTile("github"), "GitHub", ext)}${link(c.linkedin, linkTile("linkedin"), "LinkedIn", ext)}</div></nav>`;
}

function panel(open) {
  const task = open ? `<a class="task on" href="${open.url}" data-task="${open.id}">${open.icon}<span>${esc(open.title)}</span></a>` : "";
  return `<footer class="panel" aria-label="Panel">
<details class="launcher" name="menubar"><summary aria-label="Applications">${ball}</summary><div class="kick"><div class="kick-head">${ball}<p><strong>${esc(c.name)}</strong><span>${esc(c.availability)}</span></p><button type="button" data-search>${glyph("search")}Search</button></div><div class="kick-apps">${apps.map((a) => `<a href="${a.url}">${appTile(a)}<span>${esc(a.name)}</span></a>`).join("")}</div><div class="kick-foot"><a href="${c.github}" ${ext}>${glyph("github")}GitHub</a><a href="${c.linkedin}" ${ext}>${glyph("linkedin")}LinkedIn</a>${saver}${restart}<button type="button" data-theme-toggle>${glyph("moon")}Dark desktop</button></div></div></details>
<nav class="tasks" aria-label="Open windows" data-tasks>${task}</nav>
<div class="tray">${search("tray-item")}${bell("tray-item")}${themeButton("tray-item")}${clock}<a class="show-desk" href="/" aria-label="Show desktop"></a></div></footer>`;
}

function welcome(isHome) {
  const [name, line] = isHome ? ["h1", "p"] : ["p", "p"];
  return `<section class="welcome" aria-label="Welcome"><${name} class="w-name">${esc(c.name)}</${name}><${line} class="w-line">${esc(c.headline)}</${line}><p class="w-intro">${esc(c.intro)}</p><p class="w-actions"><a class="btn" href="/projects/">See the work</a><a class="btn btn-quiet" href="/${c.resume}" ${ext}>Resume</a></p></section>`;
}

const icons = `<nav class="icons" aria-label="Desktop">${apps.filter((a) => a.desktop).map((a) => `<a class="icon" href="${a.url}">${iconFor(a)}<span>${esc(a.name)}</span></a>`).join("")}<a class="icon" href="/${c.resume}" ${ext}>${file("pdf", "page")}<span>Resume.pdf</span></a></nav>`;

// Phones: a home screen in place of the menu bar, icons, dock and panel. The
// Terminal needs a real keyboard, so it is only found through search there.
const phoneDock = ["projects", "experience", "ask", "contact"];
const spot = (href, tile, name, attrs = "") => `<a href="${href}"${attrs}>${tile}<span>${name}</span></a>`;
const homeBar = `<div class="home-bar"><button class="home-find" type="button" data-search>${glyph("search")}Search</button>${bell("home-btn")}${themeButton("home-btn")}</div>`;
const homeApps = `<nav class="home-apps" aria-label="More apps">${apps.filter((a) => a.id !== "terminal" && !phoneDock.includes(a.id)).map((a) => spot(a.url, appTile(a), esc(a.name))).join("")}${spot(`/${c.resume}`, file("pdf", "page"), "Resume", ` ${ext}`)}${spot(c.github, linkTile("github"), "GitHub", ` ${ext}`)}${spot(c.linkedin, linkTile("linkedin"), "LinkedIn", ` ${ext}`)}</nav>`;
const phoneBar = `<nav class="phone-dock" aria-label="Main apps">${phoneDock.map((id) => apps.find((a) => a.id === id)).map((a) => spot(a.url, appTile(a), esc(a.name))).join("")}</nav>`;

// Drawn over the desktop by the scripts; invisible and silent without them.
const startup = `${ownStyle("startup")}<div class="startup" aria-hidden="true"><span class="boot-mark">${ball}</span><i></i><p></p></div>`;
const screensaver = `<div class="saver-view" id="saver" aria-hidden="true"><div class="s-now"><p class="s-kind"></p><p class="s-name"></p><p class="s-line"></p></div><p class="s-foot"><strong>${esc(c.name)}</strong>${clock}</p></div>`;
const noteCard = `<template id="note-card"><article class="card"><a href="/achievements/">${appTile(apps.find((a) => a.id === "achievements"))}<span class="note-words"><strong class="note-kind"></strong><span class="note-title"></span><span class="note-text"></span></span></a><div class="note-acts"><button class="note-close" type="button" aria-label="Close">${glyph("close")}</button><button class="note-off" type="button">Turn off</button></div></article></template>`;
const waiting = `<template id="waiting"><article class="win waiting placed is-front" aria-busy="true"><header class="bar"><div class="ctl"><a class="c close" href="/" aria-label="Cancel">${glyph("close")}${glyph("back", "g on-phone")}</a></div><p class="bar-title"><span></span></p></header><div class="tools"></div><div class="win-body"><div class="pane-host"><i class="load"></i><b></b><b></b><b></b><b></b></div></div></article></template>`;
const data = {
  facts,
  wins: Object.fromEntries([...apps.map((a) => [a.url, [a.name, ...a.size]]), ...projects.map((x) => [`/work/${x.slug}/`, [x.name, ...projectSize]])]),
};
const extras = `${screensaver}<div class="ctx" id="ctx" role="menu" tabindex="-1" hidden></div><div class="notes" id="notes" role="status"></div>${noteCard}${waiting}<script type="application/json" id="os-data">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;

export function shell({ window = "", open }) {
  return `<div class="os">
<div class="wallpaper" aria-hidden="true"></div>
${menubar(open?.title || "Desktop")}
<main class="desk" id="main" tabindex="-1"${window ? " data-busy" : ""}>
${homeBar}
${welcome(!window)}
<div class="stage"><div class="stands" aria-hidden="true"></div>${wheel()}</div>
${icons}
${homeApps}
<div class="windows" id="windows">${window}</div>
</main>
${phoneBar}
${dock(open?.app)}
${panel(open)}
${window ? "" : startup}${extras}
</div>`;
}
