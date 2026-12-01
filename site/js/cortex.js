// The skill map: a rotatable "brain" of skills. The tracklist picks which group of neurons lights up.
import { CONTENT } from "../content.js";
import { CORTEX_DATA } from "./cortex-data.js";
import { $, $$, ROMAN, calm, esc, handheld } from "./utils.js";

// moves the neurons between scattered (0) and in place (1) as the section scrolls in
export let gatherNeurons;

(() => {
  const data = CORTEX_DATA;
  const groups = CONTENT.skillGroups;

  // one shape and colour per skill group, in tracklist order
  const SHAPES = ["circle", "square", "diamond", "triangle", "hex", "star"];
  const HEX = ["#ff5a1f", "#2f7fe6", "#1fa573", "#d99f00", "#e0527c", "#7a55c9"];
  // role names come from content.js; each borrows one of the colours above
  const ROLE_COLOUR = { swe: HEX[0], ai: HEX[1], data: HEX[3] };
  const ROLES = Object.fromEntries(CONTENT.roles.map((r) => [r.id, { name: r.title, hex: ROLE_COLOUR[r.id] }]));
  const LEVELS = { A: "Advanced", C: "Comfortable", L: "Learning" };
  const INK_RGB = "31,22,18";

  const mix = (hex, to, t) => {
    const a = parseInt(hex.slice(1), 16), b = parseInt(to.slice(1), 16);
    return `rgb(${[16, 8, 0].map((s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t))})`;
  };
  const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`; };
  // repeatable "random" numbers between 0 and 1, so the map looks the same on every visit
  const noise = (n) => { const x = Math.sin(n) * 43758.5453; return x - Math.floor(x); };
  const hash = (n) => noise(n * 127.1);
  const shades = HEX.map((h) => ({ L: mix(h, "#ffffff", 0.55), C: h, A: mix(h, "#000000", 0.42) }));

  /* ---------- the network ---------- */
  // a skill listed in content.js takes its group and level from there; the data file holds the rest
  const listed = new Map(groups.flatMap((g, cat) => g.skills.map((s) => [s.name, { cat, lvl: s.level[0] }])));
  const S = data.neurons.map((n, i) => ({ ...n, ...listed.get(n.name), id: i }));
  const REG = data.regions;
  const PROJ = data.projects;
  const byName = new Map(S.map((s) => [s.name, s]));

  // synapses: skills used together in a project, plus a branch from every part to its parent skill
  const synapses = new Map();
  const join = (a, b) => {
    const key = `${Math.min(a.id, b.id)}-${Math.max(a.id, b.id)}`;
    if (synapses.has(key)) synapses.get(key).w += 1;
    else synapses.set(key, { a, b, w: 1 });
  };
  PROJ.forEach((_, pi) => {
    const members = S.filter((s) => s.projects.includes(pi) && !s.parent);
    members.forEach((a, i) => members.slice(i + 1).forEach((b) => join(a, b)));
  });
  S.forEach((s) => s.parent && join(s, byName.get(s.parent)));
  const SYN = [...synapses.values()];

  // layout: skills form a lobe around their region; shared skills sit between regions
  const combos = {};
  S.forEach((s) => (combos[s.work] ||= []).push(s));
  Object.entries(combos).forEach(([key, list]) => {
    const points = [...key].map((c) => REG[c].p);
    const pull = points.length === 1 ? 1 : Math.max(0.6, 1 - 0.07 * (points.length - 1));
    const centre = [0, 1, 2].map((axis) => (points.reduce((t, p) => t + p[axis], 0) / points.length) * pull);
    const n = list.length;
    const radius = points.length === 1 ? 0.17 + 0.075 * Math.cbrt(n) : 0.09 + 0.055 * Math.cbrt(n);
    list.sort((a, b) => a.cat - b.cat || "ACL".indexOf(a.lvl) - "ACL".indexOf(b.lvl) || a.id - b.id);
    list.forEach((s, i) => {
      const y = n === 1 ? 0 : 1 - (i / (n - 1)) * 2, ring = Math.sqrt(Math.max(0, 1 - y * y));
      const turn = i * 2.39996 + hash(s.id) * 0.6;
      const R = n === 1 ? 0.03 : radius * (0.85 + 0.3 * hash(s.id + 7));
      s.p = [centre[0] + Math.cos(turn) * ring * R, centre[1] + y * R * 0.8, centre[2] + Math.sin(turn) * ring * R];
    });
  });

  // memories: problems and notes orbit their topic
  S.forEach((s) => {
    if (!s.memories) return;
    const n = s.memories.length, R = 0.045 + 0.016 * Math.sqrt(n);
    s.memories.forEach((m, i) => {
      const y = n === 1 ? 0 : 1 - (i / (n - 1)) * 2, ring = Math.sqrt(Math.max(0, 1 - y * y));
      const turn = i * 2.39996 + s.id, k = R * (0.75 + 0.35 * hash(s.id * 31 + i));
      m.p = [s.p[0] + Math.cos(turn) * ring * k, s.p[1] + y * k, s.p[2] + Math.sin(turn) * ring * k];
    });
  });
  const MEM = S.flatMap((s) => (s.memories || []).map((m) => ({ m, s })));
  const byPath = new Map(MEM.map((x) => [x.m.path, x]));
  const THREADS = [];
  MEM.forEach((x) => (x.m.links || []).forEach((path) => {
    const y = byPath.get(path);
    if (y && y !== x && x.m.path < path) THREADS.push([x, y]);
  }));

  const regions = Object.entries(REG).map(([k, r]) => ({ k, ...r, size: S.filter((s) => s.work.includes(k)).length }));
  const biggest = Math.max(...regions.map((r) => r.size));

  /* ---------- what is lit ---------- */
  let track = -1; // -1 = all tracks
  let role = "all";
  let studied = false;
  let hover = null, pinned = null;
  const lit = (s) => {
    if (track >= 0) return s.cat === track;
    if (studied) return !!s.memories || !!s.hub || s.name === "Data structures & algorithms";
    return role === "all" || [...s.work].some((k) => REG[k].roles.includes(role));
  };
  const regionLit = (k) => {
    if (track >= 0) return S.some((s) => s.cat === track && s.work.includes(k));
    return role === "all" || REG[k].roles.includes(role);
  };
  const accent = () => (track >= 0 ? rgb(HEX[track]) : role !== "all" ? rgb(ROLES[role].hex) : INK_RGB);

  /* ---------- drawing ---------- */
  const canvas = $("#brain");
  const ctx = canvas.getContext("2d");
  let W = 0, H = 0;
  const HOME = { yaw: 0.22, pitch: -0.24 };
  const cam = { ...HOME }, vel = { yaw: 0, pitch: 0 };
  // on phones the map rests until it is dragged, or Spin or Signals is switched on
  const lively = !calm && !handheld;
  let aim = null, spin = lively, signals = lively, memories = true, dragging = false;
  let pulses = [], placed = [];
  let gather = 1; // 0: neurons scattered across the box, 1: in their places
  const chance = (p, n) => noise(p[0] * 127.1 + p[1] * 311.7 + p[2] * 74.7 + n);

  const view = (p) => {
    const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
    const x = p[0] * cy - p[2] * sy;
    let z = p[0] * sy + p[2] * cy;
    const y = p[1] * cp - z * sp;
    z = p[1] * sp + z * cp;
    const scale = Math.min(W * (W < 560 ? 0.37 : 0.33), H * 0.42), f = 4.4 / (4.4 + z);
    const q = { x: W / 2 + x * scale * f, y: H / 2 + 6 - y * scale * f, f, z };
    if (gather < 1) {
      q.x = chance(p, 1) * W * (1 - gather) + q.x * gather;
      q.y = chance(p, 2) * H * (1 - gather) + q.y * gather;
    }
    return q;
  };
  const bend = (a, b) => [(a[0] + b[0]) * 0.32, (a[1] + b[1]) * 0.42 + 0.08, (a[2] + b[2]) * 0.32];
  const along = (a, c, b, t) => [0, 1, 2].map((i) => (1 - t) * (1 - t) * a[i] + 2 * (1 - t) * t * c[i] + t * t * b[i]);

  function shape(kind, x, y, r) {
    ctx.beginPath();
    if (kind === "circle") ctx.arc(x, y, r, 0, Math.PI * 2);
    else if (kind === "square") ctx.rect(x - r * 0.86, y - r * 0.86, r * 1.72, r * 1.72);
    else {
      const sides = { diamond: 4, triangle: 3, hex: 6, star: 10 }[kind];
      for (let i = 0; i < sides; i++) {
        const a = -Math.PI / 2 + (i * Math.PI * 2) / sides;
        const rr = kind === "star" ? (i % 2 ? r * 0.55 : r * 1.28) : r * (kind === "hex" ? 1.05 : 1.22);
        ctx[i ? "lineTo" : "moveTo"](x + rr * Math.cos(a), y + rr * Math.sin(a));
      }
      ctx.closePath();
    }
  }
  const line = (a, b, style, width) => {
    ctx.strokeStyle = style; ctx.lineWidth = width;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  };
  const glow = (q, radius, colour, strength) => {
    const g = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, radius);
    g.addColorStop(0, `rgba(${colour},${strength})`); g.addColorStop(1, `rgba(${colour},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q.x, q.y, radius, 0, Math.PI * 2); ctx.fill();
  };

  // phones show only dots while the neurons gather, filled one colour at a time
  function drawDots() {
    const dots = new Map();
    const dot = (p, colour, size) => {
      const q = view(p), r = size * q.f;
      if (!dots.has(colour)) dots.set(colour, new Path2D());
      dots.get(colour).moveTo(q.x + r, q.y);
      dots.get(colour).arc(q.x, q.y, r, 0, Math.PI * 2);
    };
    MEM.forEach(({ m, s }) => dot(m.p, shades[s.cat].L, 1.7));
    S.forEach((s) => dot(s.p, shades[s.cat][s.lvl], s.memories ? 4.5 : 3.6));
    dots.forEach((path, colour) => { ctx.fillStyle = colour; ctx.fill(path); });
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    if (handheld && gather < 1) return drawDots();
    const focus = hover || pinned;
    const acc = accent();
    const filtered = acc !== INK_RGB;

    const regs = regions.map((r) => ({ r, q: view(r.p) }));
    regs.forEach(({ r, q }) => {
      const on = regionLit(r.k);
      glow(q, (26 + (70 * r.size) / biggest) * q.f, on ? acc : INK_RGB, on ? 0.16 : 0.03);
    });

    S.forEach((s) => {
      const from = view(s.p);
      [...s.work].forEach((k) => {
        const on = lit(s) && regionLit(k);
        line(from, view(REG[k].p), `rgba(${INK_RGB},${on ? (focus === s ? 0.5 : 0.05) : 0.012})`, focus === s ? 1.2 : 0.5);
      });
    });

    SYN.forEach(({ a, b, w }) => {
      const hot = focus && (a === focus || b === focus);
      if (!(lit(a) && lit(b)) && !hot) return;
      const A = view(a.p), B = view(b.p), C = view(bend(a.p, b.p));
      ctx.strokeStyle = hot ? `rgba(${INK_RGB},.75)` : `rgba(${acc},${filtered ? 0.12 + 0.08 * w : 0.035 + 0.035 * w})`;
      ctx.lineWidth = hot ? 1.4 : 0.5 + 0.3 * w;
      ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.quadraticCurveTo(C.x, C.y, B.x, B.y); ctx.stroke();
    });

    if (signals) pulses.forEach((p) => {
      const t = p.dir > 0 ? p.t : 1 - p.t;
      const q = view(along(p.e.a.p, bend(p.e.a.p, p.e.b.p), p.e.b.p, t));
      glow(q, 6 * q.f, acc, 0.35);
      ctx.fillStyle = `rgba(${acc},.95)`; ctx.beginPath(); ctx.arc(q.x, q.y, 1.8 * q.f, 0, Math.PI * 2); ctx.fill();
    });

    if (memories) {
      THREADS.forEach(([a, b]) => {
        const hot = focus === a.s || focus === b.s;
        if ((lit(a.s) && lit(b.s)) || hot) line(view(a.m.p), view(b.m.p), `rgba(${INK_RGB},${hot ? 0.45 : 0.1})`, hot ? 0.9 : 0.5);
      });
      MEM.forEach(({ m, s }) => {
        const on = lit(s), q = view(m.p), hot = focus === s;
        ctx.globalAlpha = on ? (hot ? 1 : 0.85) : 0.06;
        line(view(s.p), q, `rgba(${INK_RGB},${hot ? 0.35 : 0.08})`, 0.5);
        const r = (hot ? 2.4 : 1.7) * q.f;
        ctx.beginPath();
        if (m.kind === "note") ctx.rect(q.x - r, q.y - r, r * 2, r * 2);
        else ctx.arc(q.x, q.y, r, 0, Math.PI * 2);
        if (m.status === "planned") { ctx.strokeStyle = shades[s.cat].C; ctx.lineWidth = 0.9; ctx.stroke(); }
        else { ctx.fillStyle = m.status === "done" ? shades[s.cat].A : shades[s.cat].L; ctx.fill(); }
        ctx.globalAlpha = 1;
      });
    }

    placed = [];
    S.map((s) => ({ s, q: view(s.p) })).sort((a, b) => b.q.z - a.q.z).forEach(({ s, q }) => {
      const on = lit(s);
      const base = s.memories ? 2.4 + 0.45 * Math.sqrt(s.memories.length) : s.parent ? 2.6 : 3.6;
      const r = (base + (s.parent ? 0.8 : 2) * s.projects.length) * q.f;
      const depth = Math.max(0, Math.min(1, (q.f - 0.78) * 2.2));
      ctx.globalAlpha = on ? 0.55 + 0.45 * depth : 0.08;
      shape(SHAPES[s.cat], q.x, q.y, r);
      ctx.fillStyle = shades[s.cat][s.lvl]; ctx.fill();
      ctx.lineWidth = 1.1; ctx.strokeStyle = "rgba(255,250,242,.95)"; ctx.stroke();
      if (s === focus) { shape(SHAPES[s.cat], q.x, q.y, r + 4); ctx.lineWidth = 2.4; ctx.strokeStyle = `rgb(${INK_RGB})`; ctx.stroke(); }
      ctx.globalAlpha = 1;
      if (on) placed.push({ s, x: q.x, y: q.y, r: Math.max(r, 8) });
    });

    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
    regs.sort((a, b) => b.q.z - a.q.z).forEach(({ r, q }) => {
      const size = Math.max(0.88, Math.min(1.08, q.f));
      ctx.globalAlpha = regionLit(r.k) ? Math.max(0.45, Math.min(1, (q.f - 0.72) * 2.6)) : 0.2;
      ctx.globalAlpha *= 0.35 + 0.65 * gather * gather; // names sharpen as the neurons arrive
      ctx.font = `400 ${Math.round((W < 560 ? 12 : 17) * size)}px Anton, Impact, sans-serif`;
      ctx.lineWidth = 5; ctx.strokeStyle = "rgba(244,238,227,.94)";
      const label = r.name.toUpperCase(), width = ctx.measureText(label).width;
      const x = Math.max(width / 2 + 8, Math.min(W - width / 2 - 8, q.x));
      ctx.strokeText(label, x, q.y - 6); ctx.fillStyle = `rgb(${INK_RGB})`; ctx.fillText(label, x, q.y - 6);
      ctx.globalAlpha = 1;
    });

    if (focus) {
      const q = view(focus.p);
      ctx.font = '700 13px "DM Sans", sans-serif';
      const width = ctx.measureText(focus.name).width;
      const x = Math.min(W - width / 2 - 16, Math.max(width / 2 + 16, q.x)), y = Math.max(22, q.y - 28);
      ctx.fillStyle = `rgb(${INK_RGB})`; ctx.beginPath(); ctx.roundRect(x - width / 2 - 13, y - 15, width + 26, 30, 15); ctx.fill();
      ctx.fillStyle = "#fffaf2"; ctx.fillText(focus.name, x, y + 1);
    }
  }

  /* ---------- animation: only while the map is on screen ---------- */
  let visible = false, raf = 0, last = 0;
  const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };
  function tick(now) {
    raf = 0;
    const dt = Math.min(50, now - last || 16);
    last = now;
    if (aim) {
      cam.yaw += (aim.yaw - cam.yaw) * 0.06; cam.pitch += (aim.pitch - cam.pitch) * 0.06;
      if (Math.abs(aim.yaw - cam.yaw) < 0.002 && Math.abs(aim.pitch - cam.pitch) < 0.002) aim = null;
    } else if (!dragging) {
      cam.yaw += vel.yaw; cam.pitch = Math.max(-1.3, Math.min(1.3, cam.pitch + vel.pitch));
      vel.yaw *= 0.94; vel.pitch *= 0.94;
      if (spin && !hover && Math.abs(vel.yaw) < 0.001) cam.yaw += (0.0012 * dt) / 16;
    }
    if (signals) {
      if (pulses.length < 28 && Math.random() < 0.35) {
        const pool = SYN.filter((e) => lit(e.a) && lit(e.b));
        if (pool.length) pulses.push({ e: pool[Math.floor(Math.random() * pool.length)], t: 0, dir: Math.random() < 0.5 ? 1 : -1, sp: 0.0045 + Math.random() * 0.0055 });
      }
      pulses.forEach((p) => (p.t += (p.sp * dt) / 16));
      pulses = pulses.filter((p) => p.t < 1);
    }
    draw();
    // keep going only while something is moving
    const gliding = !dragging && Math.abs(vel.yaw) + Math.abs(vel.pitch) > 0.0005;
    if (visible && (spin || signals || aim || gliding)) wake();
  }
  gatherNeurons = (value) => {
    if (value === gather) return;
    gather = value;
    draw();
  };
  new ResizeObserver(() => {
    const box = canvas.getBoundingClientRect(), ratio = Math.min(2, window.devicePixelRatio || 1);
    W = box.width; H = box.height;
    canvas.width = Math.round(W * ratio); canvas.height = Math.round(H * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) wake(); }).observe(canvas);

  /* ---------- pointer and keyboard ---------- */
  const pick = (e) => {
    const box = canvas.getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top;
    let best = null, near = Infinity;
    placed.forEach((p) => {
      const d = Math.hypot(p.x - x, p.y - y);
      if (d < p.r + 5 && d < near) { near = d; best = p.s; }
    });
    return best;
  };
  let px = 0, py = 0, moved = 0;
  canvas.addEventListener("pointerdown", (e) => {
    dragging = true; moved = 0; px = e.clientX; py = e.clientY; aim = null; vel.yaw = vel.pitch = 0;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (dragging) {
      const dx = e.clientX - px, dy = e.clientY - py;
      moved += Math.abs(dx) + Math.abs(dy);
      vel.yaw = dx * 0.007; vel.pitch = dy * 0.007;
      cam.yaw += vel.yaw; cam.pitch = Math.max(-1.3, Math.min(1.3, cam.pitch + vel.pitch));
      px = e.clientX; py = e.clientY;
      return wake();
    }
    const found = pick(e);
    if (found !== hover) { hover = found; canvas.style.cursor = found ? "pointer" : ""; show(hover || pinned); wake(); }
  });
  canvas.addEventListener("pointerup", (e) => {
    dragging = false;
    if (moved < 8) { const found = pick(e); pinned = found && found !== pinned ? found : null; show(pinned); }
    wake();
  });
  canvas.addEventListener("pointercancel", () => { dragging = false; wake(); });
  canvas.addEventListener("pointerleave", () => { if (hover) { hover = null; show(pinned); wake(); } });
  canvas.addEventListener("keydown", (e) => {
    const step = { ArrowLeft: [-0.12, 0], ArrowRight: [0.12, 0], ArrowUp: [0, -0.12], ArrowDown: [0, 0.12] }[e.key];
    if (!step) return;
    e.preventDefault();
    aim = null; cam.yaw += step[0]; cam.pitch = Math.max(-1.3, Math.min(1.3, cam.pitch + step[1]));
    wake();
  });

  /* ---------- the card beside the map ---------- */
  const card = $("#detail");
  const chips = (list, cls) => `<ul class="${cls}">${list.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`;
  const studyLine = () => data.study
    .map((s) => (s.kind === "notes" ? `${s.total} notes across ${s.topics} topics` : `${s.done} problems solved across ${s.topics} topics`))
    .join(" and ");

  function show(s) {
    if (s) {
      const list = s.memories
        ? `<h4>${s.memories.length} ${s.memories[0].kind === "note" ? "notes" : "problems"}</h4>
           <ol class="memlist">${s.memories.map((m) => `<li><a href="${esc(m.url)}" target="_blank" rel="noopener" title="${esc(m.takeaway || "")}">${esc(m.title)}</a>${m.status === "done" ? "" : `<small>${esc(m.status)}</small>`}</li>`).join("")}</ol>`
        : s.projects.length
          ? `<h4>Used in</h4><div class="uses">${s.projects.map((i) => `<button type="button" class="pill" data-case="${esc(PROJ[i].id)}">${esc(PROJ[i].name)}</button>`).join("")}</div>`
          : "";
      card.innerHTML = `
        <h3>${esc(s.name)}</h3>
        <p>${s.confirmed ? `${LEVELS[s.lvl]} · ` : ""}${esc(groups[s.cat].title)}${s.parent ? ` · part of ${esc(s.parent)}` : ""}</p>
        <p class="where">${[...s.work].map((k) => esc(REG[k].name)).join(", ")}</p>${list}`;
    } else if (track >= 0) {
      const g = groups[track];
      card.innerHTML = `<h3>${esc(g.title)}</h3><p>${esc(g.pun)}</p>` + ["Advanced", "Comfortable", "Learning"]
        .map((level) => {
          const names = g.skills.filter((x) => x.level === level).map((x) => x.name);
          return names.length ? `<h4>${level}</h4>${chips(names, level.toLowerCase())}` : "";
        })
        .join("");
    } else {
      const count = S.filter(lit).length;
      const [title, text] = studied
        ? ["What I studied", `${studyLine()}. Pick a topic to see them.`]
        : role !== "all"
          ? [ROLES[role].name, `${count} of ${S.length} neurons light up for this role.`]
          : ["Skill cortex", `A map of how I think: ${S.length} neurons, ${MEM.length} memories and ${SYN.length} synapses. The left side builds, the right side learns.`];
      card.innerHTML = `<h3>${esc(title)}</h3><p>${esc(text)}</p><h4>How to use it</h4><p>Pick a track or a role to light up its skills. Drag the map to spin it, and tap a neuron for details.</p>`;
    }
    card.scrollTop = 0;
  }

  /* ---------- controls ---------- */
  function select(next) {
    ({ track = -1, role = "all", studied = false } = next);
    pulses = []; hover = pinned = null;
    $$("#tracks button").forEach((b, i) => b.setAttribute("aria-pressed", i - 1 === track));
    $$("#roleLights button").forEach((b) => b.setAttribute("aria-pressed", track < 0 && !studied && b.dataset.role === role));
    $("#studied").setAttribute("aria-pressed", studied);
    if (studied) { memories = true; $("#memories").setAttribute("aria-pressed", true); }
    show(null);
    wake();
  }

  $("#tracks").innerHTML = [{ title: "All tracks", colour: "#fffaf2" }, ...groups]
    .map((g, i) => `<li><button type="button" style="--c:${g.colour}" aria-pressed="false"><span>${esc(g.title)}</span><span>${i ? ROMAN[i - 1] : "★"}</span></button></li>`)
    .join("");
  $$("#tracks button").forEach((b, i) => b.addEventListener("click", () => select({ track: i - 1 })));

  $("#roleLights").innerHTML = [["all", "Whole brain"], ...Object.entries(ROLES).map(([k, r]) => [k, r.name])]
    .map(([k, name]) => `<button type="button" class="pill" data-role="${k}">${esc(name)}</button>`)
    .join("");
  $$("#roleLights button").forEach((b) => b.addEventListener("click", () => select({ role: b.dataset.role })));
  $("#studied").addEventListener("click", () => select({ studied: !studied }));

  const toggle = (id, read, write) => {
    const button = $(id);
    button.setAttribute("aria-pressed", read());
    button.addEventListener("click", () => { write(!read()); button.setAttribute("aria-pressed", read()); wake(); });
  };
  toggle("#spin", () => spin, (v) => (spin = v));
  toggle("#signals", () => signals, (v) => { signals = v; pulses = []; });
  toggle("#memories", () => memories, (v) => (memories = v));
  $("#resetView").addEventListener("click", () => {
    while (cam.yaw - HOME.yaw > Math.PI) cam.yaw -= Math.PI * 2;
    while (HOME.yaw - cam.yaw > Math.PI) cam.yaw += Math.PI * 2;
    aim = { ...HOME }; vel.yaw = vel.pitch = 0;
    wake();
  });

  select({});
  document.fonts?.ready.then(draw);
})();
