// The apps themselves, opened in place the way a visitor opens them.
import { describe } from "node:test";
import assert from "node:assert/strict";
import { apps } from "../src/apps.mjs";
import { MIN } from "../src/client/geometry.js";
import { each } from "./browser.mjs";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*" };
const reply = (page, pattern, status, body) => page.route(pattern, (r) => r.fulfill({ status, headers: cors, contentType: "application/json", body: JSON.stringify(body) }));
const visit = (page, url) => page.evaluate((u) => { const a = Object.assign(document.createElement("a"), { href: u }); document.body.append(a); a.click(); a.remove(); }, url);
const win = (page, id) => page.locator(`[data-win="${id}"]`);

describe("apps", { concurrency: 2 }, () => {
  each("every app stays readable from the smallest window to its own size", async (theme, go) => {
    const page = await go("/", theme);
    for (const url of [...apps.map((a) => a.url), "/work/rover-abhimanyu/", "/work/craveconnect/"]) {
      await visit(page, url);
      const w = page.locator(`.win[data-url="${url}"]`);
      await w.waitFor();
      for (const width of [MIN.w, 480, 700, null]) {
        if (width) await w.evaluate((el, [x, h]) => { el.style.width = `${x}px`; el.style.height = `${h}px`; }, [width, 480]);
        else await w.evaluate((el) => { el.style.width = el.style.getPropertyValue("--w"); });
        const faults = await w.evaluate((el) => {
          const out = [], pane = el.querySelector(".pane-host"), edge = pane.getBoundingClientRect(), whole = el.getBoundingClientRect();
          if (pane.scrollWidth > pane.clientWidth + 1) out.push(`content ${pane.scrollWidth} wide in ${pane.clientWidth}`);
          if (edge.width < 300) out.push(`content squeezed to ${edge.width}`);
          const title = el.querySelector(".bar-title span").getBoundingClientRect();
          for (const t of el.querySelectorAll(".tools > *")) {
            const b = t.getBoundingClientRect();
            if (b.left < whole.left - 1 || b.right > whole.right + 1) out.push(`${t.className} leaves the window`);
            if (b.left < title.right && b.right > title.left && b.top < title.bottom && b.bottom > title.top) out.push(`${t.className} covers the title`);
          }
          for (const n of el.querySelectorAll(".skill-name")) if (n.checkVisibility() && n.scrollWidth > n.clientWidth + 1) out.push(`${n.textContent} is cut`);
          return out;
        });
        assert.deepEqual(faults, [], `${url} at ${width || "its own size"}`);
      }
      await w.locator(".close").click();
      await w.waitFor({ state: "detached" });
    }
  });

  each("contact explains what is missing, then sends", async (theme, go) => {
    const page = await go("/", theme);
    let sent;
    await page.route("**/api/contact", (r) => { sent = r.request().postDataJSON() || sent; return r.fulfill({ status: 200, headers: cors, contentType: "application/json", body: '{"ok":true}' }); });
    await visit(page, "/contact/");
    const send = page.getByRole("button", { name: "Send message" });
    await send.click();
    assert.deepEqual(await page.locator(".err").allTextContents(), ["Add your name.", "Add your email so I can reply.", "Write a message."]);
    assert.equal(await page.evaluate(() => document.activeElement.id), "c-name");
    await page.getByLabel("Name").fill("Test Person");
    await page.getByLabel("Email", { exact: true }).fill("not an email");
    await page.getByLabel("Message").fill("Hello");
    await send.click();
    assert.equal(await page.locator("#c-email-err").textContent(), "Check the email address.");
    assert.equal(sent, undefined);
    await page.getByLabel("Email", { exact: true }).fill("test@example.com");
    await send.click();
    await page.getByText("Message sent.").waitFor();
    assert.deepEqual(sent, { name: "Test Person", email: "test@example.com", message: "Hello", company: "" });
  });

  each("a failed message is kept and can go by email", async (theme, go) => {
    const page = await go("/contact/", theme);
    await reply(page, "**/api/contact", 502, { ok: false });
    await page.getByLabel("Name").fill("Test Person");
    await page.getByLabel("Email", { exact: true }).fill("test@example.com");
    await page.getByLabel("Message").fill("Hello & welcome");
    await page.getByRole("button", { name: "Send message" }).click();
    const link = page.getByRole("link", { name: "send it by email" });
    assert.match(await link.getAttribute("href"), /^mailto:.*body=Hello%20%26%20welcome$/);
    assert.equal(await page.getByLabel("Message").inputValue(), "Hello & welcome");
  });

  each("Ask answers without the server, and its sources open beside it", async (theme, go) => {
    const page = await go("/", theme);
    await visit(page, "/ask/");
    await page.locator("#ask-input").waitFor();
    assert.equal(await page.evaluate(() => document.activeElement.id), "ask-input");
    await page.keyboard.type("What certifications does he have?");
    await page.keyboard.press("Enter");
    await page.locator(".it .from a").first().click();
    await win(page, "education").waitFor();
    assert.equal(await win(page, "education").getByRole("tab", { name: "Certificates" }).getAttribute("aria-selected"), "true");
    assert.equal(await win(page, "ask").isVisible(), true);
    assert.equal(await page.locator(".me").textContent(), "What certifications does he have?");
  });

  each("a demo that is down loses its button", async (theme, go) => {
    const page = await go("/", theme);
    await reply(page, "https://raw.githubusercontent.com/**", 200, { checked: new Date().toISOString(), craveconnect: { state: "offline", label: "offline" } });
    await visit(page, "/work/craveconnect/");
    await page.getByText("Last check: offline").waitFor();
    assert.equal(await page.locator("[data-demo]:visible").count(), 0);
  });

  each("skills and recognition lead to the exact thing they mention", async (theme, go) => {
    const page = await go("/skills/", theme);
    await page.locator('[data-skill="Python"] summary').click();
    await page.locator('[data-skill="Python"] a', { hasText: "Rover Abhimanyu" }).click();
    const rover = win(page, "work-rover-abhimanyu");
    await rover.getByRole("tab", { name: "Recognition" }).click();
    await rover.locator('.linked a[href^="/achievements/#"]').last().click();
    const found = win(page, "achievements").locator(".found");
    await found.waitFor();
    assert.match(await found.textContent(), /International Rover Challenge/);
  });
});
