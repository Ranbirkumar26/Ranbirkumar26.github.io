// The achievements that startup, the screensaver and the cards show. Every
// string is copied from content/, and a test holds it to that.
import { awards, papers, patent } from "../content/profile.mjs";

export const facts = [
  ...awards.map((a) => ({ kind: a.rank, title: a.title, text: a.text, url: `/achievements/#${a.id}` })),
  ...papers.filter((p) => p.status === "Accepted").map((p) => ({ kind: p.status, title: p.title, text: p.text, url: `/research/#${p.id}` })),
  { kind: patent.status, title: patent.title, text: patent.text, url: "/research/#patent" },
];
