// Snapping, right-click menus, quick search and the Terminal, in both desktops.
import { describe } from "node:test";
import assert from "node:assert/strict";
import { base, each } from "./browser.mjs";

const win = (page, id) => page.locator(`[data-win="${id}"]`);
const path = (page) => new URL(page.url()).pathname;
const visible = (page, want) => page.waitForFunction((w) => [...document.querySelectorAll(".win")].filter((e) => e.checkVisibility()).map((e) => e.dataset.win).sort().join() === w, [...want].sort().join());
const round = (b) => Object.fromEntries(Object.entries(b).map(([k, v]) => [k, Math.round(v)]));
const box = async (page, id) => round(await win(page, id).boundingBox());
const desk = async (page) => round(await page.locator("#main").boundingBox());
const mod = "ControlOrMeta";
// Holds the title bar and stops at a point, so the preview can be looked at.
async function pull(page, id, x, y) {
  const b = await win(page, id).locator(".bar-title").boundingBox();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down();
  await page.mouse.move(700, 300); await page.mouse.move(x, y);
}
const menu = (page) => page.getByRole("menu");
const choose = (page, name) => menu(page).getByRole("menuitem", { name, exact: true }).click();

describe("extras", { concurrency: 2 }, () => {
  each("dragging to an edge previews and fills half, and pulling away gives the size back", async (theme, go) => {
    const page = await go("/education/", theme), was = await box(page, "education"), d = await desk(page);
    await pull(page, "education", 1, 400);
    assert.deepEqual(round(await page.locator(".ghost").boundingBox()), { x: 0, y: d.y, width: 720, height: d.height });
    await page.mouse.up();
    assert.equal(await page.locator(".ghost").count(), 0);
    assert.deepEqual(await box(page, "education"), { x: 0, y: d.y, width: 720, height: d.height });
    await page.setViewportSize({ width: 1200, height: 800 });
    await page.waitForFunction(() => document.querySelector(".win").offsetWidth === 600);
    await page.reload();
    await visible(page, ["education"]);
    assert.equal((await box(page, "education")).width, 600);
    await pull(page, "education", 640, 420); await page.mouse.up();
    const now = await box(page, "education");
    assert.deepEqual([now.width, now.height], [was.width, was.height]);
  });

  each("the right edge takes the other half and the top takes everything", async (theme, go) => {
    const page = await go("/education/", theme), d = await desk(page);
    await pull(page, "education", 1439, 400); await page.mouse.up();
    assert.equal((await box(page, "education")).x, 720);
    await pull(page, "education", 700, d.y + 1); await page.mouse.up();
    assert.equal((await box(page, "education")).width, 1440);
    await win(page, "education").getByRole("button", { name: "Restore" }).click();
    assert.ok((await box(page, "education")).width < 1440);
  });

  each("leaving the edge before letting go does not snap", async (theme, go) => {
    const page = await go("/education/", theme), was = await box(page, "education");
    await pull(page, "education", 1, 400); await page.mouse.move(600, 400);
    assert.equal(await page.locator(".ghost").count(), 0);
    await page.mouse.up();
    assert.equal((await box(page, "education")).width, was.width);
  });

  each("a title bar's menu snaps, copies and closes", async (theme, go) => {
    const page = await go("/skills/", theme, { permissions: ["clipboard-read", "clipboard-write"] });
    const bar = win(page, "skills").locator(".bar-title");
    await bar.click({ button: "right" }); await choose(page, "Left half");
    assert.equal((await box(page, "skills")).width, 720);
    await bar.click({ button: "right" }); await choose(page, "Copy link");
    await page.waitForFunction(async (u) => await navigator.clipboard.readText() === u, `${base}/skills/`);
    await menu(page).waitFor({ state: "hidden" });
    await bar.click({ button: "right" }); await choose(page, "Close");
    await visible(page, []);
  });

  each("snapping works by keyboard alone", async (theme, go) => {
    const page = await go("/skills/", theme);
    if (theme === "dark") {
      await page.getByText("Window", { exact: true }).focus(); await page.keyboard.press("Enter");
      await page.getByRole("button", { name: "Right half" }).focus(); await page.keyboard.press("Enter");
    } else {
      await win(page, "skills").getByRole("button", { name: "Window menu" }).focus(); await page.keyboard.press("Enter");
      await menu(page).waitFor();
      assert.equal(await page.evaluate(() => document.activeElement.textContent), "Minimise");
      for (let i = 0; i < 3; i++) await page.keyboard.press("ArrowDown");
      assert.equal(await page.evaluate(() => document.activeElement.textContent), "Right half");
      await page.keyboard.press("Enter");
    }
    assert.equal((await box(page, "skills")).x, 720);
  });

  each("the desktop's menu tidies windows and shows the desktop", async (theme, go) => {
    const page = await go("/", theme);
    for (const id of ["experience", "skills", "achievements"]) { await page.locator(`.icon[href="/${id}/"]`).click(); await win(page, id).waitFor(); }
    const spot = { button: "right", position: { x: theme === "dark" ? 6 : 1430, y: 760 } };
    await page.locator("#main").click(spot); await choose(page, "Tidy windows");
    const d = await desk(page), all = await Promise.all(["experience", "skills", "achievements"].map((id) => box(page, id)));
    assert.equal(all.reduce((n, b) => n + b.width * b.height, 0), d.width * d.height);
    await page.keyboard.press("Shift+Tab");
    await win(page, "achievements").locator(".bar-title").click({ button: "right" }); await choose(page, "Close");
    await win(page, "skills").locator(".bar-title").click({ button: "right" }); await choose(page, "Close");
    await visible(page, ["experience"]);
    await win(page, "experience").locator(".bar-title").click({ button: "right" }); await choose(page, "Right half");
    await page.locator("#main").click({ button: "right", position: { x: 300, y: 700 } }); await choose(page, "Show desktop");
    await visible(page, []);
    await page.locator("#main").click(spot);
    assert.equal(await menu(page).getByRole("menuitem", { name: "Tidy windows" }).isDisabled(), true);
  });

  each("an icon's menu opens it, and menus close with Escape or a click outside", async (theme, go) => {
    const page = await go("/", theme), icon = page.locator('.icon[href="/skills/"]');
    await icon.click({ button: "right" });
    await page.keyboard.press("Escape");
    assert.equal(await menu(page).isVisible(), false);
    assert.equal(await page.evaluate(() => document.activeElement.getAttribute("href")), "/skills/");
    await icon.click({ button: "right" });
    await page.mouse.click(720, 5);
    assert.equal(await menu(page).isVisible(), false);
    await icon.click({ button: "right" }); await choose(page, "Open");
    await visible(page, ["skills"]);
  });

  each("a menu near the corner stays on screen; text and links in windows keep the browser's menu", async (theme, go) => {
    const page = await go("/research/", theme);
    await page.locator(theme === "dark" ? '.dock-item[href="/contact/"]' : '[data-tasks] a').click({ button: "right" });
    const b = await menu(page).boundingBox();
    assert.ok(b.x >= 0 && b.y >= 0 && b.x + b.width <= 1440 && b.y + b.height <= 900);
    await page.keyboard.press("Escape");
    await page.evaluate(() => { addEventListener("contextmenu", (e) => { window.stopped = e.defaultPrevented; }); });
    for (const s of [".shelf h2", ".shelf .see a"]) {
      await win(page, "research").locator(s).first().click({ button: "right" });
      assert.equal(await page.evaluate(() => window.stopped), false, s);
      assert.equal(await menu(page).isVisible(), false);
    }
  });

  each("quick search opens from the keyboard and goes to the top result", async (theme, go) => {
    const page = await go("/", theme);
    await page.keyboard.press(`${mod}+k`);
    const input = page.getByRole("combobox");
    await input.waitFor();
    assert.ok(await page.getByRole("option").count() >= 4);
    await input.fill("logpulse");
    assert.equal(await page.locator('[role="option"][aria-selected="true"]').getAttribute("href"), "/work/logpulse/");
    await page.keyboard.press("Enter");
    await visible(page, ["work-logpulse"]);
    assert.equal(await input.isVisible(), false);
    assert.equal(path(page), "/work/logpulse/");
    assert.equal(await page.evaluate(() => document.activeElement.dataset.win), "work-logpulse");
  });

  each("search by mouse, arrows, and to one skill inside its tab", async (theme, go) => {
    const page = await go("/", theme);
    await page.locator("[data-search]:visible").first().click();
    await page.getByRole("combobox").fill("docker");
    const active = () => page.getByRole("combobox").getAttribute("aria-activedescendant");
    const first = await active();
    await page.keyboard.press("ArrowDown"); assert.notEqual(await active(), first);
    await page.keyboard.press("ArrowUp"); assert.equal(await active(), first);
    await page.getByRole("option", { name: /^Docker/ }).click();
    await visible(page, ["skills"]);
    assert.equal(await page.locator('[data-skill="Docker"]').isVisible(), true);
    assert.equal(await page.locator('[data-skill="Docker"] details').evaluate((d) => d.open), true);
  });

  each("search runs actions, closes with Escape, and hands questions to Ask", async (theme, go) => {
    const page = await go("/", theme), other = theme === "dark" ? "light" : "dark";
    await page.locator(".icon").first().focus();
    await page.keyboard.press(`${mod}+k`); await page.getByRole("combobox").waitFor();
    await page.keyboard.press("Escape");
    assert.equal(await page.getByRole("combobox").isVisible(), false);
    assert.equal(await page.evaluate(() => document.activeElement.className), "icon");
    await page.keyboard.press(`${mod}+k`); await page.getByRole("combobox").fill("switch"); await page.keyboard.press("Enter");
    await page.waitForFunction((t) => document.documentElement.dataset.theme === t, other);
    await page.keyboard.press(`${mod}+k`); await page.getByRole("combobox").fill("what is his cgpa exactly"); await page.keyboard.press("Enter");
    await visible(page, ["ask"]);
    await page.locator("#ask-log .it:not(.wait)").waitFor();
    assert.match(await page.locator("#ask-log .it").textContent(), /8\.28/);
  });

  each("the Terminal answers, completes and remembers", async (theme, go) => {
    const page = await go("/", theme);
    await page.locator(theme === "dark" ? '.dock a[href="/terminal/"]' : ".launcher > summary").click();
    if (theme === "light") await page.locator('.kick a[href="/terminal/"]').click();
    await visible(page, ["terminal"]);
    const line = page.locator("#term-input"), log = page.locator("#term-log");
    assert.equal(await line.evaluate((e) => e === document.activeElement), true);
    await page.keyboard.type("cd pro"); await page.keyboard.press("Tab");
    await page.waitForFunction(() => document.querySelector("#term-input").value === "cd projects/");
    await page.keyboard.press("Enter");
    await page.keyboard.type("cat logp"); await page.keyboard.press("Tab"); await page.keyboard.press("Enter");
    await log.getByText("31 of 31 golden-set questions pass").waitFor();
    assert.match(await page.locator(".term-line .ps").textContent(), /~\/projects/);
    await page.keyboard.press("ArrowUp"); assert.equal(await line.inputValue(), "cat logpulse.txt");
    await page.keyboard.press("ArrowUp"); assert.equal(await line.inputValue(), "cd projects/");
    await page.keyboard.press("ArrowDown"); await page.keyboard.press("ArrowDown"); assert.equal(await line.inputValue(), "");
    await page.keyboard.type("echo <img src=x onerror=alert(1)>"); await page.keyboard.press("Enter");
    assert.equal(await log.locator("img").count(), 0);
    await page.keyboard.type("clear"); await page.keyboard.press("Enter");
    assert.equal((await log.textContent()).trim(), "");
  });

  each("Terminal commands move the desktop, and Tab can still leave", async (theme, go) => {
    const page = await go("/terminal/", theme), other = theme === "dark" ? "light" : "dark";
    const line = page.locator("#term-input");
    await line.focus(); await page.keyboard.press("Tab");
    assert.equal(await line.evaluate((e) => e === document.activeElement), false);
    const type = async (s) => { await line.fill(s); await line.press("Enter"); };
    await type(`theme ${other}`);
    await page.waitForFunction((t) => document.documentElement.dataset.theme === t, other);
    await type("ls");
    await page.locator("#term-log a", { hasText: "projects/" }).click();
    await visible(page, ["terminal", "projects"]);
    await type("open logpulse");
    await visible(page, ["terminal", "projects", "work-logpulse"]);
    await type("exit");
    await visible(page, ["projects", "work-logpulse"]);
  });

  each("extras stay out of the way without script, and off the first load", async (theme, go) => {
    const off = await go("/terminal/", theme, { javaScriptEnabled: false });
    assert.equal(await off.locator(":is([data-search],[data-saver],[data-theme-toggle],.bell,.more):visible").count(), 0);
    assert.equal(await off.locator("#term-input").isVisible(), false);
    const page = await go("/", theme);
    const loaded = await page.evaluate(() => performance.getEntriesByType("resource").map((r) => r.name).join());
    assert.doesNotMatch(loaded, /assets\/(search|terminal|assistant)/);
  });
});
