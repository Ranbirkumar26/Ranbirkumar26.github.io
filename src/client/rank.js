// Orders search results. Every word typed has to match something; where it
// matches decides how high an entry goes. Kept free of the DOM for its tests.
const LIMIT = 8;
const START = ["Projects", "Resume.pdf", "Experience", "Ask", "Contact", "Switch desktop"];
const words = (s) => s.toLowerCase().split(/[^\p{L}\p{N}+#]+/u).filter(Boolean);

function score(entry, typed) {
  const title = words(entry.title), text = words(entry.text), more = words(entry.words), used = words(entry.used || "");
  let sum = 0;
  for (const w of typed) {
    const best = title.includes(w) ? 10 : title.some((t) => t.startsWith(w)) ? 8 : more.includes(w) ? 6 : text.includes(w) ? 5
      : [...more, ...text].some((t) => t.startsWith(w)) ? 4 : used.some((t) => t.startsWith(w)) ? 2 : w.length > 2 && entry.title.toLowerCase().includes(w) ? 2 : 0;
    if (!best) return 0;
    sum += best;
  }
  if (title.join(" ") === typed.join(" ")) sum += 20;
  else if (title.join(" ").startsWith(typed.join(" "))) sum += 3;
  return sum;
}

export function rank(query, index) {
  const typed = words(query);
  if (!typed.length) return START.map((t) => index.find((e) => e.title === t));
  // Ties keep the index's own order: apps, then projects, then the detail.
  return index.map((e) => [score(e, typed), e]).filter(([n]) => n).sort((a, b) => b[0] - a[0]).slice(0, LIMIT).map(([, e]) => e);
}
