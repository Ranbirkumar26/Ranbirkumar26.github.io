// Colour tokens for both themes. The build writes them into CSS and
// test/site.test.mjs checks every pair in `pairs` against WCAG AA.
export const light = {
  bg: "#EDF1EC", surface: "#F8FAF7", raised: "#FFFFFF", ink: "#17251F", muted: "#4C5C55",
  line: "#CBD5CC", control: "#75857C", accent: "#A3203A", "accent-ink": "#FFFFFF", "accent-soft": "#F4DFE2",
  field: "#2F6B4F", "field-soft": "#DCE8DE", turf: "#2B6B4D", mown: "#327656", chalk: "#F6F8EF", clay: "#D8C193", leather: "#B3213F", shadow: "rgb(23 37 31 / 0.14)",
};
export const dark = {
  bg: "#12201D", surface: "#1A2B27", raised: "#213530", ink: "#E6EDE6", muted: "#A3B5AD",
  line: "#2E443E", control: "#738A81", accent: "#F58BA8", "accent-ink": "#2A0F18", "accent-soft": "#43262F",
  field: "#7CC49B", "field-soft": "#20392F", turf: "#1F4F3B", mown: "#255A44", chalk: "#EEF4E8", clay: "#BFA878", leather: "#D13A5A", shadow: "rgb(0 0 0 / 0.4)",
};
// [foreground, background, minimum ratio]
export const pairs = [
  ...["bg", "surface", "raised"].flatMap((b) => [["ink", b, 7], ["muted", b, 4.5], ["accent", b, 4.5], ["field", b, 4.5], ["control", b, 3]]),
  ["accent-ink", "accent", 4.5], ["ink", "accent-soft", 7], ["accent", "accent-soft", 4.5], ["ink", "field-soft", 7], ["field", "field-soft", 4.5],
  ["chalk", "turf", 4.5], ["chalk", "mown", 4.5], ["chalk", "leather", 4],
];
