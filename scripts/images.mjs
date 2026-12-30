// Redraws assets/share.jpg and the browser and home screen icons. Run it after a
// change to the look (`npm run build && npm run images`) and commit the result.
// The share picture is the real front page, photographed on both desktops, so
// it can't drift from the site.
import { createServer } from "node:http";
import { readFile, writeFile } from "node:fs/promises";
import { extname } from "node:path";
import { chromium } from "playwright-core";
import { dark } from "../src/tokens.mjs";

const root = new URL("../", import.meta.url), dist = new URL("dist/", root), assets = new URL("assets/", root);
const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const server = createServer(async (req, res) => {
  const path = new URL(req.url, "http://x").pathname.slice(1) || "index.html";
  try { res.writeHead(200, { "Content-Type": types[extname(path)] || "application/octet-stream" }).end(await readFile(new URL(path, dist))); } catch { res.writeHead(404).end(); }
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const browser = await chromium.launch({ channel: "chrome" });
const uri = (type, bytes) => `data:${type};base64,${Buffer.from(bytes).toString("base64")}`;

/* Share picture. Shown about 500px wide in most feeds, so the words are large
   and everything too small to read there is left out. */
const W = 1200, H = 630, SPLIT = 830;
const layout = `
  .icons,.readout,.arc,.w-intro,.w-actions,.skip,.notes{display:none!important}
  :root{--wheel:474px!important}
  .stage{inset:0!important;display:block!important}
  .stage .wheel{position:absolute;left:${SPLIT - 237}px;top:calc(${H / 2 - 16}px - var(--top) - 237px);translate:none!important}
  .stage .stands{position:absolute!important;left:${SPLIT}px!important;top:calc(${H / 2 - 16}px - var(--top))!important;translate:-50% -50%!important}
  .welcome{left:64px!important;right:auto!important;top:calc(${H / 2 - 16}px - var(--top))!important;width:520px!important}
  .w-name{font-size:138px!important}
  .w-line{font-size:33px!important;margin-top:26px!important}
  .dock{justify-content:flex-start!important;padding-left:52px;bottom:18px!important}
`;
async function shoot(theme) {
  const page = await browser.newPage({ viewport: { width: W, height: H }, colorScheme: theme, reducedMotion: "reduce" });
  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  await page.addStyleTag({ content: layout });
  // A time of day would only ever be wrong in a still picture.
  await page.evaluate(async () => { for (const c of document.querySelectorAll("[data-clock]")) c.remove(); await document.fonts.ready; });
  const shot = await page.screenshot();
  await page.close();
  return uri("image/png", shot);
}
async function draw(html, width, height = width, options = { omitBackground: true }) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.setContent(`<style>*{margin:0}body{width:${width}px;height:${height}px;overflow:hidden;position:relative}img,svg{position:absolute;inset:0;width:100%;height:100%}</style>${html}`);
  const shot = await page.screenshot(options);
  await page.close();
  return shot;
}
const [night, day] = await Promise.all(["dark", "light"].map(shoot));
await writeFile(new URL("share.jpg", assets), await draw(`<img src="${night}"><img src="${day}" style="clip-path:inset(0 0 0 ${SPLIT}px)">`, W, H, { type: "jpeg", quality: 88 }));

/* Icons. Tabs use the SVG where they can; Safari and search results want the
   .ico, and home screens want squares that fill to the corners. */
const mark = await readFile(new URL("icon.svg", assets), "utf8");
const inner = mark.replace(/^<svg[^>]*>|<\/svg>\s*$/g, "");
const app = (scale) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="${dark.turf}"/><path d="M0 0H20V100H0ZM40 0H60V100H40ZM80 0H100V100H80Z" fill="${dark.mown}"/><g transform="translate(50 50) scale(${scale}) translate(-16 -16)">${inner}</g></svg>`;
await writeFile(new URL("apple-touch-icon.png", assets), await draw(app(2.15), 180));
await writeFile(new URL("icon-192.png", assets), await draw(app(2.15), 192));
await writeFile(new URL("icon-512.png", assets), await draw(app(2.15), 512));

// An .ico is a small index followed by ordinary PNGs.
const sizes = [16, 32, 48], pngs = await Promise.all(sizes.map((s) => draw(mark, s)));
const head = Buffer.alloc(6 + 16 * sizes.length);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(sizes.length, 4);
let at = head.length;
sizes.forEach((s, i) => {
  const o = 6 + 16 * i;
  head.writeUInt8(s, o);
  head.writeUInt8(s, o + 1);
  head.writeUInt16LE(1, o + 4);
  head.writeUInt16LE(32, o + 6);
  head.writeUInt32LE(pngs[i].length, o + 8);
  head.writeUInt32LE(at, o + 12);
  at += pngs[i].length;
});
await writeFile(new URL("favicon.ico", assets), Buffer.concat([head, ...pngs]));
await browser.close();
server.close();
