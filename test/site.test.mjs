// Checks the built site. Run `npm run build` first.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { light, dark, pairs } from "../src/tokens.mjs";
import { projects, fields } from "../content/projects.mjs";
import { roles, profile, skillGroups, awards, papers, patent, certifications } from "../content/profile.mjs";
import { apps, legacy } from "../src/apps.mjs";
import { morning } from "../src/wallpapers.mjs";

const root = new URL("../", import.meta.url).pathname;
const dist = `${root}dist/`;
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(d + f).isDirectory() ? walk(`${d}${f}/`) : [d + f]));
const files = walk(dist);
const pages = files.filter((f) => f.endsWith(".html"));
const html = Object.fromEntries(pages.map((f) => [f.slice(dist.length), readFileSync(f, "utf8")]));
const visible = (s) => s.replace(/<(script|style)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();

test("the Experience section matches the resume wording", () => {
  const section = html["experience/index.html"].match(/<section id="experience"[\s\S]*?<\/section>/)[0];
  assert.equal(visible(section), readFileSync(`${root}test/fixtures/experience-resume.txt`, "utf8").trim());
});

// The assistant answers from its own role records, so a visitor could be told
// different dates from the ones on the page if the two drift apart.
test("the Experience section and the assistant agree on roles and dates", () => {
  const { entries } = JSON.parse(readFileSync(`${root}content/experience.json`, "utf8"));
  const short = (s) => s.replace(/ to /, " - ").replace("present", "Present").replace(/([A-Z][a-z]{2})[a-z]* (\d{4})/g, "$1 $2");
  assert.deepEqual(entries.map((e) => [e.role.replace("&", "and"), e.date]), roles.map((r) => [r.title, short(r.dates)]));
  for (const [i, r] of roles.entries()) assert.ok(entries[i].org.includes(r.org), `${entries[i].org} vs ${r.org}`);
  for (const e of entries) assert.equal(e.badge === "Current", e.date.endsWith("Present"), `badge on ${e.org}`);
});

test("every app has its own page that opens with its window, and links back to the desktop", () => {
  for (const a of apps) {
    const page = html[`${a.url.slice(1)}index.html`];
    assert.ok(page, `${a.url} is missing`);
    assert.equal(page.match(/<article class="win"/g)?.length, 1, a.url);
    assert.ok(page.includes(`data-win="${a.id}"`), a.url);
    assert.match(page, /<a class="c close" href="\/"/, a.url);
  }
  for (const x of projects) assert.ok(html[`work/${x.slug}/index.html`].includes(`data-win="work-${x.slug}"`), x.slug);
  assert.doesNotMatch(html["index.html"], /<article class="win"/);
});

test("the desktop shows name, resume and work without opening anything", () => {
  const welcome = html["index.html"].match(/<section class="welcome"[\s\S]*?<\/section>/)[0];
  assert.ok(visible(welcome).includes(profile.name) && visible(welcome).includes(profile.headline));
  assert.ok(welcome.includes(profile.resume) && welcome.includes('href="/projects/"'));
});

test("every page can reach every app and both profiles without JavaScript", () => {
  for (const [name, page] of Object.entries(html)) {
    for (const url of [...apps.map((a) => a.url), profile.github, profile.linkedin]) assert.ok(page.includes(`href="${url}"`), `${name} has no link to ${url}`);
  }
});

test("links to the old one-page sections still lead somewhere", () => {
  for (const id of ["work", "projects", "experience", "research", "awards", "about", "education", "contact"]) {
    assert.ok(existsSync(`${dist}${legacy[id]?.slice(1)}index.html`), id);
  }
});

test("Projects shows two files per category, then GitHub and LinkedIn with logos", () => {
  const page = html["projects/index.html"].match(/<article class="win"[\s\S]*<\/article>/)[0];
  for (const [key, f] of Object.entries(fields)) {
    assert.equal(projects.filter((x) => x.field === key).length, 2, key);
    assert.equal(page.match(new RegExp(`class="file" data-field="${key}"`, "g"))?.length, 2, key);
    assert.ok(page.includes(f.name), f.name);
  }
  assert.ok(projects.length <= 20);
  for (const url of [profile.github, profile.linkedin]) {
    const link = page.match(new RegExp(`<a[^>]+href="${url}"[\\s\\S]*?</a>`))?.[0];
    assert.match(link || "", /<svg/, url);
  }
});

test("every project links to its code on GitHub", () => {
  for (const x of projects) {
    const code = x.links.find((l) => l.label === "Code");
    assert.match(code?.url || "", /^https:\/\/github\.com\/[\w-]+\/[\w.-]+$/, x.name);
    assert.ok(html[`work/${x.slug}/index.html`].includes(`href="${code.url}"`), x.name);
  }
});
test("Skills counts come from the projects, and nothing is rated", () => {
  const page = html["skills/index.html"].match(/<article class="win"[\s\S]*<\/article>/)[0];
  for (const { name, skills } of skillGroups) {
    assert.ok(page.includes(name));
    for (const s of skills) {
      const n = projects.filter((x) => x.stack.includes(s)).length;
      assert.ok(page.includes(`data-skill="${s}" data-count="${n}"`), `${s} should count ${n}`);
    }
  }
  assert.doesNotMatch(visible(page), /\d\s?%|expert|advanced|beginner/i);
});

test("awards, papers, patent and certificates are all on the site", () => {
  const has = (file, items) => { const text = visible(html[file]); for (const t of items) assert.ok(text.includes(t), `${file}: ${t}`); };
  has("achievements/index.html", awards.flatMap((a) => [a.rank, a.title, a.text]));
  has("research/index.html", [...papers.flatMap((x) => [x.title, `${x.status}, ${x.venue}`]), "Autonomous Patrolling Robot"]);
  has("education/index.html", certifications.map((c) => c.title));
});

test("the project map gives every project one shot, evenly spaced and in its own field", () => {
  const map = html["index.html"].match(/<div class="wheel"[\s\S]*?<\/svg>/)[0];
  const shots = [...map.matchAll(/class="shot s(\d)" data-slug="([^"]+)" data-field="([^"]+)" data-deg="([^"]+)"/g)];
  assert.deepEqual(shots.map((s) => [s[2], s[3], +s[1]]).sort(), projects.map((x) => [x.slug, x.field, x.scale]).sort());
  const degs = shots.map((s) => +s[4]).sort((a, b) => a - b);
  const gaps = degs.map((d, i) => (degs[(i + 1) % degs.length] - d + 360) % 360);
  assert.ok(Math.max(...gaps) - Math.min(...gaps) < 0.5, `uneven gaps: ${gaps}`);
  for (const key of Object.keys(fields)) {
    assert.ok(map.includes(`class="sector" data-field="${key}"`) && map.includes(`<text data-field="${key}">`), key);
  }
});

test("internal links, anchors and files all resolve", () => {
  for (const [name, page] of Object.entries(html)) {
    for (const [, url] of page.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (/^(https?:|mailto:|tel:)/.test(url)) continue;
      const [path, hash] = url.split("#");
      const file = path === "" ? name : path === "/" ? "index.html" : path.slice(1) + (path.endsWith("/") ? "index.html" : "");
      assert.ok(existsSync(dist + file), `${name} links to missing ${url}`);
      if (url.startsWith("/#")) assert.fail(`${name} still uses an old section link: ${url}`);
      if (hash) assert.ok(html[file].includes(`id="${hash}"`), `${name} links to missing anchor ${url}`);
    }
  }
});

test("every page has a share picture and icons, small enough for chat previews", () => {
  const size = (f) => readFileSync(dist + f);
  const jpg = size("assets/share.jpg");
  assert.ok(jpg.length < 300_000, `${jpg.length} bytes`);
  assert.equal(jpg.subarray(0, 2).toString("hex"), "ffd8");
  assert.equal(size("favicon.ico").readUInt16LE(4), 3, "three sizes in the .ico");
  for (const [f, n] of [["apple-touch-icon", 180], ["icon-192", 192], ["icon-512", 512]]) assert.equal(size(`assets/${f}.png`).readUInt32BE(16), n, f);
  for (const i of JSON.parse(size("site.webmanifest")).icons) assert.ok(size(i.src.slice(1)).length);
  for (const [name, page] of Object.entries(html)) for (const part of ["assets/share.jpg\"", 'href="/favicon.ico"', 'rel="apple-touch-icon"', 'rel="manifest"']) assert.ok(page.includes(part), `${name}: ${part}`);
});
test("every page has one h1, a title, a description, and images with alt text and size", () => {
  for (const [name, page] of Object.entries(html)) {
    assert.equal(page.match(/<h1[ >]/g)?.length, 1, name);
    assert.match(page, /<title>[^<]{10,}<\/title>/);
    assert.match(page, /name="description" content="[^"]{10,}"/);
    for (const [img] of page.matchAll(/<img[^>]+>/g)) {
      assert.match(img, /alt="[^"]{10,}"/);
      assert.match(img, /width="\d+" height="\d+"/);
    }
  }
  assert.equal(pages.length, projects.length + apps.length + 2);
});

test("retired content is gone and nothing private is published", () => {
  for (const f of files.map((x) => x.slice(dist.length))) {
    assert.doesNotMatch(f, /video|\.mp4|\.xlsx|\.env|\.mjs$|knowledge/i);
    if (/\.(html|js|css|xml|txt|json)$/.test(f)) assert.doesNotMatch(readFileSync(dist + f, "utf8"), /video-resume|TerraView|Reality360|sk-[A-Za-z0-9]{20}/, f);
  }
});

test("copy has no em dashes or emojis", () => {
  for (const [name, page] of Object.entries(html)) assert.doesNotMatch(visible(page), /\u2014|\p{Extended_Pictographic}/u, name);
});

const channel = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const lum = (h) => [1, 3, 5].reduce((n, at, i) => n + channel(parseInt(h.slice(at, at + 2), 16) / 255) * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) => { const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };

test("both themes meet WCAG AA", () => {
  for (const [theme, t] of Object.entries({ light, dark })) {
    for (const [f, b, min] of pairs) {
      const ratio = contrast(t[f], t[b]);
      assert.ok(ratio >= min, `${theme}: ${f} on ${b} is ${ratio.toFixed(2)}, needs ${min}`);
    }
  }
});

test("desktop text is readable on every facet of the light wallpaper", () => {
  for (const facet of new Set(morning().match(/#[0-9a-f]{6}/g))) {
    for (const f of ["ink", "desk-text"]) assert.ok(contrast(light[f], facet) >= 4.5, `${f} on ${facet} is ${contrast(light[f], facet).toFixed(2)}`);
  }
});

test("achievement cards say only what content/ says, and link to it", () => {
  const { facts } = JSON.parse(html["index.html"].match(/id="os-data">(.*?)<\/script>/)[1]);
  assert.ok(facts.length >= awards.length);
  for (const f of facts) {
    const from = [...awards, ...papers, patent].find((x) => x.title === f.title);
    assert.ok(from, f.title);
    assert.equal(f.text, from.text);
    assert.equal(f.kind, from.rank || from.status);
    assert.doesNotMatch(f.kind, /review|submitted/i, "only finished results are achievements");
    const [path, id] = f.url.split("#");
    assert.ok(html[`${path.slice(1)}index.html`].includes(`id="${id}"`), f.url);
  }
});
