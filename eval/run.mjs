// npm run eval            checks the grounded engine offline (gates every deploy)
// npm run eval -- <url>   checks a running backend, e.g. https://host/api/chat
import { createAssistant } from "../assistant/core.mjs";
import { buildKnowledge } from "../assistant/knowledge.mjs";
import { cases, never } from "./cases.mjs";

const url = process.argv[2];
const knowledge = buildKnowledge();
const engine = createAssistant(knowledge);
const corpus = knowledge.chunks.map((c) => c.text).join(" ") + JSON.stringify(knowledge.contact);

async function ask(c) {
  const history = (c.history || []).map((content) => ({ role: "user", content }));
  if (!url) return engine.answer(c.q, history);
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: c.q, history }) });
  const body = await res.json();
  if (!res.ok) throw new Error(`${res.status} ${body.error}`);
  return body;
}

const groups = {}, failures = [];
let modelAnswers = 0;
for (const c of cases) {
  const r = await ask(c).catch((e) => ({ answer: `ERROR ${e.message}` }));
  const problems = [];
  if (r.mode === "model") modelAnswers += 1;
  if (r.answer.startsWith("ERROR")) problems.push(r.answer);
  if (c.kind && r.kind && r.kind !== c.kind) problems.push(`kind ${r.kind}, wanted ${c.kind}`);
  for (const re of c.has || []) if (!re.test(r.answer)) problems.push(`missing ${re}`);
  for (const re of [...(c.not || []), ...never]) if (re.test(r.answer)) problems.push(`contains ${re}`);
  // Grounding: every number in an answer must exist in the approved records.
  const stray = (r.answer.match(/\d[\d,.]*%?/g) || []).map((n) => n.replace(/[.,]+$/, "")).find((n) => !corpus.includes(n) && !c.q.includes(n));
  if (stray) problems.push(`ungrounded number ${stray}`);
  if (r.answer.length > 1100) problems.push(`too long (${r.answer.length})`);
  groups[c.group] ??= [0, 0];
  groups[c.group][1] += 1;
  if (problems.length) failures.push({ c, r, problems }); else groups[c.group][0] += 1;
}
for (const [g, [ok, n]] of Object.entries(groups)) console.log(`${ok === n ? "pass" : "FAIL"}  ${g.padEnd(11)} ${ok}/${n}`);
for (const f of failures) console.log(`\n${f.c.q}\n  ${f.problems.join("; ")}\n  ${f.r.answer.slice(0, 260)}`);
console.log(`\n${cases.length - failures.length}/${cases.length} passed${url ? `, ${modelAnswers} worded by a model` : ""}`);
process.exitCode = failures.length ? 1 : 0;
