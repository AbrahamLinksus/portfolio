// Scroll animations: sections stack like sleeves, posters slap on, the crate fans out,
// neurons gather and the Off duty record rolls in. All of it follows the scroll position,
// and none of it runs for visitors who ask for reduced motion.
(() => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const part = (p, from, to) => clamp((p - from) / (to - from));
  const out = (t) => 1 - Math.pow(1 - t, 3);
  const back = (t) => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2); // slight overshoot

  /* ---------- 1. stacking sleeves ---------- */
  const sheets = $$("main > .panel, main > .contact");
  sheets.forEach((el) => el.classList.add("sheet-section"));
  const measure = new ResizeObserver((entries) => {
    entries.forEach(({ target }) => target.style.setProperty("--h", target.offsetHeight + "px"));
    queue();
  });
  sheets.forEach((el) => measure.observe(el));

  // the sheet underneath shrinks a little as the next one slides over it
  function stack(vh) {
    const boxes = sheets.map((el) => el.getBoundingClientRect());
    sheets.forEach((el, i) => {
      if (i === sheets.length - 1) return;
      const box = boxes[i];
      const covered = box.bottom > 0 ? clamp((box.bottom - boxes[i + 1].top) / vh) : 0;
      el.style.transformOrigin = covered ? `50% ${Math.max(0, el.offsetHeight - vh / 2)}px` : "";
      el.style.scale = covered ? 1 - covered * 0.05 : "";
    });
  }

  // tabbing back to something that is underneath brings it into view
  document.addEventListener("focusin", ({ target }) => {
    const i = sheets.indexOf(target.closest(".sheet-section"));
    if (i < 0 || i === sheets.length - 1 || !target.matches(":focus-visible")) return;
    if (sheets[i + 1].getBoundingClientRect().top < target.getBoundingClientRect().bottom)
      window.scrollTo({ top: sectionTop(target) - window.innerHeight * 0.3, behavior: "instant" });
  });

  // position of an element inside a sheet, ignoring the sheet's own shrinking
  const topOf = (el) => {
    let y = 0, node = el;
    while (node && !node.classList.contains("sheet-section")) { y += node.offsetTop; node = node.offsetParent; }
    return y + (node ? node.getBoundingClientRect().top : 0);
  };
  const entered = (el, vh, span) => clamp((vh - topOf(el)) / (vh * span)); // 0 below the screen, 1 well inside

  /* ---------- 3. poster slap ---------- */
  const posters = $$(".poster");
  function slap(vh) {
    const wide = window.innerWidth > 900;
    const group = entered($("#roleList"), vh, 0.55);
    posters.forEach((el, i) => {
      const t = wide ? part(group, i * 0.18, i * 0.18 + 0.64) : entered(el, vh, 0.35);
      const done = t >= 1;
      el.style.opacity = done ? "" : clamp(t * 4);
      el.style.scale = done ? "" : 1.4 - 0.4 * back(t);
      el.style.rotate = done ? "" : `${[-13, 11, -9][i % 3] * (1 - back(t))}deg`;
    });
  }

  /* ---------- 4. crate fan-out ---------- */
  const crate = $("#stack");
  $$(".release").forEach((el, i) => el.style.setProperty("--loose", `${[-3, 4, -5, 3, -2, 5, -4, 2][i % 8]}deg`));
  function fan(vh) {
    const p = entered(crate, vh, 0.5);
    crate.classList.toggle("fanning", p < 1);
    crate.style.setProperty("--fan", p < 1 ? back(part(p, 0, 0.75)) : 1);
    crate.style.setProperty("--slip", p < 1 ? out(part(p, 0.65, 1)) : 1);
  }

  /* ---------- 5. neurons gather ---------- */
  const tracks = $$("#tracks li");
  const map = $("#brain");
  function gather(vh) {
    const p = entered($("#tracks"), vh, 0.6);
    tracks.forEach((el, i) => {
      const t = out(part(p, i * 0.08, i * 0.08 + 0.5));
      el.style.opacity = t < 1 ? t : "";
      el.style.translate = t < 1 ? `${(t - 1) * 60}% 0` : "";
    });
    window.cortexGather?.(out(entered(map, vh, 0.7)));
  }

  /* ---------- 7. needle drop ---------- */
  const platter = $(".platter");
  const record = $("#offduty");
  function needle(vh) {
    // don't start playing while the next sheet is on top: the new card would shift the page unseen
    const uncovered = sheets[sheets.indexOf(record) + 1].getBoundingClientRect().top >= record.getBoundingClientRect().bottom - 1;
    const p = entered(platter, vh, 0.65);
    window.offdutyRoll?.(uncovered ? p : Math.min(p, 0.999));
  }

  let waiting = 0;
  function update() {
    waiting = 0;
    const vh = window.innerHeight;
    stack(vh);
    slap(vh);
    fan(vh);
    gather(vh);
    needle(vh);
  }
  function queue() {
    if (!waiting) waiting = requestAnimationFrame(update);
  }
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  window.addEventListener("load", queue);
  update();
})();
