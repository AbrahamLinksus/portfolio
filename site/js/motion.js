// Scroll animations: headings are written and stamped, posters slap on, the crate fans out,
// neurons gather and the Off duty record rolls in. Each one is aimed by the scroll position
// but moves at its own unhurried pace (phones play them once instead: see motion-phone.js).
// None of it runs for visitors who ask for reduced motion.
import { gatherNeurons } from "./cortex.js";
import { playOnce } from "./motion-phone.js";
import { rollRecord } from "./offduty.js";
import { $, $$, WIDE_MIN, calm, clamp, handheld } from "./utils.js";

(() => {
  if (calm) return;

  const SECONDS = 2; // the quickest any animation may play from start to finish

  const part = (p, from, to) => clamp((p - from) / (to - from));
  const out = (t) => 1 - Math.pow(1 - t, 3);
  const back = (t) => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2); // slight overshoot

  // distance from the top of the screen, ignoring any movement the animation itself applies
  const topOf = (el) => {
    let y = 0;
    for (let node = el; node; node = node.offsetParent) y += node.offsetTop;
    return y - window.scrollY;
  };
  const entered = (el, vh, span) => clamp((vh - topOf(el)) / (vh * span)); // 0 below the screen, 1 well inside

  // each animation has a target taken from the scroll, and a value that travels towards it
  const moves = [];
  const move = (target, apply) => moves.push({ target, apply, value: null });

  // headings are split into letters, so each can be stamped on its own
  const headings = $$("main .kicker + h2").map((title) => {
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
    return { kicker: title.previousElementSibling, letters };
  });

  if (handheld) return playOnce(headings, SECONDS);

  /* ---------- 2. headings: written by hand, then stamped ---------- */
  headings.forEach(({ kicker, letters }) => {
    move(
      (vh) => entered(kicker, vh, 0.4),
      (p) => {
        // the line starts faint and is inked in from the left
        const inked = part(p, 0, 0.45) * 112 - 12;
        const brush = p < 1 ? `linear-gradient(90deg, #000 ${inked}%, rgba(0,0,0,.3) ${inked + 12}%)` : "";
        kicker.style.maskImage = kicker.style.webkitMaskImage = brush;
        const gap = 0.4 / letters.length;
        letters.forEach((letter, i) => {
          const t = part(p, 0.4 + i * gap, 0.6 + i * gap);
          letter.style.opacity = p < 1 ? 0.3 + 0.7 * clamp(t * 2.5) : "";
          letter.style.scale = p < 1 ? 1.28 - 0.28 * out(t) : "";
        });
      }
    );
  });

  /* ---------- 3. poster slap ---------- */
  const roles = $("#roleList");
  $$(".poster").forEach((el, i) => {
    move(
      // side by side on wide screens, so they take turns; stacked on phones, so each waits to be seen
      (vh) => (window.innerWidth >= WIDE_MIN ? part(entered(roles, vh, 0.55), i * 0.18, i * 0.18 + 0.64) : entered(el, vh, 0.35)),
      (t) => {
        const done = t >= 1;
        el.style.opacity = done ? "" : 0.45 + 0.55 * clamp(t * 2);
        el.style.scale = done ? "" : 1.16 - 0.16 * back(t);
        el.style.rotate = done ? "" : `${[-8, 7, -6][i % 3] * (1 - back(t))}deg`;
      }
    );
  });

  /* ---------- 4. crate fan-out ---------- */
  const crate = $("#stack");
  $$(".release").forEach((el, i) => el.style.setProperty("--loose", `${[-3, 4, -5, 3, -2, 5, -4, 2][i % 8]}deg`));
  move(
    (vh) => entered(crate, vh, 0.5),
    (p) => {
      crate.classList.toggle("fanning", p < 1);
      crate.style.setProperty("--fan", p < 1 ? back(part(p, 0, 0.75)) : 1);
      crate.style.setProperty("--slip", p < 1 ? out(part(p, 0.65, 1)) : 1);
    }
  );

  /* ---------- 5. neurons gather ---------- */
  const tracks = $$("#tracks li");
  move(
    (vh) => entered($("#tracks"), vh, 0.6),
    (p) => tracks.forEach((el, i) => {
      const t = out(part(p, i * 0.08, i * 0.08 + 0.5));
      el.style.opacity = t < 1 ? 0.35 + 0.65 * t : "";
      el.style.translate = t < 1 ? `${(t - 1) * 30}% 0` : "";
    })
  );
  move((vh) => entered($("#brain"), vh, 0.7), (p) => gatherNeurons(out(p)));

  /* ---------- 7. needle drop ---------- */
  const platter = $(".platter");
  move(
    (vh) => {
      // the needle only drops while the record is on screen, so the new card never shifts the page unseen
      const top = platter.getBoundingClientRect().top;
      const p = entered(platter, vh, 0.65);
      return top > -40 && top < vh * 0.6 ? p : Math.min(p, 0.999);
    },
    (p) => rollRecord(p)
  );

  let frame = 0, last = 0;
  function tick(now) {
    frame = 0;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60);
    last = now;
    const vh = window.innerHeight;
    let busy = false;
    moves.forEach((m) => {
      const goal = m.target(vh);
      if (goal === m.value) return;
      // ease towards the goal, never faster than the speed limit
      let step = (goal - m.value) * (1 - Math.exp(-dt / 0.45));
      step = Math.max(-dt / SECONDS, Math.min(dt / SECONDS, step));
      m.value = Math.abs(goal - m.value) < 0.004 ? goal : m.value + step;
      m.apply(m.value);
      if (m.value !== goal) busy = true;
    });
    if (busy) wake();
    else last = 0;
  }
  function wake() {
    if (!frame) frame = requestAnimationFrame(tick);
  }

  // everything starts at the beginning and plays towards wherever the page is
  moves.forEach((m) => m.apply((m.value = 0)));
  window.addEventListener("scroll", wake, { passive: true });
  window.addEventListener("resize", wake);
  window.addEventListener("load", wake);
  new ResizeObserver(wake).observe(document.body);
  wake();
})();
