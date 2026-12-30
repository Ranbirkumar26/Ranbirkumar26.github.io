// Quick search: what it knows and what comes first. Run `npm run build` first.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { index } from "../src/search-index.mjs";
import { rank } from "../src/client/rank.js";
import { apps } from "../src/apps.mjs";
import { projects } from "../content/projects.mjs";
import { awards, papers, roles, skillGroups } from "../content/profile.mjs";

const dist = new URL("../dist/", import.meta.url).pathname;
const top = (q) => rank(q, index)[0];

test("every app, project, role, paper, award and skill can be found by name", () => {
  const names = [...apps.map((a) => a.name), ...projects.map((x) => x.name), ...roles.map((r) => r.org), ...papers.map((x) => x.title), ...awards.map((a) => a.title), ...skillGroups.flatMap((g) => g.skills)];
  for (const name of names) assert.ok(rank(name, index).some((e) => `${e.title} ${e.text}`.includes(name)), name);
});

test("the obvious result comes first", () => {
  for (const [q, title] of [["proj", "Projects"], ["logp", "LogPulse"], ["docqa", "IORA DocQA"], ["resume", "Resume.pdf"], ["cv", "Resume.pdf"], ["github", "GitHub"], ["docker", "Docker"], ["dark", "Switch desktop"], ["email", "Contact"], ["hire", "Contact"], ["rover lead", "Rover Abhimanyu"], ["robocon", "DD Robocon, Round 1"], ["lexsi", "Lexsi Labs"]]) assert.equal(top(q)?.title, title, q);
});

test("a skill also brings up projects that used it", () => {
  const found = rank("langgraph", index);
  assert.equal(found[0].kind, "Skill");
  assert.ok(found.some((e) => e.kind === "Project"));
});

test("case, hyphens and spacing don't matter; nonsense finds nothing", () => {
  assert.equal(top("C-MAPSS").title, top("c mapss").title);
  assert.equal(top("  LOGPULSE ").title, "LogPulse");
  assert.deepEqual(rank("zzqx", index), []);
  assert.ok(rank("a", index).length <= 8);
});

test("an empty search offers a few places to start", () => {
  const start = rank("", index);
  assert.ok(start.length >= 4 && start.length <= 8);
  assert.ok(start.some((e) => e.title === "Projects") && start.some((e) => e.title === "Resume.pdf"));
});

test("every result leads somewhere real", () => {
  for (const e of index) {
    assert.ok(e.url || e.act, e.title);
    if (!e.url?.startsWith("/")) continue;
    const [path, id] = e.url.split("#");
    const file = dist + path.slice(1) + (path.endsWith("/") ? "index.html" : "");
    assert.ok(existsSync(file), e.url);
    if (id) assert.ok(readFileSync(file, "utf8").includes(`id="${id}"`), e.url);
  }
});
