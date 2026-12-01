// A project's liner notes, shown in a dialog.
import { CONTENT as C } from "../content.js";
import { COVERS } from "./covers.js";
import { $, ROMAN, esc } from "./utils.js";

// project liner notes (dialog)
const dialog = $("#case");
export function openCase(slug) {
  const p = C.projects.find((x) => x.slug === slug);
  const link = (url, label) => (url ? `<a class="pill big" href="${esc(url)}" target="_blank" rel="noopener">${label} ↗</a>` : "");
  dialog.innerHTML = `
    <div class="sheet">
      <header style="--bg:${p.accent ?? p.colour}">
        <button type="button" class="round close" aria-label="Close">×</button>
        <div class="thumb">${COVERS(p, C.projects.indexOf(p))}</div>
        <p class="hand">liner notes</p>
        <h2 id="caseTitle">${esc(p.title)}</h2>
        <p class="meta">${esc(p.year)} · ${esc(p.status)} · ${p.genres.map(esc).join(" / ")}</p>
        <p>${esc(p.summary)}</p>
      </header>
      <div class="body">
        <h3>The problem</h3>
        <p>${esc(p.story)}</p>
        <h3>The tracks</h3>
        <ol class="clues">${p.clues.map((c, i) => `<li><span>${ROMAN[i]}</span><div><strong>${esc(c.fact)}</strong><p>${esc(c.meant)}</p></div></li>`).join("")}</ol>
        <h3>The numbers</h3>
        <ul class="evidence">${p.evidence.map((e) => `<li><span>${esc(e.label)}</span><strong>${e.before ? `<s>${esc(e.before)}</s> → ` : ""}${esc(e.after)}</strong></li>`).join("")}</ul>
        ${p.exhibits.map((x) => `<figure><img src="${esc(x.src)}" alt="${esc(x.alt)}" loading="lazy"><figcaption>${esc(x.caption)}</figcaption></figure>`).join("")}
        <h3>How it ended</h3>
        <p>${esc(p.verdict)}</p>
        ${p.lesson ? `<blockquote>${esc(p.lesson)}</blockquote>` : ""}
        <ul class="stack">${p.stack.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
        <div class="links">${link(p.repo, "Code on GitHub")}${link(p.live, "Live site")}${link(p.paper, "Read the paper")}</div>
      </div>
    </div>`;
  dialog.showModal();
  dialog.scrollTop = 0;
  dialog.querySelector(".close").addEventListener("click", () => dialog.close());
}
dialog.addEventListener("click", (e) => e.target === dialog && dialog.close()); // click outside the sheet
// anything marked data-case opens that project's notes, wherever it is on the page
document.addEventListener("click", (e) => {
  const opener = e.target.closest("[data-case]");
  if (opener) openCase(opener.dataset.case);
});
