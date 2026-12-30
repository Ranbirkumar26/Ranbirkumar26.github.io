// Shared by the browser tests: serves dist/ and drives it in a real Chrome,
// the one already on the machine (and on GitHub's runners).
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname } from "node:path";
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const dist = new URL("../dist/", import.meta.url);
const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".json": "application/json" };
let browser, server;
export let base;

before(async () => {
  server = createServer(async (req, res) => {
    const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
    try {
      const body = await readFile(new URL(`.${path.endsWith("/") ? `${path}index.html` : path}`, dist));
      res.writeHead(200, { "Content-Type": types[extname(path)] || (path.endsWith("/") ? "text/html" : "application/octet-stream") }).end(body);
    } catch { res.writeHead(404).end(); }
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  base = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch({ channel: "chrome" });
});
after(async () => { await browser?.close(); server?.close(); });

// clock: the test drives time itself. notes: leaves achievement cards on, which
// other tests don't want sliding over what they click. init: runs in every page first.
export async function open(path, theme, { clock, notes, init, ...options } = {}) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: theme, reducedMotion: "reduce", ...options });
  // The live backend and status file are other tests' business.
  await context.route((url) => url.origin !== base, (route) => route.abort());
  const page = await context.newPage();
  if (!notes) await page.addInitScript(() => { if (!localStorage.getItem("quiet")) localStorage.setItem("quiet", "1"); });
  if (init) await page.addInitScript(init);
  if (clock) await page.clock.install();
  page.errors = [];
  page.on("pageerror", (e) => page.errors.push(e.message));
  await page.goto(base + path);
  return page;
}
// Runs a test once per desktop, and fails it on any script error.
export const each = (name, run) => { for (const theme of ["dark", "light"]) test(`${theme}: ${name}`, async () => { const pages = []; await run(theme, async (...a) => { const p = await open(...a); pages.push(p); return p; }); for (const p of pages) { assert.deepEqual(p.errors, []); await p.context().close(); } }); };
// [data-win]: a window that is still loading has the shape but no name yet.
export const frontId = (page) => page.locator(".win[data-win]").getAttribute("data-win");
