// Progressive enhancement: every page reads and navigates without this.
import { legacy } from "../apps.mjs";
import { initAssistant } from "./assistant.js";
import { initContact } from "./contact.js";
import { initDemoStatus } from "./demo-status.js";
import { initProjects } from "./projects.js";
import { initShell } from "./shell.js";
import { initSwitchers } from "./switcher.js";
import { initTheme } from "./theme.js";
import { initWheel } from "./wheel.js";

const old = location.pathname === "/" && legacy[location.hash.slice(1)];
if (old) location.replace(old);

initTheme();
initShell();
initWheel();
initSwitchers();
initProjects();
initDemoStatus();
initContact();
initAssistant();
