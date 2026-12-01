// Scroll animations: headings are written and stamped, posters slap on, the crate fans out,
// neurons gather and the Off duty record rolls in. Each one is as far along as its card is on the
// screen, at an even pace: half in view is half done, fully in view is finished. Nothing runs on a
// timer. None of it runs for visitors who ask for reduced motion.
import { gatherNeurons } from "./cortex.js";
import { dropNeedle } from "./offduty.js";
import { $, $$, BAR_MIN, WIDE_MIN, calm, clamp } from "./utils.js";

(() => {
  if (calm) return;

  // newer browsers can tie an animation to the scroll themselves, which stays smooth on phones
  const tied = typeof window.ViewTimeline === "function" && "rangeStart" in Animation.prototype;

  /* ---------- how much of a card is on the screen, from 0 to 1 ---------- */
  // phones and tablets keep the navbar along the bottom, so there a card is only in view above it
  const bar = $(".top");
  const under = window.matchMedia(`(max-width: ${BAR_MIN - 1}px)`).matches
    ? parseFloat(getComputedStyle(bar).bottom) + bar.offsetHeight
    : 0;
  const room = () => window.innerHeight - under;
  // distance from the top of the screen, ignoring any movement the animation itself applies
  const topOf = (el) => {
    let y = 0;
    for (let node = el; node; node = node.offsetParent) y += node.offsetTop;
    return y - window.scrollY;
  };
  // (a card taller than that room counts as fully in view once it fills it)
  const progress = (el) => clamp((room() - topOf(el)) / Math.min(el.offsetHeight, room()));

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
  // [element, starting look, start, end, final look]; the element's own look is the usual end.
  function animate(subject, parts) {
    const timeline = tied && new ViewTimeline({ subject, inset: [CSS.px(0), CSS.px(under)] });
    const animations = parts.map(([el, from, start = 0, end = 1, to = {}]) => {
      const options = tied
        ? { timeline, rangeStart: `entry ${start * 100}%`, rangeEnd: `entry ${end * 100}%` }
        : { duration: 1000 };
      const animation = el.animate([from, to], { ...options, fill: "backwards" });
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
    // a heading is only a line or two tall, so it follows the whole card it opens
    animate(title.closest(".panel"), [
      [kicker, inked("100% 0"), 0, 0.45, inked("0% 0")],
      ...letters.map((letter, i) => {
        const start = 0.4 + (0.4 * i) / letters.length;
        return [letter, { opacity: 0.3, transform: "scale(1.28)" }, start, start + 0.2];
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
        [el, { opacity: 0.45, transform: `scale(1.16) rotate(${[-8, 7, -6][i % 3]}deg)` }, start, end],
      ]);
    });
  }
  wide.addEventListener("change", slapPosters);
  slapPosters();

  /* ---------- crate fan-out, then the front record slips out ---------- */
  animate($("#stack"), [
    ...$$(".release").map((el, i) =>
      [el, { transform: `rotate(${[-3, 4, -5, 3, -2, 5, -4, 2][i % 8]}deg)` }, 0, 0.75]),
    [$(".release.front .vinyl"), { opacity: 0, translate: "0 0" }, 0.65, 1],
  ]);

  /* ---------- the tracklist slides in and the neurons gather ---------- */
  animate($("#tracks"), $$("#tracks li").map((el, i) =>
    [el, { opacity: 0.35, transform: "translateX(-30%)" }, i * 0.08, i * 0.08 + 0.5]));
  follow($("#brain"), gatherNeurons);

  /* ---------- needle drop: the record rolls in, then the first section plays ---------- */
  const platter = $(".platter");
  const roll = animate(platter, [$("#spinner"), $("#spinLabel")].map((el) =>
    [el, { transform: "translateX(-110vw) rotate(-360deg)" }]));
  // someone who reaches for the controls first gets the record straight away
  $("#offduty").addEventListener("click", roll, { once: true });
  // the needle only drops once the record has stayed on screen for a moment, so a quick scroll past
  // never opens the new card out of sight
  let dropping = 0;
  new IntersectionObserver(([entry], watch) => {
    clearTimeout(dropping);
    const { boundingClientRect: record, intersectionRect: seen, rootBounds: view } = entry;
    if (seen.height < 0.99 * Math.min(record.height, view.height)) return;
    dropping = setTimeout(() => {
      watch.disconnect();
      dropNeedle();
    }, 250);
  }, { rootMargin: `0px 0px -${under}px 0px`, threshold: Array.from({ length: 201 }, (_, i) => i / 200) }).observe(platter);

  window.addEventListener("scroll", wake, { passive: true });
  window.addEventListener("resize", wake);
  window.addEventListener("load", wake);
  new ResizeObserver(wake).observe(document.body);
})();
