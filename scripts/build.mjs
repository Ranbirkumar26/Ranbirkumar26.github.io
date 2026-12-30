// Builds dist/ from content/, src/ and assets/. Only what this script writes is
// published, so notes, backend code and unused files can never reach the site.
import { build } from "esbuild";
import { createHash } from "node:crypto";
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { profile } from "../content/profile.mjs";
import { light, dark } from "../src/tokens.mjs";
import { pages, notFound } from "../src/templates/index.mjs";
import { morning, stands } from "../src/wallpapers.mjs";

const root = new URL("../", import.meta.url).pathname;
const dist = `${root}dist/`;
await rm(dist, { recursive: true, force: true });
await mkdir(`${dist}assets/fonts`, { recursive: true });

const vars = (t) => Object.entries(t).map(([k, v]) => `--${k}:${v}`).join(";");

const common = { absWorkingDir: root, bundle: true, minify: true, write: false, target: ["es2021"], format: "esm", platform: "browser", logLevel: "warning" };
const [js, assistant] = await Promise.all([
  build({ ...common, entryPoints: ["src/client/main.js"] }),
  build({ ...common, entryPoints: ["src/assistant-local.js"] }),
]);
const save = async (name, ext, text) => {
  const file = `assets/${name}.${createHash("sha256").update(text).digest("hex").slice(0, 10)}.${ext}`;
  await writeFile(dist + file, text);
  return file;
};

// Each wallpaper is only downloaded by the desktop that uses it.
const wall = { day: await save("morning", "svg", morning()), night: await save("stands", "svg", stands()) };
const tokens = `:root{color-scheme:light;${vars(light)};--wall:url(/${wall.day})}:root[data-theme="dark"]{color-scheme:dark;${vars(dark)};--wall:none;--stands:url(/${wall.night})}`;
const sheets = await Promise.all(["core", "apps", "mac", "plasma", "motion", "phone"].map((f) => readFile(`${root}src/styles/${f}.css`, "utf8")));
const style = await build({ absWorkingDir: root, stdin: { contents: tokens + sheets.join("\n"), loader: "css" }, minify: true, write: false, target: ["chrome111", "safari16", "firefox115"] });

// Runs before first paint, so neither the wrong theme nor the desktop behind the
// startup screen ever flashes. Startup plays once per visit, on the front page only.
const themeScript = `(()=>{let t;try{t=localStorage.getItem("theme")}catch{}if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light";const d=document.documentElement;d.dataset.theme=t;d.classList.add("js");document.querySelector('meta[name="theme-color"]').content=t==="dark"?"${dark.desk}":"${light.desk}";try{if(location.pathname==="/"&&!location.hash&&!sessionStorage.getItem("booted")&&!matchMedia("(prefers-reduced-motion:reduce)").matches&&!(history.state&&history.state.wins&&history.state.wins.length))d.classList.add("boot");sessionStorage.setItem("booted","1")}catch{}})()`;
const assets = {
  css: await save("site", "css", style.outputFiles[0].text),
  js: await save("site", "js", js.outputFiles[0].text),
  assistant: await save("assistant", "js", assistant.outputFiles[0].text),
  themeScript, themeColor: light.desk,
  themeHash: `sha256-${createHash("sha256").update(themeScript).digest("base64")}`,
};

const site = pages(assets);
for (const page of site) {
  await mkdir(dist + page.path.slice(1), { recursive: true });
  await writeFile(`${dist}${page.path.slice(1)}index.html`, page.html);
}
await writeFile(`${dist}404.html`, notFound(assets));

const publish = ["Ranbir_Kumar_Resume.pdf", "certs", "craveconnect-app.webp", "docqa-app.webp", "ranbir-workshop.webp", "og.png", "icon.svg"];
await Promise.all([
  ...publish.map((f) => cp(`${root}assets/${f}`, `${dist}assets/${f}`, { recursive: true })),
  cp(`${root}src/fonts`, `${dist}assets/fonts`, { recursive: true }),
  cp(`${root}status.json`, `${dist}status.json`),
]);
const urls = site.filter((page) => !page.noindex).map((page) => page.path.slice(1));
await writeFile(`${dist}sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${profile.site}${u}</loc></url>`).join("\n")}\n</urlset>\n`);
await writeFile(`${dist}robots.txt`, `User-agent: *\nAllow: /\n\nSitemap: ${profile.site}sitemap.xml\n`);
console.log(`Built ${site.length + 1} pages. JS ${(js.outputFiles[0].contents.length / 1024).toFixed(1)} KB, CSS ${(style.outputFiles[0].contents.length / 1024).toFixed(1)} KB, assistant (on demand) ${(assistant.outputFiles[0].contents.length / 1024).toFixed(1)} KB`);
