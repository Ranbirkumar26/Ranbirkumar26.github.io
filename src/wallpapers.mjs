// Wallpapers are drawn by code, so they stay sharp on any screen and weigh a
// few kilobytes. A fixed seed keeps every build identical.
const random = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const css = (c) => `#${c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("")}`;

// Light desktop: morning over the ground, in large flat facets.
export function morning() {
  const W = 2400, H = 1500, cols = 9, rows = 6, rnd = random(77);
  const sky = [[176, 212, 232], [205, 229, 236], [214, 236, 226], [232, 238, 214], [243, 231, 204]];
  const tone = (y) => { const t = Math.max(0, Math.min(.999, y / H)) * (sky.length - 1); return mix(sky[Math.floor(t)], sky[Math.floor(t) + 1], t % 1); };
  const at = [];
  for (let r = -1; r <= rows + 1; r++) for (let c = -3; c <= cols + 3; c++) {
    at.push([(c + r * 0.42 + (rnd() - .5) * .75) * W / cols, (r + (rnd() - .5) * .7) * H / rows]);
  }
  const span = cols + 7;
  let out = "";
  for (let r = 0; r < rows + 2; r++) for (let c = 0; c < span - 1; c++) {
    const [a, b, d, e] = [at[r * span + c], at[r * span + c + 1], at[(r + 1) * span + c], at[(r + 1) * span + c + 1]];
    for (const tri of [[a, b, d], [b, e, d]]) {
      const y = (tri[0][1] + tri[1][1] + tri[2][1]) / 3;
      const colour = css(mix(tone(y), rnd() > .5 ? [255, 255, 255] : [120, 175, 190], rnd() * .2));
      out += `<path fill="${colour}" stroke="${colour}" d="M${tri.map((p) => p.map(Math.round).join(" ")).join("L")}Z"/>`;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">${out}</svg>`;
}

// Dark desktop: rows of seats around the ground, lost in the dark towards the
// back. Its centre sits on the wheel, so the wheel reads as the floodlit pitch.
export function stands() {
  const rnd = random(1983);
  let rings = "", aisles = "", phones = "";
  // The first row starts outside the category names around the ground.
  for (let r = 312, i = 0; r < 990; r += 15, i++) rings += `<circle r="${r}" stroke-dasharray="${i % 2 ? "3 6" : "2.500 6.500"}" stroke-opacity="${(.58 - i * .008).toFixed(2)}"/>`;
  for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2 + .11; aisles += `<path d="M${(240 * Math.cos(a)).toFixed(0)} ${(240 * Math.sin(a)).toFixed(0)}L${(1000 * Math.cos(a)).toFixed(0)} ${(1000 * Math.sin(a)).toFixed(0)}"/>`; }
  for (let i = 0; i < 70; i++) { const a = rnd() * 7, r = 320 + rnd() * 560; phones += `<circle cx="${(r * Math.cos(a)).toFixed(0)}" cy="${(r * Math.sin(a)).toFixed(0)}" r="${(1 + rnd() * 1.300).toFixed(1)}" fill-opacity="${(.35 + rnd() * .6).toFixed(2)}"/>`; }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1000 -1000 2000 2000"><defs><radialGradient id="f" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1000"><stop offset=".25" stop-color="#fff"/><stop offset=".6" stop-color="#777"/><stop offset="1" stop-color="#000"/></radialGradient><mask id="m" maskUnits="userSpaceOnUse" x="-1000" y="-1000" width="2000" height="2000"><circle r="1000" fill="url(#f)"/><g stroke="#000" stroke-width="13">${aisles}</g><g fill="none" stroke="#000" stroke-width="20"><circle r="492"/><circle r="718"/></g></mask></defs><g mask="url(#m)"><g fill="none" stroke="#8FA6D8" stroke-width="4">${rings}</g><g fill="#FFF3D6">${phones}</g></g></svg>`;
}
