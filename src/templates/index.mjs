// Page assembly. Every app and project is a complete HTML page: the desktop
// with that one window open.
import { apps } from "../apps.mjs";
import { profile as c } from "../../content/profile.mjs";
import { projects } from "../../content/projects.mjs";
import { homeTitle, layout } from "./layout.mjs";
import { appTile, ball, file } from "./icons.mjs";
import { win } from "./window.mjs";
import { aboutWindow } from "./apps/about.mjs";
import { achievementsWindow } from "./apps/achievements.mjs";
import { askWindow } from "./apps/ask.mjs";
import { contactWindow } from "./apps/contact.mjs";
import { educationWindow } from "./apps/education.mjs";
import { experienceWindow } from "./apps/experience.mjs";
import { projectWindow } from "./apps/project.mjs";
import { projectsWindow } from "./apps/projects.mjs";
import { researchWindow } from "./apps/research.mjs";
import { skillsWindow } from "./apps/skills.mjs";
import { terminalWindow } from "./apps/terminal.mjs";

const windows = { projects: projectsWindow, experience: experienceWindow, skills: skillsWindow, achievements: achievementsWindow, research: researchWindow, education: educationWindow, about: aboutWindow, ask: askWindow, contact: contactWindow, terminal: terminalWindow };

export function pages(assets) {
  const person = { "@context": "https://schema.org", "@type": "Person", name: c.name, url: c.site, jobTitle: "AI Agent Intern", worksFor: { "@type": "Organization", name: "Lexsi Labs" }, alumniOf: "Vellore Institute of Technology, Chennai", sameAs: [c.github, c.linkedin] };
  return [
    { path: "/", html: layout({
      title: homeTitle, path: "/", assets,
      description: "Ranbir Kumar builds AI agents, RAG systems and robots. AI Agent Intern at Lexsi Labs, Rover Lead at Technocrats Robotics, VIT Chennai.",
      after: `<script type="application/ld+json">${JSON.stringify(person).replace(/</g, "\\u003c")}</script>\n`,
    }) },
    ...apps.map((a) => ({ path: a.url, noindex: a.noindex, html: layout({
      title: `${a.name}: Ranbir Kumar`, description: a.description, path: a.url, assets, noindex: a.noindex,
      window: windows[a.id](a), open: { id: a.id, app: a.id, url: a.url, title: a.name, icon: appTile(a) },
    }) })),
    ...projects.map((x, i) => ({ path: `/work/${x.slug}/`, html: layout({
      title: `${x.name}: ${x.line}`, description: x.summary, path: `/work/${x.slug}/`, assets,
      window: projectWindow(x, i), open: { id: `work-${x.slug}`, app: "projects", url: `/work/${x.slug}/`, title: x.name, icon: file(x.field, x.field) },
    }) })),
  ];
}

export const notFound = (assets) => layout({
  title: "Page not found: Ranbir Kumar", description: "This page doesn't exist.", path: "/404.html", assets, noindex: true,
  window: win({ id: "lost", url: "/404.html", title: "Not found", size: [520, 340], icon: ball, named: true,
    main: `<div class="lost"><h1>That one went over the boundary</h1><p class="lede">There's nothing at this address. The link may be old, or mistyped.</p><p class="actions"><a class="btn" href="/">Back to the desktop</a><a class="btn btn-quiet" href="/projects/">See the work</a></p></div>` }),
  open: { id: "lost", url: "/", title: "Not found", icon: ball },
});
