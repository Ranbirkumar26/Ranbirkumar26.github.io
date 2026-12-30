import { awards } from "../../../content/profile.mjs";
import { esc, projectLink } from "../util.mjs";
import { appTile } from "../icons.mjs";
import { win } from "../window.mjs";

export function achievementsWindow(app) {
  return win({
    ...app, title: app.name, icon: appTile(app),
    main: `<ul class="cabinet">${awards.map((a) => `<li id="${a.id}"><p class="rank">${esc(a.rank)}</p><h2>${esc(a.title)}</h2><p>${esc(a.text)}</p><p class="see">Built for it: ${projectLink(a.project)}</p></li>`).join("")}</ul>`,
  });
}
