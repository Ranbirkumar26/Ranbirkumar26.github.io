// Colour tokens for both desktops. The build writes them into CSS and
// test/site.test.mjs checks every pair in `pairs` against WCAG AA.
export const light = {
  desk: "#D5E8EC", "desk-text": "#3C464C", win: "#FCFCFC", raised: "#EFF0F1", ink: "#232629", muted: "#535B61", line: "#C9CDD0", control: "#6F777C",
  accent: "#1B6A9C", "accent-ink": "#FFFFFF", "accent-soft": "#D6E9F5", good: "#1C6440",
  turf: "#2B6B4D", mown: "#327656", chalk: "#F6F8EF", clay: "#D8C193", leather: "#B3213F", shadow: "rgb(35 45 55 / 0.28)",
};
export const dark = {
  desk: "#0B101C", "desk-text": "#C3C9D6", win: "#1C1E24", raised: "#282B33", ink: "#F2F3F5", muted: "#A9AFBB", line: "#3A3E49", control: "#8A91A0",
  accent: "#FF8FA8", "accent-ink": "#2B0D16", "accent-soft": "#4A2732", good: "#7CD3A4",
  turf: "#1B4A3A", mown: "#215544", chalk: "#EEF4E8", clay: "#BFA878", leather: "#D13A5A", shadow: "rgb(0 0 0 / 0.55)",
};
// [foreground, background, minimum ratio]
export const pairs = [
  ...["desk", "win", "raised"].flatMap((b) => [["ink", b, 7], ["muted", b, 4.5]]),
  ...["win", "raised"].flatMap((b) => [["accent", b, 4.5], ["good", b, 4.5], ["control", b, 3]]),
  ["accent-ink", "accent", 4.5], ["ink", "accent-soft", 7], ["accent", "accent-soft", 4.5],
  ["chalk", "turf", 4.5], ["chalk", "mown", 4.5], ["chalk", "leather", 4],
];
