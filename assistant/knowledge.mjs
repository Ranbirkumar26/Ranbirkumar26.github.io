// Builds the assistant's knowledge from the same content files as the site, so
// updating the portfolio updates the assistant. Nothing else is ever indexed:
// no old resumes, no repository contents, no visitor messages.
import { projects, fields } from "../content/projects.mjs";
import * as p from "../content/profile.mjs";

const list = (items) => items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;

export function buildKnowledge() {
  const chunks = [];
  const add = (chunk) => chunks.push({ aliases: [], ...chunk });

  for (const x of projects) {
    add({
      id: `project.${x.slug}`, type: "project", title: x.name, aliases: x.aliases, url: `work/${x.slug}/`,
      field: x.field, scale: x.scale, resume: !!x.resume, stack: x.stack,
      parts: { summary: x.summary, problem: x.problem, approach: x.approach, role: x.role, result: x.result, note: x.note || "", links: x.links.map((l) => `${l.label}: ${l.url}`).join(", ") },
      text: `${x.name}: ${x.line}. ${x.summary} Problem: ${x.problem} Approach: ${x.approach} Ranbir's contribution: ${x.role} Result: ${x.result} Built with ${list(x.stack)}.${x.note ? ` ${x.note}` : ""}`,
    });
  }
  for (const r of p.roles) {
    add({ id: `role.${r.id}`, type: "role", title: `${r.title} at ${r.org}`, org: r.org, dates: r.dates, aliases: r.aliases, url: "experience/",
      text: `Ranbir ${r.dates.includes("present") ? "is" : "was"} ${/^[AEIOU]/.test(r.title) ? "an" : "a"} ${r.title} at ${r.org} (${r.place}), ${r.dates}. ${r.text}` });
  }
  for (const x of p.papers) {
    add({ id: `paper.${x.id}`, type: "paper", title: x.title, aliases: x.aliases, url: "research/",
      text: `"${x.title}" is ${x.status === "Accepted" ? `accepted at ${x.venue}` : x.status === "Submitted" ? `submitted to ${x.venue}` : x.venue === "Journal" ? "under review at a peer-reviewed journal" : `under review at ${x.venue}`}. ${x.text}` });
  }
  add({ id: "patent", type: "patent", title: `${p.patent.title} patent`, aliases: ["patent", "patents", "patrolling robot", "patrol robot"], url: "research/",
    text: `Ranbir has a published patent for an autonomous patrolling robot. ${p.patent.text}` });
  for (const x of p.awards) {
    add({ id: `award.${x.id}`, type: "award", title: x.title, aliases: x.aliases, url: "achievements/", text: `${x.title}: ${x.text}` });
  }
  add({ id: "topic.education", type: "topic", title: "Education", url: "education/",
    text: `Ranbir is studying for a ${p.education.degree} at ${p.education.school}, ${p.education.dates}, with a CGPA of ${p.education.cgpa} out of 10. Coursework includes ${list(p.education.coursework)}.` });
  add({ id: "topic.certifications", type: "topic", title: "Certifications", url: "education/#certificates",
    text: `Ranbir's certifications include ${list(p.certifications.slice(0, 3).map((c) => `${c.title} (${c.by.split(",")[0]})`))}, along with further Cisco Networking Academy certificates linked on the site.` });
  add({ id: "topic.leadership", type: "topic", title: "Leadership", url: "work/rover-abhimanyu/",
    text: "Ranbir is Rover Lead at Technocrats Robotics, VIT Chennai. He leads 60 members through 5 sub-leads, runs workshops and manages a Rs. 10 lakh budget. At IORA he led delivery of DocQA as founding member and project manager." });
  add({ id: "topic.interests", type: "topic", title: "Outside work", url: "about/",
    text: "Outside work Ranbir is into the gym, cricket and cooking. The gym led to Agla Rep, a camera-based coach that judges each rep, and cricket inspired the wagon-wheel project map on this site." });
  add({ id: "topic.profile", type: "topic", title: "About Ranbir", url: "about/",
    text: `Ranbir Kumar is an AI engineer and robotics lead studying Computer Science (AI and ML) at VIT Chennai. He is an AI Agent Intern at Lexsi Labs and Rover Lead at Technocrats Robotics. He builds agents, RAG systems and computer vision that can show their evidence, including IORA DocQA, LogPulse and the Website QA Agent.` });
  add({ id: "topic.availability", type: "topic", title: "Availability", url: "contact/",
    text: `Ranbir is open to internships, research collaborations and full-time roles in AI, RAG systems, computer vision and robotics. He is based in ${p.profile.base}. The contact form or ${p.profile.email} is the best way to reach him.` });

  const skills = [...new Set(p.skillGroups.flatMap((g) => g.skills))];
  const technologies = [...new Set([...skills, ...projects.flatMap((x) => x.stack)])];
  return { chunks, fields, skillGroups: p.skillGroups, technologies, contact: { email: p.profile.email, phone: p.profile.phone, github: p.profile.github, linkedin: p.profile.linkedin, site: p.profile.site, resume: p.profile.site + p.profile.resume }, base: p.profile.base };
}
