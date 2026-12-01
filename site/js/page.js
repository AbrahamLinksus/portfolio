// Fills the opening, roles, experience and footer from content.js.
import { CONTENT as C } from "../content.js";
import { COVERS } from "./covers.js";
import { coverSVG, recordHTML, STICKERS } from "./art.js";
import { $, $$, esc, flipFaces } from "./utils.js";

document.title = `${C.name} · Portfolio`;
$$("[data-text]").forEach((el) => (el.textContent = C[el.dataset.text]));
$("#title").innerHTML = C.name.split(" ").map((w) => `<span>${esc(w)}</span>`).join(" ");
$("#sleeve").innerHTML = coverSVG(C);
$("#disc").innerHTML = recordHTML(C.name, `SIDE A · ${C.year}`, "#ff5a1f");
$$("[data-sticker]").forEach((el) => (el.innerHTML = STICKERS[el.dataset.sticker]));
$("#aboutText").innerHTML = C.about.map((t) => `<p>${esc(t)}</p>`).join("");
$("#tags").innerHTML = C.tags.map((t) => `<li>${esc(t)}</li>`).join("");

// roles: one poster each, backed by a result from a project
$("#roleList").innerHTML = C.roles
  .map((r) => {
    const i = C.projects.findIndex((p) => p.slug === r.project);
    const p = C.projects[i];
    return `
    <button type="button" class="poster" style="--c:${r.colour}" data-case="${esc(p.slug)}" aria-haspopup="dialog">
      <span class="top-row">
        <span><span class="role">${esc(r.role)}</span><span class="tag">${esc(p.title)}</span></span>
        <span class="thumb-art">${COVERS(p, i)}</span>
      </span>
      <span><span class="figure">${esc(r.figure)}</span><span class="proof">${esc(r.line)}</span></span>
    </button>`;
  })
  .join("");

// experience and certificates
$("#releases").innerHTML = C.experience
  .map((e, i) => `
    <article class="job" style="--bg:${["#ffd23f", "#f8bfc6", "#fffaf2"][i % 3]}">
      <p class="when">${esc(e.when)}</p>
      <h3>${esc(e.role)}</h3>
      <strong>${esc(e.place)}</strong>
      <p>${esc(e.text)}</p>
      <div class="links">
        ${e.url ? `<a class="pill solid" href="${esc(e.url)}" target="_blank" rel="noopener">${esc(e.urlLabel)} ↗</a>` : ""}
        ${e.project ? `<button type="button" class="pill" data-case="${esc(e.project)}" aria-haspopup="dialog">See the project</button>` : ""}
      </div>
    </article>`)
  .join("");
$("#certs").innerHTML = C.certifications
  .map((c) => `<li><span>${esc(c.name)}</span><em>${esc(c.issuer)}</em></li>`)
  .join("");

// contact and footer
$("#socials").innerHTML = C.socials
  .map((s, i) => `<a class="flip" style="--accent:${["#ffd23f", "#4a9bff"][i % 2]}" href="${esc(s.url)}" target="_blank" rel="noopener">${flipFaces(`${esc(s.label)} ↗`)}</a>`)
  .join("");
$("#now").textContent = new Date().getFullYear();
