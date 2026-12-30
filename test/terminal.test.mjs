// The Terminal's commands, without a browser.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createShell } from "../src/terminal/shell.mjs";
import { projects } from "../content/projects.mjs";
import { profile } from "../content/profile.mjs";

const text = (r) => r.out.map((line) => [line].flat().map((s) => (typeof s === "string" ? s : s.text)).join("")).join("\n");
const say = (sh, line) => text(sh.run(line));

test("help names every command, and each of them runs", () => {
  const help = say(createShell(), "help");
  for (const c of ["help", "ls", "cd", "cat", "open", "whoami", "skills", "resume", "contact", "theme", "screensaver", "history", "clear", "exit"]) {
    assert.match(help, new RegExp(`^${c}\\b`, "m"), c);
    assert.doesNotMatch(say(createShell(), c), /not found/, c);
  }
});

test("ls and cd walk the folders", () => {
  const sh = createShell();
  assert.match(say(sh, "ls"), /projects\/[\s\S]*resume\.pdf/);
  sh.run("cd projects");
  assert.equal(sh.cwd(), "~/projects");
  for (const x of projects) assert.ok(say(sh, "ls").includes(`${x.slug}.txt`), x.slug);
  sh.run("cd ../experience/"); assert.equal(sh.cwd(), "~/experience");
  sh.run("cd"); assert.equal(sh.cwd(), "~");
  sh.run("cd .."); assert.equal(sh.cwd(), "~", "home is as far up as it goes");
  assert.match(say(sh, "cd nowhere"), /no such folder: nowhere/i);
  assert.match(say(sh, "cd about.txt"), /not a folder/i);
  assert.match(say(sh, "ls projects/logpulse.txt"), /logpulse\.txt/);
});

test("cat reads the site's own words", () => {
  const sh = createShell(), x = projects[0];
  const out = say(sh, `cat projects/${x.slug}.txt`);
  for (const part of [x.name, x.summary, x.result, x.links[0].url]) assert.ok(out.includes(part), part);
  assert.equal(say(sh, `cat projects/${x.slug}`), out, "the ending is optional");
  const { entries } = JSON.parse(readFileSync(new URL("../content/experience.json", import.meta.url), "utf8"));
  const job = say(sh, "cat experience/lexsi.txt");
  for (const b of entries[0].bullets) assert.ok(job.includes(b), "resume wording is kept");
  assert.match(say(sh, "cat contact.txt"), new RegExp(profile.email));
  assert.match(say(sh, "cat projects"), /is a folder/i);
  assert.match(say(sh, "cat resume.pdf"), /open resume\.pdf/);
  assert.match(say(sh, "cat"), /which file/i);
  assert.match(say(sh, "cat nope.txt"), /no such file: nope\.txt/i);
});

test("open finds windows, files and projects from anywhere", () => {
  const sh = createShell();
  sh.run("cd research");
  for (const [arg, url] of [["skills", "/skills/"], ["ask", "/ask/"], ["logpulse", "/work/logpulse/"], ["~/projects", "/projects/"], ["terrain.txt", "/research/#terrain"], ["../experience/iora.txt", "/experience/#exp-iora"], ["resume.pdf", `/${profile.resume}`], ["github", profile.github]]) assert.equal(sh.run(`open ${arg}`).go, url, arg);
  assert.match(say(sh, "open sesame"), /nothing called sesame/i);
  assert.match(say(sh, "open"), /open what/i);
});

test("commands that act say what to do", () => {
  const sh = createShell();
  assert.equal(sh.run("resume").go, `/${profile.resume}`);
  assert.equal(sh.run("theme").act, "theme");
  assert.deepEqual([sh.run("theme dark").act, sh.run("theme dark").value], ["theme", "dark"]);
  assert.match(say(sh, "theme pink"), /dark or light/);
  assert.equal(sh.run("screensaver").act, "saver");
  assert.equal(sh.run("clear").act, "clear");
  assert.equal(sh.run("exit").act, "exit");
});

test("skills lists groups, or the projects behind one", () => {
  const sh = createShell();
  assert.match(say(sh, "skills"), /AI and ML[\s\S]*Docker/);
  assert.match(say(sh, "skills docker"), /LogPulse/);
  assert.match(say(sh, "skills knitting"), /not on the list/i);
});

test("history, blank lines, case and unknown commands", () => {
  const sh = createShell();
  sh.run("ls"); sh.run("   "); sh.run("WHOAMI");
  assert.match(say(sh, "history"), /1 {2}ls\n\s*2 {2}WHOAMI\n\s*3 {2}history/);
  assert.match(say(sh, "rm -rf /"), /command not found: rm[\s\S]*help/);
  assert.deepEqual(sh.run("").out, []);
  assert.match(say(sh, "constructor"), /not found/);
  assert.match(say(sh, "cat __proto__"), /no such file/i);
});

test("Tab completes commands, then folders and files", () => {
  const sh = createShell();
  assert.equal(sh.complete("who").line, "whoami ");
  assert.equal(sh.complete("cd pro").line, "cd projects/");
  assert.equal(sh.complete("cat projects/logp").line, "cat projects/logpulse.txt ");
  assert.equal(sh.complete("open log").line, "open logpulse ");
  assert.equal(sh.complete("skills dock").line, "skills Docker ");
  const many = sh.complete("cat projects/");
  assert.equal(many.line, "cat projects/");
  assert.equal(many.options.length, projects.length);
  assert.deepEqual(sh.complete("zzz"), { line: "zzz", options: [] });
  sh.run("cd projects");
  assert.equal(sh.complete("cat logp").line, "cat logpulse.txt ");
});
