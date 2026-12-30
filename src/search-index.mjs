// What quick search can find. Built from content/ and written into the search
// script, which is only downloaded when someone searches.
// url or act: where it leads. icon: an app id, a project field, or a glyph.
import { apps } from "./apps.mjs";
import { projects, fields } from "../content/projects.mjs";
import { profile as c, about, awards, certifications, education, offHours, papers, patent, roles, skillGroups } from "../content/profile.mjs";
import { skillId } from "./templates/util.mjs";

// Words people type for an app that aren't in its name.
const also = {
  projects: "work portfolio", experience: "jobs work internship career", achievements: "awards competitions prizes", skills: "stack tools technologies",
  research: "papers publications", education: "degree college university vit cgpa", about: "who bio ranbir story", ask: "chat assistant question ai",
  contact: "email mail phone message hire reach", terminal: "shell console command line konsole",
};
const line = { ...Object.fromEntries(apps.map((a) => [a.id, ""])), projects: `${projects.length} projects`, ask: "Ask a question about my work", contact: c.availability, terminal: "Explore by typing" };
const web = (url) => (url.startsWith("http") ? url : `/${url}`);

export const index = [
  ...apps.map((a) => ({ title: a.name, kind: "App", text: line[a.id], url: a.url, words: also[a.id], app: a.id })),
  { title: "Resume.pdf", kind: "File", text: "Opens the PDF", url: `/${c.resume}`, words: "cv curriculum vitae download", file: "pdf", glyph: "page" },
  ...projects.map((x) => ({ title: x.name, kind: "Project", text: x.line, url: `/work/${x.slug}/`, words: [...x.aliases, fields[x.field].name].join(" "), used: x.stack.join(" "), file: x.field, glyph: x.field })),
  ...roles.map((r) => ({ title: r.org, kind: "Role", text: r.title, url: `/experience/#exp-${r.id}`, words: r.aliases.join(" "), app: "experience" })),
  ...papers.map((x) => ({ title: x.title, kind: "Paper", text: `${x.status}, ${x.venue}`, url: `/research/#${x.id}`, words: x.aliases.join(" "), app: "research" })),
  { title: patent.title, kind: "Patent", text: patent.status, url: "/research/#patent", words: "patents", app: "research" },
  ...awards.map((a) => ({ title: a.title, kind: "Achievement", text: a.rank, url: `/achievements/#${a.id}`, words: a.aliases.join(" "), app: "achievements" })),
  ...skillGroups.flatMap((g) => g.skills.map((s) => ({ title: s, kind: "Skill", text: g.name, url: `/skills/#${skillId(s)}`, words: "", app: "skills" }))),
  { title: education.degree, kind: "Education", text: education.school, url: "/education/#degree", words: education.coursework.join(" "), app: "education" },
  ...certifications.map((x) => ({ title: x.title, kind: "Certificate", text: x.by, url: web(x.url), words: "certification", app: "education" })),
  { title: "My story", kind: "About", text: about[0].split(". ")[0], url: "/about/#story", words: "background", app: "about" },
  { title: "Off hours", kind: "About", text: offHours.map((o) => o.name).join(", "), url: "/about/#off-hours", words: "hobbies interests", app: "about" },
  { title: "GitHub", kind: "Link", text: "The rest of my code", url: c.github, words: "code repositories", glyph: "github" },
  { title: "LinkedIn", kind: "Link", text: "Connect with me", url: c.linkedin, words: "", glyph: "linkedin" },
  { title: "Switch desktop", kind: "Action", text: "Dark or light", act: "theme-toggle", words: "dark light mode theme mac plasma", glyph: "desktop" },
  { title: "Screensaver", kind: "Action", text: "Plays every project on the wheel", act: "saver", words: "wheel wagon cricket", glyph: "applied" },
  { title: "Restart", kind: "Action", text: "Plays the startup again", act: "restart", words: "reboot reload", glyph: "sun" },
];
