// 13. Cybergoth, 1998 to 2006: black rubber, one neon at a time, and LED rings round whoever is dancing.
import { choice, more, CAP, DPR, G, H, HI, IMG, LO, R, ROWS, NOTES, U, VERSION, W, at, canvas, clamp, dice, el, ems, fs, hit, lerp, load, men, menuKeys, now, oneName, para, phone, px, range, rgb, rgba, row, safe, square, stage, stepOf, tall, type, votes, wide, word } from "./base.js";
import { ends, screen } from "./screen.js";
import { figure, info } from "./tapes.js";
import { pour } from "./field.js";
import { latex } from "./latex.js";
import { cols, hoop, sign } from "./led.js";
import { shine } from "./thread.js";
const K = "#030404", GREEN = "#9dff1f", k1 = phone ? 1 : U;
/** One neon at a time: whatever is lit gives its colour to the whole room. */
const NEON = { night: GREEN, hardcore: "#ff2a42", versus: "#00dcff", options: "#b45cff" };

// ---- the room
const D8 = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
/** A circuit board: tracks that leave the middle and turn by 45 degrees until they meet another one. */
function circuit(g, w, h, cx, cy, col, { s = 26 * U, n = 230, seed = 5, a = 0.2, t = 2 * k1 } = {}) {
  const rnd = dice(seed), X = Math.ceil(w / s) + 1, Y = Math.ceil(h / s) + 1, used = new Set(), key = (x, y) => y * 4096 + x, runs = []; for (let i = 0; i < n; i++) {
    const v = rnd() * Math.PI * 2, q = 0.05 + rnd() * 0.42; let x = Math.round((cx + Math.cos(v) * w * q) / s), y = Math.round((cy + Math.sin(v) * h * q) / s), d = Math.round(v / (Math.PI / 4)) & 7, long = 0; if (used.has(key(x, y))) continue; used.add(key(x, y)); const pts = [[x, y]];
    for (let k = 0; k < 14; k++) { let stop = false; for (let j = 2 + Math.floor(rnd() * 7); j > 0; j--) { const nx = x + D8[d][0], ny = y + D8[d][1]; if (used.has(key(nx, ny)) || nx < -1 || ny < -1 || nx > X || ny > Y) { stop = true; break; } x = nx; y = ny; long++; used.add(key(x, y)); } pts.push([x, y]); if (stop) break; const out = Math.round(Math.atan2(y * s - cy, x * s - cx) / (Math.PI / 4)) & 7, turn = ((out - d + 12) & 7) - 4; d = (d + (turn ? Math.sign(turn) : rnd() < 0.5 ? 1 : 7)) & 7; } if (long > 2) runs.push(pts); }
  const line = (g, p) => { g.beginPath(); p.forEach(([x, y]) => g.lineTo(x * s, y * s)); g.stroke(); for (const [x, y] of [p[0], p.at(-1)]) { g.beginPath(); g.arc(x * s, y * s, t * 2.1, 0, 7); g.fillStyle = K; g.fill(); g.stroke(); } };
  g.save(); g.lineWidth = t; g.lineJoin = "round"; const fade = g.createRadialGradient(cx, cy, 0, cx, cy, w * 0.62); fade.addColorStop(0, rgba(col, a * 1.9)); fade.addColorStop(0.5, rgba(col, a)); fade.addColorStop(1, rgba(col, a * 0.3)); g.strokeStyle = fade; runs.forEach((p, i) => i % 7 && line(g, p)); g.restore(); shine(g, (c) => { c.lineWidth = t * 1.1; c.lineJoin = "round"; c.strokeStyle = rgba(col, 0.75); runs.forEach((p, i) => i % 7 || line(c, p)); }, { glow: 5 * k1, a: 0.9 });
}
/** Hazard tape. */
function hazard(g, x, y, w, h, col, step = h * 1.5) { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = K; g.fillRect(x, y, w, h); g.fillStyle = col; for (let i = x - h - step; i < x + w + h; i += step * 2) { g.beginPath(); g.moveTo(i, y + h); g.lineTo(i + h, y); g.lineTo(i + h + step, y); g.lineTo(i + step, y + h); g.fill(); } g.restore(); }
function room(cx, cy, col, { a = 0.2, haze = 0.34, n = 230 } = {}) {
  const g = canvas(R(0, 0, W, H), { zIndex: 0 }); g.fillStyle = K; g.fillRect(0, 0, W, H); const s = g.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * 0.62); s.addColorStop(0, rgba(col, haze)); s.addColorStop(0.35, rgba(col, haze * 0.4)); s.addColorStop(1, rgba(col, 0)); g.fillStyle = s; g.fillRect(0, 0, W, H); circuit(g, W, H, cx, cy, col, { a, n, s: phone ? 15 : 26 * U }); return g;
}
/** The name in wet black rubber with neon piping. */
function logo(text, x, y, w, h, col, { sag = 0, z = 2, b, pipe } = {}) { const m = 12 * k1, g = canvas(R(x - m, y - m, w + 2 * m, h + 2 * m + sag), { zIndex: z }); g.translate(m - x, m - y); latex(g, R(x - m, y - m, w + 2 * m, h + 2 * m + sag), (c) => { c.fillStyle = "#000"; const v = (u) => sag * (2 * u - 1) ** 2; pour(c, text, x, w, (u) => y + 0 * v(u), (u) => y + h + v(u), { gap: 0.07 }); }, { b: b ?? h * 0.15, col: rgb(col), pipe: pipe ?? h * 0.018, shine: 1.25 }); return g; }

// ---- the dancers
/** The pictures are black, grey and one neon. This changes the neon. */
const dyed = new Map();
function dye(name, col) {
  const id = name + col; if (dyed.has(id)) return dyed.get(id); const im = IMG[name], c = document.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true }); c.width = im.width; c.height = im.height; g.drawImage(im, 0, 0); dyed.set(id, c); if (col === GREEN) return c;
  const d = g.getImageData(0, 0, c.width, c.height), p = d.data, C = rgb(col); for (let i = 0; i < p.length; i += 4) { const hi = Math.max(p[i], p[i + 1], p[i + 2]), lo = Math.min(p[i], p[i + 1], p[i + 2]), t = hi ? clamp(((hi - lo) / hi - 0.1) / 0.62, 0, 1) : 0; if (t) { const v = hi / 255; for (let k = 0; k < 3; k++) p[i + k] = lerp(hi * 0.97, C[k] * v, t); } } g.putImageData(d, 0, 0); return c;
}
const CREW = ["cyber_red.webp", "cyber_teal.webp", "cyber_lime.webp", "cyber_yellow.webp"];
/** A dancer standing on y, h tall, lit from below by the ring that is on. */
function dancer(i, cx, y, h, col, glow, { flip = false, z = 4 } = {}) {
  const im = dye(CREW[i], col), w = (h * im.width) / im.height, g = canvas(R(cx - w / 2, y - h, w, h), { zIndex: z }); g.save(); if (flip) { g.translate(w, 0); g.scale(-1, 1); } g.imageSmoothingQuality = "high"; g.drawImage(im, 0, 0, w, h); g.restore(); g.globalCompositeOperation = "source-atop"; const v = glow - (y - h), far = phone ? 110 : 330 * U, s = g.createLinearGradient(0, v - far, 0, v + far); s.addColorStop(0, rgba(col, 0)); s.addColorStop(0.42, rgba(col, 0.34)); s.addColorStop(0.62, rgba(col, 0.34)); s.addColorStop(1, rgba(col, 0)); g.fillStyle = s; g.fillRect(0, 0, w, h); const d = g.createLinearGradient(0, h * 0.4, 0, h); d.addColorStop(0, "rgba(3,4,4,0)"); d.addColorStop(1, "rgba(3,4,4,.55)"); g.fillStyle = d; g.fillRect(0, 0, w, h); return g;
}

// ---- the main menu: four rings round the squad, and the one you choose swings level and turns on
export async function menu() { await load(CREW); tall ? menuUp() : menuFlat(); }
/** `y`: the top of the first ring at the front. `p`: from one LED to the next. Returns where the lit one is. */
function tower({ cx, y, rx, ry, p, lit, un, gap, tilt = 2.2, two = false, draw = true }) {
  const N = NEON[row.id], k = ROWS.indexOf(row); let v = y, mid = 0; const back = draw && canvas(R(0, 0, W, H), { zIndex: 3 }), front = draw && canvas(R(0, 0, W, H), { zIndex: 5 }), list = ROWS.map((q, i) => { const on = q === row, text = on && two && q.name.includes(" ") ? ["START", "THE NIGHT"] : q.name, o = on ? lit : un, rows = [text].flat().length * 9 - 2, h = (rows * o.k + 2 * o.m) * p, e = { q, on, text, o, h, y: v + h / 2, w: Math.max(...[text].flat().map(cols)) * o.k * p }; v += h + gap; if (on) mid = e.y; return e; });
  if (draw) for (const part of ["back", "front"]) for (const e of part === "back" ? list : [...list].sort((a, b) => a.on - b.on)) hoop(part === "back" ? back : front, { cx, y: e.y, rx: e.on ? rx * 1.03 : rx * (0.93 + 0.015 * (ROWS.indexOf(e.q) % 2)), ry, p, k: e.o.k, margin: e.o.m, text: e.text, col: N, lit: e.on, part, tilt: e.on ? 0 : (((ROWS.indexOf(e.q) + (ROWS.indexOf(e.q) > k ? 1 : 0)) % 2 ? 1 : -1) * tilt * Math.PI) / 180 });
  for (const e of list) hit(e.q.id, R(cx - Math.max(e.w * 0.6, rx * 0.5), e.y - e.h / 2, 2 * Math.max(e.w * 0.6, rx * 0.5), e.h)); return { list, mid, end: v - gap };
}
function menuFlat() {
  const N = NEON[row.id], cx = W / 2; stage.style.setProperty("--n", N); if (phone) {
    const o = { cx, y: 92, rx: 462, ry: 24, p: 4.1, lit: { k: 2, m: 3 }, un: { k: 1, m: 2 }, gap: 7 }, t = tower({ ...o, draw: false }); room(cx, 150, N, { n: 150 }); 
    [[0, -118, 300, 0], [3, 118, 300, 0], [1, -42, 306, 0], [2, 44, 306, 0]].forEach(([i, x, h]) => dancer(i, cx + x, 322, h, N, t.mid)); tower(o); logo("BUFF", 46, 11, 212, 74, N, { z: 3 }); logo("SQUAD", W - 46 - 232, 11, 232, 74, N, { z: 3 }); const g = canvas(R(0, H - 60, W, 60), { zIndex: 6 }), s = g.createLinearGradient(0, 0, 0, 60); s.addColorStop(0, "rgba(3,4,4,0)"); s.addColorStop(0.5, "rgba(3,4,4,.92)"); s.addColorStop(1, K); g.fillStyle = s; g.fillRect(0, 0, W, 60);
    para("soft mid", R(cx - 230, H - 34, 460, 24), `${row.tag ? `<b class="tag">${row.tag}</b>` : ""}${row.short}`, 15, { zIndex: 7 }); el("soft", { x: null, y: H - 24, w: null, h: null }, VERSION, { right: px(safe.r), fontSize: "12px", zIndex: 7 }); return;
  }
  const rx = Math.min(1040 * U, W * 0.55), o = { cx, y: 418 * U + (H - 1080 * U), rx, ry: 66 * U, p: 6.6 * U, lit: { k: 3, m: 3 }, un: { k: 1, m: 2 }, gap: 26 * U }, t = tower({ ...o, draw: false }), tw = Math.min(W - 100 * U, 1640 * U), top = H - 1080 * U; const g = room(cx, 430 * U + top, N); hazard(g, 0, H - 14 * U, W, 14 * U, N); hazard(g, 0, 0, W, 14 * U, N);
  logo("BUFF SQUAD", cx - tw / 2, 44 * U + top * 0.4, tw, 250 * U + top * 0.5, N, { sag: 40 * U }); [[0, -520, 760], [3, 520, 760], [1, -180, 770], [2, 190, 780]].forEach(([i, x, h]) => dancer(i, cx + x * U * (square ? 0.72 : 1), 962 * U + top, h * U, N, t.mid)); tower(o);
  para("soft mid", R(cx - 480 * U, H - 132 * U, 960 * U, 68 * U), `${row.tag ? `<b class="tag">${row.tag}</b>` : ""}${row.line}`, 24 * U, { zIndex: 7 }); el("keys soft", { x: 56 * U, y: H - 62 * U, w: null, h: 34 * U }, menuKeys("up"), { fontSize: px(fs(19)), zIndex: 7 }); el("soft", { x: null, y: H - 56 * U, w: null, h: null }, VERSION, { right: px(56 * U), fontSize: px(fs(17)), zIndex: 7 });
}
function menuUp() {
  const N = NEON[row.id], cx = W / 2, o = { cx, y: 366, rx: 232, ry: 24, p: 3.5, lit: { k: 2, m: 4 }, un: { k: 1, m: 3 }, gap: 12, two: true }, t = tower({ ...o, draw: false }); stage.style.setProperty("--n", N); room(cx, 300, N, { n: 150 }); el("mid soft", R(4, 9, W - 8, 18), NOTES, { fontSize: "12px", whiteSpace: "nowrap", zIndex: 6 });
  logo("BUFF SQUAD", 18, 42, W - 36, 138, N, { sag: 16 }); [[0, -118, 446], [3, 118, 446], [1, -44, 458], [2, 48, 466]].forEach(([i, x, h]) => dancer(i, cx + x, 668, h, N, t.mid)); const f = canvas(R(0, 690, W, H - 690), { zIndex: 5 }), s = f.createLinearGradient(0, 0, 0, 40); s.addColorStop(0, "rgba(3,4,4,0)"); s.addColorStop(1, "rgba(3,4,4,.9)"); f.fillStyle = s; f.fillRect(0, 0, W, H - 690); tower(o);
  para("soft mid", R(18, 726, W - 36, 56), `${row.tag ? `<b class="tag">${row.tag}</b>` : ""}${row.short}`, 17, { zIndex: 6 }); el("mid soft", R(0, H - safe.b - 17, W, 16), VERSION, { fontSize: "12px", zIndex: 6 });
}

// ---- the genre select: black rubber cartridges, each with its own neon, and LEDs for everything that changes
const PIC = (g) => `cyber_${g.id}.webp`;
export const NE = { "glitch-psydub": "#7dff2a", house: "#ff3df0", krushfunk: "#ff4a24", "world-montagem": "#ffb000", "uk-garage": "#00e5ff", phonk: "#d2ff00", synthwave: "#ff2e9a", techno: "#3da5ff", psytrance: "#ff7a00", dubstep: "#00ff85", purplesound: "#a95bff", "uk-grime": "#7fe6ff", "tech-house": "#ff6a4a", jungle: "#ffe000", "dnb-gabber": "#ff2a42" };
const col = (g) => NE[g.id];
/** A plate with its corners cut off. */
const plate = (g, x, y, w, h, c) => { g.beginPath(); g.moveTo(x + c, y); g.lineTo(x + w - c, y); g.lineTo(x + w, y + c); g.lineTo(x + w, y + h - c); g.lineTo(x + w - c, y + h); g.lineTo(x + c, y + h); g.lineTo(x, y + h - c); g.lineTo(x, y + c); g.closePath(); };
const cutBox = (w, h, c) => `polygon(${[[c, 0], [w - c, 0], [w, c], [w, h - c], [w - c, h], [c, h], [0, h - c], [0, c]].map(([x, y]) => `${px(x)} ${px(y)}`).join(",")})`;
/** Rubber with neon piping, and a hole in the middle that you look into. Returns the hole. */
function rubber(r, c, neon, { edge = 9 * k1, pipe = 2.5 * k1, z = 2, glow = 0.5 } = {}) {
  const m = 14 * k1, g = canvas(R(r.x - m, r.y - m, r.w + 2 * m, r.h + 2 * m), { zIndex: z }); g.translate(m, m); if (glow) { g.save(); g.shadowColor = rgba(neon, glow); g.shadowBlur = m * 0.9 * DPR; g.fillStyle = "#000"; plate(g, 0, 0, r.w, r.h, c); g.fill(); g.restore(); }
  latex(g, R(-3, -3, r.w + 6, r.h + 6), (p) => { p.fillStyle = "#000"; plate(p, 0, 0, r.w, r.h, c); p.fill(); }, { b: edge * 1.15, col: rgb(neon), pipe, shine: 1.1 }); const q = R(edge, edge, r.w - 2 * edge, r.h - 2 * edge), box = el("", R(r.x + edge, r.y + edge, q.w, q.h), "", { zIndex: z + 1, background: K, clipPath: cutBox(q.w, q.h, Math.max(0, c - edge * 0.4)) }); return box;
}
const hazeOn = (c, x, y, d, a = 0.5) => `radial-gradient(${px(d)} ${px(d)} at ${px(x)} ${px(y)}, ${rgba(c, a)}, ${rgba(c, a * 0.35)} 45%, transparent)`;
/** Six bars, as on an equaliser: how hard it is. */
function eq(g, x, y, w, h, n, c, off = 0.16) { const gap = w * 0.055, bw = (w - 5 * gap) / 6; for (let i = 0; i < 6; i++) { const top = Math.round(2 + i * 1.6), cell = h / 10; for (let j = 0; j < top; j++) { g.fillStyle = i <= n ? c : rgba(c, off); g.fillRect(x + i * (bw + gap), y + h - (j + 1) * cell + cell * 0.22, bw, cell * 0.78); } } }
const seat = (c, x, y, d, parent, css = {}) => el("anton", R(x, y, d, d), `P${c.p + 1}`, { display: "flex", alignItems: "center", justifyContent: "center", background: c.col, color: "#050700", fontSize: px(d * 0.46), lineHeight: 1, clipPath: cutBox(d, d, d * 0.24), zIndex: 9, ...css }, parent);
/** The largest LEDs a line can have in a box. */
const snap = (p) => Math.max(1, Math.floor(p * DPR * 2) / 2) / DPR, fitP = (text, w, h, most) => snap(Math.min(most, w / cols(text), h / 7));
export async function genre() {
  await load(G.map(PIC)); const N = col(now); stage.style.setProperty("--n", N);
  await screen({
    plan: { rise: 46, gap: 8 }, side: { cw: 268 }, up: { openH: 286 + more(15, 26) }, lift: 16,
    pip: (v, d) => `<i style="display:block;width:${px(d)};height:${px(d)};clip-path:${cutBox(d, d, d * 0.26)};background:${v ? v.col : "#3b4038"}"></i>`,
    wall(P) { const b = P.big, g = room(b.x + b.w / 2, b.y + b.h * 0.42, N, { a: 0.2, haze: 0.3, n: phone ? 130 : 230 }); if (!phone) { hazard(g, 0, 0, W, 14 * U, N); hazard(g, 0, H - 14 * U, W, 14 * U, N); } },
    title(t, x, y, cap) { const p = snap(Math.min(cap / 7, (W - x - (phone ? 16 : 0)) / (cols(t) + 3))), w = cols(t) * p, m = p * 1.6, g = canvas(R(phone ? x - m : x, y - m, w + 2 * m, cap + 2 * m), { zIndex: 4 }); g.fillStyle = "#080a09"; g.fillRect(0, 0, w + 2 * m, cap + 2 * m); g.strokeStyle = rgba(N, 0.7); g.lineWidth = phone ? 1 : 2 * U; g.strokeRect(1, 1, w + 2 * m - 2, cap + 2 * m - 2); sign(g, [t], m, m + (cap - 7 * p) / 2, p, N, { off: rgba(N, 0.13) }); },
    spine({ g, i, r, here }) {
      const c = col(g), who = here[0], e = phone ? 3.5 : 8 * U, box = rubber(r, phone ? 5 : 13 * U, who ? who.col : c, { edge: e, pipe: who ? 6 * U : phone ? 1.3 : 2.6 * U, glow: who ? 0.9 : 0.35 }); box.dataset.tape = g.id; const w = r.w - 2 * e, h = r.h - 2 * e, cap = phone ? 13 : 30 * U, bars = phone ? 13 : 34 * U, nameH = h * (phone ? 0.42 : 0.4), y0 = phone ? 6 : 13 * U, ph = h - nameH - bars - (phone ? 7 : 18 * U);
      const pic = el("", R(0, 0, w, ph), "", { overflow: "hidden", background: hazeOn(c, w / 2, ph * 0.5, w * 1.15, 0.55), maskImage: "linear-gradient(#000 84%, transparent)" }, box); figure(PIC(g), R(0, 0, w, ph), { head: w * 0.6, top: y0 + cap + (phone ? 7 : 20 * U), cx: w / 2, cut: true }, pic);
      const o = canvas(R(0, 0, w, h), {}, box), p = fitP("168", w * 0.86, cap, 9); sign(o, [String(g.lo)], (w - cols(String(g.lo)) * p) / 2, y0, p, c); const lines = g.two ? g.two.map((s) => s.toUpperCase()) : [oneName(g)], tall = lines.length * 9 - 2, q = snap(Math.min((w * 0.94) / (tall + 2), nameH / (Math.max(...lines.map(cols)) + 2), phone ? 3.2 : 6.6 * U)), rows = tall + 2, longs = Math.floor(nameH / q); sign(o, lines, (w - rows * q) / 2, ph + (phone ? 3 : 7 * U) + (nameH - longs * q) / 2, q, c, { turn: true, pad: 1, w: longs, off: rgba(c, 0.1) });
      eq(o, w * 0.14, h - bars - (phone ? 3 : 7 * U), w * 0.72, bars, stepOf(g.lo), c); void i;
    },
    scale(r, P) {
      // one lamp for every beat a minute, lit as far as the open tape
      const [x0, x1] = ends(P, { css: { color: rgba("#e9f2e4", 0.8) } }), a = x0 + 30 * U, b = x1 - 30 * U, g = canvas(R(0, r.y, W, r.h), { zIndex: 7 }), y = r.h / 2, n = HI - LO, pitch = (b - a) / n, has = new Map(G.map((t) => [t.lo, col(t)])); shine(g, (c) => { for (let v = LO; v <= HI; v++) { const on = v <= now.lo, big = has.has(v), here = v === now.lo, h = (here ? 30 : big ? 20 : 8) * U; c.fillStyle = here ? N : big ? has.get(v) : on ? rgba(N, 0.75) : rgba("#e9f2e4", 0.16); c.fillRect(a + (v - LO) * pitch - pitch * 0.3, y - h / 2, pitch * 0.6, h); } }, { glow: 5 * U });
    },
    open(r, P) {
      const e = phone ? 5 : 11 * U, box = rubber(r, phone ? 10 : 26 * U, N, { edge: e, pipe: phone ? 2.4 : 5 * U, z: 5, glow: 0.8 }); box.dataset.tape = now.id; const w = r.w - 2 * e, h = r.h - 2 * e, low = phone ? 142 + more(16, 34) : ((square ? 210 : 190) + more(24, 52)) * U, room = h - low, hh = phone ? 64 : 132 * U;
      const name = oneName(now), long = cols(name), k = phone ? 1 : 2, rx = (r.w / 2 + (phone ? 6 : 26 * U)) * 1.16, p = Math.min((rx * 1.62) / (long * k), hh / (7 * k + 4)), ry = phone ? 13 : 26 * U, at = { cx: w / 2, y: room - hh * 0.12, rx: rx - e, ry, p, k, margin: 2, text: name, col: N };
      el("", R(0, 0, w, h), "", { background: `${hazeOn(N, w / 2, room * 0.45, w * 0.62, 0.55)}` }, box); const back = canvas(R(0, 0, w, h), {}, box); circuit(back, w, h, w / 2, room * 0.5, N, { s: phone ? 11 : 19 * U, n: 90, a: 0.3, t: phone ? 1 : 1.6 * U }); hoop(back, { ...at, part: "back" }); figure(PIC(now), R(0, 0, w, room + (phone ? 10 : 30 * U)), { head: phone ? 60 : 140 * U, top: phone ? 22 : 52 * U, cut: true }, box);
      el("", R(0, room - hh * 0.2, w, low + hh * 0.2), "", { background: `linear-gradient(transparent, rgba(3,4,4,.94) 24%)` }, box); info(R(0, room + hh * 0.42, w, low - hh * 0.42), { pad: phone ? 10 : 24 * U, buttons: phone ? 46 : 0, soft: { color: "#e9f2e4" } }, box);
      const o = canvas(R(0, 0, w, h), {}, box), q = phone ? 4 : 10.4 * U; o.fillStyle = "rgba(3,4,4,.72)"; o.fillRect(phone ? 8 : 18 * U, phone ? 8 : 18 * U, q * 19, q * 9 + (phone ? 15 : 30 * U)); sign(o, [String(now.lo)], (phone ? 8 : 18 * U) + q, (phone ? 8 : 18 * U) + q, q, N, { off: rgba(N, 0.12) }); type("", (phone ? 8 : 18 * U) + q, (phone ? 8 : 18 * U) + q * 8.6, phone ? 9.5 : 18 * U, "BPM", { color: N, letterSpacing: ".14em" }, box);
      const front = canvas(R(0, 0, W, H), { zIndex: 8, pointerEvents: "none" }); hoop(front, { ...at, cx: r.x + r.w / 2, y: r.y + e + at.y, part: "front" }); if (!phone) votes.forEach((c, i) => seat(c, r.x + r.w - e - 90 * U, r.y + e + 18 * U + i * 82 * U, 70 * U)); void P;
    },
    card(c, r) {
      const g = c.g, n = col(g), e = 8 * U, box = rubber(r, 16 * U, c.col, { edge: e, pipe: 3.4 * U, z: 2, glow: 0.5 }), w = r.w - 2 * e, h = r.h - 2 * e, pw = h * (square ? 0.72 : 0.98); el("", R(w - pw * 1.1, 0, pw * 1.1, h), "", { background: hazeOn(n, pw * 0.6, h * 0.5, pw * 0.62, 0.5) }, box); figure(PIC(g), R(0, 0, pw, h), { head: h * 0.34, top: h * 0.12, cut: true }, el("", R(w - pw, 0, pw, h), "", {}, box));
      const q = 56 * U, x = 16 * U, tx = x + q + 14 * U, room = w - pw * 0.84 - tx, nm = c.name.toUpperCase(), on = choice(c, room); seat(c, x, 17 * U, q, box); type("", tx, 20 * U, Math.min(26 * U, (room / ems(nm)) * CAP), nm, { color: "#fff" }, box); const o = canvas(R(tx, 53 * U, room, 26 * U), {}, box); sign(o, [on], 0, 2 * U, snap(Math.min(3.4 * U, room / cols(on))), n);
      if (!square) el("facts soft", R(x, 92 * U, null, null), `<span>${word(g)}</span><span>${range(g)}</span>`, { fontSize: px(fs(17)) }, box); el("facts soft", R(x, h - 40 * U, null, 28 * U), `<kbd>${c.key}</kbd><span>${c.weight}</span>`, { fontSize: px(fs(17)), gap: ".5em" }, box);
    },
    head(r) { const g = canvas(r, { zIndex: 2 }); g.fillStyle = "rgba(3,4,4,.86)"; g.fillRect(0, 0, r.w, r.h - 5); hazard(g, 0, r.h - 5, r.w, 5, N, 7); },
    btn(cls, r, html, size) { const go = cls === "go", e = el(`btn ${cls}`, r, html, { fontSize: px(size), zIndex: 10, color: go ? "#050700" : "#e9f2e4", background: go ? N : "none", clipPath: go ? cutBox(r.w, r.h, 8) : "none" }); if (!go) { const g = canvas(R(0, 0, r.w, r.h), { zIndex: -1 }, e); plate(g, 1, 1, r.w - 2, r.h - 2, 8); g.fillStyle = "#101310"; g.fill(); g.strokeStyle = N; g.lineWidth = 1.6; g.stroke(); } return e; },
    line({ g, i, r }) {
      const c = col(g), e = el("", r, "", { zIndex: 3, background: `linear-gradient(#1b1e1c, #0a0c0b 28%, #050606 80%, #000)`, borderBottom: `1.5px solid ${rgba(c, 0.85)}` }), h = r.h - 1.5; e.dataset.tape = g.id; const box = el("", R(58, 0, 72, h), "", { overflow: "hidden", background: hazeOn(c, 36, h * 0.6, 36, 0.6) }, e); figure(PIC(g), R(0, 0, 72, h), { head: 20, top: 4, cut: true }, box); const o = canvas(R(0, 0, r.w, h), {}, e), p = snap(Math.min(2.6, h / 12)); sign(o, [String(g.lo)], 10, (h - 7 * p) / 2, p, c); const n = oneName(g), q = snap(Math.min(p, (W - 140 - 66) / cols(n))); sign(o, [n], 140, (h - 7 * q) / 2, q, c); type("", 0, (h - 11) / 2, 11, word(g), { left: "", right: "12px", letterSpacing: ".04em", color: "#c9d3c4" }, e); void i;
    },
    openUp(r) {
      const room = 160, e = el("", r, "", { zIndex: 5, background: `${hazeOn(N, W / 2, 84, 190, 0.55)}, ${K}`, overflow: "hidden" }); e.dataset.tape = now.id; const name = oneName(now), rx = 236, k = 2, p = Math.min(300 / (cols(name) * k), 58 / (7 * k + 4)), at = { cx: W / 2, rx, ry: 16, p, k, margin: 2, text: name, col: N }, back = canvas(R(0, 0, W, r.h), {}, e); circuit(back, W, r.h, W / 2, 80, N, { s: 14, n: 80, a: 0.3, t: 1.1 }); hoop(back, { ...at, y: 142, part: "back" }); figure(PIC(now), R(0, 0, W, room), { head: 62, top: 12, cut: true }, e); el("", R(0, 120, W, r.h - 120), "", { background: `linear-gradient(transparent, ${K} 34%)` }, e);
      const o = canvas(R(0, 0, W, 90), {}, e); sign(o, [String(now.lo)], 14, 12, 4.4, N, { off: rgba(N, 0.12) }); type("", 14, 49, 9.6, "BPM", { color: N, letterSpacing: ".14em" }, e); info(R(0, room + 9, W, r.h - 223), { pad: 12, track: false, soft: { color: "#e9f2e4" } }, e); const front = canvas(R(0, r.y, W, r.h), { zIndex: 8, pointerEvents: "none" }); hoop(front, { ...at, y: 142, part: "front" });
    },
  });
}
void [HI, at, men];
