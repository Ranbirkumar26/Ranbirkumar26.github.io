import { projects } from "../../../content/projects.mjs";
import { skillGroups } from "../../../content/profile.mjs";
import { esc, projectLink, skillId } from "../util.mjs";
import { appTile } from "../icons.mjs";
import { win, switcher, panel } from "../window.mjs";

// Self-rated percentages mean nothing to a reader. Each cell here is one of the
// projects on this site, filled if that project used the skill.
function row(skill) {
  const used = projects.filter((x) => x.stack.includes(skill));
  const cells = `<span class="cells" aria-hidden="true">${projects.map((x) => `<i${used.includes(x) ? ` class="on"` : ""}></i>`).join("")}</span>`;
  const note = used.length ? `${used.length} ${used.length === 1 ? "project" : "projects"}` : "No project shown here";
  const head = `<span class="skill-name">${esc(skill)}</span>${cells}<span class="skill-note">${note}</span>`;
  const body = used.length ? `<details name="skill"><summary>${head}</summary><p>${used.map((x) => projectLink(x.slug)).join("")}</p></details>` : `<div class="skill-plain">${head}</div>`;
  return `<li id="${skillId(skill)}" data-skill="${esc(skill)}" data-count="${used.length}">${body}</li>`;
}

export function skillsWindow(app) {
  const id = (i) => `skills-${i + 1}`;
  const uses = (s) => projects.filter((x) => x.stack.includes(s)).length;
  return win({
    ...app, title: app.name, icon: appTile(app),
    tools: switcher("Skill groups", skillGroups.map((g, i) => [id(i), esc(g.name)])),
    main: skillGroups.map((g, i) => panel(id(i), i, `<h2 class="sr">${esc(g.name)}</h2><p class="skill-key">Each square is one of the ${projects.length} projects on this desktop. Pick a skill to see which ones used it.</p><ul class="skills">${[...g.skills].sort((a, b) => uses(b) - uses(a)).map(row).join("")}</ul>`)).join(""),
  });
}
