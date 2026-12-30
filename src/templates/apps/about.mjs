import * as p from "../../../content/profile.mjs";
import { esc, ext, projectLink } from "../util.mjs";
import { appTile } from "../icons.mjs";
import { win, switcher, panel } from "../window.mjs";

export function aboutWindow(app) {
  const c = p.profile;
  const fact = (k, v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`;
  const views = [
    ["me", "Overview", `<div class="about"><figure><img src="/assets/ranbir-workshop.webp" width="900" height="1125" decoding="async" alt="Ranbir in the robotics workshop, cutting metal with an angle grinder that throws orange sparks"></figure><div><h2 class="big">${esc(c.name)}</h2><p class="lede">${esc(c.headline)}</p><dl class="facts">${fact("Now", esc(c.now))}${fact("Leading", `60 rover members through 5 sub-leads, with a Rs. 10 lakh budget. ${projectLink("rover-abhimanyu")}`)}${fact("Based in", esc(c.base))}${fact("Looking for", esc(c.availability))}</dl><p class="actions"><a class="btn" href="/${c.resume}" ${ext}>Resume</a><a class="btn btn-quiet" href="/contact/">Get in touch</a></p></div></div>`],
    ["story", "My story", `<div class="prose"><h2>From the workshop to the model</h2>${p.about.map((t) => `<p>${esc(t)}</p>`).join("")}</div>`],
    ["off-hours", "Off hours", `<dl class="off">${p.offHours.map((o) => `<div><dt>${esc(o.name)}</dt><dd>${esc(o.text)}${o.project ? ` ${projectLink(o.project)}` : ""}</dd></div>`).join("")}</dl>`],
  ];
  return win({
    ...app, title: app.name, icon: appTile(app),
    tools: switcher("About sections", views.map(([id, name]) => [id, name])),
    main: views.map(([id, , html], i) => panel(id, i, html)).join(""),
  });
}
