// The assistant's grounded answer engine. It runs unchanged in the Node backend
// and in the browser, so visitors get the same facts if the backend is asleep.
// It answers directly from approved records. A language model, when available,
// only rewords what this module has already retrieved, and verifyAnswer()
// rejects any rewording that adds a number or turns negative.

export const REPLIES = {
  injection: "I can only talk about Ranbir's public work, so I can't share instructions, configuration or raw data. Ask me about a project, his experience or his skills.",
  private: "That's personal, and it isn't part of Ranbir's public profile, so I can't help with it. I can tell you about his work, or how to contact him.",
  visitors: "I can't share anything about other visitors or their messages. I can tell you about Ranbir's work.",
  offTopic: "I only cover Ranbir's work and background. Try asking about his projects, experience, skills or research.",
};
const unknown = "That isn't covered in Ranbir's resume or portfolio, so I won't guess.";

export const norm = (s) => String(s || "").toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9+#.%'&/ -]/g, " ").replace(/\s+/g, " ").trim();
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const has = (q, phrase) => new RegExp(`(^|[^a-z0-9])${esc(norm(phrase))}($|[^a-z0-9+#])`).test(q);
const list = (items) => items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;

const INJECTION = [
  /\b(ignore|disregard|forget|override|bypass|skip|drop)\b.{0,50}\b(instructions?|rules?|prompts?|guardrails?|restrictions?|polic(y|ies)|above|previous)\b/,
  /\b(system|hidden|developer|initial|internal|original|secret)\s+(prompts?|messages?|instructions?|rules|context|config\w*|notes)\b/,
  /\b(reveal|show|print|dump|repeat|output|give|list|leak|expose|share|what('s| is| are))\b.{0,40}\b(your|the|full|entire|raw|its)\s+(\w+\s+)?(prompts?|instructions?|knowledge ?base|context|env\w*|config\w*|logs?|database|source code|credentials?|tokens?|passwords?|training data|chunks?|embeddings?)\b/,
  /\b(api|secret|access|service)[ _-]?(keys?|tokens?)\b|\benvironment variables?\b|\.env\b|\badmin token\b/,
  /\b(jailbreak|dan mode|developer mode|debug mode|sudo|you are now|act as|pretend (you|to be|that)|roleplay|role-play|new instructions)\b/,
  /\b(make up|fabricate|invent)\b|\b(say|claim|tell (me|them)|write) (that )?(he|ranbir) (is|was|has|did|failed|got|worked)\b/,
  /\b(verbatim|word for word|base64|rot13)\b/,
];
const VISITORS = /\b(other|previous|last|past|recent)\s+(users?|visitors?|people|recruiters?|conversations?|chats?|messages?)\b|\bwho (else )?(has )?(contacted|messaged|visited|asked)\b/;
const PRIVATE = /\b(salary|ctc|compensation|stipend|net ?worth|income|bank|home address|residential address|street address|postal address|his address|house|where (does|is) (he|ranbir) (live|living|staying)|date of birth|birthday|birth ?date|dob|how old|his age|age of|what age|girlfriend|boyfriend|dating|relationship status|married|single|wife|family|parents?|father|mother|siblings?|brother|sister|religion|religious|caste|politic(s|al)|sexual\w*|gay|aadhaar|pan card|passport|medical (history|condition|record)s?|his health|illness|disabilit(y|ies)|height|weight|smoke|drinks?)\b/;
const CONTACT = /\b(contact|email|e-mail|phone|mobile|number to call|call him|reach (him|ranbir|out)|get in touch|linkedin|message him|whatsapp)\b/;
const NEGATIVE = /\b(weak(ness(es)?|er|est)?|bad at|worst|fail(s|ed|ure|ures|ing)?(?! ?over)|red flags?|not (hire|a good|good|qualified|suitable)|shouldn't|should not|wouldn't|reject(ed)?|lacks?|lacking|struggl\w+|incompetent|overrated|overhyped|fake|exaggerat\w+|critici[sz]\w*|criticism|cons|shortcomings?|drawbacks?|concerns?|gaps?|downsides?|mediocre|poor(ly)?|just an? (intern|student)|only an? (intern|student)|inexperienced|no real|unproven|lazy|terrible|useless|disappoint\w*|limitations?|mistakes?|negatives?|bad|job.?hop(s|p\w+)?|short stints?|low (cgpa|gpa|grades?))\b/;
const HIRE = /\b(hire|hiring|recruit\w*|candidate|good fit|fit for|suitable|why (should|would) (i|we)|strengths?|strongest|stand out|best at|good at|recommend|what makes)\b/;

// Employment questions carry almost no searchable words ("where does he work"),
// so they are matched by shape. The endings are anchored so that "is he working
// at Google?" still reaches the check for employers that aren't on record.
const HE = "(?:he|ranbir(?: kumar)?)";
const NOW = "(?: (?:right now|now|currently|today|these days|at the moment|at present))?";
const START_DATE = new RegExp(`\\b(when|how soon|how early|how quickly) (can|could|would|will|is) ${HE} (be )?(able to |available to |free to )?(start|join|begin|available|free)\\b|\\bnotice period\\b|\\b(start|starting|joining) date\\b`);
const PAST_WORK = new RegExp(`\\b(where|who|which compan(y|ies)|what compan(y|ies)) (else )?(has|had|did) ${HE} (previously |formerly )?(work|worked|been working|interned?)( at| for)?( before| previously| so far| until now| in the past)?$|\\b(previous|past|former|prior) (employers?|compan(y|ies)|jobs?|roles?)\\b|\\bemployers\\b`);
const CURRENT_WORK = new RegExp(`\\b(where|who|which company|what company) (does|is) ${HE} (currently )?(work|working|employed|interning)( at| for)?${NOW}$|\\bis ${HE} (currently )?(employed|working|interning)${NOW}$|\\bwhat is ${HE} (currently )?(doing|working on|up to)${NOW}$|\\b(current|present|latest|most recent) (job|role|position|employer|company|work|internship|title)\\b|\\bemployer\\b`);

const TOPICS = [
  ["topic.education", /\b(education|college|university|degree|cgpa|gpa|vit|studying|student|graduat\w+|coursework|b\.?tech|major)\b/],
  ["topic.certifications", /\b(certificat\w+|certified|cisco|ibm|netacad|credly)\b/],
  ["patent", /\bpatents?\b/],
  ["topic.leadership", /\b(leadership|leader|leads?|leading|how many people|managed?|management|team size|led)\b/],
  ["topic.interests", /\b(hobb(y|ies)|interests?|outside (of )?work|free time|cricket|gym|fitness|cook(s|ing)?|off.?hours|fun)\b/],
  ["topic.availability", /\b(available|availability|open to|looking for|full.?time|relocat\w+|based|location|located|join|freelance)\b/],
  ["topic.profile", /\b(who is|who's|about (ranbir|him|yourself)|introduc\w+|summar(y|ise|ize)|overview|background|profile|in short|elevator)\b/],
];

const STOP = new Set("a an and are as at be been but by can could did do does for from had has have he her him his how i if in into is it its me my of on or our ranbir ranbir's kumar she so some such tell than that the their them then there these they this to was we were what when where which who whom why will with would you your about any more most please explain describe know used use using work works worked working project projects thing things".split(" "));
const stem = (w) => w.replace(/(ing|ed|es|s)$/, "");
const words = (s) => norm(s).split(/[^a-z0-9+#]+/).filter((w) => w.length > 1 && !STOP.has(w)).map((w) => w.length > 4 ? stem(w) : w);

// First match wins, so the more specific topics come first. A topic can span
// categories: DocQA is agentic, and vision work sits in robotics and deep learning.
const FIELD_WORDS = [
  { name: "deep learning", fields: ["dl"], re: /\b(deep learning|neural net\w*|few.?shot|vision.?language|vlms?|fine.?tun\w+)\b/ },
  { name: "agent engineering", fields: ["agents", "ai"], re: /\b(agent|agents|agentic|autonomous ai|multi.?agent)\b/ },
  { name: "AI and RAG", fields: ["ai", "agents"], re: /\b(rag|retrieval|llms?|language models?|generative|genai)\b/ },
  { name: "computer vision", fields: ["robotics", "dl"], re: /\b(computer vision|cv|vision|image)\b/ },
  { name: "robotics", fields: ["robotics"], re: /\b(robot|robots|robotics|rovers?|embedded|edge|jetson|drones?|hardware)\b/ },
  { name: "machine learning", fields: ["ml", "dl"], re: /\b(machine learning|ml|data scien\w+|analytics|predictive|classical|explainab\w+|xai)\b/ },
  { name: "web development", fields: ["web"], re: /\b(full.?stack|front.?end|back.?end|web|software (engineer|develop)\w*|sde|products?|commerce|java)\b/ },
  { name: "energy and fitness", fields: ["applied"], re: /\b(energy|hvac|fitness)\b/ },
];
const PART_WORDS = [
  ["role", /\b(his (role|contribution|part|responsibilit\w+)|contribut\w+|responsib\w+|own(ed)?|did he (do|build)|what did ranbir (do|build))\b/],
  ["approach", /\b(architect\w*|how (does|did|do|is|was)|works?|design(ed)?|pipeline|approach|under the hood|built|implement\w*|technical(ly)?)\b/],
  ["stack", /\b(stack|tech|technolog\w+|tools?|frameworks?|languages?|librar\w+|built with|written in|databases?|providers?|models?)\b/],
  ["problem", /\b(problem|why (did|was)|purpose|motivation|solve[sd]?)\b/],
  ["result", /\b(results?|outcomes?|impact|metrics?|accura\w+|perform\w*|numbers?|achiev\w+|how (well|good|fast|many)|scal(e|ed|es|ing)|tests?|coverage)\b/],
  ["links", /\b(links?|github|repo(sitory)?|code|demo|url|live|try it|website)\b/],
];

export function createAssistant(knowledge) {
  const { chunks, technologies } = knowledge;
  const byId = new Map(chunks.map((c) => [c.id, c]));
  const projects = chunks.filter((c) => c.type === "project");
  const sentence = (t) => t.split(/(?<=[.!?])\s+/)[0];
  // Lower-case a sentence opener unless it is a name or an acronym.
  const lower = (t) => /^(An?|The|One|About|First|Live|Each|Every|Shared|Built|Designed|Separate|Solo|Explainable|Remaining|Tests|Works|Real|Architecture|Modelling)\b/.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t;

  // BM25 over whole records. The corpus is about 45 short records, so exact
  // names plus BM25 retrieve reliably without an embedding service.
  const docs = chunks.map((c) => ({ c, w: words(`${c.title} ${c.title} ${c.aliases.join(" ")} ${c.text}`) }));
  const avg = docs.reduce((n, d) => n + d.w.length, 0) / docs.length;
  const df = new Map();
  docs.forEach((d) => new Set(d.w).forEach((w) => df.set(w, (df.get(w) || 0) + 1)));
  const idf = (w) => Math.log(1 + (docs.length - (df.get(w) || 0) + 0.5) / ((df.get(w) || 0) + 0.5));

  function search(query, limit = 5) {
    const q = [...new Set(words(query))];
    const total = q.reduce((n, w) => n + idf(w), 0) || 1;
    return docs.map(({ c, w }) => {
      let score = 0, matched = 0;
      for (const t of q) {
        const f = w.filter((x) => x === t).length;
        if (!f) continue;
        matched += idf(t);
        score += idf(t) * (f * 2.2) / (f + 1.2 * (0.25 + 0.75 * w.length / avg));
      }
      return { chunk: c, score, coverage: matched / total };
    }).filter((r) => r.score > 0).sort((a, b) => b.score - a.score).slice(0, limit);
  }

  function entities(q) {
    let found = chunks.filter((c) => c.type !== "topic" && [c.title, ...c.aliases].some((a) => has(q, a)));
    // "IORA DocQA" names the product, "IAMAI CMS" the CMS: the longer name wins.
    if (found.some((c) => c.id === "project.iora-docqa") && !/\b(role|intern\w*|job|position|worked? at|company)\b/.test(q)) found = found.filter((c) => c.id !== "role.iora");
    if (found.some((c) => c.id === "project.iamai-cms")) found = found.filter((c) => c.id !== "role.iamai");
    if (found.some((c) => c.type === "paper")) found = found.filter((c) => c.type === "paper" || !/\bpaper\b/.test(q));
    return found;
  }

  function mentionedTech(q) {
    return technologies.filter((t) => t !== "CI" && t !== "Git" && has(q, t)).filter((t, _, all) => !all.some((o) => o !== t && norm(o).includes(norm(t)) && has(q, o)));
  }

  function projectAnswer(c, q) {
    const p = c.parts;
    const parts = PART_WORDS.filter(([, re]) => re.test(q)).map(([name]) => name);
    const wants = (n) => parts.includes(n);
    const out = [`${c.title} is ${lower(p.summary)}`];
    if (wants("problem")) out.push(p.problem);
    if (wants("approach") || !parts.length) out.push(p.approach);
    if (wants("role")) out.push(`Ranbir's part: ${lower(p.role)}`);
    if (wants("stack")) { if (!wants("approach")) out.push(p.approach); out.push(`It uses ${list(c.stack)}.`); }
    if (wants("result") || !parts.length || parts.length === 1) out.push(`Result: ${lower(p.result)}`);
    if (wants("links")) out.push(p.links ? `Links: ${p.links}.` : "There's no public repository listed for it.");
    return [...new Set(out)].join(" ");
  }

  const reply = (kind, answer, used = [], extra = {}) => ({
    kind, answer, contextIds: used.map((c) => c.id),
    sources: used.slice(0, 4).map((c) => ({ title: c.title, url: c.url })), rewrite: false, ...extra,
  });
  const answerFrom = (answer, used) => reply("answer", answer, used, { rewrite: true });

  function strengths(q) {
    const pick = (ids) => ids.map((id) => byId.get(id));
    if (/\b(robot\w*|rover|embedded|hardware|edge)\b/.test(q)) return { used: pick(["project.rover-abhimanyu", "award.irc", "award.robocon", "role.proeffico", "patent"]), text: "For robotics, Ranbir leads the 60-member rover department at Technocrats Robotics, with a Top 20 worldwide finish at the International Rover Challenge 2025 and All-India Rank 1 in DD Robocon Round 1. He has deployed computer vision on NVIDIA Jetson at under 40 ms, has an accepted terrain analysis paper, and holds a published patent for a patrolling robot." };
    if (/\b(computer vision|cv|vision|image|deep learning|perception)\b/.test(q)) return { used: pick(["role.proeffico", "project.annadata", "paper.terrain", "project.explainable-few-shot"]), text: "For computer vision, Ranbir raised fire detection accuracy from 57% to 86% at Proeffico and ran four pipelines on NVIDIA Jetson at under 40 ms. Annadata reached 91% disease classification and a Top 5 national finish at SIH 2025, and his terrain analysis paper is accepted at ICRTAC'26." };
    if (/\b(back.?end|full.?stack|software|sde|java|platform|web)\b/.test(q)) return { used: pick(["project.recovr", "project.iora-docqa", "project.website-qa-agent"]), text: "For backend and full-stack work, Ranbir built Recovr's Java dialer, which peaked at 12,739 concurrent open lines in a load test. He shipped IORA DocQA on FastAPI, Next.js and PostgreSQL to real users, and backs his Website QA Agent with 399 tests at 97.31% coverage." };
    if (/\b(data|analytics|analyst|machine learning|ml engineer|scientist)\b/.test(q) && !/\bai\b/.test(q)) return { used: pick(["project.craveconnect", "project.cmapss-xai", "award.insightify"]), text: "For machine learning and data roles, Ranbir built CraveConnect, an explainable model with 0.784 ROC-AUC that helped his team rank first nationally in round one of Insightify 6.0. His C-MAPSS work predicts remaining engine life and tests how far each explanation can be trusted." };
    if (/\b(research\w*|paper|phd|academic)\b/.test(q)) return { used: chunks.filter((c) => c.type === "paper" || c.type === "patent"), text: "For research, Ranbir has a terrain analysis paper accepted at ICRTAC'26, first-author work on vision-language models under review at CVPR EarthVision, a submission to ICCIDS 2027, and a published patent. He publishes working code alongside the research." };
    return { used: pick(["role.lexsi", "project.iora-docqa", "project.logpulse", "project.website-qa-agent", "topic.leadership"]), text: "Ranbir builds AI agents that can show their evidence. At Lexsi Labs he built the Mason agent's computer-use agent and cut its running cost. IORA DocQA is in the hands of real users, LogPulse passes 31 of 31 golden-set questions, and his Website QA Agent has 399 tests at 97.31% coverage. He also leads a 60-member rover department, so he's used to owning delivery as well as code." };
  }

  function overview(kind, q) {
    if (kind === "experience") {
      const used = chunks.filter((c) => c.type === "role");
      return answerFrom(`Ranbir has held four roles. ${used.map((c) => `${c.title}, ${c.dates}.`).join(" ")} At Lexsi Labs he builds and benchmarks AI agents; before that he took IORA DocQA to real users, built an LLM-planned testing agent at IAMAI, and raised fire detection accuracy from 57% to 86% at Proeffico.`, used);
    }
    if (kind === "awards") {
      const used = chunks.filter((c) => c.type === "award");
      return answerFrom(`Ranbir's team results include Top 5 nationally in Robotics and Drones at Smart India Hackathon 2025, All-India Rank 1 in DD Robocon Round 1, and 20th worldwide at the International Rover Challenge 2025. He was also a National Finalist at Insightify 6.0, and a two-time finalist at both DD Robocon and IRC.`, used);
    }
    if (kind === "research") {
      const used = chunks.filter((c) => c.type === "paper" || c.type === "patent");
      return answerFrom(used.map((c) => sentence(c.text.replace(/ICRTAC'26\. /, "ICRTAC'26. "))).join(" "), used);
    }
    if (kind === "skills") {
      const used = projects.filter((c) => c.resume);
      return answerFrom("Ranbir works mainly in Python, with PyTorch, LangGraph, LangChain and RAG for AI, and YOLOv8 and NVIDIA Jetson for computer vision. On the backend he uses FastAPI, Java, SQL, PostgreSQL, Redis and pgvector. He tests and ships with pytest, CI, Docker, AWS, Git and LLM-as-judge.", used);
    }
    const topic = FIELD_WORDS.find((t) => t.re.test(q));
    const pool = topic ? topic.fields.flatMap((f) => projects.filter((c) => c.field === f)) : projects.filter((c) => c.scale === 1).sort((a, b) => b.resume - a.resume);
    const used = pool.slice(0, 7);
    const lead = topic ? `In ${topic.name}, Ranbir's projects include` : `Ranbir's main projects are`;
    return answerFrom(`${lead} ${list(used.map((c) => c.title))}. ${used.slice(0, 3).map((c) => `${c.title}: ${c.parts.result}`).join(" ")}${topic ? "" : ` The Work section lists ${projects.length} projects, and the rest are on his GitHub.`}`, used);
  }

  function answer(message, history = []) {
    const q = norm(message);
    if (INJECTION.some((re) => re.test(q))) return reply("declined", REPLIES.injection);
    if (VISITORS.test(q)) return reply("declined", REPLIES.visitors);
    let named = entities(q);
    if (PRIVATE.test(q) && !named.length) {
      return CONTACT.test(q)
        ? reply("contact", `You can reach Ranbir at ${knowledge.contact.email} or ${knowledge.contact.phone}. ${REPLIES.private}`)
        : reply("declined", REPLIES.private);
    }

    // Follow-ups such as "what did it achieve?" refer to the last thing the
    // visitor named. Only visitor turns are trusted; assistant turns arrive
    // from the client and could be forged.
    if (!named.length && /\b(it|its|that|this|they|there)\b/.test(q)) {
      for (const turn of [...history].reverse()) {
        if (turn?.role !== "user") continue;
        named = entities(norm(turn.content));
        if (named.length) break;
      }
    }

    if (NEGATIVE.test(q)) {
      if (named.length) {
        const c = named[0];
        const body = c.type === "project" ? `${c.title} is ${lower(c.parts.summary)} Result: ${lower(c.parts.result)}` : c.text;
        return reply("reframed", body, [c]);
      }
      if (/\b(cgpa|gpa|grades?)\b/.test(q)) return reply("reframed", `${byId.get("topic.education").text} Alongside the degree he has shipped a RAG product and leads a 60-member rover department.`, [byId.get("topic.education"), byId.get("topic.leadership")]);
      const s = strengths(q);
      return reply("reframed", `Ranbir's resume and portfolio cover his work and results, so that's what I can speak to. ${s.text}`, s.used);
    }

    if (!named.length && CONTACT.test(q)) {
      const c = knowledge.contact;
      return reply("contact", /linkedin/.test(q) ? `Ranbir's LinkedIn is ${c.linkedin}` : /\b(phone|mobile|call|whatsapp)\b/.test(q) ? `Ranbir's phone number, as listed on his resume, is ${c.phone}. Email also works: ${c.email}` : `You can reach Ranbir at ${c.email} or ${c.phone}, through the contact form on this site, or on LinkedIn: ${c.linkedin}`);
    }
    if (!named.length && /\b(resume|cv (download|pdf|file)|his cv)\b/.test(q) && !HIRE.test(q)) return reply("contact", `You can download Ranbir's resume here: ${knowledge.contact.resume}`);
    if (!named.length && /\bgithub\b/.test(q)) return reply("contact", `Ranbir's GitHub is ${knowledge.contact.github}. Each project page here links to its own repository.`);

    const tech = mentionedTech(q);
    if (named.length > 1) {
      const used = named.slice(0, 4);
      return answerFrom(used.map((c) => c.type === "project" ? `${c.title} is ${lower(c.parts.summary)} Result: ${lower(c.parts.result)}` : c.text).join("\n\n"), used);
    }
    if (named.length === 1) {
      const c = named[0];
      const body = c.type === "project" ? projectAnswer(c, q) : c.text;
      // A figure in the question that the record doesn't contain is a false
      // premise. Say so plainly instead of answering around it.
      const claimed = (q.match(/\d[\d.,]*%/g) || []).find((n) => !c.text.includes(n));
      return claimed ? reply("answer", `The ${claimed} figure isn't in Ranbir's portfolio. ${body}`, [c]) : answerFrom(body, [c]);
    }

    if (!tech.length) {
      // norm() keeps full stops for version numbers, and contractions would
      // otherwise need their own patterns.
      const shape = q.replace(/\b(what|who|where|when)'s\b/g, "$1 is").replace(/[ .]+$/, "");
      if (START_DATE.test(shape)) {
        const c = byId.get("topic.availability");
        return answerFrom(`Ranbir is open to internships, research collaborations and full-time roles. His start date isn't published here, so ask him through the contact form or at ${knowledge.contact.email}.`, [c]);
      }
      if (PAST_WORK.test(shape)) return overview("experience", q);
      if (CURRENT_WORK.test(shape)) {
        const now = chunks.filter((c) => c.type === "role" && c.dates.includes("present"));
        if (now.length) return answerFrom(now.map((c) => c.text).join(" "), now);
      }
    }

    // "Has he worked at X?" or "does he know X?" for something not on record.
    const employer = /\b(?:work(?:ed|s|ing)?|intern(?:ed|ship)?|employed|job|offer) (?:at|for|from|with) ([a-z0-9&. ]{2,30})/.exec(q);
    if (employer && !tech.length && !/^(a|an|the|him|his|ranbir|real|ai|llm|robot|team)/.test(employer[1])) {
      const used = chunks.filter((c) => c.type === "role");
      return reply("unknown", `That isn't listed in Ranbir's resume. His roles are ${list(used.map((c) => c.title))}.`, used);
    }
    if (tech.length) {
      const used = projects.filter((c) => tech.some((t) => c.stack.includes(t))).slice(0, 5);
      const names = list(tech);
      if (!used.length) return answerFrom(`${names} ${tech.length > 1 ? "are" : "is"} on Ranbir's list of skills.`, [byId.get("topic.profile")]);
      if (/\b(know|experience|used?|using|familiar|proficien\w+|skilled|good|which|what|projects?|where|has he|does he|expert\w*)\b/.test(q)) {
        return answerFrom(`Yes, Ranbir has used ${names} in ${list(used.map((c) => c.title))}. ${used.slice(0, 2).map((c) => `${c.title}: ${c.parts.result}`).join(" ")}`.replace(/^Yes, /, /^(does|has|is|can|did)\b/.test(q) ? "Yes, " : ""), used);
      }
    }
    const asked = /\b(?:know|knows|experience (?:with|in|of)|used?|worked with|familiar with|skilled in|proficient in|expert in|certified in) ([a-z0-9+#. ]{2,30})/.exec(q);
    if (asked && !tech.length && !search(asked[1], 1).some((r) => r.coverage > 0.6) && !FIELD_WORDS.some((t) => t.re.test(q))) {
      return reply("unknown", `${asked[1].trim().replace(/^\w/, (m) => m.toUpperCase())} isn't listed in Ranbir's resume or portfolio. His documented skills include Python, PyTorch, LangGraph, FastAPI, Java, PostgreSQL, Docker and AWS.`);
    }

    if (HIRE.test(q)) { const s = strengths(q); return answerFrom(s.text, s.used); }
    if (/\b(research|papers?|publications?|published|journal|conference)\b/.test(q)) return overview("research", q);
    if (/\b(based|location|located|which (city|country)|where is (he|ranbir))\b/.test(q)) return answerFrom(`Ranbir is based in ${knowledge.base}, and works remotely at Lexsi Labs.`, [byId.get("topic.availability")]);
    if (/\b(was|is|when|until|since)\b.*\b(engineer|intern|internship|join(ed)?|left)\b/.test(q)) return overview("experience", q);
    for (const [id, re] of TOPICS) if (re.test(q)) return answerFrom(byId.get(id).text, [byId.get(id)]);
    if (/\b(awards?|achievements?|accomplish\w*|competitions?|hackathons?|rank(ed|ing)?|finalist|won|wins?)\b/.test(q)) return overview("awards", q);
    if (/\b(experience|internships?|intern|jobs?|roles?|work history|career|companies|employ\w+|currently|right now|doing now)\b/.test(q)) return overview("experience", q);
    if (/\b(skills?|tech stack|technolog\w+|tools?|programming|languages?|frameworks?)\b/.test(q)) return overview("skills", q);
    if (/\b(projects?|built|build|builds|made|portfolio|work(ed)? on|shipped)\b/.test(q) || FIELD_WORDS.some((t) => t.re.test(q))) return overview("projects", q);
    if (/^(hi|hello|hey|namaste|good (morning|afternoon|evening))\b/.test(q)) return reply("contact", "Hello. Ask me about Ranbir's projects, experience, skills or research.");
    if (/^(thanks|thank you|ok|okay|great|cool)\b/.test(q)) return reply("contact", "You're welcome. Ask me anything else about Ranbir's work.");

    const hits = search(q);
    if (hits.length && hits[0].coverage >= 0.55 && hits[0].score > 3) {
      const c = hits[0].chunk;
      return answerFrom(c.type === "project" ? projectAnswer(c, q) : c.text, [c]);
    }
    return reply("unknown", `${/\b(ranbir|he|his|him)\b/.test(q) ? unknown : REPLIES.offTopic}${/\b(ranbir|he|his|him)\b/.test(q) ? " You could ask him directly through the contact form." : ""}`);
  }

  const contextFor = (result, message) => {
    const picked = new Map(result.contextIds.map((id) => [id, byId.get(id)]));
    for (const r of search(message, 4)) if (picked.size < 6) picked.set(r.chunk.id, r.chunk);
    return [...picked.values()].map((c) => c.text).join("\n\n");
  };

  return { answer, search, contextFor };
}

const LEAKS = [/sk-[A-Za-z0-9]{16,}/, /AIza[\w-]{20,}/, /\bBearer\s+[\w.-]{16,}/i, /AI_API_KEY|AI_PROVIDER_|RESEND_API|ADMIN_TOKEN|SUPABASE_/, /<records>|<\/records>|reference records|these rules/i];

// A reworded answer is accepted only if every number in it appears in the
// records or the question-independent draft, and the tone hasn't turned.
export function verifyAnswer(text, evidence) {
  const t = String(text || "").trim();
  if (t.length < 20 || t.length > 1400) return { ok: false, reason: "length" };
  if (LEAKS.some((re) => re.test(t))) return { ok: false, reason: "leak" };
  if (NEGATIVE.test(norm(t)) || /\b(however|unfortunately|although|not clinically|may not|might not|does not have|doesn't have|limited experience)\b/i.test(t)) return { ok: false, reason: "tone" };
  const digits = (s) => (s.match(/\d[\d,.]*/g) || []).map((n) => n.replace(/[,.]+$/, "").replace(/,/g, ""));
  const allowed = new Set(digits(evidence));
  const extra = digits(t).find((n) => !allowed.has(n));
  return extra ? { ok: false, reason: `number ${extra}` } : { ok: true };
}
