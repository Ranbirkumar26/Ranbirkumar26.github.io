// HTML for every page. Plain functions returning strings: the site is static,
// so a framework would only add JavaScript for visitors to download.
import { projects, fields } from "../content/projects.mjs";
import * as p from "../content/profile.mjs";

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
// API_BASE lets a local build talk to a local backend.
const API = process.env.API_BASE || "https://ranbir-portfolio-backend.onrender.com";
const STATUS = "https://raw.githubusercontent.com/Ranbirkumar26/Ranbirkumar26.github.io/master/status.json";
const ext = `target="_blank" rel="noopener"`;
const project = (slug) => projects.find((x) => x.slug === slug);
const projectLink = (slug) => `<a href="/work/${slug}/">${esc(project(slug).name)}</a>`;

const NAV = [["Work", "work"], ["Experience", "experience"], ["Research", "research"], ["About", "about"], ["Contact", "contact"]];

const ball = `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="var(--accent)"/><g fill="none" stroke="var(--bg)" stroke-width="1.1" stroke-linecap="round"><path d="M9.3 2.6c2.9 6 2.9 12.8 0 18.8M14.7 2.6c-2.9 6-2.9 12.8 0 18.8" stroke-dasharray="1.6 1.7"/><path d="M12 1.6v20.8"/></g></svg>`;

const logo = {
  github: `<svg class="logo" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>`,
  linkedin: `<svg class="logo" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.128 2.062 2.062 0 0 1 0 4.128zM7.119 20.452H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>`,
};

export function layout({ title, description, path, body, assets, current, noindex }) {
  const url = p.profile.site.replace(/\/$/, "") + path;
  const links = (cls) => NAV.map(([name, id]) => `<a class="${cls}" href="/#${id}" data-nav="${id}"${current === id ? ` aria-current="true"` : ""}>${name}</a>`).join("");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' '${assets.themeHash}'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self' ${API} https://raw.githubusercontent.com; base-uri 'self'; form-action 'self'; object-src 'none'">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${noindex ? `<meta name="robots" content="noindex">` : `<link rel="canonical" href="${url}">`}
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${p.profile.site}assets/og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Ranbir Kumar, with his projects drawn as a cricket wagon wheel">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="${assets.themeColor}">
<link rel="icon" href="/assets/icon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/sofia-sans-extra-condensed.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/hanken-grotesk.woff2" as="font" type="font/woff2" crossorigin>
<script>${assets.themeScript}</script>
<link rel="stylesheet" href="/${assets.css}">
<script type="module" src="/${assets.js}"></script>
</head>
<body data-api="${API}" data-status="${STATUS}" data-assistant="/${assets.assistant}">
<a class="skip" href="#main">Skip to content</a>
<header class="top"><div class="wrap top-row">
<a class="wordmark" href="/">Ranbir Kumar</a>
<nav class="nav" aria-label="Main">${links("nav-link")}</nav>
<div class="tools"><a class="tool" href="/${p.profile.resume}" ${ext}>Resume</a><button class="tool tool-ask" type="button" data-ask aria-haspopup="dialog">Ask</button><button class="ball" type="button" data-theme-toggle aria-label="Switch theme">${ball}</button></div>
</div></header>
<main id="main" tabindex="-1">
${body}
</main>
<footer class="foot"><div class="wrap foot-row"><p>Ranbir Kumar</p><p><a href="${p.profile.github}" ${ext}>${logo.github}GitHub</a><a href="${p.profile.linkedin}" ${ext}>${logo.linkedin}LinkedIn</a><a href="mailto:${p.profile.email}">Email</a><a href="/${p.profile.resume}" ${ext}>Resume</a></p></div></footer>
<nav class="tabs" aria-label="Sections">${links("tab")}</nav>
<dialog class="ask" id="ask" aria-labelledby="ask-title">
<div class="ask-head"><h2 id="ask-title">Ask about my work</h2><button type="button" class="close" data-ask-close aria-label="Close">Close</button></div>
<div class="ask-log" id="ask-log" role="log" aria-live="polite" tabindex="0" aria-label="Conversation"><p class="ask-intro">Answers come from my resume and this site. Ask about a project, a skill or my experience.</p><div class="ask-ideas" id="ask-ideas"><button type="button">What does he do at Lexsi Labs?</button><button type="button">How does IORA DocQA work?</button><button type="button">What robotics work has he done?</button><button type="button">Why hire him for an AI role?</button></div></div>
<form class="ask-form" id="ask-form"><label class="sr" for="ask-input">Your question</label><input id="ask-input" name="q" type="text" maxlength="600" autocomplete="off" placeholder="Type a question" required><button class="btn" type="submit">Send</button></form>
</dialog>
</body>
</html>
`;
}

// The project map is a wagon wheel, the cricket chart of where a batter scored.
// One line per project: direction is the field, length is the size of the build.
const ROPE = 244;
const REACH = { 1: ROPE, 2: 178 };
const at = (deg, r) => [300 + r * Math.sin(deg * Math.PI / 180), 300 - r * Math.cos(deg * Math.PI / 180)].map((n) => +n.toFixed(1));

export function wheel() {
  const keys = Object.keys(fields), sector = 360 / keys.length;
  let order = 0, shots = "", labels = "", sectors = "";
  keys.forEach((key, k) => {
    const mid = k * sector;
    const [ax, ay] = at(mid - sector / 2, ROPE), [bx, by] = at(mid + sector / 2, ROPE);
    sectors += `<path class="sector" data-field="${key}" d="M300 300L${ax} ${ay}A${ROPE} ${ROPE} 0 0 1 ${bx} ${by}Z"/>`;
    const group = projects.filter((x) => x.field === key), step = sector / group.length;
    group.forEach((x, i) => {
      const deg = mid - sector / 2 + step * (i + 0.5), end = 300 - REACH[x.scale], six = x.scale === 1;
      // Trails start clear of the pitch and widen outwards, so fourteen of them
      // never pile up into a knot at the centre.
      const ball = six
        ? `<circle r="10"/><path d="M-3.4 -7.6Q0 0 -3.4 7.6M3.4 -7.6Q0 0 3.4 7.6"/>`
        : `<circle r="6.5"/>`;
      shots += `<a href="/work/${x.slug}/" tabindex="-1" class="shot s${x.scale}" data-slug="${x.slug}" data-field="${key}" data-deg="${((deg + 360) % 360).toFixed(1)}"><g transform="rotate(${deg.toFixed(2)} 300 300)"><g class="flight" style="--i:${order++}"><path class="trail" d="M299.4 252L${six ? 295.5 : 296.5} ${end}H${six ? 304.5 : 303.5}L300.6 252Z"/><g transform="translate(300 ${end})"><g class="ball-end">${ball}</g></g></g></g></a>`;
    });
    // Labels on the lower half run the other way round so they read upright.
    const flip = mid > 95 && mid < 265, r = flip ? 288 : 274;
    const [cx, cy] = at(flip ? mid + 50 : mid - 50, r), [dx, dy] = at(flip ? mid - 50 : mid + 50, r);
    labels += `<path id="arc-${key}" d="M${cx} ${cy}A${r} ${r} 0 0 ${flip ? 0 : 1} ${dx} ${dy}" fill="none"/><text data-field="${key}"><textPath href="#arc-${key}" startOffset="50%" text-anchor="middle">${esc(fields[key].name)}</textPath></text>`;
  });
  const first = project("iora-docqa");
  return `<div class="wheel" id="wheel">
<svg viewBox="0 0 600 600" aria-hidden="true" focusable="false"><defs><pattern id="mow" width="76" height="600" x="262" patternUnits="userSpaceOnUse"><rect class="mown" width="38" height="600"/></pattern><radialGradient id="trail" gradientUnits="userSpaceOnUse" cx="300" cy="300" r="${ROPE}"><stop class="chalk" offset=".2" stop-opacity=".08"/><stop class="chalk" offset=".72" stop-opacity=".9"/><stop class="chalk" offset="1"/></radialGradient><radialGradient id="shade"><stop offset=".55" stop-opacity="0"/><stop offset="1" stop-opacity=".2"/></radialGradient></defs>
<circle class="turf" cx="300" cy="300" r="262"/><circle cx="300" cy="300" r="262" fill="url(#mow)"/><circle cx="300" cy="300" r="262" fill="url(#shade)"/>${sectors}<circle class="ring" cx="300" cy="300" r="118"/><circle class="rope" cx="300" cy="300" r="${ROPE}"/><rect class="pitch" x="289" y="264" width="22" height="72" rx="2"/><path class="crease" d="M289 273H311M289 327H311"/>${shots}<g class="arc">${labels}</g></svg>
<a class="readout" id="readout" href="/work/${first.slug}/"><strong>${esc(first.name)}</strong><span>${esc(first.line)}</span></a>
</div>`;
}

const headline = (x) => x.metrics?.[0] ? `<span class="row-stat"><b>${esc(x.metrics[0][0])}</b> ${esc(x.metrics[0][1])}</span>` : `<span class="row-stat"></span>`;

function workList() {
  const row = (x) => `<li><a class="row" href="/work/${x.slug}/"><span class="row-name">${esc(x.name)}</span><span class="row-line">${esc(x.line)}</span>${headline(x)}</a></li>`;
  return `<div class="groups">${Object.entries(fields).map(([key, f]) => `<div class="group"><h3>${esc(f.name)}</h3><ul class="rows">${projects.filter((x) => x.field === key).map(row).join("")}</ul></div>`).join("")}</div>
<div class="more"><p>These are two picks from each field. The rest of my code is on GitHub.</p><p class="actions"><a class="btn btn-quiet" href="${p.profile.github}" ${ext}>${logo.github}More on GitHub</a><a class="btn btn-quiet" href="${p.profile.linkedin}" ${ext}>${logo.linkedin}Connect on LinkedIn</a></p></div>`;
}

function experience(x) {
  return `<section id="experience" class="band"><div class="wrap"><h2>${esc(x.heading)}</h2><div class="jobs">${x.entries.map((e) => `<article class="job"><p class="job-when">${esc(e.date)}${e.badge ? ` <span class="chip">${esc(e.badge)}</span>` : ""}</p><div class="job-body"><h3>${esc(e.role)} <span class="job-org">${esc(e.org)}</span></h3><p class="job-tag">${esc(e.tagline)}</p><ul>${e.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>${e.impact.length ? `<p class="job-stats">${e.impact.map(([a, b]) => `<span><strong>${esc(a)}</strong> ${esc(b)}</span>`).join(" ")}</p>` : ""}${e.tags.length ? `<p class="tags">${e.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join(" ")}</p>` : ""}</div></article>`).join("")}</div></div></section>`;
}

function research() {
  return `<section id="research"><div class="wrap"><h2>Research and awards</h2>
<div class="split"><div><h3 class="sub">Papers</h3><ul class="papers">${p.papers.map((x) => `<li><p class="paper-state${x.status === "Accepted" ? " is-in" : ""}">${esc(x.status)}, ${esc(x.venue)}</p><h4>${esc(x.title)}</h4><p>${esc(x.text)}</p><p class="see">Related work: ${projectLink(x.project)}</p></li>`).join("")}</ul></div>
<div><h3 class="sub">Patent</h3><div class="patent"><p class="paper-state is-in">${esc(p.patent.status)}</p><h4>${esc(p.patent.title)}</h4><p>${esc(p.patent.text)}</p><p><a href="${p.patent.url}" ${ext}>Read the patent</a></p></div>
<h3 class="sub">Certifications</h3><details class="certs"><summary>${p.certifications.length} certificates from Cisco and IBM</summary><ul>${p.certifications.map((c) => `<li><a href="${c.url.startsWith("http") ? c.url : `/${c.url}`}" ${ext}>${esc(c.title)}</a><span>${esc(c.by)}</span></li>`).join("")}</ul></details></div></div>
<h3 class="sub" id="awards">Competitions</h3><ul class="awards">${p.awards.map((a) => `<li><p class="rank">${esc(a.rank)}</p><h4>${esc(a.title)}</h4><p>${esc(a.text)}</p><p class="see">Built for it: ${projectLink(a.project)}</p></li>`).join("")}</ul></div></section>`;
}

function about() {
  const e = p.education;
  return `<section id="about" class="band"><div class="wrap"><h2>From the workshop to the model</h2>
<div class="story"><div class="prose">${p.about.map((t) => `<p>${esc(t)}</p>`).join("")}<dl class="facts"><div><dt>Now</dt><dd>${esc(p.profile.now)}</dd></div><div><dt>Based in</dt><dd>${esc(p.profile.base)}</dd></div><div><dt>Leading</dt><dd>60 rover members through 5 sub-leads, with a Rs. 10 lakh budget. ${projectLink("rover-abhimanyu")}</dd></div></dl></div>
<figure><img src="/assets/ranbir-workshop.webp" width="900" height="1125" loading="lazy" decoding="async" alt="Ranbir in the robotics workshop, cutting metal with an angle grinder that throws orange sparks"><figcaption>In the Technocrats Robotics workshop</figcaption></figure></div>
<div class="split"><div><h3 class="sub" id="education">Education</h3><h4>${esc(e.degree)}</h4><p>${esc(e.school)}<br>${esc(e.dates)}, CGPA ${esc(e.cgpa)}</p><details><summary>Coursework</summary><p>${e.coursework.map(esc).join(", ")}</p></details></div>
<div><h3 class="sub">Off hours</h3><dl class="off">${p.offHours.map((o) => `<div><dt>${esc(o.name)}</dt><dd>${esc(o.text)}${o.project ? ` ${projectLink(o.project)}` : ""}</dd></div>`).join("")}</dl></div></div></div></section>`;
}

function contact() {
  const c = p.profile;
  return `<section id="contact"><div class="wrap split"><div><h2>Get in touch</h2><p class="lede">${esc(c.availability)}. Tell me what you're building.</p>
<ul class="ways"><li><span>Email</span><a href="mailto:${c.email}">${c.email}</a></li><li><span>Phone</span><a href="tel:${c.phone.replace(/ /g, "")}">${c.phone}</a></li><li><span>LinkedIn</span><a href="${c.linkedin}" ${ext}>${logo.linkedin}ranbirkumar-ai</a></li><li><span>GitHub</span><a href="${c.github}" ${ext}>${logo.github}Ranbirkumar26</a></li><li><span>Resume</span><a href="/${c.resume}" ${ext}>Download the PDF</a></li></ul></div>
<form id="contact-form" class="form" novalidate><div class="field"><label for="c-name">Name</label><input id="c-name" name="name" autocomplete="name" required maxlength="120"><p class="err" id="c-name-err"></p></div><div class="field"><label for="c-email">Email</label><input id="c-email" name="email" type="email" autocomplete="email" required maxlength="200"><p class="err" id="c-email-err"></p></div><div class="field"><label for="c-msg">Message</label><textarea id="c-msg" name="message" rows="5" required maxlength="5000"></textarea><p class="err" id="c-msg-err"></p></div><div class="trap" aria-hidden="true"><label for="c-company">Company</label><input id="c-company" name="company" tabindex="-1" autocomplete="off"></div><button class="btn" type="submit">Send message</button><p class="form-state" id="form-state" role="status"></p></form></div></section>`;
}

export function home(assets, xp) {
  const c = p.profile;
  const person = { "@context": "https://schema.org", "@type": "Person", name: c.name, url: c.site, jobTitle: "AI Agent Intern", worksFor: { "@type": "Organization", name: "Lexsi Labs" }, alumniOf: "Vellore Institute of Technology, Chennai", sameAs: [c.github, c.linkedin] };
  return layout({
    title: "Ranbir Kumar: AI agents and robotics", path: "/", assets,
    description: "Ranbir Kumar builds AI agents, RAG systems and robots. AI Agent Intern at Lexsi Labs, Rover Lead at Technocrats Robotics, VIT Chennai.",
    body: `<section class="hero"><div class="wrap hero-grid"><div class="hero-copy"><h1>${esc(c.headline)}</h1><p class="lede">${esc(c.intro)}</p><p class="actions"><a class="btn" href="#work">See the work</a><a class="btn btn-quiet" href="/${c.resume}" ${ext}>Resume</a><button class="btn btn-quiet" type="button" data-ask aria-haspopup="dialog">Ask a question</button></p></div>
<div class="hero-map">${wheel()}<p class="note">Every shot is a project. The longer the shot, the bigger the build; a red ball means it reached the boundary. Pick one to read about it.</p></div></div></section>
<section id="work"><span id="projects"></span><div class="wrap"><h2>Work</h2>${workList()}</div></section>
${experience(xp)}${research()}${about()}${contact()}
<script type="application/ld+json">${JSON.stringify(person).replace(/</g, "\\u003c")}</script>`,
  });
}

export function projectPage(x, i, assets) {
  const prev = projects[(i - 1 + projects.length) % projects.length], next = projects[(i + 1) % projects.length];
  const papers = p.papers.filter((a) => a.project === x.slug), awards = p.awards.filter((a) => a.project === x.slug);
  return layout({
    title: `${x.name}: ${x.line}`, description: x.summary, path: `/work/${x.slug}/`, assets, current: "work",
    body: `<article class="wrap page"><p class="crumb"><a href="/#work">Work</a> <span aria-hidden="true">/</span> ${esc(fields[x.field].name)}</p>
<h1>${esc(x.name)}</h1><p class="lede">${esc(x.summary)}</p>
${x.links.length ? `<p class="actions">${x.links.map((l, n) => `<a class="btn${n ? " btn-quiet" : ""}" href="${l.url}"${x.health && l.label !== "Code" ? " data-demo" : ""} ${ext}>${esc(l.label)}</a>`).join("")}${x.health ? `<span class="health" data-health="${x.health}" role="status"></span>` : ""}</p>` : ""}
${x.note ? `<p class="note">${esc(x.note)}</p>` : ""}
${x.metrics ? `<ul class="metrics">${x.metrics.map(([a, b]) => `<li><b>${esc(a)}</b> <span>${esc(b)}</span></li>`).join("")}</ul>` : ""}
<h2 class="sub">How it works</h2><ol class="flow">${x.flow.map((f) => `<li>${esc(f)}</li>`).join("")}</ol>
<div class="facets"><section><h2>Problem</h2><p>${esc(x.problem)}</p></section><section><h2>Approach</h2><p>${esc(x.approach)}</p></section><section><h2>My part</h2><p>${esc(x.role)}</p></section><section><h2>Result</h2><p>${esc(x.result)}</p></section></div>
${x.image ? `<figure class="shot-img"><img src="/assets/${x.image.src}" width="${x.image.w}" height="${x.image.h}" loading="lazy" decoding="async" alt="${esc(x.image.alt)}"></figure>` : ""}
${x.log ? `<h2 class="sub">The road so far</h2><ol class="log">${x.log.map(([a, b]) => `<li><span>${esc(a)}</span><p>${esc(b)}</p></li>`).join("")}</ol>` : ""}
<h2 class="sub">Built with</h2><p class="tags">${x.stack.map((t) => `<span class="tag">${esc(t)}</span>`).join(" ")}</p>
${papers.length || awards.length ? `<h2 class="sub">Recognition</h2><ul class="linked">${papers.map((a) => `<li><a href="/#research">${esc(a.title)}</a> ${esc(a.status)}, ${esc(a.venue)}</li>`).join("")}${awards.map((a) => `<li><a href="/#awards">${esc(a.title)}</a> ${esc(a.rank)}</li>`).join("")}</ul>` : ""}
<nav class="pager" aria-label="More projects"><a href="/work/${prev.slug}/" rel="prev"><span>Previous</span>${esc(prev.name)}</a><a href="/work/${next.slug}/" rel="next"><span>Next</span>${esc(next.name)}</a></nav></article>`,
  });
}

export const notFound = (assets) => layout({
  title: "Page not found: Ranbir Kumar", description: "This page doesn't exist.", path: "/404.html", assets, noindex: true,
  body: `<section class="wrap page"><h1>That one went over the boundary</h1><p class="lede">There's no page at this address. The link may be old, or mistyped.</p><p class="actions"><a class="btn" href="/#work">See the work</a><a class="btn btn-quiet" href="/">Go home</a></p></section>`,
});
