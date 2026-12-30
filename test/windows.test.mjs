// How windows behave, in both desktops.
import { describe } from "node:test";
import assert from "node:assert/strict";
import { base, each } from "./browser.mjs";

const ids = (page) => page.locator(".win:visible").evaluateAll((all) => all.sort((a, b) => a.style.zIndex - b.style.zIndex).map((w) => w.dataset.win));
const path = (page) => new URL(page.url()).pathname;
const win = (page, id) => page.locator(`[data-win="${id}"]`);
const box = async (page, id) => { const b = await win(page, id).boundingBox(); return Object.fromEntries(Object.entries(b).map(([k, v]) => [k, Math.round(v)])); };
const settled = (page, want) => page.waitForFunction((w) => [...document.querySelectorAll(".win")].filter((e) => e.checkVisibility()).sort((a, b) => a.style.zIndex - b.style.zIndex).map((e) => e.dataset.win).join() === w, want.join());
const icon = (page, name) => page.locator(".icon", { hasText: name });
const title = (page, id) => win(page, id).locator(".bar-title");
async function drag(page, from, dx, dy) {
  const b = await from.boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2;
  await page.mouse.move(x, y); await page.mouse.down();
  await page.mouse.move(x + dx / 2, y + dy / 2); await page.mouse.move(x + dx, y + dy);
  await page.mouse.up();
}
// Two windows, opened without leaving the page.
async function two(go, theme) {
  const page = await go("/", theme);
  await page.evaluate(() => { window.samePage = true; });
  await icon(page, "Experience").click(); await settled(page, ["experience"]);
  await icon(page, "Skills").click(); await settled(page, ["experience", "skills"]);
  return page;
}

// Two at a time: more starves slower machines and makes clicks time out.
describe("windows", { concurrency: 2 }, () => {
  each("open in place, one per app, with a matching address", async (theme, go) => {
    const page = await two(go, theme);
    assert.equal(await page.evaluate(() => window.samePage), true);
    assert.equal(path(page), "/skills/");
    assert.equal(await page.title(), "Skills: Ranbir Kumar");
    await win(page, "skills").getByRole("tab", { name: "Backend and data" }).click();
    assert.equal(await win(page, "skills").locator(".panel-view:visible").count(), 1);
    await icon(page, "Experience").click();
    await settled(page, ["skills", "experience"]);
    assert.equal(path(page), "/experience/");
  });

  each("a project opens beside its folder, and the wheel opens one too", async (theme, go) => {
    const page = await go("/projects/", theme);
    await page.locator('.file a[href="/work/logpulse/"]').click();
    await settled(page, ["projects", "work-logpulse"]);
    await win(page, "work-logpulse").locator(".close").click();
    await win(page, "projects").locator(".close").click();
    await settled(page, []);
    const w = await page.locator("#wheel svg").boundingBox();
    await page.mouse.move(w.x + w.width * .7, w.y + w.height * .5);
    await page.mouse.click(w.x + w.width * .7, w.y + w.height * .5);
    await page.waitForURL("**/work/**");
    assert.equal((await ids(page)).length, 1);
  });

  each("closing hands over to the next window, then the desktop", async (theme, go) => {
    const page = await two(go, theme);
    await win(page, "skills").locator(".close").click();
    await settled(page, ["experience"]);
    assert.equal(path(page), "/experience/");
    assert.equal(await page.evaluate(() => document.activeElement.dataset.win), "experience");
    await win(page, "experience").locator(".close").click();
    await settled(page, []);
    assert.equal(path(page), "/");
    assert.equal(await page.locator(".welcome").isVisible(), true);
    assert.match(await page.evaluate(() => document.activeElement.textContent), /Experience/);
  });

  each("Back and Forward step through opening and closing", async (theme, go) => {
    const page = await two(go, theme);
    await page.goBack(); await settled(page, ["experience"]); assert.equal(path(page), "/experience/");
    await page.goBack(); await settled(page, []); assert.equal(path(page), "/");
    await page.goForward(); await settled(page, ["experience"]);
    await page.goForward(); await settled(page, ["experience", "skills"]);
    await win(page, "skills").locator(".close").click(); await settled(page, ["experience"]);
    await page.goBack(); await settled(page, ["experience", "skills"]);
    assert.equal(await page.evaluate(() => window.samePage), true);
  });

  each("minimise, then restore from the dock or taskbar", async (theme, go) => {
    const page = await two(go, theme);
    await win(page, "skills").getByRole("button", { name: "Minimise" }).click();
    await settled(page, ["experience"]);
    assert.equal(path(page), "/experience/");
    await page.locator(theme === "dark" ? '[data-shelf] a[href="/skills/"]' : '[data-tasks] a[href="/skills/"]').click();
    await settled(page, ["experience", "skills"]);
    if (theme === "light") { await page.locator('[data-tasks] a[href="/skills/"]').click(); await settled(page, ["experience"]); }
  });

  each("maximise fills the desk and restores the same spot", async (theme, go) => {
    const page = await go("/skills/", theme);
    const was = await box(page, "skills"), desk = await page.locator("#main").boundingBox();
    await page.getByRole("button", { name: "Maximise" }).last().click();
    const full = await box(page, "skills");
    assert.deepEqual([full.width, full.height], [Math.round(desk.width), Math.round(desk.height)]);
    await win(page, "skills").getByRole("button", { name: "Restore" }).click();
    assert.deepEqual(await box(page, "skills"), was);
    await title(page, "skills").dblclick();
    assert.equal((await box(page, "skills")).width, full.width);
  });

  each("drag by the title bar, never off the desk", async (theme, go) => {
    const page = await go("/education/", theme);
    const was = await box(page, "education");
    await drag(page, title(page, "education"), 120, 60);
    assert.deepEqual(await box(page, "education"), { ...was, x: was.x + 120, y: was.y + 60 });
    await drag(page, title(page, "education"), 0, -880);
    assert.ok((await box(page, "education")).y >= (theme === "dark" ? 30 : 0));
  });

  each("resize from a corner", async (theme, go) => {
    const page = await go("/education/", theme);
    const was = await box(page, "education");
    await drag(page, win(page, "education").locator('[data-dir="se"]'), 90, 70);
    assert.deepEqual(await box(page, "education"), { ...was, width: was.width + 90, height: was.height + 70 });
  });

  each("a reload keeps windows, order and positions", async (theme, go) => {
    const page = await two(go, theme);
    await drag(page, title(page, "skills"), 80, 40);
    await page.locator('.icon[href="/achievements/"]').click();
    await settled(page, ["experience", "skills", "achievements"]);
    await win(page, "achievements").getByRole("button", { name: "Minimise" }).click();
    const was = await box(page, "skills");
    await page.reload();
    await settled(page, ["experience", "skills"]);
    assert.deepEqual(await box(page, "skills"), was);
    assert.equal(await win(page, "achievements").count(), 1);
    await page.goBack(); await settled(page, ["experience", "skills"]);
  });

  each("a smaller browser pulls windows back in", async (theme, go) => {
    const page = await go("/education/", theme);
    await drag(page, title(page, "education"), 300, 100);
    await page.setViewportSize({ width: 1000, height: 700 });
    await page.waitForFunction(() => { const b = document.querySelector(".win").getBoundingClientRect(); return b.left >= 0 && b.right <= 1000 && b.bottom <= 700; });
  });

  each("show desktop, and typed text survives closing", async (theme, go) => {
    const page = await go("/contact/", theme);
    await page.locator("#contact-form [name=message]").fill("Half a thought");
    if (theme === "dark") { await page.getByText("Window", { exact: true }).click(); await page.getByRole("link", { name: "Show desktop" }).first().click(); } else await page.locator(".show-desk").click();
    await settled(page, []);
    assert.equal(path(page), "/");
    if (theme === "light") await page.locator(".show-desk").click(); else await page.locator('.dock a[data-app="contact"]').click();
    await settled(page, ["contact"]);
    await win(page, "contact").locator(".close").click(); await settled(page, []);
    await page.goBack(); await settled(page, ["contact"]);
    assert.equal(await page.locator("#contact-form [name=message]").inputValue(), "Half a thought");
  });

  each("modified clicks and outside links are left to the browser", async (theme, go) => {
    const page = await go("/", theme);
    const [tab] = await Promise.all([page.context().waitForEvent("page"), icon(page, "Skills").click({ modifiers: ["ControlOrMeta"] })]);
    await tab.waitForURL(`${base}/skills/`);
    assert.deepEqual(await ids(page), []);
  });
});
