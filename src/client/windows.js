// The window manager. Every app is a real page, so opening one means fetching
// that page and lifting its window onto this desk. If anything fails, the
// browser simply follows the link.
//
// History: opening and closing add an entry, so Back undoes either. Focusing,
// moving and minimising only update the current entry. Each entry carries the
// full layout, which is also what brings the desk back after a reload.
//
// On a phone phone.css makes every window fill the screen, and closing one means
// going back: the button there retraces the history instead of adding to it.
import { $, $$, calm, os, phone } from "./dom.js";
import { centre, half, inside, move, resize, tile, zone } from "./geometry.js";

const desk = $("#main"), layer = $("#windows"), root = document.documentElement;
const records = new Map(); // url -> window, kept after closing so drafts survive
const pages = new Map(); // url -> pending page
const waits = new Map(); // url -> window still loading
let order = []; // open windows, back to front
let hiddenByDesk = [], travel = 0, ready = Promise.resolve(), mount = () => {};

const WIDE = 1100; // on a narrower desk windows open full size
const area = () => ({ w: desk.clientWidth, h: desk.clientHeight });
const front = () => order.findLast((r) => !r.min);
const isApp = (path) => /^\/(work\/)?[\w-]+\/$/.test(path);

function fetchPage(url) {
  if (!pages.has(url)) pages.set(url, fetch(url).then((r) => (r.ok ? r.text() : Promise.reject(new Error(r.status)))).then((html) => {
    const doc = new DOMParser().parseFromString(html, "text/html"), el = $(".win", doc);
    if (!el) throw new Error("no window");
    return { el, title: doc.title };
  }).catch((e) => { pages.delete(url); throw e; }));
  return pages.get(url);
}

function adopt(el, pageTitle) {
  const id = el.dataset.win, px = (v) => parseInt(el.style.getPropertyValue(v), 10);
  const rec = { url: el.dataset.url, title: el.dataset.title, app: id.startsWith("work-") ? "projects" : id, pageTitle, el, size: [px("--w"), px("--h")], step: 0, rect: null, snap: null, min: false, max: false };
  for (const dir of ["n", "s", "e", "w", "ne", "nw", "se", "sw"]) {
    const grip = document.createElement("i");
    grip.className = "grip";
    grip.dataset.dir = dir;
    el.append(grip);
  }
  const link = (cls, inner) => {
    const a = document.createElement("a");
    a.className = cls;
    a.href = rec.url;
    a.append($(".bar-title", el).firstElementChild.cloneNode(true), Object.assign(document.createElement("span"), { className: inner, textContent: rec.title }));
    return a;
  };
  rec.task = link("task", "");
  rec.tile = link("dock-item", "dock-name");
  rec.task.addEventListener("click", (e) => { if (rec === front() && !e.metaKey && !e.ctrlKey) { e.preventDefault(); minimise(rec); } });
  records.set(rec.url, rec);
  bind(rec);
  return rec;
}
async function load(url) {
  if (records.has(url)) return records.get(url);
  const page = await fetchPage(url);
  return records.get(url) || adopt(document.adoptNode(page.el), page.title);
}
function attach(rec) {
  if (rec.el.isConnected) return;
  rec.el.classList.add("placed");
  layer.append(rec.el);
  if (!rec.mounted) { rec.mounted = true; mount(rec.el); }
}

/* Drawing */
const place = (rec, r) => Object.assign(rec.el.style, { inset: "auto", margin: "0", left: `${r.x}px`, top: `${r.y}px`, width: `${r.w}px`, height: `${r.h}px` });
// A position belongs to the desk size it was chosen on. On any other size the
// window is pulled back in, without forgetting where it was.
const spot = (rec) => {
  const now = area(), r = rec.rect, side = rec.snap && half(rec.snap, now);
  if (side) return side;
  return !r ? centre(rec.size, now, rec.step) : r.on[0] === now.w && r.on[1] === now.h ? r : inside(r, now);
};
const current = (rec) => ({ x: rec.el.offsetLeft, y: rec.el.offsetTop, w: rec.el.offsetWidth, h: rec.el.offsetHeight });
const sync = (parent, nodes) => { if (nodes.length !== parent.children.length || nodes.some((n, i) => n !== parent.children[i])) parent.replaceChildren(...nodes); };

function render() {
  const top = front();
  order.forEach((rec, i) => {
    const under = order.slice(0, i).findLast((r) => !r.min)?.title || "Home", shut = $(".close", rec.el);
    shut.dataset.to = under;
    shut.setAttribute("aria-label", phone.matches ? `Back to ${under}` : `Close ${rec.title}`);
    rec.el.style.zIndex = i + 1;
    rec.el.classList.toggle("is-front", rec === top);
    if (rec !== top) rec.el.classList.add("placed");
    rec.el.classList.toggle("is-max", rec.max);
    $(".max", rec.el).setAttribute("aria-label", rec.max ? "Restore" : "Maximise");
    rec.task.classList.toggle("on", rec === top);
    rec.task.classList.toggle("is-min", rec.min);
    if (rec === top) rec.task.setAttribute("aria-current", "true"); else rec.task.removeAttribute("aria-current");
  });
  desk.toggleAttribute("data-busy", Boolean(top || $(".waiting", layer)));
  $("[data-front]").textContent = top?.title || "Desktop";
  document.title = top?.pageTitle || document.body.dataset.title;
  for (const a of $$("[data-app]")) a.toggleAttribute("data-open", order.some((r) => r.app === a.dataset.app));
  // Buttons keep the order windows were opened in, not the stacking order.
  const opened = [...order].sort((a, b) => a.since - b.since);
  sync($("[data-tasks]"), opened.map((r) => r.task));
  sync($("[data-shelf]"), opened.filter((r) => r.min).map((r) => r.tile));
  for (const b of $$("[data-win-act]")) b.disabled = !top;
  $("[data-win-act=max]").textContent = top?.max ? "Restore size" : "Maximise";
  $("[data-win-list]").replaceChildren(...opened.map((r) => Object.assign(document.createElement("a"), { href: r.url, textContent: r.title })));
}
function commit(push, opened) {
  const url = front()?.url || "/", here = url === location.pathname ? location.pathname + location.search + location.hash : url;
  const state = { opened: push ? opened : history.state?.opened, wins: order.map(({ url, rect, step, snap, min, max }) => ({ url, rect, step, snap, min, max })) };
  history[push ? "pushState" : "replaceState"](state, "", here);
}

/* Motion. The two systems move differently: springy from the icon, or a glide. */
function towards(rec, target) {
  const w = rec.el.getBoundingClientRect(), t = target?.getBoundingClientRect();
  // One phone screen leads to the next, so it comes in from the side.
  if (phone.matches && root.dataset.theme === "dark" && (!target?.isConnected || target.closest(".win"))) return { transform: "translateX(100%)" };
  if (root.dataset.theme === "light" && !rec.min) return { opacity: 0, transform: "translateY(12px)" };
  if (!t?.width) return { opacity: 0, transform: "scale(.92)" };
  return { opacity: 0, transform: `translate(${t.x + t.width / 2 - w.x - w.width / 2}px,${t.y + t.height / 2 - w.y - w.height / 2}px) scale(${Math.max(.06, t.width / w.width)})` };
}
function animate(rec, frames, leaving) {
  rec.motion?.cancel();
  if (calm()) return Promise.resolve();
  const dark = root.dataset.theme === "dark";
  rec.motion = rec.el.animate(frames, { duration: dark ? (leaving ? 220 : 280) : 170, easing: leaving ? "cubic-bezier(.4,0,.8,.4)" : dark ? "cubic-bezier(.2,1.05,.3,1)" : "ease-out" });
  return rec.motion.finished;
}
function appear(rec, target) {
  rec.el.hidden = false;
  rec.el.inert = false;
  rec.el.classList.add("placed");
  animate(rec, [towards(rec, target), {}]).catch(() => {});
}
function leave(rec, target, done) {
  rec.el.inert = true;
  // Interrupted by reopening: the newer motion owns the window now.
  animate(rec, [{}, towards(rec, target)], true).then(done, () => {});
}
const anchor = (rec) => (root.dataset.theme === "dark" ? (rec.tile.isConnected ? rec.tile : $(`.dock [data-app="${rec.app}"]`)) : rec.task);

/* Actions */
const raise = (rec) => { order = [...order.filter((r) => r !== rec), rec]; };
function focusFront(opener) {
  const top = front();
  const wanted = opener?.isConnected && (top ? top.el.contains(opener) : !opener.closest(".win")) ? opener : top?.el || desk;
  wanted.focus({ preventScroll: true });
  // A link inside a closed menu can't take focus.
  if (document.activeElement !== wanted) (top?.el || desk).focus({ preventScroll: true });
}
function activate(rec, from) {
  const was = rec.min;
  hiddenByDesk = [];
  raise(rec);
  rec.min = false;
  if (was) { rec.el.hidden = false; place(rec, spot(rec)); appear(rec, from || anchor(rec)); }
  render();
}
function show(rec, opener, waited) {
  rec.min = false;
  if (area().w < WIDE) rec.max = true;
  rec.since = performance.now();
  rec.opener = opener;
  rec.step = order.filter((r) => !r.min).length;
  attach(rec);
  rec.el.hidden = false;
  place(rec, spot(rec));
  raise(rec);
  if (!waited) return appear(rec, opener);
  // Its shape is already on screen, so only the content arrives.
  rec.el.inert = false;
  animate(rec, [{ opacity: 0.4 }, {}]).catch(() => {});
}

// Stands in for a window whose page is slow: same size, same place.
function hold(url, wait) {
  const known = os.wins[url];
  if (!known) return;
  const [title, w, h] = known, el = $("#waiting").content.firstElementChild.cloneNode(true);
  $(".bar-title span", el).textContent = title;
  $(".close", el).dataset.to = front()?.title || "Home";
  $(".close", el).addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); wait.off = true; el.remove(); render(); focusFront(); });
  place({ el }, centre([w, h], area(), order.filter((r) => !r.min).length));
  wait.el = el;
  layer.append(el);
  render();
}

// Shows the part of a window that a link was about.
function point(el, id) {
  const tab = $$("[data-switch] a", el).find((a) => a.hash === `#${id}`);
  if (tab) return tab.click();
  const part = $$("[id]", el).find((n) => n.id === id);
  if (!part) return;
  const away = part.closest(".panel-view:not(.on)"), more = $("details", part);
  if (away) $(`#tab-${away.id}`, el).click();
  if (more) more.open = true;
  for (const n of $$(".found", el)) n.classList.remove("found");
  part.classList.add("found");
  part.scrollIntoView({ block: "nearest" });
}

export async function go(href, opener) {
  const { pathname: url, hash } = new URL(href, location.href), trip = travel;
  if (!isApp(url)) { location.href = href; return; }
  if (waits.has(url)) return;
  const wait = {}, timer = setTimeout(hold, 150, url, wait);
  waits.set(url, wait);
  try {
    await ready;
    const rec = await load(url);
    if (trip !== travel || wait.off) return; // Back or Close was pressed while the page loaded
    if (order.includes(rec)) {
      const turned = phone.matches && rec !== front();
      activate(rec);
      commit(turned, turned);
    } else {
      hiddenByDesk = [];
      show(rec, opener, Boolean(wait.el));
      wait.el?.remove();
      render();
      commit(true, true);
      document.dispatchEvent(new Event("appopen"));
    }
    // Ask starts at its question box; everything else at the window itself. On a
    // phone that would cover half the screen with a keyboard.
    (!phone.matches && $("[data-focus]", rec.el) || rec.el).focus({ preventScroll: true });
    if (hash) point(rec.el, hash.slice(1));
  } catch { if (!wait.off) location.href = href; } finally {
    clearTimeout(timer);
    waits.delete(url);
    if (wait.el?.isConnected) { wait.el.remove(); render(); }
  }
}
function drop(rec) {
  order = order.filter((r) => r !== rec);
  const target = rec.min ? null : root.dataset.theme === "dark" ? rec.opener : null;
  leave(rec, target, () => { if (!order.includes(rec)) rec.el.remove(); });
}
function close(rec) {
  if (phone.matches && history.state?.opened) return history.back();
  drop(rec);
  rec.max = false;
  render();
  commit(!phone.matches);
  focusFront(rec.opener);
}
function tuck(rec) {
  rec.min = true;
  render(); // puts the tile in the dock, so the window has somewhere to go
  leave(rec, anchor(rec), () => { if (rec.min) rec.el.hidden = true; });
}
function minimise(rec) {
  tuck(rec);
  commit();
  focusFront(root.dataset.theme === "dark" ? rec.tile : rec.task);
}
// Moves windows to a new place they were sent to, rather than dragged to.
function reshape(recs, change) {
  const was = recs.map(current);
  recs.forEach(change);
  for (const rec of recs) place(rec, spot(rec));
  render();
  recs.forEach((rec, i) => animate(rec, [{ left: `${was[i].x}px`, top: `${was[i].y}px`, width: `${was[i].w}px`, height: `${was[i].h}px` }, {}]).catch(() => {}));
  commit();
}
const maximise = (rec) => reshape([rec], () => { rec.max = !rec.max; });
// Asking for the half it already fills gives the old size back.
const snap = (rec, side) => reshape([rec], () => { rec.snap = rec.snap === side && !rec.max ? null : side; rec.max = false; });
function tidy() {
  const seen = order.filter((r) => !r.min).sort((a, b) => a.since - b.since), now = area(), rects = tile(seen.length, now);
  const halves = seen.length === 2 && half("left", now);
  reshape(seen, (rec, i) => Object.assign(rec, { max: false, step: i, snap: halves ? ["left", "right"][i] : null, rect: rects && { ...rects[i], on: [now.w, now.h] } }));
}
const acts = { min: minimise, max: maximise, left: (rec) => snap(rec, "left"), right: (rec) => snap(rec, "right"), tidy, close, show: () => {} };
export const windowOf = (el) => order.find((r) => r.el.contains(el) || r.task.contains(el) || r.tile.contains(el));
export const anyVisible = () => Boolean(front());
export function act(name, rec = front()) {
  if (!rec) return;
  // From the taskbar or dock it may be behind others, or minimised.
  if (/^(max|left|right|show)$/.test(name) && (rec.min || rec !== front())) { activate(rec); commit(); }
  acts[name](rec);
  if (order.includes(rec) && !rec.min) rec.el.focus({ preventScroll: true });
}
export function showDesktop() {
  const seen = order.filter((r) => !r.min);
  if (seen.length) { seen.forEach(tuck); hiddenByDesk = seen; } else hiddenByDesk.slice().forEach((r) => { if (order.includes(r)) activate(r); });
  commit(phone.matches);
  focusFront();
}

// Puts the desk into a remembered layout: after Back, Forward or a reload.
async function restore(wins) {
  const trip = ++travel;
  const found = await Promise.allSettled(wins.map((w) => load(w.url)));
  if (trip !== travel) return;
  const next = found.flatMap((f, i) => (f.status === "fulfilled" ? [[f.value, wins[i]]] : []));
  for (const rec of order) if (!next.some(([r]) => r === rec)) drop(rec);
  const had = order;
  order = next.map(([rec]) => rec);
  next.forEach(([rec, w], i) => {
    const open = had.includes(rec), was = open && !rec.min;
    Object.assign(rec, { rect: w.rect, step: w.step, snap: w.snap, min: w.min, max: w.max });
    if (!open) { rec.since = performance.now() + i; attach(rec); }
    rec.el.hidden = rec.min;
    rec.el.inert = false;
    place(rec, spot(rec));
    if (!was && !rec.min) appear(rec);
  });
  hiddenByDesk = [];
  render();
  commit();
}

// The shape a dragged window would take if let go now.
const ghost = Object.assign(document.createElement("i"), { className: "ghost" });
function preview(target, now) {
  if (!target) return ghost.remove();
  const r = target === "max" ? { x: 0, y: 0, ...now } : half(target, now);
  Object.assign(ghost.style, { left: `${r.x}px`, top: `${r.y}px`, width: `${r.w}px`, height: `${r.h}px`, zIndex: order.length - 1 });
  if (!ghost.isConnected) layer.append(ghost);
}

/* Pointer: drag by the title bar or toolbar, resize by the edges */
function bind(rec) {
  const { el } = rec;
  const raiseThis = () => { if (order.includes(rec) && rec !== front() && !rec.min) { activate(rec); commit(); } };
  el.addEventListener("pointerdown", raiseThis, true);
  el.addEventListener("focusin", raiseThis);
  $(".bar", el).addEventListener("dblclick", (e) => { if (!phone.matches && !e.target.closest("a, button")) maximise(rec); });
  $(".min", el).addEventListener("click", () => minimise(rec));
  $(".max", el).addEventListener("click", () => maximise(rec));
  el.addEventListener("pointerdown", (e) => {
    const dir = e.target.dataset.dir;
    if (phone.matches || e.button || (!dir && (!e.target.closest(".bar, .tools") || e.target.closest("a, button, .seg, .view")))) return;
    if (dir && rec.max) return;
    const grip = e.target, before = rec.rect;
    let start = current(rec), moved = false, target = null;
    const onMove = (m) => {
      const dx = m.clientX - e.clientX, dy = m.clientY - e.clientY;
      if (!moved && Math.hypot(dx, dy) < 4) return;
      if (!moved) {
        moved = true;
        grip.setPointerCapture(e.pointerId);
        root.classList.add("dragging");
        if (dir) rec.snap = null; // it keeps its place, minus the edge being pulled
        else if (rec.max || rec.snap) { // pulled away: keep the bar under the pointer
          rec.snap = null;
          const old = spot(rec), at = e.clientX - desk.getBoundingClientRect().left;
          start = { ...old, x: Math.round(at - old.w * (at / start.w)), y: 0 };
          rec.max = false;
          render();
        }
      }
      const now = area();
      rec.rect = { ...(dir ? resize(start, dir, dx, dy, now) : move(start, dx, dy, now)), on: [now.w, now.h] };
      place(rec, rec.rect);
      if (!dir) preview(target = zone(m.clientX, m.clientY - desk.getBoundingClientRect().top, now), now);
    };
    const onEnd = (u) => {
      for (const t of ["pointerup", "pointercancel"]) removeEventListener(t, onEnd);
      removeEventListener("pointermove", onMove);
      root.classList.remove("dragging");
      preview(null);
      if (!moved) return;
      if (!target || u.type !== "pointerup") return commit();
      // Pulled away again, it should go back to where it was, not to the edge.
      if (before) rec.rect = before; else rec.rect = { ...start, on: [area().w, area().h] };
      reshape([rec], () => { if (target === "max") rec.max = true; else rec.snap = target; });
    };
    addEventListener("pointermove", onMove);
    for (const t of ["pointerup", "pointercancel"]) addEventListener(t, onEnd);
  });
}

function onClick(e) {
  const button = e.target.closest("[data-win-act]");
  if (button) return act(button.dataset.winAct);
  const a = e.target.closest("a[href]");
  if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute("download")) return;
  const href = a.getAttribute("href"), to = new URL(href, location.href);
  if (href.startsWith("#") || to.origin !== location.origin) return;
  if (to.pathname === "/") {
    e.preventDefault();
    const rec = a.matches(".close") && order.find((r) => r.el.contains(a));
    if (rec) close(rec); else if (a.matches(".show-desk") || front()) showDesktop();
  } else if (isApp(to.pathname)) {
    e.preventDefault();
    go(href, a);
  }
}
// Pages are fetched when a link is pointed at or focused, so windows open at once.
function warm(e) {
  const href = e.target.closest?.("a[href^='/']:not([target])")?.getAttribute("href").split("#")[0];
  if (href && isApp(href) && !records.has(href)) fetchPage(href).catch(() => {});
}

export function initWindows(mountWindow) {
  mount = mountWindow;
  const el = $(".win", layer), wins = history.state?.wins;
  if (el?.dataset.win === "lost") return; // the 404 page is only a page
  if (el) {
    const rec = Object.assign(adopt(el, document.title), { mounted: true, since: 0 }), saved = wins?.find((w) => w.url === rec.url);
    if (saved) Object.assign(rec, { rect: saved.rect, step: saved.step, snap: saved.snap, max: saved.max }); else rec.max = area().w < WIDE;
    order = [rec];
    place(rec, spot(rec));
    render();
  }
  if (el && location.hash) point(el, location.hash.slice(1));
  if (wins?.length) ready = restore(wins); else { render(); commit(); }
  document.addEventListener("click", onClick);
  document.addEventListener("pointerover", warm);
  document.addEventListener("focusin", warm);
  addEventListener("popstate", (e) => {
    if (e.state?.wins) ready = restore(e.state.wins).then(() => focusFront());
    else commit(); // an in-page #anchor made this entry
  });
  let { w, h } = area();
  new ResizeObserver(() => {
    const now = area();
    if (now.w === w && now.h === h) return;
    ({ w, h } = now);
    // rec.rect is left alone, so growing the browser again puts windows back.
    for (const rec of order) if (!rec.max) place(rec, spot(rec));
  }).observe(desk);
}
