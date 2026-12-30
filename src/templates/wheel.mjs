import { projects, fields } from "../../content/projects.mjs";
import { esc, project } from "./util.mjs";

// The project map is a wagon wheel, the cricket chart of where a batter scored.
// One line per project: direction is the field, length is the size of the build.
const ROPE = 244;
const REACH = { 1: ROPE, 2: 178 };
const at = (deg, r) => [300 + r * Math.sin(deg * Math.PI / 180), 300 - r * Math.cos(deg * Math.PI / 180)].map((n) => +n.toFixed(1));

export function wheel() {
  const keys = Object.keys(fields), sector = 360 / keys.length;
  let order = 0, shots = "", labels = "", sectors = "";
  keys.forEach((key, k) => {
    const mid = k * sector;
    const [ax, ay] = at(mid - sector / 2, ROPE), [bx, by] = at(mid + sector / 2, ROPE);
    sectors += `<path class="sector" data-field="${key}" d="M300 300L${ax} ${ay}A${ROPE} ${ROPE} 0 0 1 ${bx} ${by}Z"/>`;
    const group = projects.filter((x) => x.field === key), step = sector / group.length;
    group.forEach((x, i) => {
      const deg = mid - sector / 2 + step * (i + 0.5), end = 300 - REACH[x.scale], six = x.scale === 1;
      // Trails start clear of the pitch and widen outwards, so fourteen of them
      // never pile up into a knot at the centre.
      const ball = six
        ? `<circle r="10"/><path d="M-3.4 -7.6Q0 0 -3.4 7.6M3.4 -7.6Q0 0 3.4 7.6"/>`
        : `<circle r="6.5"/>`;
      shots += `<a href="/work/${x.slug}/" tabindex="-1" class="shot s${x.scale}" data-slug="${x.slug}" data-field="${key}" data-deg="${((deg + 360) % 360).toFixed(1)}" data-name="${esc(x.name)}" data-line="${esc(x.line)}"><g transform="rotate(${deg.toFixed(2)} 300 300)"><g class="flight" style="--i:${order++}"><path class="trail" d="M299.4 252L${six ? 295.5 : 296.5} ${end}H${six ? 304.5 : 303.5}L300.6 252Z"/><g transform="translate(300 ${end})"><g class="ball-end">${ball}</g></g></g></g></a>`;
    });
    // Labels on the lower half run the other way round so they read upright.
    const flip = mid > 95 && mid < 265, r = flip ? 288 : 274;
    const [cx, cy] = at(flip ? mid + 50 : mid - 50, r), [dx, dy] = at(flip ? mid - 50 : mid + 50, r);
    labels += `<path id="arc-${key}" d="M${cx} ${cy}A${r} ${r} 0 0 ${flip ? 0 : 1} ${dx} ${dy}" fill="none"/><text data-field="${key}"><textPath href="#arc-${key}" startOffset="50%" text-anchor="middle">${esc(fields[key].name)}</textPath></text>`;
  });
  const first = project("iora-docqa");
  return `<div class="wheel" id="wheel">
<svg viewBox="0 0 600 600" aria-hidden="true" focusable="false"><defs><pattern id="mow" width="76" height="600" x="262" patternUnits="userSpaceOnUse"><rect class="mown" width="38" height="600"/></pattern><radialGradient id="trail" gradientUnits="userSpaceOnUse" cx="300" cy="300" r="${ROPE}"><stop class="chalk" offset=".2" stop-opacity=".08"/><stop class="chalk" offset=".72" stop-opacity=".9"/><stop class="chalk" offset="1"/></radialGradient><radialGradient id="shade"><stop offset=".55" stop-opacity="0"/><stop offset="1" stop-opacity=".2"/></radialGradient></defs>
<circle class="turf" cx="300" cy="300" r="262"/><circle cx="300" cy="300" r="262" fill="url(#mow)"/><circle cx="300" cy="300" r="262" fill="url(#shade)"/>${sectors}<circle class="ring" cx="300" cy="300" r="118"/><circle class="rope" cx="300" cy="300" r="${ROPE}"/><rect class="pitch" x="289" y="264" width="22" height="72" rx="2"/><path class="crease" d="M289 273H311M289 327H311"/>${shots}<g class="arc">${labels}</g></svg>
<a class="readout" id="readout" href="/work/${first.slug}/"><strong>${esc(first.name)}</strong><span>${esc(first.line)}</span></a>
</div>`;
}
