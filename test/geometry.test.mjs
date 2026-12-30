import { test } from "node:test";
import assert from "node:assert/strict";
import { MIN, REACH, centre, half, inside, move, resize, tile, zone } from "../src/client/geometry.js";

const area = { w: 1440, h: 780 };
const r = { x: 300, y: 100, w: 800, h: 500 };

test("new windows are centred, step down when others are open, and always fit", () => {
  assert.deepEqual(centre([800, 500], area, 0), { x: 320, y: 140, w: 800, h: 500 });
  assert.deepEqual(centre([800, 500], area, 1), { x: 348, y: 168, w: 800, h: 500 });
  for (const step of [0, 3, 9]) for (const small of [area, { w: 700, h: 400 }]) {
    const c = centre([1060, 710], small, step);
    assert.ok(c.x >= 0 && c.y >= 0 && c.x + c.w <= small.w && c.y + c.h <= small.h);
  }
});

test("a dragged window can never be lost", () => {
  assert.deepEqual(move(r, 40, -30, area), { ...r, x: 340, y: 70 });
  for (const [dx, dy] of [[-9999, -9999], [9999, 9999]]) {
    const m = move(r, dx, dy, area);
    assert.ok(m.y >= 0 && m.y <= area.h - 40, "title bar stays on the desk");
    assert.ok(m.x + m.w >= REACH && m.x <= area.w - REACH, "enough stays in reach to grab");
  }
});

test("resizing moves only the pulled edge and stops at the smallest size", () => {
  assert.deepEqual(resize(r, "se", 50, 60, area), { ...r, w: 850, h: 560 });
  assert.deepEqual(resize(r, "nw", 50, 60, area), { x: 350, y: 160, w: 750, h: 440 });
  assert.deepEqual(resize(r, "e", 50, 60, area), { ...r, w: 850 });
  const tiny = resize(r, "nw", 9999, 9999, area);
  assert.deepEqual([tiny.w, tiny.h, tiny.x + tiny.w, tiny.y + tiny.h], [MIN.w, MIN.h, 1100, 600]);
  const huge = resize(r, "se", 9999, 9999, area);
  assert.deepEqual([huge.x + huge.w, huge.y + huge.h], [area.w, area.h]);
});

test("a smaller desk pulls windows back in", () => {
  assert.deepEqual(inside({ x: 900, y: 600, w: 800, h: 500 }, { w: 1000, h: 600 }), { x: 200, y: 100, w: 800, h: 500 });
  assert.deepEqual(inside(r, { w: 600, h: 400 }), { x: 0, y: 0, w: 600, h: 400 });
});

test("edges offer half or full size, and only when half is big enough to use", () => {
  assert.equal(zone(2, 300, area), "left");
  assert.equal(zone(-40, 300, area), "left");
  assert.equal(zone(area.w - 1, 300, area), "right");
  assert.equal(zone(700, 1, area), "max");
  assert.equal(zone(700, 25, area), null);
  assert.equal(zone(2, 300, { w: 700, h: 600 }), null);
  assert.equal(half("left", { w: 700, h: 600 }), null);
});

test("two halves meet with no gap or overlap, on odd widths too", () => {
  for (const w of [1440, 1441]) {
    const [l, r] = ["left", "right"].map((s) => half(s, { w, h: 780 }));
    assert.deepEqual([l.x, l.x + l.w, r.x + r.w, l.h], [0, r.x, w, 780]);
  }
});

test("tidying three or four windows covers the desk exactly", () => {
  for (const n of [3, 4]) {
    const all = tile(n, area);
    assert.equal(all.length, n);
    assert.equal(all.reduce((sum, t) => sum + t.w * t.h, 0), area.w * area.h);
    for (const t of all) assert.ok(t.x >= 0 && t.y >= 0 && t.x + t.w <= area.w && t.y + t.h <= area.h);
  }
  assert.equal(tile(5, area), null);
  assert.equal(tile(3, { w: 700, h: 700 }), null);
  assert.equal(tile(4, { w: 1000, h: 400 }), null, "quarters would be too short to read");
});
