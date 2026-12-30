// The Terminal's commands. Nothing here is executed for real: the "files" are
// the site's own content, and a command returns lines to print plus, for a few,
// something for the desktop to do. No DOM, so test/terminal.test.mjs can drive it.
// A line is a string, or a list mixing strings with {text, url} links.
import { apps } from "../apps.mjs";
import { projects } from "../../content/projects.mjs";
import { profile as c, about, awards, certifications, education, papers, patent, roles, skillGroups } from "../../content/profile.mjs";
import experience from "../../content/experience.json" with { type: "json" };

const link = (text, url) => ({ text, url });
const web = (url) => (url.startsWith("http") ? url : `/${url}`);
const resume = `/${c.resume}`;
const folder = (url, kids) => ({ url, kids: new Map(kids) });
const text = (url, lines, note = "") => ({ url, lines, note });

const home = folder("/", [
  ["projects", folder("/projects/", projects.map((x) => [`${x.slug}.txt`, text(`/work/${x.slug}/`, [
    x.name, x.line, "", x.summary, "", `Role: ${x.role}`, `Result: ${x.result}`, `Built with: ${x.stack.join(", ")}`, ...x.links.map((l) => [`${l.label}: `, link(l.url, l.url)]),
  ], x.line)]))],
  // Wording comes from the same file as the Experience window: the resume's own.
  ["experience", folder("/experience/", experience.entries.map((e, i) => [`${roles[i].id}.txt`, text(`/experience/#exp-${roles[i].id}`, [
    `${e.role}, ${e.org}`, `${e.date}, ${e.tagline}`, "", ...e.bullets.map((b) => `- ${b}`),
  ], `${e.role}, ${e.org}`)]))],
  ["achievements", folder("/achievements/", awards.map((a) => [`${a.id}.txt`, text(`/achievements/#${a.id}`, [`${a.rank}: ${a.title}`, a.text], `${a.rank}, ${a.title}`)]))],
  ["research", folder("/research/", [
    ...papers.map((x) => [`${x.id}.txt`, text(`/research/#${x.id}`, [x.title, `${x.status}, ${x.venue}`, "", x.text], x.title)]),
    ["patent.txt", text("/research/#patent", [patent.title, patent.status, "", patent.text, [link("Read the patent", patent.url)]], patent.title)],
  ])],
  ["about.txt", text("/about/", about.flatMap((p, i) => (i ? ["", p] : [p])))],
  ["contact.txt", text("/contact/", [
    c.availability, "", ["Email     ", link(c.email, `mailto:${c.email}`)], ["Phone     ", link(c.phone, `tel:${c.phone.replace(/ /g, "")}`)], ["LinkedIn  ", link(c.linkedin, c.linkedin)], ["GitHub    ", link(c.github, c.github)], "", ["Or write from here: ", link("open contact", "/contact/")],
  ])],
  ["education.txt", text("/education/", [education.degree, education.school, `${education.dates}, CGPA ${education.cgpa}`, "", `Coursework: ${education.coursework.join(", ")}`, "", "Certificates:", ...certifications.map((x) => ["- ", link(x.title, web(x.url)), `, ${x.by}`])])],
  ["resume.pdf", { url: resume, note: "PDF" }],
]);

const HELP = [
  ["help", "this list"], ["ls", "what is in this folder"], ["cd <folder>", "go into a folder, or cd .. to leave it"], ["cat <file>", "read a file here"],
  ["open <name>", "open an app, project or file in a window"], ["whoami", "who you are, and whose desktop this is"], ["skills [name]", "every skill, or the projects that used one"],
  ["resume", "open the resume"], ["contact", "how to reach me"], ["theme [dark|light]", "switch desktops"], ["screensaver", "watch the wheel"],
  ["history", "what you typed"], ["clear", "empty the screen"], ["exit", "close this window"],
];
const allSkills = skillGroups.flatMap((g) => g.skills);
const same = (a, b) => a.toLowerCase() === b.toLowerCase();
const usedBy = (skill) => projects.filter((x) => x.stack.includes(skill));

export function createShell() {
  let path = [];
  const typed = [];
  const at = (names) => names.reduce((node, n) => node.kids.get(n), home);
  const cwd = () => ["~", ...path].join("/");

  // Finds a path from here. Endings and capitals are optional.
  function find(arg) {
    let names = /^[~/]/.test(arg) ? [] : [...path];
    for (const step of arg.replace(/^~/, "").split("/").filter((s) => s && s !== ".")) {
      if (step === "..") { names = names.slice(0, -1); continue; }
      const here = at(names).kids;
      const name = here && [...here.keys()].find((k) => same(k, step) || same(k.replace(/\.\w+$/, ""), step));
      if (!name) return null;
      names = [...names, name];
    }
    return { names, node: at(names) };
  }
  // Things that open by name from any folder.
  function place(name) {
    const hit = find(name) || find(`~/${name}`);
    if (hit) return hit.names.length ? hit.node.url : null;
    const known = { github: c.github, linkedin: c.linkedin, resume, cv: resume };
    const project = projects.find((x) => same(x.slug, name) || same(x.name, name));
    return apps.find((a) => same(a.id, name) || same(a.name, name))?.url
      || (Object.hasOwn(known, name.toLowerCase()) ? known[name.toLowerCase()] : null)
      || (project ? `/work/${project.slug}/` : null);
  }
  const print = (...out) => ({ out });
  const listing = (kids) => {
    const wide = Math.max(...[...kids.keys()].map((k) => k.length)) + 3;
    return [...kids].map(([name, node]) => { const shown = node.kids ? `${name}/` : name; return node.note ? [link(shown, node.url), " ".repeat(wide - shown.length) + node.note] : [link(shown, node.url)]; });
  };

  const commands = {
    help: () => print(...HELP.map(([name, what]) => name.padEnd(21) + what), "", "Tab completes a word, and the up arrow brings back what you typed.", "On an empty line, Tab moves out of the Terminal."),
    ls: (arg) => {
      const hit = find(arg.replace(/^-\w+\s*/, "") || ".");
      if (!hit) return print(`ls: no such file or folder: ${arg}`);
      return hit.node.kids ? print(...listing(hit.node.kids)) : print([link(hit.names.at(-1), hit.node.url)]);
    },
    cd: (arg) => {
      const hit = find(arg || "~");
      if (!hit) return print(`cd: no such folder: ${arg}`);
      if (!hit.node.kids) return print(`cd: not a folder: ${arg}. Try cat ${arg}`);
      path = hit.names;
      return print();
    },
    pwd: () => print(cwd()),
    cat: (arg) => {
      if (!arg) return print("cat: which file? Type ls to see them.");
      const hit = find(arg);
      if (!hit) return print(`cat: no such file: ${arg}`);
      if (hit.node.kids) return print(`cat: ${arg} is a folder. Try ls ${arg}`);
      return hit.node.lines ? print(...hit.node.lines) : print(`cat: ${hit.names.at(-1)} is not text. Try open resume.pdf`);
    },
    open: (arg) => {
      if (!arg) return print("open: open what? Try open projects, or open logpulse.");
      const go = place(arg);
      return go ? { out: [`Opening ${arg}`], go } : print(`open: nothing called ${arg}. Type ls to look around.`);
    },
    whoami: () => print("visitor", "", `This is ${c.name}'s desktop. ${c.headline}`, `Now: ${c.now}.`, `${c.availability}.`),
    skills: (arg) => {
      if (!arg) return print(...skillGroups.flatMap((g, i) => [...(i ? [""] : []), g.name, `  ${g.skills.join(", ")}`]), "", "Type skills and a name to see where it was used.");
      const skill = allSkills.find((s) => same(s, arg));
      if (!skill) return print(`skills: ${arg} is not on the list. Type skills to see it.`);
      const used = usedBy(skill);
      return used.length ? print(`${skill} was used in:`, ...used.map((x) => ["  ", link(x.name, `/work/${x.slug}/`)])) : print(`${skill} is on the resume, but not in a project shown here.`);
    },
    resume: () => ({ out: ["Opening the resume"], go: resume }),
    contact: () => print(...home.kids.get("contact.txt").lines),
    theme: (arg) => (!arg || /^(dark|light)$/i.test(arg) ? { out: [], act: "theme", value: arg.toLowerCase() } : print("theme: it's dark or light.")),
    screensaver: () => ({ out: [], act: "saver" }),
    history: () => print(...typed.map((line, i) => `${String(i + 1).padStart(3)}  ${line}`)),
    echo: (arg) => print(arg),
    clear: () => ({ out: [], act: "clear" }),
    exit: () => ({ out: [], act: "exit" }),
  };

  function run(raw) {
    const line = raw.trim();
    if (!line) return print();
    typed.push(line);
    const [name] = line.split(/\s+/), arg = line.slice(name.length).trim(), key = name.toLowerCase();
    return Object.hasOwn(commands, key) ? commands[key](arg) : print(`command not found: ${name}. Type help to see what works.`);
  }

  function complete(line) {
    const [, head, word] = line.match(/^(\s*\S+\s+)?(.*)$/s), name = head?.trim().toLowerCase();
    let base = "", names;
    const files = () => {
      const cut = word.lastIndexOf("/") + 1, dir = find(word.slice(0, cut) || ".");
      base = word.slice(0, cut);
      return dir?.node.kids ? [...dir.node.kids].map(([k, node]) => (node.kids ? `${k}/` : k)) : [];
    };
    if (!head) names = Object.keys(commands);
    else if (name === "skills") names = allSkills;
    else if (name === "theme") names = ["dark", "light"];
    else if (name === "cd") names = files().filter((f) => f.endsWith("/"));
    else if (/^(ls|cat|open)$/.test(name)) {
      names = files();
      if (name === "open" && !base) names = [...new Set([...names, ...apps.map((a) => a.id), ...projects.map((x) => x.slug), "github", "linkedin"])];
    } else names = [];
    const part = word.slice(base.length), options = names.filter((n) => n.toLowerCase().startsWith(part.toLowerCase()));
    if (!options.length) return { line, options };
    if (options.length === 1) return { line: `${head || ""}${base}${options[0]}${options[0].endsWith("/") ? "" : " "}`, options: [] };
    let shared = options[0];
    for (const o of options) while (!o.toLowerCase().startsWith(shared.toLowerCase())) shared = shared.slice(0, -1);
    return { line: `${head || ""}${base}${shared.length > part.length ? shared : part}`, options };
  }
  return { run, complete, cwd, typed };
}
