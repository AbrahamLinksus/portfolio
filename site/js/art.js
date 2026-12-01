// Drawings for the opening: the sleeve, the record and the stickers.
import { INK, esc } from "./utils.js";

// squeezes long text into the space it has
const fit = (text, max, width) => (text.length > max ? ` textLength="${width}" lengthAdjust="spacingAndGlyphs"` : "");

export function coverSVG({ name, role, year }) {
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

export function recordHTML(top, bottom, fill) {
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

export const STICKERS = {
  note: `<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="37" fill="#ffd23f" stroke="${INK}" stroke-width="4"/><path d="M34 54V25l22-5v29" fill="none" stroke="${INK}" stroke-width="5"/><circle cx="28" cy="55" r="8" fill="${INK}"/><circle cx="50" cy="50" r="8" fill="${INK}"/></svg>`,
  phones: `<svg viewBox="0 0 80 80"><path d="M13 52V40a27 27 0 0 1 54 0v12" fill="none" stroke="${INK}" stroke-width="7"/><rect x="7" y="45" width="18" height="28" rx="8" fill="#4a9bff" stroke="${INK}" stroke-width="4"/><rect x="55" y="45" width="18" height="28" rx="8" fill="#4a9bff" stroke="${INK}" stroke-width="4"/></svg>`,
  star: `<svg viewBox="0 0 80 80"><path d="M40 5l9 21 23 2-17 16 5 23-20-12-20 12 5-23L8 28l23-2z" fill="#4fd39a" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><circle cx="33" cy="39" r="3.5" fill="${INK}"/><circle cx="47" cy="39" r="3.5" fill="${INK}"/><path d="M33 48q7 6 14 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/></svg>`,
};
