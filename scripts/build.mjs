// Builds dist/ from content/, src/ and assets/. Only what this script writes is
// published, so notes, backend code and unused files can never reach the site.
import { build } from "esbuild";
import { createHash } from "node:crypto";
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { projects } from "../content/projects.mjs";
import { profile } from "../content/profile.mjs";
import { light, dark } from "../src/tokens.mjs";
import { home, notFound, projectPage } from "../src/templates.mjs";

const root = new URL("../", import.meta.url).pathname;
const dist = `${root}dist/`;
await rm(dist, { recursive: true, force: true });
await mkdir(`${dist}assets/fonts`, { recursive: true });

const vars = (t) => Object.entries(t).map(([k, v]) => `--${k}:${v}`).join(";");
const tokens = `:root{color-scheme:light;${vars(light)}}:root[data-theme="dark"]{color-scheme:dark;${vars(dark)}}@media(prefers-color-scheme:dark){:root:not([data-theme]){color-scheme:dark;${vars(dark)}}}`;
const css = await readFile(`${root}src/styles.css`, "utf8");

const common = { absWorkingDir: root, bundle: true, minify: true, write: false, target: ["es2021"], format: "esm", platform: "browser", logLevel: "warning" };
const [js, assistant, style] = await Promise.all([
  build({ ...common, entryPoints: ["src/app.js"] }),
  build({ ...common, entryPoints: ["src/assistant-local.js"] }),
  build({ absWorkingDir: root, stdin: { contents: tokens + css, loader: "css" }, minify: true, write: false }),
]);
const save = async (name, ext, text) => {
  const file = `assets/${name}.${createHash("sha256").update(text).digest("hex").slice(0, 10)}.${ext}`;
  await writeFile(dist + file, text);
  return file;
};

// Runs before first paint so the chosen theme never flashes.
const themeScript = `(()=>{let t;try{t=localStorage.getItem("theme")}catch{}if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light";document.documentElement.dataset.theme=t;document.querySelector('meta[name="theme-color"]').content=t==="dark"?"${dark.bg}":"${light.bg}"})()`;
const assets = {
  css: await save("site", "css", style.outputFiles[0].text),
  js: await save("site", "js", js.outputFiles[0].text),
  assistant: await save("assistant", "js", assistant.outputFiles[0].text),
  themeScript, themeColor: light.bg,
  themeHash: `sha256-${createHash("sha256").update(themeScript).digest("base64")}`,
};

const xp = JSON.parse(await readFile(`${root}content/experience.json`, "utf8"));
await writeFile(`${dist}index.html`, home(assets, xp));
await writeFile(`${dist}404.html`, notFound(assets));
for (const [i, x] of projects.entries()) {
  await mkdir(`${dist}work/${x.slug}`, { recursive: true });
  await writeFile(`${dist}work/${x.slug}/index.html`, projectPage(x, i, assets));
}

const publish = ["Ranbir_Kumar_Resume.pdf", "certs", "craveconnect-app.webp", "docqa-app.webp", "ranbir-workshop.webp", "og.png", "icon.svg"];
await Promise.all([
  ...publish.map((f) => cp(`${root}assets/${f}`, `${dist}assets/${f}`, { recursive: true })),
  cp(`${root}src/fonts`, `${dist}assets/fonts`, { recursive: true }),
  cp(`${root}status.json`, `${dist}status.json`),
]);
const urls = ["", ...projects.map((x) => `work/${x.slug}/`)];
await writeFile(`${dist}sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${profile.site}${u}</loc></url>`).join("\n")}\n</urlset>\n`);
await writeFile(`${dist}robots.txt`, `User-agent: *\nAllow: /\n\nSitemap: ${profile.site}sitemap.xml\n`);
console.log(`Built ${urls.length} pages. JS ${(js.outputFiles[0].contents.length / 1024).toFixed(1)} KB, CSS ${(style.outputFiles[0].contents.length / 1024).toFixed(1)} KB, assistant (on demand) ${(assistant.outputFiles[0].contents.length / 1024).toFixed(1)} KB`);
