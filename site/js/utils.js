// Small helpers and settings shared by every script.
export const INK = "#1f1612";
export const PALETTE = ["#ff5a1f", "#4a9bff", "#4fd39a", "#ffd23f", "#f8bfc6"];
export const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];

// screen widths the scripts care about (styles.css has the matching media queries)
export const PHONE_MAX = 600; // at or below: the phone layout of the opening
export const WIDE_MIN = 901; // at or above: posters sit side by side
export const BAR_MIN = 1001; // at or above: the navbar shows its section buttons
// phones, upright or sideways, get lighter effects so scrolling stays smooth (same query in css/phone.css)
export const handheld = window.matchMedia("(max-width: 760px), (pointer: coarse) and (max-height: 500px)").matches;

export const $ = (selector) => document.querySelector(selector);
export const $$ = (selector) => [...document.querySelectorAll(selector)];
export const esc = (text) => String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const colour = (i) => PALETTE[i % PALETTE.length];
export const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// the two faces of a button that flips to a colour
export const flipFaces = (label) => `<span class="face front">${label}</span><span class="face back" aria-hidden="true">${label}</span>`;
