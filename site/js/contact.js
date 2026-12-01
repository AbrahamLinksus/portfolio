// The contact form.
import { CONTENT as C } from "../content.js";
import { $ } from "./utils.js";

const form = $("#form");
const formStatus = $("#formStatus");
function say(text, kind) {
  formStatus.textContent = text;
  formStatus.className = kind || "";
}
form.action = C.formEndpoint;
const valid = {
  name: (v) => v.trim().length > 0,
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
  message: (v) => v.trim().length >= 10,
};
form.addEventListener("input", (e) => e.target.removeAttribute("aria-invalid"));
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const bad = Object.keys(valid).filter((name) => !valid[name](form.elements[name].value));
  Object.keys(valid).forEach((name) => form.elements[name].setAttribute("aria-invalid", bad.includes(name)));
  if (bad.length) {
    say("Add your name, a valid email and a message of at least 10 characters.", "fail");
    form.elements[bad[0]].focus();
    return;
  }
  const data = new FormData(form);
  data.set("_subject", `Portfolio: ${data.get("topic")} from ${data.get("name")}`);
  $("#send").disabled = true;
  say("Sending…");
  try {
    const res = await fetch(C.formEndpoint, { method: "POST", body: data, headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(res.status);
    form.reset();
    say("Message sent. I'll get back to you soon.", "ok");
  } catch {
    say("That didn't go through. Check your connection and try again in a moment.", "fail");
  } finally {
    $("#send").disabled = false;
  }
});
