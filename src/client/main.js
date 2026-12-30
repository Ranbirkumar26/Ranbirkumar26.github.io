// Progressive enhancement: every page reads and navigates without this.
import { legacy } from "../apps.mjs";
import { initAssistant } from "./assistant.js";
import { initContact } from "./contact.js";
import { initDemoStatus } from "./demo-status.js";
import { initNotes } from "./notes.js";
import { initProjects } from "./projects.js";
import { initScreensaver } from "./screensaver.js";
import { initShell } from "./shell.js";
import { initStartup } from "./startup.js";
import { initSwitchers } from "./switcher.js";
import { initTheme } from "./theme.js";
import { initWheel } from "./wheel.js";
import { initWindows } from "./windows.js";

// Everything a window needs, whether it came with the page or was opened later.
function mount(scope) {
  initSwitchers(scope);
  initProjects(scope);
  initDemoStatus(scope);
  initContact(scope);
  initAssistant(scope);
}

const old = location.pathname === "/" && legacy[location.hash.slice(1)];
if (old) location.replace(old);
else {
  const started = initStartup();
  initTheme();
  initShell();
  initWheel();
  mount(document);
  initWindows(mount);
  initScreensaver();
  initNotes(started);
}
