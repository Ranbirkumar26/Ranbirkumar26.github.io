// Window arithmetic, kept free of the DOM so it can be tested directly.
// Rectangles are {x, y, w, h} in pixels from the desk's top left corner.
export const MIN = { w: 360, h: 240 };
export const REACH = 120; // how much of a window must stay on the desk sideways
const BAR = 40, STEP = 28;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export function inside(r, area) {
  const w = Math.min(r.w, area.w), h = Math.min(r.h, area.h);
  return { x: clamp(r.x, 0, area.w - w), y: clamp(r.y, 0, area.h - h), w, h };
}
// Same margins as the .win rule in core.css, so taking over a window that the
// server placed doesn't make it jump.
export function centre([width, height], area, step) {
  const w = Math.min(width, area.w - 32), h = Math.min(height, area.h - 24), shift = (step % 6) * STEP;
  return inside({ x: Math.round((area.w - w) / 2) + shift, y: Math.round((area.h - h) / 2) + shift, w, h }, area);
}
export const move = (r, dx, dy, area) => ({ ...r, x: clamp(r.x + dx, REACH - r.w, area.w - REACH), y: clamp(r.y + dy, 0, Math.max(0, area.h - BAR)) });

export function resize(r, dir, dx, dy, area) {
  let { x, y } = r, right = x + r.w, bottom = y + r.h;
  // The outer limit never pulls in an edge that is already off the desk.
  if (dir.includes("e")) right = clamp(right + dx, x + MIN.w, Math.max(area.w, right));
  if (dir.includes("w")) x = clamp(x + dx, Math.min(0, x), right - MIN.w);
  if (dir.includes("s")) bottom = clamp(bottom + dy, y + MIN.h, Math.max(area.h, bottom));
  if (dir.includes("n")) y = clamp(y + dy, 0, bottom - MIN.h);
  return { x, y, w: right - x, h: bottom - y };
}

/* Snapping. Two readable windows need twice the smallest width, so a desk
   narrower than that offers full size only. */
const EDGE = 8, TOP = 4;
export function half(side, area) {
  if (area.w < MIN.w * 2) return null;
  const w = Math.floor(area.w / 2);
  return side === "left" ? { x: 0, y: 0, w, h: area.h } : { x: w, y: 0, w: area.w - w, h: area.h };
}
// What a window let go at this point would become. Dragged past an edge counts:
// a browser that isn't full screen lets the pointer leave the desk.
export function zone(x, y, area) {
  if (half("left", area)) {
    if (x <= EDGE) return "left";
    if (x >= area.w - EDGE) return "right";
  }
  return y <= TOP ? "max" : null;
}
// Three or four windows side by side, or null when they wouldn't be readable.
export function tile(n, area) {
  const l = half("left", area), r = half("right", area), h = Math.floor(area.h / 2);
  if (n < 3 || n > 4 || !l || h < MIN.h) return null;
  const split = (s) => [{ ...s, h }, { ...s, y: h, h: area.h - h }];
  const [lt, lb] = split(l), [rt, rb] = split(r);
  return n === 3 ? [l, rt, rb] : [lt, rt, lb, rb];
}
