// Original sleeve artwork for each project, drawn in code. Each cover pictures what the project does.
const COVERS = (() => {
  const ink = "#1f1612", cream = "#fffaf2", orange = "#ff5a1f", blue = "#4a9bff";
  const green = "#4fd39a", yellow = "#ffd23f", pink = "#f8bfc6";
  const line = `stroke="${ink}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
  const many = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join("");

  const art = {
    // a feedback link on a phone, answered with a face rating
    "chandra-psf": () => {
      const face = (x, fill, mouth) => `
        <circle cx="${x}" cy="206" r="25" fill="${fill}" ${line}/>
        <circle cx="${x - 8}" cy="199" r="3.5" fill="${ink}"/><circle cx="${x + 8}" cy="199" r="3.5" fill="${ink}"/>
        <path d="${mouth}" transform="translate(${x} 206)" fill="none" ${line} stroke-width="4"/>`;
      return `
      <rect width="400" height="400" fill="${green}"/>
      <rect x="96" y="38" width="208" height="324" rx="38" fill="${ink}"/>
      <rect x="112" y="66" width="176" height="268" rx="20" fill="${cream}"/>
      <rect x="170" y="48" width="60" height="8" rx="4" fill="${cream}"/>
      <path d="M134 100H266M152 128H248" fill="none" ${line} stroke-width="9"/>
      ${face(150, orange, "M-10 14q10 -10 20 0")}${face(200, yellow, "M-10 11H10")}${face(250, blue, "M-10 8q10 11 20 0")}
      <rect x="138" y="262" width="124" height="42" rx="21" fill="${orange}" ${line}/>
      <path d="M180 283l14 12 26-24" fill="none" ${line} stroke-width="8"/>
      <path d="M286 62h62a18 18 0 0 1 18 18v32a18 18 0 0 1-18 18h-38l-26 22 8-24a18 18 0 0 1-24-16V80a18 18 0 0 1 18-18z" fill="${yellow}" ${line}/>
      <path d="M298 96h40" fill="none" ${line} stroke-width="8"/>`;
    },

    // coursework pages that go stale, and a clock
    "study-copilot": () => `
      <rect width="400" height="400" fill="${blue}"/>
      <circle cx="286" cy="112" r="76" fill="${yellow}" ${line}/>
      <path d="M286 62V112L322 134" fill="none" ${line}/>
      ${[[pink, -16], [green, -6], [cream, 5]].map(([fill, turn], i) => `
        <g transform="rotate(${turn} 170 260)">
          <rect x="${66 + i * 12}" y="${150 + i * 22}" width="196" height="196" rx="22" fill="${fill}" ${line}/>
        </g>`).join("")}
      <g transform="rotate(5 170 260)" fill="none" ${line}>
        <path d="M122 242H252M122 274H252M122 306H206"/>
        <path d="M232 300l12 12 24-28" stroke="${orange}" stroke-width="9"/>
      </g>`,

    // one orchestrator, a ring of agents
    "dev-team-setup": () => {
      const spots = Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
        return [200 + Math.cos(a) * 138, 200 + Math.sin(a) * 138];
      });
      const fills = [orange, blue, green, pink];
      return `
      <rect width="400" height="400" fill="${yellow}"/>
      <circle cx="200" cy="200" r="138" fill="none" ${line} stroke-dasharray="2 16"/>
      ${spots.map(([x, y]) => `<path d="M200 200L${x} ${y}" ${line}/>`).join("")}
      ${spots.map(([x, y], i) => `
        <rect x="${x - 30}" y="${y - 30}" width="60" height="60" rx="${i % 2 ? 30 : 17}" fill="${fills[i % 4]}" ${line}/>
        <circle cx="${x - 9}" cy="${y - 4}" r="4.5" fill="${ink}"/><circle cx="${x + 9}" cy="${y - 4}" r="4.5" fill="${ink}"/>
        <path d="M${x - 9} ${y + 10}q9 8 18 0" fill="none" ${line} stroke-width="4"/>`).join("")}
      <circle cx="200" cy="200" r="58" fill="${cream}" ${line}/>
      <path d="M172 202l20 20 38-42" fill="none" ${line} stroke-width="12"/>`;
    },

    // a memory curve that decays, then recovers at each review
    "recall-prediction": () => `
      <rect width="400" height="400" fill="${pink}"/>
      ${many(5, (i) => `<path d="M48 ${88 + i * 56}H352" stroke="${ink}" stroke-width="2" opacity=".22"/>`)}
      <path d="M48 96C70 220 96 276 128 288L128 104C158 196 188 232 226 240L226 108C264 160 302 180 352 186V340H48Z" fill="${yellow}"/>
      <path d="M48 96C70 220 96 276 128 288L128 104C158 196 188 232 226 240L226 108C264 160 302 180 352 186" fill="none" ${line} stroke-width="9"/>
      <path d="M48 56V340H356" fill="none" ${line}/>
      ${[[128, 104, orange], [226, 108, blue], [352, 186, green]].map(([x, y, f]) => `<circle cx="${x}" cy="${y}" r="21" fill="${f}" ${line}/>`).join("")}`,

    // envelopes queued up, each sent exactly once
    "reachinbox-scheduler": () => {
      const envelope = (x, y, turn, fill) => `
        <g transform="translate(${x} ${y}) rotate(${turn})">
          <rect x="-78" y="-52" width="156" height="104" rx="18" fill="${fill}" ${line}/>
          <path d="M-70 -42L0 10L70 -42" fill="none" ${line}/>
        </g>`;
      return `
      <rect width="400" height="400" fill="${orange}"/>
      <path d="M30 330C120 320 120 90 250 96S370 150 372 62" fill="none" ${line} stroke-dasharray="2 18" stroke-width="7"/>
      ${envelope(112, 300, -14, cream)}${envelope(180, 206, 8, blue)}${envelope(266, 118, -9, yellow)}
      <circle cx="322" cy="296" r="48" fill="${green}" ${line}/>
      <path d="M299 297l17 17 31-34" fill="none" ${line} stroke-width="10"/>`;
    },

    // a gate: act alone, or ask first
    nextup: () => `
      <rect width="400" height="400" fill="${green}"/>
      ${[[40, 92, yellow], [40, 174, pink], [40, 256, blue]].map(([x, y, f]) => `
        <rect x="${x}" y="${y}" width="104" height="56" rx="18" fill="${f}" ${line}/>`).join("")}
      <rect x="180" y="52" width="46" height="296" rx="23" fill="${ink}"/>
      <circle cx="203" cy="120" r="13" fill="${orange}"/><circle cx="203" cy="200" r="13" fill="${yellow}"/><circle cx="203" cy="280" r="13" fill="${cream}"/>
      <path d="M244 124H318M296 100l26 24-26 24" fill="none" ${line} stroke-width="11"/>
      <circle cx="306" cy="272" r="58" fill="${cream}" ${line}/>
      <path d="M287 258c2-27 42-27 40 0-1 16-20 14-20 33" fill="none" ${line} stroke-width="9"/>
      <circle cx="307" cy="310" r="6" fill="${ink}"/>`,

    // cards that keep coming back
    queuedup: () => `
      <rect width="400" height="400" fill="${yellow}"/>
      <circle cx="200" cy="200" r="152" fill="${cream}"/>
      <path d="M58 214A143 143 0 0 1 306 104M342 186A143 143 0 0 1 94 296" fill="none" ${line} stroke-width="9"/>
      <path d="M314 62l-4 48-46-8M86 338l4-48 46 8" fill="none" ${line} stroke-width="9"/>
      ${[[blue, -22], [pink, -4], [orange, 15]].map(([f, turn]) => `
        <rect x="140" y="128" width="120" height="156" rx="22" fill="${f}" ${line} transform="rotate(${turn} 200 300)"/>`).join("")}
      <path transform="rotate(15 200 300)" d="M200 168l12 27 29 3-22 20 7 29-26-15-26 15 7-29-22-20 29-3z" fill="${yellow}" ${line}/>`,

    // many homes training one model, one of them poisoned
    fedlearn: () => {
      const homes = Array.from({ length: 6 }, (_, i) => {
        const a = (i / 6) * Math.PI * 2 - Math.PI / 6;
        return [200 + Math.cos(a) * 138, 200 + Math.sin(a) * 138];
      });
      const fills = [green, orange, blue, yellow, pink, green];
      return `
      <rect width="400" height="400" fill="${ink}"/>
      ${many(3, (i) => `<circle cx="200" cy="200" r="${74 + i * 40}" fill="none" stroke="${cream}" stroke-width="1.5" opacity=".25"/>`)}
      ${homes.map(([x, y], i) => `<path d="M200 200L${x} ${y}" stroke="${i === 1 ? orange : cream}" stroke-width="5" ${i === 1 ? 'stroke-dasharray="4 12"' : ""}/>`).join("")}
      ${homes.map(([x, y], i) => `
        <path d="M${x - 32} ${y - 4}L${x} ${y - 36}L${x + 32} ${y - 4}V${y + 30}H${x - 32}Z" fill="${fills[i]}" stroke="${cream}" stroke-width="4" stroke-linejoin="round"/>
        ${i === 1 ? `<path d="M${x - 13} ${y - 6}l26 26m0-26l-26 26" ${line} stroke-width="8"/>` : `<rect x="${x - 8}" y="${y + 6}" width="16" height="24" rx="6" fill="${ink}"/>`}`).join("")}
      <path d="M200 134l56 24v38c0 36-24 60-56 74-32-14-56-38-56-74v-38z" fill="${cream}" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/>
      <path d="M176 200l18 18 34-38" fill="none" ${line} stroke-width="11"/>`;
    },
  };

  // used when a new project has no artwork of its own yet
  const fallback = (p) => `
    <rect width="400" height="400" fill="${p.colour}"/>
    ${many(5, (i) => `<circle cx="200" cy="200" r="${170 - i * 34}" fill="${[cream, blue, yellow, pink, ink][i]}" ${line}/>`)}`;

  // background of each sleeve, so the artwork can shrink to make room for the title
  const paper = {
    "chandra-psf": green, "study-copilot": blue, "dev-team-setup": yellow, "recall-prediction": pink,
    "reachinbox-scheduler": orange, nextup: green, queuedup: yellow, fedlearn: ink,
  };

  const escape = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  // long titles break onto two lines, at the first space
  const lines = (title) => (title.length > 15 && title.includes(" ")
    ? [title.slice(0, title.indexOf(" ")), title.slice(title.indexOf(" ") + 1)]
    : [title]);

  return (p, n = 0) => {
    const title = lines(p.title);
    const two = title.length > 1;
    const bg = paper[p.slug] || p.colour;
    const text = bg === ink ? cream : ink;
    const scale = two ? 0.68 : 0.73;
    const type = `font-family="Anton, Impact, sans-serif" fill="${text}"`;
    return `<svg class="sleeve-art" viewBox="0 0 400 400" role="img" aria-label="${escape(p.title)} cover">
      <rect width="400" height="400" fill="${bg}"/>
      <g transform="translate(${200 - 200 * scale} ${two ? 106 : 82}) scale(${scale})">${(art[p.slug] || fallback)(p)}</g>
      ${title.map((t, i) => `<text x="200" y="${(two ? 52 : 62) + i * 44}" text-anchor="middle" font-size="${two ? 40 : 48}" ${type}>${escape(t.toUpperCase())}</text>`).join("")}
      <text x="26" y="380" font-size="18" ${type}>VOL. ${n + 1}</text>
      <text x="374" y="380" text-anchor="end" font-size="18" ${type}>${escape(p.year)}</text>
    </svg>`;
  };
})();
