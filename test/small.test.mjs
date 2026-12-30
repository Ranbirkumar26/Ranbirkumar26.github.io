// Phones and tablets: the home screen, full-screen apps, and touch.
import { describe } from "node:test";
import assert from "node:assert/strict";
import { apps } from "../src/apps.mjs";
import { projects } from "../content/projects.mjs";
import { base, each } from "./browser.mjs";

const touch = (width, height) => ({ viewport: { width, height }, isMobile: true, hasTouch: true });
const phone = touch(375, 700), pages = ["/", ...apps.map((a) => a.url), ...projects.map((x) => `/work/${x.slug}/`)];
const path = (page) => new URL(page.url()).pathname;
const top = (page, id) => page.waitForFunction((w) => (document.querySelector(".win.is-front:not([hidden])")?.dataset.win || "") === w && !document.querySelector(".win[inert]:not([hidden])"), id);
const back = (page) => page.locator(".win.is-front .close");
const size = (page) => page.evaluate(() => [innerWidth, innerHeight]);
const rect = async (page, s) => { const b = await page.locator(s).boundingBox(); return [b.x, b.y, b.width, b.height].map(Math.round); };

describe("small screens", { concurrency: 2 }, () => {
  for (const [w, h] of [[360, 640], [375, 700], [768, 1024], [1024, 768], [740, 360]]) each(`nothing runs off the side at ${w} by ${h}`, async (theme, go) => {
    const page = await go("/", theme, touch(w, h));
    // Every project at the narrowest phone and tablet; elsewhere the longest names do.
    const some = w === 360 || w === 768 ? pages : pages.filter((u) => !u.startsWith("/work/") || /cmapss|c-mapss|few-shot|rover/.test(u));
    for (const url of some) {
      if (url !== "/") await page.goto(base + url);
      const out = await page.evaluate(() => {
        const scrolls = (e) => { for (let p = e.parentElement; p; p = p.parentElement) if (/auto|scroll/.test(getComputedStyle(p).overflowX) && !p.matches(".desk, .pane-host")) return true; return false; };
        const wide = [...document.querySelectorAll(".os *")].filter((e) => !e.closest("svg, .stands, .wallpaper, .trap, .saver-view, .sr, .dock-name, .grip") && e.checkVisibility({ visibilityProperty: true }))
          .filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1) && !scrolls(e); });
        const slides = [...document.querySelectorAll(".pane-host, .side, .desk")].filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== "hidden");
        return [...new Set([...wide, ...slides].map((e) => `${e.tagName}.${e.className}`))].slice(0, 5);
      });
      assert.deepEqual(out, [], url);
    }
  });

  each("a phone gets a home screen, not a small desktop", async (theme, go) => {
    const page = await go("/", theme, phone);
    for (const s of [".menubar", ".dock", ".panel", ".icons"]) assert.equal(await page.locator(s).isVisible(), false, s);
    assert.deepEqual(await page.locator(".phone-dock a").allInnerTexts(), ["Projects", "Experience", "Ask", "Contact"]);
    // Who this is and both main buttons, before any scrolling.
    const [, tall] = await size(page), dock = await rect(page, ".phone-dock");
    for (const s of [".w-name", ".w-line", ".w-actions"]) { const r = await rect(page, s); assert.ok(r[1] >= 0 && r[1] + r[3] <= dock[1], s); }
    assert.ok(dock[1] + dock[3] <= tall);
    const side = await go("/", theme, touch(740, 360)), shelf = await rect(side, ".phone-dock");
    for (const s of [".w-name", ".w-line", ".w-actions"]) { const r = await rect(side, s); assert.ok(r[1] + r[3] <= shelf[1] - 4, `${s} on its side`); }
    // The last row scrolls clear of the dock.
    await page.locator("#main").evaluate((e) => { e.scrollTop = e.scrollHeight; });
    const last = await page.locator(".home-apps a").last().boundingBox();
    assert.ok(last.y + last.height <= dock[1], "apps clear the dock");
    const order = await page.evaluate(() => [".home-bar", ".welcome", ".wheel svg", ".readout", ".home-apps"].map((s) => document.querySelector(s).getBoundingClientRect()).map((r) => [r.top, r.bottom]));
    for (let i = 1; i < order.length; i++) assert.ok(order[i][0] >= order[i - 1][1] - 1, `row ${i} starts below row ${i - 1}`);
  });

  each("apps fill a phone, and Back says where it goes", async (theme, go) => {
    const page = await go("/", theme, phone);
    await page.locator(".phone-dock a", { hasText: "Projects" }).tap();
    await top(page, "projects");
    assert.deepEqual(await rect(page, ".win.is-front"), [0, 0, ...await size(page)]);
    assert.equal(await back(page).getAttribute("data-to"), "Home");
    assert.equal(await page.locator(".phone-dock").isVisible(), false);
    await page.locator('.file a[href="/work/logpulse/"]').tap();
    await top(page, "work-logpulse");
    assert.equal(await back(page).getAttribute("data-to"), "Projects");
    assert.equal(await back(page).getAttribute("aria-label"), "Back to Projects");
    await back(page).tap();
    await top(page, "projects");
    assert.equal(path(page), "/projects/");
    await back(page).tap();
    await top(page, "");
    assert.equal(path(page), "/");
    assert.equal(await page.locator(".phone-dock").isVisible(), true);
    // Both Backs walked the history, so there is nothing left to undo.
    assert.equal(await page.evaluate(() => Boolean(history.state.opened)), false);
  });

  each("the browser's Back works, and Home skips a long trail", async (theme, go) => {
    const page = await go("/projects/", theme, phone);
    await page.locator('.file a[href="/work/logpulse/"]').tap(); await top(page, "work-logpulse");
    await page.locator('.win.is-front .pager [rel="next"]').tap();
    await page.waitForFunction(() => document.querySelector(".win.is-front").dataset.win !== "work-logpulse");
    await page.goBack(); await top(page, "work-logpulse");
    await page.goBack(); await top(page, "projects");
    await page.goForward(); await top(page, "work-logpulse");
    await page.locator(".win.is-front .home").tap();
    await top(page, "");
    assert.equal(path(page), "/");
    await page.goBack(); await top(page, "work-logpulse");
  });

  each("a shared link opens full screen and leads home", async (theme, go) => {
    const page = await go("/experience/", theme, phone);
    assert.deepEqual(await rect(page, ".win"), [0, 0, ...await size(page)]);
    await back(page).tap(); await top(page, "");
    assert.equal(path(page), "/");
    const plain = await go("/experience/", theme, { ...phone, javaScriptEnabled: false });
    assert.deepEqual(await rect(plain, ".win"), [0, 0, ...await size(plain)]);
    await plain.locator(".close").tap();
    await plain.waitForURL(`${base}/`);
    assert.equal(await plain.locator(".home-apps").isVisible(), true);
  });

  each("a phone has no dragging, snapping or right-click menu", async (theme, go) => {
    const page = await go("/skills/", theme, { viewport: { width: 375, height: 700 } });
    await page.mouse.move(180, 20); await page.mouse.down(); await page.mouse.move(200, 300, { steps: 4 }); await page.mouse.up();
    await page.mouse.dblclick(180, 20);
    assert.deepEqual(await rect(page, ".win"), [0, 0, 375, 700]);
    await page.mouse.click(180, 20, { button: "right" });
    assert.equal(await page.locator("#ctx").isVisible(), false);
    assert.equal(await page.locator(".win :is(.min,.max,.more):visible").count(), 0);
  });

  each("turning a phone or widening it keeps the app open", async (theme, go) => {
    const page = await go("/contact/", theme, phone);
    await page.locator("#c-name").fill("Kept");
    for (const [width, height] of [[812, 375], [375, 700], [1024, 768]]) {
      await page.setViewportSize({ width, height });
      assert.equal(await page.locator(".win").isVisible(), true);
      assert.equal(await page.locator("#c-name").inputValue(), "Kept");
    }
  });

  each("on a tablet apps open full size and can sit side by side", async (theme, go) => {
    const page = await go("/", theme, touch(1024, 768));
    const open = (name) => page.locator(theme === "dark" ? ".dock-bar .dock-item" : ".icon", { hasText: name }).tap();
    const desk = await rect(page, "#main");
    await open("Experience"); await top(page, "experience");
    assert.deepEqual(await rect(page, ".win.is-front"), desk);
    const menu = async (label) => {
      if (theme === "dark") await page.locator(".menu summary", { hasText: "Window" }).tap(); else await page.locator(".win.is-front .more").tap();
      await page.getByText(label, { exact: true }).locator("visible=true").tap();
    };
    await menu("Left half");
    if (theme === "dark") await open("Skills"); else { await page.locator(".launcher > summary").tap(); await page.locator(".kick-apps a", { hasText: "Skills" }).tap(); }
    await top(page, "skills");
    await menu("Right half");
    assert.deepEqual([await rect(page, '[data-win="experience"]'), await rect(page, '[data-win="skills"]')], [[0, desk[1], 512, desk[3]], [512, desk[1], 512, desk[3]]]);
  });

  each("a shared link opens full size on a tablet, floating on a desktop", async (theme, go) => {
    const page = await go("/skills/", theme, touch(768, 1024));
    assert.deepEqual(await rect(page, ".win"), await rect(page, "#main"));
    const wide = await go("/skills/", theme);
    assert.ok((await rect(wide, ".win"))[2] < 1000);
  });

  each("nothing collides on an upright tablet", async (theme, go) => {
    for (const [w, h] of [[768, 1024], [820, 1180]]) {
      const page = await go("/", theme, touch(w, h));
      const hits = await page.evaluate(() => {
        const box = (s) => [...document.querySelectorAll(s)].map((e) => e.getBoundingClientRect()).reduce((a, r) => ({ left: Math.min(a.left, r.left), right: Math.max(a.right, r.right), top: Math.min(a.top, r.top), bottom: Math.max(a.bottom, r.bottom) }));
        const all = { name: box(".welcome > *"), wheel: box(".turf, .arc text"), caption: box(".readout"), icons: box(".icons"), bar: box(document.documentElement.dataset.theme === "dark" ? ".dock-bar" : ".panel") };
        const names = Object.keys(all), out = [];
        for (const a of names) for (const b of names) if (a < b && all[a].left < all[b].right && all[b].left < all[a].right && all[a].top < all[b].bottom - 1 && all[b].top < all[a].bottom - 1) out.push(`${a} and ${b}`);
        return out;
      });
      assert.deepEqual(hits, [], `${w} by ${h}`);
    }
  });

  for (const [w, h] of [[375, 700], [1024, 768]]) each(`everything tappable is at least 44px at ${w} by ${h}`, async (theme, go) => {
    const page = await go("/", theme, touch(w, h));
    for (const url of ["/", ...apps.map((a) => a.url), "/work/rover-abhimanyu/"]) {
      if (url !== "/") await page.goto(base + url);
      const small = await page.evaluate(() => [...document.querySelectorAll("a[href], button, summary, input, textarea")]
        .filter((e) => !e.closest("svg, .skip, .trap, .grip, .sr")
          // Tapping anywhere in the Terminal starts typing.
          && e.id !== "term-input" && !e.matches(".show-desk") && e.checkVisibility({ visibilityProperty: true }) && !e.closest(".desk[data-busy] .icons"))
        // A link inside a sentence is as tall as its line, which WCAG allows.
        .filter((e) => !(getComputedStyle(e).display === "inline"))
        .map((e) => [e, e.getBoundingClientRect()]).filter(([, r]) => r.width && (r.height < 43.5 || r.width < 43.5)).map(([e, r]) => `${e.tagName}.${e.className} ${e.textContent.trim().slice(0, 20)} ${Math.round(r.width)}x${Math.round(r.height)}`));
      assert.deepEqual(small, [], url);
    }
    // Smaller text makes iPhones zoom the page when a field is tapped.
    for (const url of ["/contact/", "/ask/", "/terminal/"]) {
      await page.goto(base + url);
      const px = await page.locator(".win :is(input,textarea):visible").evaluateAll((all) => all.map((e) => parseFloat(getComputedStyle(e).fontSize)));
      assert.ok(px.length && px.every((n) => n >= 16), `${url} ${px}`);
    }
  });

  each("achievement cards stay on the home screen", async (theme, go) => {
    const page = await go("/", theme, { ...phone, clock: true, notes: true });
    await page.clock.runFor(6000);
    await page.locator(".card").waitFor();
    await page.locator(".phone-dock a", { hasText: "Ask" }).tap();
    await top(page, "ask");
    assert.equal(await page.locator(".card").count(), 0);
  });

  each("search fits a phone", async (theme, go) => {
    const page = await go("/", theme, phone);
    await page.locator(".home-bar [data-search]").tap();
    await page.locator(".find input").fill("vision");
    const [x, y, w, h] = await rect(page, ".find");
    assert.ok(x >= 0 && x + w <= 375 && y >= 0 && y + h <= 420, `${[x, y, w, h]}`); // above the keyboard
    await page.locator(".find [role=option]").first().tap();
    await top(page, "research");
  });
});
