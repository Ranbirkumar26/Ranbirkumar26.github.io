// Hands out achievements so that none repeats until all have been seen.
import { os } from "./dom.js";

export function nextFact() {
  let seen = [];
  try { seen = JSON.parse(localStorage.getItem("facts")) || []; } catch { /* private mode or old data: start over */ }
  let fact = os.facts.find((f) => !seen.includes(f.url));
  if (!fact) {
    // Starting again, but never with the one just shown.
    fact = os.facts.find((f) => f.url !== seen.at(-1));
    seen = [];
  }
  try { localStorage.setItem("facts", JSON.stringify([...seen, fact.url])); } catch { /* may repeat next time */ }
  return fact;
}
