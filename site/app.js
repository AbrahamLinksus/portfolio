const INK = "#1f1612";
const PALETTE = ["#ff5a1f", "#4a9bff", "#4fd39a", "#ffd23f", "#f8bfc6"];
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const colour = (i) => PALETTE[i % PALETTE.length];
const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const C = CONTENT;

/* ---------- artwork ---------- */

// squeezes long text into the space it has
const fit = (text, max, width) => (text.length > max ? ` textLength="${width}" lengthAdjust="spacingAndGlyphs"` : "");

function coverSVG({ name, role, year }) {
  return `
  <svg class="cover" viewBox="0 0 400 400" role="img" aria-label="Record sleeve with an illustration of ${esc(name)}">
    <defs><clipPath id="round"><rect width="400" height="400" rx="36"/></clipPath></defs>
    <image href="images/cover.webp" width="400" height="400" clip-path="url(#round)"/>
    <text x="30" y="50" font-family="Anton, Impact, sans-serif" font-size="22" fill="${INK}">VOL. 1</text>
    <text x="370" y="50" text-anchor="end" font-family="Anton, Impact, sans-serif" font-size="22" fill="${INK}">33⅓ RPM</text>
    <g transform="translate(18 74) scale(.86) rotate(-3 106 66)">
      <rect width="212" height="132" rx="24" fill="#fffaf2" stroke="${INK}" stroke-width="3"/>
      <rect x="8" y="8" width="196" height="116" rx="17" fill="none" stroke="${INK}" stroke-width="1.2"/>
      <path d="M8 76 H204 M142 76 V124" stroke="${INK}" stroke-width="1.2"/>
      <text x="22" y="25" font-family="DM Sans, sans-serif" font-size="10" fill="${INK}">Artist</text>
      <text x="106" y="60" text-anchor="middle" font-family="Caveat, cursive" font-weight="700" font-size="36" fill="${INK}"${fit(name, 12, 176)}>${esc(name)}</text>
      <text x="18" y="89" font-family="DM Sans, sans-serif" font-size="10" fill="${INK}">Genre</text>
      <text x="76" y="112" text-anchor="middle" font-family="Caveat, cursive" font-weight="700" font-size="20" fill="${INK}"${fit(role, 14, 120)}>${esc(role)}</text>
      <text x="149" y="89" font-family="DM Sans, sans-serif" font-size="10" fill="${INK}">Class of</text>
      <text x="173" y="112" text-anchor="middle" font-family="Caveat, cursive" font-weight="700" font-size="22" fill="${INK}">${esc(year)}</text>
    </g>
    <rect x="1.5" y="1.5" width="397" height="397" rx="35" fill="none" stroke="${INK}" stroke-width="3"/>
  </svg>`;
}

function recordHTML(top, bottom, fill) {
  return `
  <div class="spin">
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="50" fill="${fill}"/>
      <circle cx="50" cy="50" r="45" fill="none" stroke="${INK}" stroke-width=".8"/>
      <text x="50" y="30" text-anchor="middle" font-family="Anton, Impact, sans-serif" font-size="13" fill="${INK}"${fit(top, 10, 66)}>${esc(top.toUpperCase())}</text>
      <text x="50" y="74" text-anchor="middle" font-family="DM Sans, sans-serif" font-size="8" font-weight="700" fill="${INK}">${esc(bottom)}</text>
      <path d="M16 52 H34" stroke="${INK}" stroke-width="3"/>
      <circle cx="50" cy="50" r="4.5" fill="#f4eee3" stroke="${INK}" stroke-width="1"/>
    </svg>
  </div>`;
}

const STICKERS = {
  note: `<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="37" fill="#ffd23f" stroke="${INK}" stroke-width="4"/><path d="M34 54V25l22-5v29" fill="none" stroke="${INK}" stroke-width="5"/><circle cx="28" cy="55" r="8" fill="${INK}"/><circle cx="50" cy="50" r="8" fill="${INK}"/></svg>`,
  phones: `<svg viewBox="0 0 80 80"><path d="M13 52V40a27 27 0 0 1 54 0v12" fill="none" stroke="${INK}" stroke-width="7"/><rect x="7" y="45" width="18" height="28" rx="8" fill="#4a9bff" stroke="${INK}" stroke-width="4"/><rect x="55" y="45" width="18" height="28" rx="8" fill="#4a9bff" stroke="${INK}" stroke-width="4"/></svg>`,
  star: `<svg viewBox="0 0 80 80"><path d="M40 5l9 21 23 2-17 16 5 23-20-12-20 12 5-23L8 28l23-2z" fill="#4fd39a" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><circle cx="33" cy="39" r="3.5" fill="${INK}"/><circle cx="47" cy="39" r="3.5" fill="${INK}"/><path d="M33 48q7 6 14 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/></svg>`,
};

/* ---------- fill the page from CONTENT ---------- */
document.title = `${C.name} · Portfolio`;
$$("[data-text]").forEach((el) => (el.textContent = C[el.dataset.text]));
$("#title").innerHTML = C.name.split(" ").map((w) => `<span>${esc(w)}</span>`).join(" ");
$("#sleeve").innerHTML = coverSVG(C);
$("#disc").innerHTML = recordHTML(C.name, `SIDE A · ${C.year}`, "#ff5a1f");
$$("[data-sticker]").forEach((el) => (el.innerHTML = STICKERS[el.dataset.sticker]));
$("#aboutText").innerHTML = C.about.map((t) => `<p>${esc(t)}</p>`).join("");
$("#tags").innerHTML = C.tags.map((t) => `<li>${esc(t)}</li>`).join("");

// navbar buttons: a front face and a coloured back face that flips in on hover
$$(".flip").forEach((a) => {
  const label = esc(a.textContent.trim());
  a.innerHTML = `<span class="face front">${label}</span><span class="face back" aria-hidden="true">${label}</span>`;
});

// roles: one poster each, backed by a result from a project
$("#roleList").innerHTML = C.roles
  .map((r) => {
    const i = C.projects.findIndex((p) => p.slug === r.project);
    const p = C.projects[i];
    return `
    <button type="button" class="poster" style="--c:${r.colour}" data-slug="${esc(p.slug)}" aria-haspopup="dialog">
      <span class="top-row">
        <span><span class="role">${esc(r.role)}</span><span class="tag">${esc(p.title)}</span></span>
        <span class="thumb-art">${COVERS(p, i)}</span>
      </span>
      <span><span class="figure">${esc(r.figure)}</span><span class="proof">${esc(r.line)}</span></span>
    </button>`;
  })
  .join("");

// projects: a stack of sleeves you flip through
$("#stack").innerHTML = C.projects
  .map((p, i) => `
    <button type="button" class="release" style="--bg:${p.colour}" aria-haspopup="dialog" aria-label="${esc(p.title)}: read the liner notes">
      <span class="vinyl"></span>
      <span class="jacket">${COVERS(p, i)}</span>
    </button>`)
  .join("");

const cards = [...$$(".release")];
let pile = C.projects.map((_, i) => i); // projects in the current filter
let front = 0; // position of the front card within the pile

function drawStack() {
  cards.forEach((card) => card.getAnimations().forEach((a) => a.id === "swing" && a.cancel()));
  cards.forEach((card, i) => {
    const place = pile.indexOf(i);
    const depth = place < 0 ? -1 : (place - front + pile.length) % pile.length;
    card.hidden = place < 0;
    card.style.setProperty("--d", Math.min(depth, 4));
    card.classList.toggle("front", depth === 0);
    card.classList.toggle("buried", depth > 3);
    card.inert = depth > 3;
    card.setAttribute("aria-hidden", depth !== 0);
    card.tabIndex = depth === 0 ? 0 : -1;
  });
  $("#count").textContent = `${front + 1} / ${pile.length}`;
  $$("#picks button").forEach((b, i) => {
    b.parentElement.hidden = !pile.includes(i);
    b.setAttribute("aria-pressed", i === pile[front]);
  });
}

// moving forward, the old front card swings out to the side and tucks in at the back
function show(next) {
  const target = (next + pile.length) % pile.length;
  if (target === front) return;
  const leaving = cards[pile[front]];
  const forward = target === (front + 1) % pile.length;
  front = target;
  drawStack();
  if (forward && !calm && pile.length > 1) {
    leaving.animate(
      [
        { transform: "none", zIndex: 30, opacity: 1 },
        { transform: "translate(-62%, 24px) rotate(-9deg)", zIndex: 30, opacity: 1, offset: 0.45 },
        { transform: "translate(-30%, -20px) rotate(-4deg)", zIndex: 1, offset: 0.65 },
        { zIndex: 1 },
      ],
      { id: "swing", duration: 1150, easing: "ease-in-out" }
    );
  }
}

$("#picks").innerHTML = C.projects
  .map((p) => `<li><button type="button" style="--bg:${p.colour}">${esc(p.title)}</button></li>`)
  .join("");
$$("#picks button").forEach((b, i) => b.addEventListener("click", () => show(pile.indexOf(i))));
$("#prev").addEventListener("click", () => show(front - 1));
$("#next").addEventListener("click", () => show(front + 1));

const stack = $("#stack");
stack.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight") show(front + 1);
  if (e.key === "ArrowLeft") show(front - 1);
});
let downX = null;
let swiped = false;
stack.addEventListener("pointerdown", (e) => {
  downX = e.clientX;
  swiped = false;
});
stack.addEventListener("pointerup", (e) => {
  if (downX !== null && Math.abs(e.clientX - downX) > 50) {
    swiped = true;
    show(front + (e.clientX < downX ? 1 : -1));
  }
  downX = null;
});
cards.forEach((card, i) =>
  card.addEventListener("click", () => {
    if (swiped) return;
    if (card.classList.contains("front")) openCase(C.projects[i].slug);
    else show(pile.indexOf(i));
  })
);

const genres = ["All", ...new Set(C.projects.flatMap((p) => p.genres))];
$("#filters").innerHTML = genres
  .map((g, i) => `<button type="button" class="pill" aria-pressed="${i === 0}">${esc(g)}</button>`)
  .join("");
$$("#filters button").forEach((button, i) =>
  button.addEventListener("click", () => {
    $$("#filters button").forEach((b) => b.setAttribute("aria-pressed", b === button));
    pile = C.projects.map((_, n) => n).filter((n) => i === 0 || C.projects[n].genres.includes(genres[i]));
    front = 0;
    drawStack();
  })
);
drawStack();

$("#chain").innerHTML = C.chain
  .map((step, i) => {
    const p = C.projects.find((x) => x.slug === step.project);
    return `
    <li><button type="button" data-slug="${esc(p.slug)}" style="--bg:${colour(i)}" aria-haspopup="dialog">
      <span class="num">${ROMAN[i]}</span>
      <strong>${esc(p.title)}</strong>
      <span class="problem">${esc(step.problem)}</span>
      <span>${esc(step.built)}</span>
    </button></li>`;
  })
  .join("");

// project liner notes (dialog)
const dialog = $("#case");
function openCase(slug) {
  const p = C.projects.find((x) => x.slug === slug);
  const link = (url, label) => (url ? `<a class="pill big" href="${esc(url)}" target="_blank" rel="noopener">${label} ↗</a>` : "");
  dialog.innerHTML = `
    <div class="sheet">
      <header style="--bg:${p.colour}">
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
$$("[data-slug]").forEach((b) => b.addEventListener("click", () => openCase(b.dataset.slug)));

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
$$("[data-case]").forEach((b) => b.addEventListener("click", () => openCase(b.dataset.case)));
$("#certs").innerHTML = C.certifications
  .map((c) => `<li><span>${esc(c.name)}</span><em>${esc(c.issuer)}</em></li>`)
  .join("");

// contact and footer
$("#socials").innerHTML = C.socials
  .map((s, i) => `<a class="flip" style="--accent:${["#ffd23f", "#4a9bff"][i % 2]}" href="${esc(s.url)}" target="_blank" rel="noopener"><span class="face front">${esc(s.label)} ↗</span><span class="face back" aria-hidden="true">${esc(s.label)} ↗</span></a>`)
  .join("");
$("#now").textContent = new Date().getFullYear();

const form = $("#form");
const formStatus = $("#formStatus");
function say(text, kind) {
  formStatus.textContent = text;
  formStatus.className = kind || "";
}
form.action = C.formEndpoint;
const valid = {
  name: (v) => v.trim().length > 0,
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
  message: (v) => v.trim().length >= 10,
};
form.addEventListener("input", (e) => e.target.removeAttribute("aria-invalid"));
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const bad = Object.keys(valid).filter((name) => !valid[name](form.elements[name].value));
  Object.keys(valid).forEach((name) => form.elements[name].setAttribute("aria-invalid", bad.includes(name)));
  if (bad.length) {
    say("Add your name, a valid email and a message of at least 10 characters.", "fail");
    form.elements[bad[0]].focus();
    return;
  }
  const data = new FormData(form);
  data.set("_subject", `Portfolio: ${data.get("topic")} from ${data.get("name")}`);
  $("#send").disabled = true;
  say("Sending…");
  try {
    const res = await fetch(C.formEndpoint, { method: "POST", body: data, headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(res.status);
    form.reset();
    say("Message sent. I'll get back to you soon.", "ok");
  } catch {
    say("That didn't go through. Check your connection and try again in a moment.", "fail");
  } finally {
    $("#send").disabled = false;
  }
});

/* ---------- opening animation ---------- */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const ramp = (p, from, to) => ease(clamp((p - from) / (to - from)));

const track = $(".track");
const stage = $(".stage");
const hero = $(".hero");
const sleeve = $("#sleeve");
const disc = $("#disc");
const reveal = $("#reveal");
const notes = $("#notes");
// how much of the About card does not fit on the screen; the page gets that much extra scroll
let spill = 0;
const trackEnd = () => track.offsetHeight - window.innerHeight - spill;
function fitAbout() {
  const box = getComputedStyle(reveal);
  const need = notes.offsetHeight + parseFloat(box.paddingTop) + parseFloat(box.paddingBottom);
  spill = Math.max(0, Math.ceil(need - stage.clientHeight));
  track.style.setProperty("--spill", spill + "px");
}
new ResizeObserver(fitAbout).observe(notes);
new ResizeObserver(fitAbout).observe(stage);
fitAbout();
let shown = clamp(window.scrollY / trackEnd());
let last = performance.now();
let angle = 0;

function render(p, dt) {
  const vw = stage.clientWidth;
  const vh = stage.clientHeight;
  const portrait = vw <= vh;
  const phone = portrait && vw <= 600;
  const words = hero.offsetTop + hero.offsetHeight; // where the heading and button end
  // on phones the sleeve fills the room left under the words
  const S = Math.round(phone ? clamp(vh - words, vw * 0.8, vw * 0.96) : portrait ? vw * 0.84 : Math.min(vw * 0.52, vh * 0.84));
  document.documentElement.style.setProperty("--s", S + "px");

  const t1 = ramp(p, 0.0, 0.22);  // sleeve comes to the middle
  const t2 = ramp(p, 0.2, 0.44);  // record slides out
  const t3 = ramp(p, 0.45, 0.62); // sleeve leaves, record centres
  const t4 = ramp(p, 0.58, 0.80); // record comes closer
  const t5 = ramp(p, 0.72, 0.88); // label colour floods the screen
  const t6 = ramp(p, 0.84, 0.95); // about card appears

  const fade = ramp(p, 0.02, 0.16);
  hero.style.opacity = 1 - fade;
  hero.style.translate = `0 ${-40 * fade}px`;
  hero.style.visibility = fade > 0.98 ? "hidden" : "visible";

  const mid = Math.min((vw * 0.92) / 1.6, vh * 0.66) / S;
  const scale = lerp(1, mid, t1);
  let sx = lerp(vw * (phone ? 0.56 : portrait ? 0.62 : 0.71), vw / 2 - 0.295 * S * scale * t2, t1);
  let sy = lerp(phone ? Math.max(words + S * 0.62, vh * 0.74) : vh * (portrait ? 0.82 : 0.62), vh / 2, t1);
  const tilt = lerp(-11, 0, t1);
  const rad = (tilt * Math.PI) / 180;

  // the record sits behind the sleeve, then slides out along the same tilt
  const offset = lerp(0.18, 0.62, t2) * S * scale;
  const rx = lerp(sx + Math.cos(rad) * offset, vw / 2, t3);
  const ry = lerp(sy + Math.sin(rad) * offset, vh / 2, t3);
  const zoom = lerp(1, 1.75, t4);

  sx = lerp(sx, -S * scale, t3);
  sy = lerp(sy, vh * 0.68, t3);
  sleeve.style.transform = `translate(${sx - S / 2}px, ${sy - S / 2}px) rotate(${tilt - 22 * t3}deg) scale(${scale})`;

  const D = S * 0.94;
  disc.style.transform = `translate(${rx - D / 2}px, ${ry - D / 2}px) scale(${scale * zoom})`;
  if (!calm) angle += dt * 120 * t2 * (1 - t5);
  disc.firstElementChild.style.transform = `rotate(${angle + p * 540}deg)`;

  const labelR = 0.18 * D * scale * zoom;
  reveal.style.visibility = t5 > 0 ? "visible" : "hidden";
  reveal.style.clipPath = t5 < 1 ? `circle(${lerp(labelR, Math.hypot(vw, vh) / 2 + 2, t5)}px at 50% 50%)` : "none";
  reveal.style.opacity = clamp(t5 * 5);
  notes.style.opacity = t6;
  const pan = clamp(window.scrollY - trackEnd(), 0, spill);
  notes.style.translate = `0 ${40 * (1 - t6) - pan}px`;

  $$(".sticker").forEach((s) => (s.style.opacity = 1 - (portrait ? t1 : t3)));
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const target = clamp(window.scrollY / trackEnd());
  shown = calm ? target : lerp(shown, target, 1 - Math.pow(0.03, dt));
  if (Math.abs(target - shown) < 0.0005) shown = target;
  // skip the work once the opening is far above the screen
  if (window.scrollY < track.offsetHeight) render(shown, dt);
  requestAnimationFrame(frame);
}
render(shown, 0);
requestAnimationFrame(frame);

/* ---------- navigation ---------- */
const toggle = $("#toggle");
const menu = $("#sitemenu");
const closeMenu = () => menu.open && menu.close();
// the row for whatever is on screen says it is playing
function markPlaying() {
  const here = ["roles", "projects", "skills", "experience", "offduty", "contact"]
    .filter((id) => $("#" + id).getBoundingClientRect().top <= window.innerHeight / 2)
    .pop() ?? (window.scrollY >= trackEnd() * 0.8 ? "about" : null);
  $$("#sitemenu nav a").forEach((row) => {
    const playing = row.getAttribute("href") === "#" + here;
    const note = row.querySelector(".note");
    row.toggleAttribute("aria-current", playing);
    if (playing) row.setAttribute("aria-current", "location");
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
window.matchMedia("(min-width: 1001px)").addEventListener("change", closeMenu);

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
    render((shown = 1), 0); // show the finished frame at once
  }
  else if (id && document.getElementById(id)) document.getElementById(id).scrollIntoView({ behavior: "instant" });
});
