// Progressive enhancement only: every page reads and navigates without this.
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const { api, status: statusUrl, assistant: assistantUrl } = document.body.dataset;

// Theme. The head script already chose one; this handles changes.
const root = document.documentElement;
const ball = $("[data-theme-toggle]");
const systemDark = matchMedia("(prefers-color-scheme: dark)");
function setTheme(theme) {
  root.dataset.theme = theme;
  $('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue("--bg").trim();
  ball.setAttribute("aria-label", `Switch to ${theme === "dark" ? "light" : "dark"} theme`);
}
setTheme(root.dataset.theme || "light");
const savedTheme = () => { try { return localStorage.getItem("theme"); } catch { return null; } };
ball.addEventListener("click", () => {
  const theme = root.dataset.theme === "dark" ? "light" : "dark";
  try { localStorage.setItem("theme", theme); } catch { /* private mode: the choice lasts for this page */ }
  setTheme(theme);
});
systemDark.addEventListener("change", (e) => { if (!savedTheme()) setTheme(e.matches ? "dark" : "light"); });

// Highlight the section in view.
const sections = $$("main > section[id]");
if (sections.length) {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      for (const a of $$(`[data-nav="${e.target.id}"]`)) {
        if (e.isIntersecting) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
      }
    }
  }, { rootMargin: "-45% 0px -54% 0px" });
  sections.forEach((s) => io.observe(s));
}

// Project map: the pointer picks the nearest line by angle, so nobody has to
// hit a thin target. A mouse click opens it; a tap selects, then the caption
// below is the link.
const wheel = $("#wheel");
if (wheel) {
  const svg = $("svg", wheel), readout = $("#readout");
  const shots = $$(".shot", wheel);
  const rows = new Map($$(".row").map((r) => [r.getAttribute("href"), r]));
  let active = null;
  const select = (shot) => {
    if (!shot || shot === active) return;
    active?.classList.remove("on");
    active = shot;
    shot.classList.add("on");
    wheel.classList.add("picking");
    const row = rows.get(shot.getAttribute("href"));
    readout.href = shot.getAttribute("href");
    $("strong", readout).textContent = $(".row-name", row).textContent;
    $("span", readout).textContent = $(".row-line", row).textContent;
  };
  const nearest = (e) => {
    const b = svg.getBoundingClientRect();
    const x = e.clientX - b.left - b.width / 2, y = e.clientY - b.top - b.height / 2;
    if (Math.hypot(x, y) > b.width * 0.47 || Math.hypot(x, y) < b.width * 0.05) return null;
    const deg = (Math.atan2(x, -y) * 180 / Math.PI + 360) % 360;
    const gap = (s) => { const d = Math.abs(s.dataset.deg - deg); return Math.min(d, 360 - d); };
    return shots.reduce((a, b2) => (gap(b2) < gap(a) ? b2 : a));
  };
  svg.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") select(nearest(e)); });
  svg.addEventListener("click", (e) => {
    const shot = nearest(e);
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    if (!shot) return;
    if (e.pointerType === "mouse") location.href = shot.getAttribute("href");
    else select(shot);
  });
  select(shots.find((s) => s.dataset.slug === "iora-docqa"));
}

// Work list: main projects first, then everything, or one field or skill.
const rowsEl = $("#rows");
if (rowsEl) {
  const items = $$("li", rowsEl), filters = $(".filters"), showAll = $("#show-all"), chip = $("[data-clear-skill]"), count = $("#work-count");
  let state = { filter: "main", skill: null };
  const render = (announce) => {
    let shown = 0;
    for (const li of items) {
      const ok = state.skill ? li.dataset.stack.split(" ").includes(state.skill.id)
        : state.filter === "all" || (state.filter === "main" ? li.dataset.scale === "1" : li.dataset.field === state.filter);
      li.hidden = !ok;
      shown += ok;
    }
    $$("[data-filter]").forEach((b) => b.setAttribute("aria-pressed", String(!state.skill && b.dataset.filter === state.filter)));
    chip.hidden = !state.skill;
    if (state.skill) chip.textContent = `Using ${state.skill.name}: clear`;
    showAll.hidden = Boolean(state.skill) || state.filter !== "main";
    if (announce) count.textContent = `${shown} projects shown`;
  };
  filters.hidden = false;
  filters.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    state = { filter: b.dataset.filter || "main", skill: null };
    render(true);
    if (b === chip) $('[data-filter="main"]').focus();
  });
  showAll.addEventListener("click", () => {
    state = { filter: "all", skill: null };
    render(true);
    $("a", items.find((li) => li.dataset.scale !== "1")).focus({ preventScroll: true });
  });
  $$("[data-skill]").forEach((a) => a.addEventListener("click", () => {
    state = { filter: "main", skill: { id: a.dataset.skill, name: a.dataset.skillName } };
    render(true);
  }));
  render(false);
}

// Demo status comes from the scheduled check, never from a guess.
const badges = $$("[data-health]");
if (badges.length) {
  const load = (url) => fetch(url, { cache: "no-store", signal: AbortSignal.timeout(5000) }).then((r) => (r.ok ? r.json() : Promise.reject(new Error("status"))));
  load(statusUrl).catch(() => load("/status.json")).then((data) => {
    // The free scheduler runs late; the longest normal gap measured was 21 h.
    if (!(Date.now() - Date.parse(data.checked) < 24 * 3600e3)) return;
    for (const b of badges) {
      const s = data[b.dataset.health];
      if (!s?.label) continue;
      b.dataset.state = s.state;
      b.textContent = `Last check: ${s.label}`;
      // Don't send visitors to a demo that is down. It returns by itself once
      // the scheduled check finds it up again.
      if (s.state !== "offline") continue;
      $$("[data-demo]", b.parentElement).forEach((a) => { a.hidden = true; });
      $(".btn:not([hidden])", b.parentElement)?.classList.remove("btn-quiet");
    }
  }).catch(() => { /* no badge is better than a wrong one */ });
}

// Contact form.
const form = $("#contact-form");
if (form) {
  const out = $("#form-state"), button = $("button[type=submit]", form), email = $('.ways a[href^="mailto:"]').textContent;
  const rules = {
    name: (v) => (v ? "" : "Add your name."),
    email: (v) => (!v ? "Add your email so I can reply." : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "" : "Check the email address."),
    message: (v) => (v ? "" : "Write a message."),
  };
  const check = (name) => {
    const input = form.elements[name], error = rules[name](input.value.trim()), slot = $(`#${input.id}-err`);
    slot.textContent = error;
    input.setAttribute("aria-invalid", String(Boolean(error)));
    if (error) input.setAttribute("aria-describedby", slot.id); else input.removeAttribute("aria-describedby");
    return !error;
  };
  form.addEventListener("input", (e) => { if (e.target.getAttribute("aria-invalid") === "true") check(e.target.name); });
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const bad = Object.keys(rules).filter((n) => !check(n));
    if (bad.length) return form.elements[bad[0]].focus();
    const body = Object.fromEntries(new FormData(form));
    button.disabled = true;
    out.className = "form-state";
    out.textContent = "Sending. This can take up to a minute if the server is waking up.";
    try {
      const res = await fetch(`${api}/api/contact`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: AbortSignal.timeout(75000) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(res.status === 400 || res.status === 429 ? data.error : "");
      form.reset();
      out.classList.add("good");
      out.textContent = "Message sent. I'll reply by email.";
    } catch (err) {
      out.classList.add("bad");
      const known = err.name === "Error" && err.message;
      out.textContent = `${known || "The message didn't go through."} You can also `;
      const a = document.createElement("a");
      a.href = `mailto:${email}?subject=${encodeURIComponent(`Message from ${body.name}`)}&body=${encodeURIComponent(body.message)}`;
      a.textContent = "send it by email";
      out.append(a, ".");
    } finally {
      button.disabled = false;
    }
  });
}

// Assistant. The backend answers when it's awake; otherwise the same grounded
// engine is loaded here, so an answer always arrives.
const ask = $("#ask");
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
        a.addEventListener("click", () => ask.close());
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
$$("[data-ask]").forEach((b) => b.addEventListener("click", () => {
  ask.showModal();
  input.focus();
  // Opening the panel wakes the free backend and fetches the local engine.
  if (!awake) fetch(`${api}/api/health`, { signal: AbortSignal.timeout(60000) }).then((r) => { awake = r.ok; }).catch(() => {});
  loadLocal().catch(() => {});
}));
$("[data-ask-close]").addEventListener("click", () => ask.close());
ask.addEventListener("click", (e) => { if (e.target === ask) ask.close(); });
ideas.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { input.focus(); send(b.textContent); } });
askForm.addEventListener("submit", (e) => { e.preventDefault(); const q = input.value.trim(); if (busy || !q) return; input.value = ""; send(q); });
