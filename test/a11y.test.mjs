// What the automatic checkers can't see: keyboard focus that is always visible
// and on screen, Windows high contrast mode, and 400% zoom.
import { describe } from "node:test";
import assert from "node:assert/strict";
import { each, frontId } from "./browser.mjs";

const system = (page, theme) => page.locator(theme === "dark" ? ".menu-ball > summary" : ".launcher > summary");
const focused = (page) => page.evaluate(() => {
  const e = document.activeElement;
  if (e === document.body || e.dataset.seen) return null;
  e.dataset.seen = 1;
  const r = e.getBoundingClientRect(), s = getComputedStyle(e);
  const hit = document.elementFromPoint(r.x + r.width / 2, r.y + Math.min(r.height / 2, 300));
  return {
    name: (e.getAttribute("aria-label") || e.textContent.trim() || e.id).slice(0, 40),
    visible: r.width > 1 && r.x >= 0 && r.right <= innerWidth + 1 && r.y >= 0 && r.y < innerHeight && (e.contains(hit) || Boolean(hit?.contains(e))),
    ring: s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0,
  };
});

describe("accessibility", { concurrency: 2 }, () => {
  each("Tab reaches everything, always with a visible ring on something visible", async (theme, go) => {
    for (const [path, least] of [["/", 14], ["/contact/", 24], ["/work/iora-docqa/", 20]]) {
      const page = await go(path, theme);
      let stops = 0;
      for (let i = 0; i < 80; i++) {
        await page.keyboard.press("Tab");
        const at = await focused(page);
        if (!at) break;
        stops++;
        assert.ok(at.visible, `${path}: "${at.name}" can be seen`);
        assert.ok(at.ring, `${path}: "${at.name}" shows it has focus`);
      }
      assert.ok(stops >= least, `${path}: ${stops} stops`);
    }
  });

  each("a whole visit works from the keyboard", async (theme, go) => {
    const page = await go("/", theme);
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter"); // skip link
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter"); // See the work
    await page.locator('.win[data-win="projects"]').waitFor();
    await page.locator('.win a[href="/work/iora-docqa/"]').focus();
    await page.keyboard.press("Enter");
    await page.locator('.win[data-win="work-iora-docqa"].is-front').waitFor();
    await page.locator(".win.is-front [role=tab]").first().focus();
    await page.keyboard.press("ArrowRight");
    assert.equal(await page.locator(".win.is-front [role=tab]").nth(1).getAttribute("aria-selected"), "true");
    await page.locator(".win.is-front .close").focus();
    await page.keyboard.press("Enter");
    assert.equal(await page.evaluate(() => document.activeElement.getAttribute("href")), "/work/iora-docqa/", "focus returns to what opened it");
  });

  each("high contrast mode keeps controls, icons, tabs and focus visible", async (theme, go) => {
    const page = await go("/work/iora-docqa/", theme, { forcedColors: "active" });
    const style = (selector, prop) => page.locator(selector).first().evaluate((e, p) => getComputedStyle(e)[p], prop);
    for (const g of await page.locator(".win .ctl .g:visible").all()) assert.equal(await g.evaluate((e) => getComputedStyle(e).opacity), "1", "window buttons are drawn");
    assert.notEqual(await style(theme === "dark" ? ".dock .tile" : ".kick .tile", "backgroundImage"), "none");
    assert.match(await style(".win [role=tab][aria-selected=true]", "textDecorationLine"), /underline/);
    assert.notEqual(await style(".win.is-front", "outlineStyle"), "none");
    await system(page, theme).click();
    await page.keyboard.press("Tab");
    assert.notEqual(await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle), "none", "the menu shows where focus is");
  });

  each("nothing collides at 400% zoom", async (theme, go) => {
    const page = await go("/", theme, { viewport: { width: 320, height: 256 } });
    const boxes = await page.locator(".phone-dock a").evaluateAll((all) => all.map((a) => {
      const parts = [...a.children].map((c) => c.getBoundingClientRect()).filter((r) => r.width);
      return [Math.min(...parts.map((r) => r.left)), Math.max(...parts.map((r) => r.right))];
    }));
    boxes.forEach(([left, right], i) => {
      assert.ok(left >= 0 && right <= 320, `item ${i} is on screen`);
      if (i) assert.ok(left >= boxes[i - 1][1], `item ${i} clears the one before`);
    });
    for (const name of ["Projects", "Experience", "Ask", "Contact"]) assert.equal(await page.locator(".phone-dock").getByRole("link", { name }).count(), 1);
  });

  each("a link with an odd #fragment still opens its window", async (theme, go) => {
    const page = await go("/experience/#2026:intern", theme);
    assert.equal(await frontId(page), "experience");
    assert.equal(await page.locator(".win [role=tab][aria-selected=true]").count(), 1);
    await page.locator(".win .close").click();
    assert.equal(await page.locator(".win:not([inert])").count(), 0);
  });
});
