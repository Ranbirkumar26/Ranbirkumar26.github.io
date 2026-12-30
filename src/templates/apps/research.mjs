import { papers, patent } from "../../../content/profile.mjs";
import { esc, ext, projectLink } from "../util.mjs";
import { appTile } from "../icons.mjs";
import { win } from "../window.mjs";

export function researchWindow(app) {
  const done = (s) => (s === "Accepted" ? " is-in" : "");
  return win({
    ...app, title: app.name, icon: appTile(app),
    main: `<ul class="shelf">${papers.map((x) => `<li id="${x.id}"><p class="paper-state${done(x.status)}">${esc(x.status)}, ${esc(x.venue)}</p><h2>${esc(x.title)}</h2><p>${esc(x.text)}</p><p class="see">Related work: ${projectLink(x.project)}</p></li>`).join("")}<li id="patent"><p class="paper-state is-in">${esc(patent.status)}</p><h2>${esc(patent.title)}</h2><p>${esc(patent.text)}</p><p class="see"><a href="${patent.url}" ${ext}>Read the patent</a></p></li></ul>`,
  });
}
