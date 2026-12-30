// What moves by itself: startup, screensaver, loading and achievement cards.
import { describe } from "node:test";
import assert from "node:assert/strict";
import { awards } from "../content/profile.mjs";
import { projects } from "../content/projects.mjs";
import { base, each, frontId } from "./browser.mjs";

const moving = { reducedMotion: "no-preference" };
// Startup is over in 1.4 seconds, which a busy machine can miss. Held a little
// longer, there is always time to look at it.
const held = { ...moving, init: () => addEventListener("DOMContentLoaded", () => document.head.append(Object.assign(document.createElement("style"), { textContent: ".boot .startup{animation-delay:5s!important}" }))) };
const root = (page, cls) => page.evaluate((c) => document.documentElement.classList.contains(c), cls);
const system = (page, theme) => page.locator(theme === "dark" ? ".menu-ball > summary" : ".launcher > summary");
const startSaver = async (page, theme) => {
  await system(page, theme).click();
  await page.locator("[data-saver]:visible").click();
};

describe("motion", { concurrency: 2 }, () => {
  each("startup plays once, on the front page only", async (theme, go) => {
    const page = await go("/", theme, held);
    await page.locator(".startup").waitFor();
    await page.waitForFunction(() => document.querySelector(".startup p").textContent.length > 10);
    await page.locator(".startup").waitFor({ state: "detached" });
    await page.getByRole("link", { name: "See the work" }).click();
    assert.equal(await frontId(page), "projects");
    await page.goto(`${base}/`);
    assert.equal(await page.locator(".startup:visible").count(), 0);

    const shared = await go("/projects/", theme, moving);
    assert.equal(await shared.locator(".startup:visible").count(), 0);
    const calm = await go("/", theme);
    assert.equal(await calm.locator(".startup:visible").count(), 0);
  });

  each("any key or click skips startup, and Restart plays it again", async (theme, go) => {
    const page = await go("/", theme, { ...held, clock: true });
    await page.locator(".startup").waitFor();
    await page.keyboard.press("Space");
    await page.locator(".startup").waitFor({ state: "detached", timeout: 700 });
    await system(page, theme).click();
    await page.locator("[data-restart]:visible").click();
    await page.locator(".startup").waitFor();
    await page.waitForFunction(() => document.querySelector(".startup p")?.textContent);
    await page.mouse.click(700, 400);
    await page.locator(".startup").waitFor({ state: "detached", timeout: 700 });
    assert.equal(await page.locator(".win").count(), 0, "the skipping click opens nothing");
  });

  each("the screensaver starts when idle and any input ends it", async (theme, go) => {
    const page = await go("/", theme, { ...moving, clock: true });
    await page.keyboard.press("Space");
    await page.mouse.move(300, 300);
    await page.clock.runFor(40000);
    assert.equal(await root(page, "saver"), false, "too early");
    await page.clock.runFor(8000);
    assert.equal(await root(page, "saver"), true, "started");
    const seen = new Set(), name = page.locator(".s-name");
    for (let i = 0; i < 30; i++) { seen.add(await name.textContent()); await page.clock.runFor(4000); }
    for (const x of projects) assert.ok(seen.has(x.name), `${x.name} was played`);
    assert.ok(awards.some((a) => seen.has(a.rank)), "an achievement was shown");
    await page.mouse.move(700, 420);
    await page.mouse.move(760, 460);
    assert.equal(await root(page, "saver"), false, "a move ends it");

    await startSaver(page, theme);
    assert.equal(await root(page, "saver"), true);
    await page.mouse.down(); await page.mouse.up();
    assert.equal(await root(page, "saver"), false, "a click ends it");
    assert.equal(await page.locator(".win").count(), 0, "and opens nothing");
    assert.equal(await page.locator(".shot.on").count(), 1, "the wheel works again");
    assert.equal(await page.locator(".flight").evaluateAll((all) => all.filter((f) => getComputedStyle(f).opacity < 1).length), 0, "with every shot in place");
  });

  each("the screensaver leaves people who are busy alone", async (theme, go) => {
    const reading = await go("/projects/", theme, { ...moving, clock: true });
    await reading.clock.runFor(120000);
    assert.equal(await root(reading, "saver"), false, "a window is open");
    const calm = await go("/", theme, { clock: true });
    await calm.clock.runFor(120000);
    assert.equal(await root(calm, "saver"), false, "reduced motion");
    const writing = await go("/contact/", theme, { ...moving, clock: true });
    await writing.getByLabel("Name").fill("Test Person");
    await writing.locator(".win .min").click();
    await writing.clock.runFor(120000);
    assert.equal(await root(writing, "saver"), false, "a message is half written");
  });

  each("started from the menu, it gives the open window back", async (theme, go) => {
    const page = await go("/skills/", theme);
    await startSaver(page, theme);
    await page.locator(".win").waitFor({ state: "hidden" });
    await page.keyboard.press("a");
    await page.locator(".win").waitFor();
    assert.equal(await frontId(page), "skills");
  });

  each("a slow window shows its shape first, and can be cancelled", async (theme, go) => {
    const page = await go("/", theme);
    let release;
    await page.route("**/research/", async (r) => { await new Promise((done) => { release = done; }); await r.continue(); });
    await page.evaluate(() => { const a = Object.assign(document.createElement("a"), { href: "/research/", id: "slow", textContent: "slow" }); a.style.cssText = "position:fixed;left:50%;top:40px;z-index:99"; document.body.append(a); });
    await page.locator("#slow").click();
    const wait = page.locator(".win.waiting");
    await wait.waitFor();
    assert.match(await wait.textContent(), /Research/);
    const box = await wait.boundingBox();
    await wait.locator(".close").click();
    await wait.waitFor({ state: "detached" });
    release();
    await page.waitForTimeout(200);
    assert.equal(await page.locator(".win").count(), 0, "cancelled");

    await page.route("**/education/", async (r) => { await new Promise((done) => setTimeout(done, 500)); await r.continue(); });
    await page.evaluate(() => { document.querySelector("#slow").href = "/education/"; });
    await page.locator("#slow").click();
    await wait.waitFor();
    await page.locator('[data-win="education"]').waitFor();
    assert.equal(await wait.count(), 0);
    assert.ok(box.width > 700, "the shape is the window's own size");
    assert.equal(new URL(page.url()).pathname, "/education/");
  });

  each("achievement cards arrive politely and open their source", async (theme, go) => {
    const page = await go("/", theme, { clock: true, notes: true });
    const card = page.locator(".card");
    await page.clock.runFor(2000);
    assert.equal(await card.count(), 0, "not straight away");
    await page.clock.runFor(8000);
    const first = await card.textContent();
    await card.getByRole("button", { name: "Close" }).click();
    await card.waitFor({ state: "detached" });
    await page.getByRole("link", { name: "See the work" }).click();
    await page.locator('[data-win="projects"]').waitFor();
    assert.equal(await card.count(), 0, "one was shown less than 90 seconds ago");
    await page.clock.runFor(91000);
    await page.evaluate(() => document.querySelector('a[href="/about/"]').click());
    await card.waitFor();
    assert.notEqual(await card.textContent(), first);
    const url = await card.getByRole("link").getAttribute("href");
    await card.getByRole("link").click();
    await page.waitForURL(`**${url.split("#")[0]}*`);
    await page.locator(".found").waitFor();
    assert.equal(await card.count(), 0);
  });

  each("a project's own note is plain text, not a card", async (theme, go) => {
    const page = await go("/work/iora-docqa/", theme);
    assert.deepEqual(await page.locator(".win .note").evaluate((n) => { const c = getComputedStyle(n); return [c.borderTopWidth, c.boxShadow, c.backgroundColor]; }), ["0px", "none", "rgba(0, 0, 0, 0)"]);
  });

  each("cards can be turned off, and back on", async (theme, go) => {
    const page = await go("/", theme, { clock: true, notes: true });
    await page.clock.runFor(10000);
    await page.locator(".card").getByRole("button", { name: "Turn off" }).click();
    const bell = page.locator("[data-notes-toggle]:visible");
    assert.equal(await bell.getAttribute("aria-pressed"), "false");
    await page.reload();
    await page.clock.runFor(100000);
    assert.equal(await page.locator(".card").count(), 0);
    await bell.click();
    await page.locator(".card").waitFor();
    assert.equal(await bell.getAttribute("aria-pressed"), "true");
  });

  for (const [width, height] of [[1440, 900], [1280, 680], [1024, 768]]) each(`a card covers no button or icon at ${width} by ${height}`, async (theme, go) => {
    const page = await go("/", theme, { clock: true, notes: true, viewport: { width, height } });
    await page.evaluate(() => { const w = JSON.parse(document.querySelector("#os-data").textContent).facts; localStorage.setItem("facts", JSON.stringify(w.filter((f) => f.url !== "/research/#terrain").map((f) => f.url))); });
    await page.clock.runFor(8000);
    const card = await page.locator(".card").boundingBox();
    for (const el of await page.locator(".w-actions .btn, .icon, .dock-bar:visible, .panel:visible").all()) {
      const b = await el.boundingBox();
      const apart = b.x >= card.x + card.width || b.x + b.width <= card.x || b.y >= card.y + card.height || b.y + b.height <= card.y;
      assert.ok(apart, `${await el.textContent()} is covered`);
    }
  });
});
