// The wheel as a screensaver: every project is played as a shot, with an
// achievement between categories. Starts by itself only when nobody is busy.
import { $, $$, calm, os } from "./dom.js";
import { active, select } from "./wheel.js";

const IDLE = 45000, SHOT = 4200, PAUSE = 4600;
const root = document.documentElement;

export function initScreensaver() {
  const view = $("#saver"), wheel = $("#wheel"), shots = $$(".shot", wheel);
  const say = (kind, name, line) => {
    for (const [cls, text] of [[".s-kind", kind], [".s-name", name], [".s-line", line]]) $(cls, view).textContent = text;
    if (!calm()) $(".s-now", view).animate([{ opacity: 0, transform: "translateY(14px)" }, {}], { duration: 600, easing: "cubic-bezier(.2,.8,.2,1)" });
  };
  let last = Date.now(), running = false, timer, before, focus, origin, began, motions = [];

  function play(shot) {
    shot.classList.add("hit");
    select(shot);
    say($(`.arc text[data-field="${shot.dataset.field}"]`, wheel).textContent, shot.dataset.name, shot.dataset.line);
    if (calm()) return;
    const six = shot.classList.contains("s1"), timing = { duration: six ? 1500 : 1150, easing: "cubic-bezier(.16,.7,.3,1)" };
    const ball = $(".ball-end", shot), reach = six ? 244 : 178;
    motions = [
      $(".trail", shot).animate([{ transform: "scale(1.7,0)" }, { transform: "scale(1.7,1)" }], timing),
      ball.animate([{ translate: `0 ${reach}px` }, { translate: "0 0" }], timing),
      // A six goes through the air, so it nears the viewer; a four hugs the ground.
      ball.animate(six ? [{ scale: 0.7 }, { scale: 2.1, offset: 0.4 }, { scale: 1 }] : [{ scale: 0.7 }, { scale: 1 }], timing),
    ];
  }
  function clear() {
    for (const s of shots) s.classList.remove("hit");
    select(null);
  }
  function show(i, award) {
    if (i === shots.length) { clear(); i = 0; }
    const shot = shots[i], lastOfField = shots[i + 1]?.dataset.field !== shot.dataset.field;
    play(shot);
    timer = setTimeout(() => {
      if (!lastOfField) return show(i + 1, award);
      const fact = os.facts[award % os.facts.length];
      select(null);
      say("Achievement", fact.kind, fact.title);
      timer = setTimeout(show, PAUSE, i + 1, award + 1);
    }, SHOT);
  }

  function start() {
    if (running) return;
    running = true;
    before = active; focus = document.activeElement; origin = null; began = Date.now();
    // The ground grows to fill the screen, beside the words or above them.
    const box = wheel.getBoundingClientRect(), wide = innerWidth > innerHeight * 1.15;
    const size = wide ? Math.min(innerHeight * 0.9, innerWidth * 0.6) : Math.min(innerWidth * 0.88, innerHeight * 0.56);
    const to = wide ? [innerWidth * 0.67, innerHeight / 2] : [innerWidth / 2, innerHeight * 0.34];
    root.style.setProperty("--grow", (size / box.width).toFixed(3));
    root.style.setProperty("--dx", `${Math.round(to[0] - box.left - box.width / 2)}px`);
    root.style.setProperty("--dy", `${Math.round(to[1] - box.top - box.height / 2)}px`);
    root.classList.add("saver");
    clear();
    show(0, 0);
  }
  function stop() {
    if (!running) return;
    running = false;
    last = Date.now();
    clearTimeout(timer);
    for (const m of motions) m.cancel();
    root.classList.remove("saver");
    clear();
    select(before);
    focus?.focus({ preventScroll: true });
  }

  const blocked = () => calm() || document.hidden || root.classList.contains("boot") && $(".startup") || $("#main").hasAttribute("data-busy")
    || $('details[name="menubar"][open], dialog[open], #ctx:not([hidden])') || $$("#windows :is(input,textarea)").some((f) => f.value.trim());
  const watch = () => {
    const left = last + IDLE - Date.now();
    if (!running && left <= 0 && !blocked()) start();
    setTimeout(watch, left > 0 ? left : 3000);
  };
  watch();

  const awake = (e) => {
    last = Date.now();
    if (!running) return;
    if (e.type === "pointermove") {
      // A nudge of the desk, or the hand leaving the menu, is not a wish to stop.
      if (!origin || last - began < 1000) { origin = [e.clientX, e.clientY]; return; }
      if (Math.hypot(e.clientX - origin[0], e.clientY - origin[1]) < 10) return;
    }
    // A finger's tap would go on to press whatever appears beneath it.
    if (e.type === "pointerdown" && e.pointerType !== "mouse") return;
    if (e.type === "touchend") e.preventDefault();
    if (e.type === "keydown") { e.stopPropagation(); if (!e.metaKey && !e.ctrlKey) e.preventDefault(); }
    stop();
  };
  for (const t of ["pointermove", "pointerdown", "keydown", "wheel", "touchend"]) addEventListener(t, awake, { capture: true, passive: t !== "touchend" && t !== "keydown" });
  addEventListener("resize", stop);
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
  document.addEventListener("click", (e) => { if (e.target.closest("[data-saver]")) start(); });
}
