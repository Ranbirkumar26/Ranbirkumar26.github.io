import { readFileSync } from "node:fs";
import { roles } from "../../../content/profile.mjs";
import { esc } from "../util.mjs";
import { appTile } from "../icons.mjs";
import { win, switcher } from "../window.mjs";

const x = JSON.parse(readFileSync(new URL("../../../content/experience.json", import.meta.url), "utf8"));

// The reader's wording and order follow the resume exactly, and a test compares
// them. The list beside it is navigation, so it stays outside that section.
export function experienceWindow(app) {
  const id = (i) => `exp-${roles[i].id}`;
  const job = (e, i) => `<article class="job panel-view${i ? "" : " on"}" id="${id(i)}"><p class="job-when">${esc(e.date)}${e.badge ? ` <span class="chip">${esc(e.badge)}</span>` : ""}</p><h3>${esc(e.role)} <span class="job-org">${esc(e.org)}</span></h3><p class="job-tag">${esc(e.tagline)}</p><ul>${e.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>${e.impact.length ? `<p class="job-stats">${e.impact.map(([a, b]) => `<span><strong>${esc(a)}</strong> ${esc(b)}</span>`).join(" ")}</p>` : ""}${e.tags.length ? `<p class="tags">${e.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join(" ")}</p>` : ""}</article>`;
  return win({
    ...app, title: app.name, icon: appTile(app), cls: "with-side wide-side",
    side: switcher("Roles", x.entries.map((e, i) => [id(i), `<strong>${esc(roles[i].org)}</strong><span>${esc(e.role)}</span><small>${esc(e.date)}</small>`]), "mailbox"),
    main: `<section id="experience"><h2 class="reader-title">${esc(x.heading)}</h2>${x.entries.map(job).join("")}</section>`,
  });
}
