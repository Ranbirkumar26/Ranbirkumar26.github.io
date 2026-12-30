import { test } from "node:test";
import assert from "node:assert/strict";
import { MIN, REACH, centre, inside, move, resize } from "../src/client/geometry.js";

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
