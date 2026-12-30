// Turns a window's anchor links and sections into tabs or a list with a reader.
import { $, $$ } from "./dom.js";

export function initSwitchers(scope = document) {
  for (const nav of $$("[data-switch]", scope)) {
    const links = $$("a", nav), views = links.map((a) => document.getElementById(a.hash.slice(1)));
    nav.setAttribute("role", "tablist");
    const show = (i, focus) => {
      links.forEach((a, n) => {
        a.classList.toggle("on", n === i);
        a.setAttribute("aria-selected", n === i);
        a.tabIndex = n === i ? 0 : -1;
        views[n].classList.toggle("on", n === i);
      });
      views[i].closest(".pane-host").scrollTop = 0;
      // In a narrow window the row of tabs scrolls sideways.
      const tab = links[i], end = tab.offsetLeft + tab.offsetWidth;
      if (tab.offsetLeft < nav.scrollLeft || end > nav.scrollLeft + nav.clientWidth) nav.scrollLeft = tab.offsetLeft - 16;
      if (focus) links[i].focus();
    };
    links.forEach((a, i) => {
      a.id = `tab-${views[i].id}`;
      a.setAttribute("role", "tab");
      a.setAttribute("aria-controls", views[i].id);
      views[i].setAttribute("role", "tabpanel");
      views[i].setAttribute("aria-labelledby", a.id);
      a.addEventListener("click", (e) => { e.preventDefault(); show(i); });
    });
    nav.addEventListener("keydown", (e) => {
      const at = links.indexOf(document.activeElement);
      const to = { ArrowRight: at + 1, ArrowDown: at + 1, ArrowLeft: at - 1, ArrowUp: at - 1, Home: 0, End: links.length - 1 }[e.key];
      if (at < 0 || to === undefined) return;
      e.preventDefault();
      show((to + links.length) % links.length, true);
    });
    show(Math.max(0, views.findIndex((v) => location.hash && (v.id === location.hash.slice(1) || $(`#${CSS.escape(location.hash.slice(1))}`, v)))));
  }
}
