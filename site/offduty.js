// Off duty: a record with one coloured section per activity. Spin it, and the stylus plays
// whichever section stops at the top. The photo only appears on the card beside it.
(() => {
  const list = CONTENT.activities;
  const slice = 360 / list.length;
  const section = document.getElementById("offduty");
  const disc = document.getElementById("spinner");
  const card = document.getElementById("liner");
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- draw the record ---------- */
  const C = 300; // centre
  const point = (radius, degrees) => {
    const a = ((degrees - 90) * Math.PI) / 180; // 0 degrees is the top
    return `${(C + radius * Math.cos(a)).toFixed(1)} ${(C + radius * Math.sin(a)).toFixed(1)}`;
  };
  const arc = (radius, from, to, sweep = 1) => `A${radius} ${radius} 0 0 ${sweep} ${point(radius, to)}`;
  const half = slice / 2 - 1.5;
  const sector = `M${point(285, -slice / 2)}${arc(285, -slice / 2, slice / 2)}L${point(92, slice / 2)}${arc(92, slice / 2, -slice / 2, 0)}Z`;

  disc.innerHTML = `
    <svg viewBox="0 0 600 600" aria-hidden="true">
      <defs><path id="rim" d="M${point(236, -half)}${arc(236, -half, half)}"/></defs>
      <circle cx="${C}" cy="${C}" r="298" fill="#171210"/>
      ${list.map((a, i) => `
        <g class="quarter" data-i="${i}" transform="rotate(${i * slice} ${C} ${C})">
          <path class="fill" d="${sector}" fill="${a.colour}"/>
        </g>`).join("")}
      <g class="grooves" fill="none">
        ${Array.from({ length: 22 }, (_, i) => `<circle cx="${C}" cy="${C}" r="${102 + i * 8.4}" stroke="#171210" stroke-opacity=".2" stroke-width="1.4"/>`).join("")}
        ${list.map((_, i) => `<path d="M${point(92, i * slice + slice / 2)}L${point(285, i * slice + slice / 2)}" stroke="#171210" stroke-width="6"/>`).join("")}
      </g>
      ${list.map((a, i) => `
        <g class="name" transform="rotate(${i * slice} ${C} ${C})">
          <text><textPath href="#rim" startOffset="50%" text-anchor="middle">${esc(a.kind.toUpperCase())}</textPath></text>
        </g>`).join("")}
    </svg>`;

  // the centre label stays upright and names what is playing
  const label = document.getElementById("spinLabel");
  label.innerHTML = "<strong>Off duty</strong><span>side B</span>";

  /* ---------- turning ---------- */
  let angle = 0, goal = 0, current = -1, raf = 0, drag = null;
  const wrap = (n) => ((n % list.length) + list.length) % list.length;
  const atTop = (a) => wrap(Math.round(-a / slice));
  const paint = () => (disc.style.rotate = `${angle}deg`);

  // an activity with extra photos gets small buttons to switch between them
  function thumbs(a) {
    const all = [a.photo, ...(a.more || [])];
    if (all.length < 2) return "";
    return `<div class="thumbs">${all.map((src, n) =>
      `<button type="button" data-src="${esc(src)}" aria-pressed="${n === 0}" aria-label="${esc(a.kind)} photo ${n + 1}"><img src="${esc(src)}" alt=""></button>`).join("")}</div>`;
  }
  card.addEventListener("click", (e) => {
    const picked = e.target.closest(".thumbs button");
    if (!picked) return;
    document.getElementById("linerPhoto").src = picked.dataset.src;
    card.querySelectorAll(".thumbs button").forEach((b) => b.setAttribute("aria-pressed", b === picked));
  });

  // before its first play the record can sit off to the left, rolling in with the scroll
  let landed = calm;
  function roll(p) {
    const away = Math.min(0, p - 1);
    [disc, label].forEach((el) => {
      el.style.translate = away ? `${away * 110}vw 0` : "";
      el.style.transform = away ? `rotate(${away * 360}deg)` : "";
    });
  }
  window.offdutyRoll = (p) => {
    if (landed) return;
    roll(p);
    if (p >= 1) goTo(0); // the needle drops and the first section plays
  };

  function playing(i) {
    if (!landed) { landed = true; roll(1); }
    section.classList.add("spun"); // reveals the details card
    if (i === current) return;
    current = i;
    const a = list[i];
    disc.querySelectorAll(".quarter").forEach((q, n) => q.classList.toggle("on", n === i));
    label.style.background = a.colour;
    label.innerHTML = `<strong>${esc(a.kind)}</strong><span>now playing</span>`;
    card.style.setProperty("--bg", a.colour);
    card.innerHTML = `
      <figure><img id="linerPhoto" src="${esc(a.photo)}" alt="${esc(a.kind)} photo" width="1200" height="900">${thumbs(a)}</figure>
      <span class="tag">${esc(a.kind)}</span>
      <h3>${esc(a.title)}</h3>
      <p>${esc(a.line)}</p>`;
    disc.setAttribute("aria-valuenow", i + 1);
    disc.setAttribute("aria-valuetext", a.kind);
  }

  function settle() {
    cancelAnimationFrame(raf);
    let last = performance.now();
    const step = (now) => {
      // eased by elapsed time, so a slow device lands as quickly as a fast one
      const eased = calm ? 1 : 1 - Math.pow(0.86, Math.max(0, now - last) / 16.7);
      last = now;
      angle += (goal - angle) * eased;
      if (Math.abs(goal - angle) < 0.3) angle = goal;
      paint();
      if (angle !== goal) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }
  // turn so that quarter i is at the top, taking the shortest way round
  function goTo(i) {
    const target = -i * slice;
    goal = target + Math.round((angle - target) / 360) * 360;
    playing(wrap(i));
    settle();
  }
  const nudge = (by) => goTo(current < 0 ? (by > 0 ? 1 : -1) : current + by);

  // a mouse turns the disc around its centre; a finger swipes it sideways, so the page can still scroll
  const bearing = (e) => {
    const box = disc.getBoundingClientRect();
    return (Math.atan2(e.clientY - box.top - box.height / 2, e.clientX - box.left - box.width / 2) * 180) / Math.PI;
  };
  disc.addEventListener("pointerdown", (e) => {
    cancelAnimationFrame(raf);
    section.classList.add("lifted"); // the stylus lifts while the record is held
    drag = { touch: e.pointerType === "touch", x: e.clientX, from: bearing(e), moved: 0, speed: 0, quarter: e.target.closest(".quarter") };
    disc.setPointerCapture(e.pointerId);
  });
  disc.addEventListener("pointermove", (e) => {
    if (!drag) return;
    let turn;
    if (drag.touch) {
      turn = ((e.clientX - drag.x) / disc.offsetWidth) * 200;
      drag.x = e.clientX;
    } else {
      const now = bearing(e);
      turn = ((now - drag.from + 540) % 360) - 180;
      drag.from = now;
    }
    angle += turn;
    drag.moved += Math.abs(turn);
    drag.speed = turn;
    paint();
    if (drag.moved > 4) playing(atTop(angle));
  });
  disc.addEventListener("pointerup", () => {
    if (!drag) return;
    section.classList.remove("lifted");
    const { moved, speed, quarter } = drag;
    drag = null;
    if (moved <= 4) return quarter ? goTo(Number(quarter.dataset.i)) : nudge(1); // a tap
    const carry = Math.max(-slice, Math.min(slice, speed * 4)); // a flick carries on a little
    goal = Math.round((angle + carry) / slice) * slice;
    playing(atTop(goal));
    settle();
  });
  disc.addEventListener("pointercancel", () => {
    if (!drag) return;
    section.classList.remove("lifted");
    drag = null;
    goal = Math.round(angle / slice) * slice;
    settle();
  });
  disc.addEventListener("keydown", (e) => {
    const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (by) { e.preventDefault(); nudge(by); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); goTo(Math.max(0, current)); }
  });
  document.getElementById("spinBack").addEventListener("click", () => nudge(-1));
  document.getElementById("spinOn").addEventListener("click", () => nudge(1));
  disc.setAttribute("aria-valuemax", list.length);
})();
