// The sections of the page. The top bar, the full-page menu and the footer are all built from this list.
import { $, $$, esc, flipFaces } from "./utils.js";

export const SECTIONS = [
  { id: "about", label: "About", colour: "#ff5a1f", note: "meet the artist",
    icon: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4.5-7 8-7s7 2 8 7"/>' },
  { id: "projects", label: "Projects", colour: "#4a9bff", note: "dig through",
    icon: '<rect x="3" y="9" width="13" height="12" rx="2"/><path d="M7 6h12a2 2 0 0 1 2 2v9M11 3h10"/>' },
  { id: "skills", label: "Skills", colour: "#4fd39a", note: "the tracklist",
    icon: '<circle cx="5" cy="6" r="2.5"/><circle cx="19" cy="8" r="2.5"/><circle cx="10" cy="19" r="2.5"/><path d="M7.5 6.5 16.5 7.8M6 8.4 9 16.6M17.5 10 11.5 17"/>' },
  { id: "experience", label: "Experience", colour: "#ffd23f", note: "earlier releases",
    icon: '<path d="m12 3 2.7 5.8 6.3.8-4.6 4.3 1.2 6.2-5.6-3.1-5.6 3.1 1.2-6.2L3 9.6l6.3-.8z"/>' },
  { id: "offduty", label: "Off duty", colour: "#f8bfc6", note: "spin me",
    icon: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>' },
  { id: "contact", label: "Say hi", colour: "#1f1612", note: "drop a note",
    icon: '<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8 10h8"/>' },
];

// "Say hi" has its own button in the top bar, and the footer leaves it out
const linked = SECTIONS.filter((section) => section.id !== "contact");

$("#menu").innerHTML = linked
  .map((s) => `<a class="flip" style="--accent:${s.colour}" href="#${s.id}">${s.label}</a>`)
  .join("");
$("#sitemenu nav").innerHTML = SECTIONS
  .map((s, i) => `<a href="#${s.id}" style="--c:${s.colour}">
      <span class="num" aria-hidden="true">A${i + 1}</span>
      <span class="words"><span class="name">${s.label}</span><span class="note" data-note="${s.note}">${s.note}</span></span>
      <span class="wax" aria-hidden="true"><i><svg viewBox="0 0 24 24">${s.icon}</svg></i></span>
    </a>`)
  .join("");
$(".signoff nav").innerHTML = [{ id: "top", label: "Home" }, ...linked]
  .map((s) => `<a href="#${s.id}">${s.label}</a>`)
  .join("");

// buttons that flip: give each a front face and a coloured back face
$$(".flip").forEach((a) => (a.innerHTML = flipFaces(esc(a.textContent.trim()))));
