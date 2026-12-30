import { education as e, certifications } from "../../../content/profile.mjs";
import { esc, ext } from "../util.mjs";
import { appTile } from "../icons.mjs";
import { win, switcher, panel } from "../window.mjs";

export function educationWindow(app) {
  const views = [
    ["degree", "Degree", `<div class="degree"><p class="rank">${esc(e.cgpa)}<span>CGPA</span></p><div><h2>${esc(e.degree)}</h2><p>${esc(e.school)}</p><p>${esc(e.dates)}</p></div></div><h3>Coursework</h3><p class="tags">${e.coursework.map((c) => `<span class="tag">${esc(c)}</span>`).join(" ")}</p>`],
    ["certificates", "Certificates", `<ul class="certs">${certifications.map((c) => `<li><a href="${c.url.startsWith("http") ? c.url : `/${c.url}`}" ${ext}>${esc(c.title)}</a><span>${esc(c.by)}</span></li>`).join("")}</ul>`],
  ];
  return win({
    ...app, title: app.name, icon: appTile(app),
    tools: switcher("Education sections", views.map(([id, name]) => [id, name])),
    main: views.map(([id, , html], i) => panel(id, i, html)).join(""),
  });
}
