// Getting around: the full-page menu, when the navbar shows, and unhurried scrolling to a section.
import { SECTIONS } from "./sections-list.js";
import { showFinished, spill, trackEnd } from "./opening.js";
import { $, $$, BAR_MIN, calm, clamp, ease, lerp } from "./utils.js";

const toggle = $("#toggle");
const menu = $("#sitemenu");
const closeMenu = () => menu.open && menu.close();
// the row for whatever is on screen says it is playing
function markPlaying() {
  const here = ["roles", ...SECTIONS.map((section) => section.id).filter((id) => id !== "about")]
    .filter((id) => $("#" + id).getBoundingClientRect().top <= window.innerHeight / 2)
    .pop() ?? (window.scrollY >= trackEnd() * 0.8 ? "about" : null);
  $$("#sitemenu nav a").forEach((row) => {
    const playing = row.getAttribute("href") === "#" + here;
    const note = row.querySelector(".note");
    if (playing) row.setAttribute("aria-current", "location");
    else row.removeAttribute("aria-current");
    note.textContent = playing ? "now playing" : note.dataset.note;
  });
}
toggle.addEventListener("click", () => {
  markPlaying();
  menu.showModal();
  $("#menuClose").focus();
});
$("#menuClose").addEventListener("click", closeMenu);
// a wider window shows the buttons in the bar again
window.matchMedia(`(min-width: ${BAR_MIN}px)`).addEventListener("change", closeMenu);

// no navbar on the opening or the About screen; it arrives once the page moves past them
const header = $(".top");
const dressHeader = () => header.classList.toggle("shown", window.scrollY > trackEnd() + spill + 40);
window.addEventListener("scroll", dressHeader, { passive: true });
window.addEventListener("resize", dressHeader);
dressHeader();

// an unhurried scroll to a place on the page; touching or scrolling takes over straight away
let gliding = 0;
const stopGlide = () => cancelAnimationFrame(gliding);
["wheel", "touchstart", "pointerdown", "keydown"].forEach((type) => window.addEventListener(type, stopGlide, { passive: true }));
function glide(target, length, curve = ease) {
  stopGlide();
  if (calm) return window.scrollTo({ top: target(), behavior: "instant" });
  const from = window.scrollY;
  length ??= clamp(900 + Math.abs(target() - from) * 0.25, 1200, 2400); // milliseconds
  let start = null;
  const step = (now) => {
    start ??= now;
    const t = clamp((now - start) / length);
    // the target is read each time, in case the page grows on the way
    window.scrollTo({ top: lerp(from, target(), curve(t)), behavior: "instant" });
    if (t < 1) gliding = requestAnimationFrame(step);
  };
  gliding = requestAnimationFrame(step);
}

// playing the record: an almost even pace, so each step of the slide-out can be followed
const OPENING = 5000; // milliseconds from the very top to the About card
const steady = (t) => 0.6 * t + 0.4 * (0.5 - Math.cos(Math.PI * t) / 2);

function goTo(id) {
  // "About" is the final frame of the opening animation
  const left = 1 - window.scrollY / trackEnd(); // how much of the opening is still to play
  if (id === "about" && left > 0) glide(trackEnd, Math.max(1200, OPENING * left), steady);
  else if (id === "about") glide(trackEnd);
  else if (id === "top") glide(() => 0);
  else glide(() => $("#" + id).getBoundingClientRect().top + window.scrollY);
}
$$('a[href^="#"]').forEach((a) =>
  a.addEventListener("click", (e) => {
    e.preventDefault();
    const id = a.getAttribute("href").slice(1);
    history.replaceState(null, "", "#" + id);
    closeMenu();
    goTo(id);
  })
);
$("#play").addEventListener("click", () => goTo("about"));
// open straight at a section when the address ends in #section
window.addEventListener("load", () => {
  const id = location.hash.slice(1);
  if (id === "about") {
    window.scrollTo({ top: trackEnd(), behavior: "instant" });
    showFinished();
  }
  else if (id && document.getElementById(id)) document.getElementById(id).scrollIntoView({ behavior: "instant" });
});
