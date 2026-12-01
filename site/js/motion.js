// Scroll animations: headings are written and stamped, posters slap on, the crate fans out,
// neurons gather and the Off duty record rolls in. Each one follows the scroll: it starts as its
// piece comes up from the bottom of the screen and is finished by the time the piece is fully in
// view, so a quick scroll plays it quickly. None of it runs for visitors who ask for reduced motion.
import { gatherNeurons } from "./cortex.js";
import { dropNeedle } from "./offduty.js";
import { $, $$, WIDE_MIN, calm, clamp } from "./utils.js";

(() => {
  if (calm) return;

  const DONE = 0.9; // finished a little before the piece is fully in view
  const EDGE = 0.08; // the strip at the bottom of the screen that does not count (phones put the navbar there)
  const OUT = "cubic-bezier(.33, 1, .68, 1)"; // slows down at the end
  const BACK = "cubic-bezier(.34, 1.56, .64, 1)"; // slight overshoot
  // newer browsers can tie an animation to the scroll themselves, which stays smooth on phones
  const tied = typeof window.ViewTimeline === "function" && "rangeStart" in Animation.prototype;

  /* ---------- how far into view a piece has come, from 0 to 1 ---------- */
  // distance from the top of the screen, ignoring any movement the animation itself applies
  const topOf = (el) => {
    let y = 0;
    for (let node = el; node; node = node.offsetParent) y += node.offsetTop;
    return y - window.scrollY;
  };
  const progress = (el) => {
    const edge = window.innerHeight * (1 - EDGE);
    return clamp((edge - topOf(el)) / (Math.min(el.offsetHeight, edge) * DONE));
  };

  // calls apply() with the progress of `subject` whenever it changes; returns a way to stop
  const followed = new Set();
  let frame = 0;
  function update() {
    frame = 0;
    const now = [...followed].map((item) => [item, progress(item.subject)]); // read everything, then change
    now.forEach(([item, p]) => p !== item.at && item.apply((item.at = p)));
  }
  const wake = () => (frame ||= requestAnimationFrame(update));
  function follow(subject, apply) {
    const item = { subject, apply, at: null };
    followed.add(item);
    wake();
    return () => followed.delete(item);
  }

  // Ties animations to `subject` coming into view. Each part is
  // [element, starting look, start, end, easing, final look]; the element's own look is the usual end.
  function animate(subject, parts) {
    const timeline = tied && new ViewTimeline({ subject, inset: [CSS.px(0), CSS.percent(EDGE * 100)] });
    const animations = parts.map(([el, from, start = 0, end = 1, easing = "linear", to = {}]) => {
      const options = tied
        ? { timeline, rangeStart: `entry ${start * DONE * 100}%`, rangeEnd: `entry ${end * DONE * 100}%` }
        : { duration: 1000 };
      const animation = el.animate([from, to], { ...options, easing, fill: "backwards" });
      if (!tied) animation.pause();
      return { animation, start, end };
    });
    // elsewhere the script moves each animation along by hand
    const stop = tied ? () => {} : follow(subject, (p) => animations.forEach(({ animation, start, end }) =>
      (animation.currentTime = clamp((p - start) / (end - start)) * 1000)));
    return () => {
      stop();
      animations.forEach(({ animation }) => animation.cancel());
    };
  }

  /* ---------- headings: written by hand, then stamped ---------- */
  $$("main .kicker + h2").forEach((title) => {
    const kicker = title.previousElementSibling;
    const text = title.textContent.trim();
    title.setAttribute("aria-label", text);
    title.textContent = "";
    const letters = [];
    text.split(/\s+/).forEach((word, i) => {
      if (i) title.append(" ");
      const holder = document.createElement("span"); // keeps a word on one line
      holder.className = "word";
      holder.setAttribute("aria-hidden", "true");
      [...word].forEach((character) => {
        const letter = document.createElement("span");
        letter.textContent = character;
        holder.append(letter);
        letters.push(letter);
      });
      title.append(holder);
    });
    // the line starts faint and is inked in from the left
    const brush = "linear-gradient(90deg, #000 45%, rgba(0,0,0,.3) 55%)";
    const inked = (at) => ({ maskImage: brush, maskSize: "230% 100%", maskPosition: at });
    animate(title, [
      [kicker, inked("100% 0"), 0, 0.45, "linear", inked("0% 0")],
      ...letters.map((letter, i) => {
        const start = 0.4 + (0.4 * i) / letters.length;
        return [letter, { opacity: 0.3, transform: "scale(1.28)" }, start, start + 0.2, OUT];
      }),
    ]);
  });

  /* ---------- poster slap ---------- */
  const wide = window.matchMedia(`(min-width: ${WIDE_MIN}px)`);
  let slaps = [];
  function slapPosters() {
    slaps.forEach((stop) => stop());
    slaps = $$(".poster").map((el, i) => {
      // side by side on wide screens, so they take turns; stacked on narrow ones, so each waits to be seen
      const [subject, start, end] = wide.matches ? [$("#roleList"), i * 0.18, i * 0.18 + 0.64] : [el, 0, 1];
      return animate(subject, [
        [el, { transform: `scale(1.16) rotate(${[-8, 7, -6][i % 3]}deg)` }, start, end, BACK],
        [el, { opacity: 0.45 }, start, (start + end) / 2],
      ]);
    });
  }
  wide.addEventListener("change", slapPosters);
  slapPosters();

  /* ---------- crate fan-out, then the front record slips out ---------- */
  animate($("#stack"), [
    ...$$(".release").map((el, i) =>
      [el, { transform: `rotate(${[-3, 4, -5, 3, -2, 5, -4, 2][i % 8]}deg)` }, 0, 0.75, BACK]),
    [$(".release.front .vinyl"), { opacity: 0, translate: "0 0" }, 0.65, 1, OUT],
  ]);

  /* ---------- the tracklist slides in and the neurons gather ---------- */
  animate($("#tracks"), $$("#tracks li").map((el, i) =>
    [el, { opacity: 0.35, transform: "translateX(-30%)" }, i * 0.08, i * 0.08 + 0.5, OUT]));
  follow($("#brain"), (p) => gatherNeurons(1 - Math.pow(1 - p, 3)));

  /* ---------- needle drop: the record rolls in, then the first section plays ---------- */
  const platter = $(".platter");
  const roll = animate(platter, [$("#spinner"), $("#spinLabel")].map((el) =>
    [el, { transform: "translateX(-110vw) rotate(-360deg)" }, 0, 1, OUT]));
  // someone who reaches for the controls first gets the record straight away
  $("#offduty").addEventListener("click", roll, { once: true });
  // the needle only drops once the record has stayed on screen for a moment, so a quick scroll past
  // never opens the new card out of sight
  let dropping = 0;
  new IntersectionObserver(([entry], watch) => {
    clearTimeout(dropping);
    if (entry.intersectionRatio < 0.95) return;
    dropping = setTimeout(() => {
      watch.disconnect();
      dropNeedle();
    }, 250);
  }, { threshold: 0.95 }).observe(platter);

  window.addEventListener("scroll", wake, { passive: true });
  window.addEventListener("resize", wake);
  window.addEventListener("load", wake);
  new ResizeObserver(wake).observe(document.body);
})();
