import { projects, fields } from "../../../content/projects.mjs";
import { profile } from "../../../content/profile.mjs";
import { esc, ext } from "../util.mjs";
import { file, folder, glyph, linkTile } from "../icons.mjs";
import { win } from "../window.mjs";

const count = (key) => projects.filter((x) => x.field === key).length;

export function projectsWindow(app) {
  const seen = new Set();
  // The first file of each field carries the anchor the sidebar jumps to.
  const anchor = (key) => (seen.has(key) ? "" : (seen.add(key), ` id="${key}"`));
  const files = Object.keys(fields).flatMap((key) => projects.filter((x) => x.field === key));
  const item = (x) => `<li class="file" data-field="${x.field}"${anchor(x.field)}><a href="/work/${x.slug}/">${file(x.field, x.field)}<span class="file-name">${esc(x.name)}</span><span class="file-line">${esc(x.line)}</span><span class="file-field">${esc(fields[x.field].name)}</span></a></li>`;
  const out = (url, name, text, line) => `<li class="file file-link"><a href="${url}" ${ext}>${linkTile(name)}<span class="file-name">${text}</span><span class="file-line">${line}</span><span class="file-field">Link</span></a></li>`;
  return win({
    ...app, title: app.name, icon: folder("folder"), cls: "with-side",
    tools: `<div class="view" data-view role="group" aria-label="View"><button type="button" data-set="grid" aria-pressed="true" aria-label="Icons">${glyph("grid")}</button><button type="button" data-set="list" aria-pressed="false" aria-label="List">${glyph("list")}</button></div>`,
    side: `<nav aria-label="Categories" data-filter><h2>Categories</h2><a class="on" href="#files" data-field="">${glyph("folder")}<span>All projects</span><b>${projects.length}</b></a>${Object.entries(fields).map(([key, f]) => `<a href="#${key}" data-field="${key}">${glyph(key)}<span>${esc(f.name)}</span><b>${count(key)}</b></a>`).join("")}</nav>`,
    main: `<ul class="files" id="files" data-as="grid">${files.map(item).join("")}${out(profile.github, "github", "More on GitHub", "The rest of my code")}${out(profile.linkedin, "linkedin", "LinkedIn", "Connect with me")}</ul>`,
  });
}
