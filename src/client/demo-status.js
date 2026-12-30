// Demo status comes from the scheduled check, never from a guess.
import { $, $$, statusUrl } from "./dom.js";

export function initDemoStatus(scope = document) {
  const badges = $$("[data-health]", scope);
  if (!badges.length) return;
  const load = (url) => fetch(url, { cache: "no-store", signal: AbortSignal.timeout(5000) }).then((r) => (r.ok ? r.json() : Promise.reject(new Error("status"))));
  load(statusUrl).catch(() => load("/status.json")).then((data) => {
    // The free scheduler runs late; the longest normal gap measured was 21 h.
    if (!(Date.now() - Date.parse(data.checked) < 24 * 3600e3)) return;
    for (const b of badges) {
      const s = data[b.dataset.health];
      if (!s?.label) continue;
      b.dataset.state = s.state;
      b.textContent = `Last check: ${s.label}`;
      // Don't send visitors to a demo that is down. It returns by itself once
      // the scheduled check finds it up again.
      if (s.state !== "offline") continue;
      $$("[data-demo]", b.closest(".panel-view")).forEach((a) => { a.hidden = true; });
      $(".btn:not([hidden])", b.closest(".panel-view"))?.classList.remove("btn-quiet");
    }
  }).catch(() => { /* no badge is better than a wrong one */ });
}
