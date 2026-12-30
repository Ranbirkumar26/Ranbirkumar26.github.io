import { profile } from "../../content/profile.mjs";
import { esc } from "./util.mjs";
import { shell } from "./shell.mjs";

// API_BASE lets a local build talk to a local backend.
const API = process.env.API_BASE || "https://ranbir-portfolio-backend.onrender.com";
const STATUS = "https://raw.githubusercontent.com/Ranbirkumar26/Ranbirkumar26.github.io/master/status.json";

export const homeTitle = "Ranbir Kumar: AI agents and robotics";

export function layout({ title, description, path, window, open, assets, noindex, after = "" }) {
  const url = profile.site.replace(/\/$/, "") + path;
  return `<!doctype html>
<html lang="en" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' '${assets.themeHash}'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; manifest-src 'self'; connect-src 'self' ${API} https://raw.githubusercontent.com; base-uri 'self'; form-action 'self'; object-src 'none'">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${noindex ? `<meta name="robots" content="noindex">` : `<link rel="canonical" href="${url}">`}
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${profile.site}assets/share.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Ranbir Kumar's desktop, half at night and half by day, with the projects drawn as a cricket wagon wheel">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="${assets.themeColor}">
<link rel="icon" href="/favicon.ico" sizes="32x32"><link rel="icon" href="/assets/icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/assets/apple-touch-icon.png"><link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/assets/fonts/sofia-sans-extra-condensed.woff2" as="font" type="font/woff2" crossorigin>
<script>${assets.themeScript}</script>
<link rel="stylesheet" href="/${assets.css}">
<script type="module" src="/${assets.js}"></script>
</head>
<body data-title="${homeTitle}" data-api="${API}" data-status="${STATUS}" data-assistant="/${assets.assistant}" data-search-url="/${assets.search}" data-terminal-url="/${assets.terminal}">
<a class="skip" href="#main">Skip to content</a>
${shell({ window, open })}
${after}</body>
</html>
`;
}
