// The scroll animations on phones: each one plays once, when it comes into view. The browser runs
// them by itself, moving and fading finished pictures, so scrolling stays smooth.
import { gatherNeurons } from "./cortex.js";
import { rollRecord } from "./offduty.js";
import { $, $$, clamp } from "./utils.js";

const OUT = "cubic-bezier(.33, 1, .68, 1)"; // slows down at the end
const BACK = "cubic-bezier(.34, 1.56, .64, 1)"; // slight overshoot

// Calls play() the first time enough of the element is on screen. `margin` is how far up the screen
// (in percent) its top has to come, `amount` how much of it has to show. If the element is already
// above the screen, passed() is called instead; with passed set to null it waits to be seen.
function whenSeen(el, play, { margin = 0, amount = 0, passed = play } = {}) {
  new IntersectionObserver(([entry], watch) => {
    const above = entry.boundingClientRect.bottom <= 0;
    const seen = entry.isIntersecting && entry.intersectionRatio >= amount * 0.99;
    if (!seen && !(above && passed)) return;
    watch.disconnect();
    (seen ? play : passed)();
  }, { rootMargin: `0px 0px ${-margin}% 0px`, threshold: amount }).observe(el);
}

// an animation from a starting look to the element's own, waiting to be played
function waiting(el, from, timing, to = {}) {
  const animation = el.animate([from, to], { fill: "backwards", ...timing });
  animation.pause();
  return animation;
}

// Shortly before `watch` scrolls into view, puts each part in its starting look; once it is seen,
// lets them settle into place. Preparing them this late keeps them from slowing the rest of the page.
function settleWhenSeen(watch, parts, options) {
  whenSeen(watch, () => {
    const animations = parts.map((part) => waiting(...part));
    whenSeen(watch, () => animations.forEach((a) => a.play()), {
      ...options,
      passed: () => animations.forEach((a) => a.finish()),
    });
  }, { margin: -40, passed: () => {} }); // nothing to do for what is already above the screen
}

export function playOnce(headings, seconds) {
  const length = seconds * 1000;

  /* headings: written by hand, then stamped */
  headings.forEach(({ kicker, letters }) => {
    // the line starts faint and is inked in from the left
    const brush = "linear-gradient(90deg, #000 45%, rgba(0,0,0,.3) 55%)";
    const inked = (at) => ({ maskImage: brush, maskSize: "230% 100%", maskPosition: at });
    settleWhenSeen(kicker, [
      [kicker, inked("100% 0"), { duration: length * 0.45 }, inked("0% 0")],
      ...letters.map((letter, i) => [letter, { opacity: 0.3, transform: "scale(1.28)" },
        { duration: length * 0.2, delay: length * (0.4 + (0.4 * i) / letters.length), easing: OUT }]),
    ], { margin: 15 });
  });

  /* poster slap */
  $$(".poster").forEach((el, i) => settleWhenSeen(el, [
    [el, { transform: `scale(1.16) rotate(${[-8, 7, -6][i % 3]}deg)` }, { duration: length, easing: BACK }],
    [el, { opacity: 0.45 }, { duration: length / 2 }],
  ], { margin: 20 }));

  /* crate fan-out, then the front record slips out */
  const front = $(".release.front .vinyl");
  settleWhenSeen($("#stack"), [
    ...$$(".release").map((el, i) => [el, { transform: `rotate(${[-3, 4, -5, 3, -2, 5, -4, 2][i % 8]}deg)` },
      { duration: length * 0.75, easing: BACK }]),
    [front, { opacity: 0, translate: "0 0" }, { duration: length * 0.35, delay: length * 0.65, easing: OUT }],
  ], { margin: 25 });

  /* the tracklist slides in and the neurons gather */
  settleWhenSeen($("#tracks"), $$("#tracks li").map((el, i) => [el, { opacity: 0.35, transform: "translateX(-30%)" },
    { duration: length / 2, delay: length * 0.08 * i, easing: OUT }]), { margin: 20 });
  gatherNeurons(0);
  whenSeen($("#brain"), () => {
    let start = null;
    const step = (now) => {
      start ??= now;
      const t = clamp((now - start) / length);
      gatherNeurons(1 - Math.pow(1 - t, 3));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, { margin: 35, passed: () => gatherNeurons(1) });

  /* needle drop: the record rolls in, then the first section plays */
  const platter = $(".platter");
  const roll = [$("#spinner"), $("#spinLabel")].map((el) =>
    waiting(el, { transform: "translateX(-110vw) rotate(-360deg)" }, { duration: length, easing: OUT }));
  const arrive = () => roll.forEach((a) => a.finish());
  // (play() would start a finished roll again, so only one still waiting is played)
  whenSeen(platter, () => roll.forEach((a) => a.playState === "paused" && a.play()), { amount: 0.5, passed: arrive });
  // someone who reaches for the controls first gets the record straight away
  $("#offduty").addEventListener("click", arrive, { once: true });
  // the needle only drops while the record is on screen, so the new card never shifts the page unseen
  roll[0].finished.then(() => whenSeen(platter, () => rollRecord(1), { amount: 0.85, passed: null }));
}
