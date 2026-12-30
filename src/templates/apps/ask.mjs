import { appTile } from "../icons.mjs";
import { ownStyle, win } from "../window.mjs";

const ideas = ["What does he do at Lexsi Labs?", "How does IORA DocQA work?", "What robotics work has he done?", "Why hire him for an AI role?"];

export function askWindow(app) {
  return win({
    ...app, title: app.name, icon: appTile(app), cls: "chat",
    main: `${ownStyle("ask")}<div class="ask-log" id="ask-log" role="log" aria-live="polite" aria-label="Conversation"><p class="ask-intro">Answers come from my resume and this site. Ask about a project, a skill or my experience.</p><noscript><p class="ask-intro">This one needs JavaScript. Everything it knows is also in the other windows.</p></noscript><div class="ask-ideas" id="ask-ideas">${ideas.map((q) => `<button type="button">${q}</button>`).join("")}</div></div>
<form class="ask-form" id="ask-form"><label class="sr" for="ask-input">Your question</label><input id="ask-input" data-focus name="q" type="text" maxlength="600" autocomplete="off" placeholder="Type a question" required><button class="btn" type="submit">Send</button></form>`,
  });
}
