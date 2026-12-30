// Assistant. The backend answers when it's awake; otherwise the same grounded
// engine is loaded here, so an answer always arrives.
import { $, api, assistantUrl } from "./dom.js";

export function initAssistant(scope = document) {
  if (!$("#ask-form", scope)) return;
  const log = $("#ask-log"), askForm = $("#ask-form"), input = $("#ask-input"), ideas = $("#ask-ideas");
  const history = [];
  let local, awake = false, busy = false;
  const loadLocal = () => (local ??= import(assistantUrl).then((m) => m.engine).catch((e) => { local = null; throw e; }));

  function add(cls, content) {
    const p = document.createElement("p");
    p.className = cls;
    p.textContent = content;
    log.append(p);
    log.scrollTop = log.scrollHeight;
    return p;
  }
  async function getAnswer(message) {
    if (awake) {
      try {
        const res = await fetch(`${api}/api/chat`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message, history }), signal: AbortSignal.timeout(12000) });
        const data = await res.json();
        if (res.ok && data.ok) return data;
      } catch { awake = false; }
    }
    return (await loadLocal()).answer(message, history);
  }
  async function send(message) {
    if (busy || !message) return;
    busy = true;
    ideas.hidden = true;
    add("me", message);
    const pending = add("it wait", "Looking that up");
    try {
      const r = await getAnswer(message);
      pending.className = "it";
      pending.textContent = r.answer;
      if (r.sources?.length) {
        const links = document.createElement("span");
        links.className = "from";
        links.append("From: ");
        r.sources.slice(0, 3).forEach((s, i) => {
          const a = document.createElement("a");
          a.href = `/${s.url}`;
          a.textContent = s.title;
          links.append(i ? ", " : "", a);
        });
        pending.append(links);
      }
      history.push({ role: "user", content: message });
      if (history.length > 6) history.shift();
    } catch {
      pending.className = "it bad";
      pending.textContent = "I couldn't load an answer. Check your connection and send it again.";
      input.value = message;
    } finally {
      busy = false;
      log.scrollTop = Math.max(0, pending.offsetTop - log.offsetTop - 80);
    }
  }
  // Opening the window wakes the free backend and fetches the local engine.
  fetch(`${api}/api/health`, { signal: AbortSignal.timeout(60000) }).then((r) => { awake = r.ok; }).catch(() => {});
  loadLocal().catch(() => {});
  ideas.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { input.focus(); send(b.textContent); } });
  askForm.addEventListener("submit", (e) => { e.preventDefault(); const q = input.value.trim(); if (busy || !q) return; input.value = ""; send(q); });
}
