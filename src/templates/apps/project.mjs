import { projects, fields } from "../../../content/projects.mjs";
import * as p from "../../../content/profile.mjs";
import { esc, ext } from "../util.mjs";
import { file, glyph } from "../icons.mjs";
import { projectSize, win, switcher, panel } from "../window.mjs";

export function projectWindow(x, i) {
  const prev = projects[(i - 1 + projects.length) % projects.length], next = projects[(i + 1) % projects.length];
  const papers = p.papers.filter((a) => a.project === x.slug), awards = p.awards.filter((a) => a.project === x.slug);
  const facet = (name, text) => `<div><h3>${name}</h3><p>${esc(text)}</p></div>`;
  const views = [
    ["overview", "Overview", `<div class="lead${x.image ? " has-shot" : ""}"><div><p class="lede">${esc(x.summary)}</p>
${x.links.length ? `<p class="actions">${x.links.map((l, n) => `<a class="btn${n ? " btn-quiet" : ""}" href="${l.url}"${x.health && l.label !== "Code" ? " data-demo" : ""} ${ext}>${l.label === "Code" ? glyph("github") : ""}${esc(l.label)}</a>`).join("")}</p>` : ""}
${x.health ? `<p class="health" data-health="${x.health}" role="status"></p>` : ""}${x.note ? `<p class="note">${esc(x.note)}</p>` : ""}</div>
${x.image ? `<figure class="shot-img"><img src="/assets/${x.image.src}" width="${x.image.w}" height="${x.image.h}" loading="lazy" decoding="async" alt="${esc(x.image.alt)}"></figure>` : ""}</div>${x.metrics ? `<ul class="metrics">${x.metrics.map(([a, b]) => `<li><b>${esc(a)}</b> <span>${esc(b)}</span></li>`).join("")}</ul>` : `<p class="result"><b>Result</b> ${esc(x.result)}</p>`}`],
    ["how", "How it works", `<ol class="flow">${x.flow.map((f) => `<li>${esc(f)}</li>`).join("")}</ol><h2>Built with</h2><p class="tags">${x.stack.map((t) => `<span class="tag">${esc(t)}</span>`).join(" ")}</p>`],
    ["details", "Details", `<div class="facets">${facet("Problem", x.problem)}${facet("Approach", x.approach)}${facet("My part", x.role)}${facet("Result", x.result)}</div>`],
  ];
  if (x.log) views.push(["story", "Story", `<ol class="log">${x.log.map(([a, b]) => `<li><span>${esc(a)}</span><p>${esc(b)}</p></li>`).join("")}</ol>`]);
  if (papers.length || awards.length) views.push(["recognition", "Recognition", `<ul class="linked">${papers.map((a) => `<li><a href="/research/#${a.id}">${esc(a.title)}</a> <span>${esc(a.status)}, ${esc(a.venue)}</span></li>`).join("")}${awards.map((a) => `<li><a href="/achievements/#${a.id}">${esc(a.title)}</a> <span>${esc(a.rank)}</span></li>`).join("")}</ul>`]);
  const id = (v) => `${x.slug}-${v}`;
  return win({
    id: `work-${x.slug}`, url: `/work/${x.slug}/`, title: x.name, size: projectSize, icon: file(x.field, x.field), named: true,
    nav: `<a class="to-folder" href="/projects/">${glyph("back")}<span>Projects</span></a>`,
    tools: switcher(`${x.name} sections`, views.map(([v, name]) => [id(v), name])),
    main: `<div class="work"><header class="work-head">${file(x.field, x.field)}<div><p class="work-field">${esc(fields[x.field].name)}</p><h1>${esc(x.name)}</h1><p class="work-line">${esc(x.line)}</p></div></header>
${views.map(([v, , html], n) => panel(id(v), n, html)).join("\n")}
<nav class="pager" aria-label="More projects"><a href="/work/${prev.slug}/" rel="prev">${glyph("back")}<span>${esc(prev.name)}</span></a><a href="/work/${next.slug}/" rel="next"><span>${esc(next.name)}</span>${glyph("next")}</a></nav></div>`,
  });
}
