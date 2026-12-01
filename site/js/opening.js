// The opening: the sleeve slides, the record comes out and its label becomes the About screen.
import { $, $$, PHONE_MAX, calm, clamp, ease, lerp } from "./utils.js";

const ramp = (p, from, to) => ease(clamp((p - from) / (to - from)));

const track = $(".track");
const stage = $(".stage");
const hero = $(".hero");
const sleeve = $("#sleeve");
const disc = $("#disc");
const reveal = $("#reveal");
const notes = $("#notes");
// how much of the About card does not fit on the screen; the page gets that much extra scroll
export let spill = 0;
export const trackEnd = () => track.offsetHeight - window.innerHeight - spill;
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
let drawn = ""; // what the last picture was made from

function render(p, dt) {
  const vw = stage.clientWidth;
  const vh = stage.clientHeight;
  const portrait = vw <= vh;
  const phone = portrait && vw <= PHONE_MAX;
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
  // redraw only while the record is turning or something has changed, and never once the opening is far above
  if (window.scrollY < track.offsetHeight) {
    const turning = !calm && shown > 0.2 && shown < 0.88;
    const picture = [shown, window.scrollY, spill, stage.clientWidth, stage.clientHeight, hero.offsetTop + hero.offsetHeight].join();
    if (turning || picture !== drawn) render(shown, dt);
    drawn = picture;
  }
  requestAnimationFrame(frame);
}
render(shown, 0);
requestAnimationFrame(frame);

// jump straight to the finished About screen
export const showFinished = () => render((shown = 1), 0);
