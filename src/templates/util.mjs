import { projects } from "../../content/projects.mjs";

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
export const ext = `target="_blank" rel="noopener"`;
export const skillId = (name) => `skill-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
export const project = (slug) => projects.find((x) => x.slug === slug);
export const projectLink = (slug) => `<a href="/work/${slug}/">${esc(project(slug).name)}</a>`;
