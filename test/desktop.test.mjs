// Drives the built site in a real browser, in both desktops. Uses the Chrome
// already on the machine (and on GitHub's runners), so nothing is downloaded.
import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname } from "node:path";
import { chromium } from "playwright-core";

const dist = new URL("../dist/", import.meta.url);
const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".json": "application/json" };
let browser, server, base;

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

async function open(path, theme, options = {}) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: theme, reducedMotion: "reduce", ...options });
  // The live backend and status file are other tests' business.
  await context.route((url) => url.origin !== base, (route) => route.abort());
  const page = await context.newPage();
  page.errors = [];
  page.on("pageerror", (e) => page.errors.push(e.message));
  await page.goto(base + path);
  return page;
}
const each = (name, run) => { for (const theme of ["dark", "light"]) test(`${theme}: ${name}`, async () => { const pages = []; await run(theme, async (...a) => { const p = await open(...a); pages.push(p); return p; }); for (const p of pages) { assert.deepEqual(p.errors, []); await p.context().close(); } }); };
const frontId = (page) => page.locator(".win").getAttribute("data-win");

// Each test has its own browser profile, so two can run at once; more
// than that starves slower machines and makes clicks time out.
describe("desktop", { concurrency: 2 }, () => {
  each("the first screen offers the work and the resume", async (theme, go) => {
    const page = await go("/", theme);
    assert.equal(await page.locator(".win").count(), 0);
    await page.getByRole("link", { name: "Resume", exact: true }).click({ trial: true, timeout: 10000 });
    await page.getByRole("link", { name: "See the work" }).click({ timeout: 10000 });
    await page.waitForURL("**/projects/");
    assert.equal(await frontId(page), "projects");
  });

  each("each desktop shows only its own furniture", async (theme, go) => {
    const page = await go("/projects/", theme);
    const dark = theme === "dark";
    for (const s of [".menubar", ".dock"]) assert.equal(await page.locator(s).isVisible(), dark, s);
    assert.equal(await page.locator(".panel").isVisible(), !dark);
  });

  each("switching desktops keeps the window and is remembered", async (theme, go) => {
    const page = await go("/skills/", theme);
    const other = theme === "dark" ? "light" : "dark";
    await page.locator("[data-theme-toggle][aria-label]:visible").click();
    await page.waitForFunction((t) => document.documentElement.dataset.theme === t, other);
    assert.equal(await frontId(page), "skills");
    await page.goto(`${base}/`);
    assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), other);
  });

  each("menus open every app and close with Escape", async (theme, go) => {
    const page = await go("/", theme);
    const menu = theme === "dark" ? page.locator(".menu", { hasText: "Go" }).first() : page.locator(".launcher");
    const summary = theme === "dark" ? page.getByText("Go", { exact: true }) : page.locator(".launcher > summary");
    await summary.click();
    assert.equal(await menu.evaluate((d) => d.open) || await summary.evaluate((s) => s.parentElement.open), true);
    await page.keyboard.press("Escape");
    assert.equal(await summary.evaluate((s) => s.parentElement.open), false);
    await summary.click();
    await summary.locator("xpath=..").getByRole("link", { name: "Contact" }).click();
    await page.waitForURL("**/contact/");
  });

  each("tabs show one panel, by mouse, keyboard and link", async (theme, go) => {
    const page = await go("/work/rover-abhimanyu/", theme);
    const shown = () => page.locator(".panel-view:visible").count();
    assert.equal(await shown(), 1);
    await page.getByRole("tab", { name: "Story" }).click();
    assert.equal(await shown(), 1);
    await page.keyboard.press("ArrowRight");
    assert.equal(await page.getByRole("tab", { name: "Recognition" }).getAttribute("aria-selected"), "true");
  });

  each("the project folder filters by category", async (theme, go) => {
    const page = await go("/projects/", theme);
    await page.locator('[data-filter] a[data-field="robotics"]').click();
    assert.deepEqual(await page.locator(".file[data-field]:visible .file-name").allTextContents().then((a) => a.slice(0, 2)), ["Rover Abhimanyu", "Annadata"]);
    await page.getByRole("button", { name: "List" }).click();
    assert.equal(await page.locator("#files").getAttribute("data-as"), "list");
  });

  each("old section links land on the right window", async (theme, go) => {
    const page = await go("/#experience", theme);
    await page.waitForURL("**/experience/");
    assert.equal(await frontId(page), "experience");
  });

  each("everything is readable with no script", async (theme, go) => {
    const page = await go("/work/rover-abhimanyu/", theme, { javaScriptEnabled: false });
    const views = page.locator(".panel-view");
    for (let i = 0; i < await views.count(); i++) assert.ok(await views.nth(i).isVisible());
  });

  for (const [width, height] of [[1440, 900], [1280, 680]]) each(`nothing on the desktop collides at ${width} by ${height}`, async (theme, go) => {
    const page = await go("/", theme, { viewport: { width, height } });
    const box = (s) => page.locator(s).boundingBox();
    const [caption, name, icons, bar] = await Promise.all([".readout", ".welcome", ".icons", theme === "dark" ? ".dock-bar" : ".panel"].map(box));
    const labels = await page.locator(".arc text").evaluateAll((all) => { const b = all.map((t) => t.getBoundingClientRect()); return { left: Math.min(...b.map((r) => r.left)), right: Math.max(...b.map((r) => r.right)), bottom: Math.max(...b.map((r) => r.bottom)), top: Math.min(...b.map((r) => r.top)) }; });
    assert.ok(caption.y + caption.height <= bar.y - 4, "caption clears the bar");
    assert.ok(caption.y >= labels.bottom - 2, "caption clears the wheel labels");
    assert.ok(icons.y + icons.height <= bar.y, "icons fit");
    assert.ok(labels.top >= (theme === "dark" ? 30 : 0), "labels fit");
    const clear = theme === "dark" ? labels.left - (name.x + name.width) : name.x - labels.right;
    assert.ok(clear >= 8, `name clears the wheel by ${clear}`);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  });
});
