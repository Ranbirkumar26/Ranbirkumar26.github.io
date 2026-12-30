import { $, api } from "./dom.js";

export function initContact(scope = document) {
  const form = $("#contact-form", scope);
  if (!form) return;
  const out = $("#form-state"), button = $("button[type=submit]", form), email = $('.ways a[href^="mailto:"]', form.closest(".win")).textContent;
  const rules = {
    name: (v) => (v ? "" : "Add your name."),
    email: (v) => (!v ? "Add your email so I can reply." : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "" : "Check the email address."),
    message: (v) => (v ? "" : "Write a message."),
  };
  const check = (name) => {
    const input = form.elements[name], error = rules[name](input.value.trim()), slot = $(`#${input.id}-err`);
    slot.textContent = error;
    input.setAttribute("aria-invalid", String(Boolean(error)));
    if (error) input.setAttribute("aria-describedby", slot.id); else input.removeAttribute("aria-describedby");
    return !error;
  };
  form.addEventListener("input", (e) => { if (e.target.getAttribute("aria-invalid") === "true") check(e.target.name); });
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const bad = Object.keys(rules).filter((n) => !check(n));
    if (bad.length) return form.elements[bad[0]].focus();
    const body = Object.fromEntries(new FormData(form));
    button.disabled = true;
    out.className = "form-state";
    out.textContent = "Sending. This can take up to a minute if the server is waking up.";
    try {
      const res = await fetch(`${api}/api/contact`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: AbortSignal.timeout(75000) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(res.status === 400 || res.status === 429 ? data.error : "");
      form.reset();
      out.classList.add("good");
      out.textContent = "Message sent. I'll reply by email.";
    } catch (err) {
      out.classList.add("bad");
      const known = err.name === "Error" && err.message;
      out.textContent = `${known || "The message didn't go through."} You can also `;
      const a = document.createElement("a");
      a.href = `mailto:${email}?subject=${encodeURIComponent(`Message from ${body.name}`)}&body=${encodeURIComponent(body.message)}`;
      a.textContent = "send it by email";
      out.append(a, ".");
    } finally {
      button.disabled = false;
    }
  });
}
