import { profile as c } from "../../../content/profile.mjs";
import { esc, ext } from "../util.mjs";
import { appTile, glyph } from "../icons.mjs";
import { ownStyle, win } from "../window.mjs";

export function contactWindow(app) {
  const way = (icon, label, link) => `<li>${glyph(icon)}<div><span>${label}</span>${link}</div></li>`;
  return win({
    ...app, title: app.name, icon: appTile(app), cls: "with-side wide-side",
    side: `${ownStyle("contact")}<h2 class="big">Get in touch</h2><p>${esc(c.availability)}. Tell me what you're building.</p><ul class="ways">${way("mail", "Email", `<a href="mailto:${c.email}">${c.email}</a>`)}${way("phone", "Phone", `<a href="tel:${c.phone.replace(/ /g, "")}">${c.phone}</a>`)}${way("linkedin", "LinkedIn", `<a href="${c.linkedin}" ${ext}>ranbirkumar-ai</a>`)}${way("github", "GitHub", `<a href="${c.github}" ${ext}>Ranbirkumar26</a>`)}${way("page", "Resume", `<a href="/${c.resume}" ${ext}>Open the PDF</a>`)}</ul>`,
    main: `<form id="contact-form" class="compose" novalidate><p class="to"><span>To</span>${esc(c.name)}</p><div class="field"><label for="c-name">Name</label><input id="c-name" name="name" autocomplete="name" required maxlength="120"><p class="err" id="c-name-err"></p></div><div class="field"><label for="c-email">Email</label><input id="c-email" name="email" type="email" autocomplete="email" required maxlength="200"><p class="err" id="c-email-err"></p></div><div class="field field-msg"><label for="c-msg">Message</label><textarea id="c-msg" name="message" rows="7" required maxlength="5000"></textarea><p class="err" id="c-msg-err"></p></div><div class="trap" aria-hidden="true"><label for="c-company">Company</label><input id="c-company" name="company" tabindex="-1" autocomplete="off"></div><div class="send"><button class="btn" type="submit">Send message</button><p class="form-state" id="form-state" role="status"></p></div></form>`,
  });
}
