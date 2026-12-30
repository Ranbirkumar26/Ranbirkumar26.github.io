import { readFileSync } from "node:fs";
import { transformSync } from "esbuild";
import { profile } from "../../../content/profile.mjs";
import { esc } from "../util.mjs";
import { appTile } from "../icons.mjs";
import { win } from "../window.mjs";

// The window brings its own styles, so other pages don't pay for them.
const style = transformSync(readFileSync(new URL("../../styles/terminal.css", import.meta.url), "utf8"), { loader: "css", minify: true }).code.trim();

export function terminalWindow(app) {
  return win({
    ...app, title: app.name, icon: appTile(app), cls: "term",
    main: `<style>${style}</style><div id="term-log" role="log" aria-live="polite" aria-label="Output"><p>Welcome to ${esc(profile.name)}'s desktop.</p><p>Everything here can be read by typing. Try help, ls or open logpulse.</p><noscript><p>This one needs JavaScript. Everything it can show is also in the other windows.</p></noscript></div>
<form class="term-line" id="term-form"><label class="ps" for="term-input">visitor@ranbir ~ </label><input id="term-input" data-focus type="text" aria-label="Command" maxlength="200" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="go"></form>`,
  });
}
