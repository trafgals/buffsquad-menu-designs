// 11. Acid House: the 1988 to 1991 flyer. A yellow face, day-glo paper, a photocopier, and rings that never stop.
import { choice, more, CAP, DPR, G, H, HI, IMG, LO, NOTES, R, ROWS, U, VERSION, W, at, canvas, clamp, dice, el, ems, fs, hit, lerp, load, men, menuKeys, now, oneName, para, phone, px, range, rest, row, safe, square, stage, stepOf, tall, type, votes, wide, word } from "./base.js";
import { ends, screen } from "./screen.js";
import { HEADS, down, figure, info } from "./tapes.js";
import { pour, rings } from "./field.js";
export const Y = "#ffe600", K = "#0a0a0a", PINK = "#ff3d9a", GREEN = "#4df26b", ORANGE = "#ff8a1f", BLUE = "#23d3f0", WHITE = "#ffffff";
/** Every row has its own ink, and lends it to the rings when it's lit. */
const INK = { night: [PINK, ORANGE], hardcore: [ORANGE, K], versus: [GREEN, PINK], options: [BLUE, GREEN] };
/** The rings round whatever is lit, from the inside out: thin black, one ink, thin black, the other. */
const bands = ([a, b]) => (b === K ? [[K, 9], [a, 44], [K, 44]] : [[K, 9], [a, 46], [K, 9], [b, 46]]).map(([c, w]) => [c, w * (phone ? 0.5 : U)]);
const curve = (g, pts, close = true) => { g.beginPath(); pts.forEach((p, i) => (i ? (p.length === 2 ? g.lineTo(...p) : p.length === 4 ? g.quadraticCurveTo(...p) : g.bezierCurveTo(...p)) : g.moveTo(...p))); if (close) g.closePath(); };

// ---- the face
/** Printed shading: dots that grow towards the lower right edge of a ball. */
function shade(g, cx, cy, r, col = ORANGE, step = r * 0.045) {
  g.save(); g.beginPath(); g.arc(cx, cy, r, 0, 7); g.clip(); g.fillStyle = col; const a = Math.PI / 4, n = Math.ceil((r * 1.5) / step);
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const u = i * step, v = j * step, x = u * Math.cos(a) - v * Math.sin(a), y = u * Math.sin(a) + v * Math.cos(a), d = Math.hypot(x + r * 0.26, y + r * 0.3) / r, q = clamp((d - 0.86) / 0.62, 0, 1) * 0.74 * step; if (q > step * 0.06) { g.beginPath(); g.arc(cx + x, cy + y, q, 0, 7); g.fill(); } } g.restore();
}
/** The eyes, by mood: which row, or how hard the record is. */
function eyes(g, cx, cy, r, mood) {
  g.fillStyle = K; const w = r * 0.105, h = r * 0.215, ex = r * 0.27, ey = cy - r * 0.1;
  for (const s of [-1, 1]) {
    const x = cx + s * ex; g.save(); g.beginPath(); g.ellipse(x, ey, w, h, 0, 0, 7);
    if (mood === "hardcore") { g.clip(); g.beginPath(); g.moveTo(x - s * r * 0.2, ey - h * 0.55); g.lineTo(x + s * r * 0.2, ey - h * 1.25); g.lineTo(x + s * r * 0.2, ey + h * 1.2); g.lineTo(x - s * r * 0.2, ey + h * 1.2); g.closePath(); g.fill(); }
    else if (mood === "versus" && s > 0) { g.beginPath(); g.lineWidth = r * 0.062; g.lineCap = "round"; g.lineJoin = "round"; g.moveTo(x + w * 1.1, ey - h * 0.5); g.lineTo(x - w * 0.9, ey); g.lineTo(x + w * 1.1, ey + h * 0.5); g.stroke(); }
    else if (mood === "options") { g.clip(); g.fillRect(x - w * 1.2, ey - h * 0.12, w * 2.4, h * 1.3); }
    else g.fill();
    g.restore();
  }
}
/** A mouth the shape of a grin, and the word that is its teeth. All in fractions of the ball. */
const GRIN = { half: 0.68, top: (t) => 0.19 - 0.1 * t * t, low: (t) => 0.2 + 0.62 * Math.sqrt(Math.max(0, 1 - (t * 0.93) ** 2)) };
function grin(g, cx, cy, r, text, { col = WHITE, m = GRIN, pad = 0.036, lip = 0.02 } = {}) {
  const n = 80, up = [], low = [], X = (t) => cx + t * m.half * r; for (let i = 0; i <= n; i++) { const t = (i / n) * 2 - 1; up.push([X(t), cy + m.top(t) * r]); low.unshift([X(t), cy + m.low(t) * r]); }
  g.fillStyle = g.strokeStyle = K; g.lineJoin = "round"; g.lineWidth = lip * 2 * r; const tip = (s) => [cx + s * (m.half + 0.1) * r, cy + (m.top(1) - 0.03) * r]; curve(g, [...up, [cx + (m.half + 0.07) * r, cy + (m.top(1) - 0.0) * r, ...tip(1)], [cx + (m.half + 0.09) * r, cy + (m.top(1) + 0.2) * r, ...low[0]], ...low, [cx - (m.half + 0.09) * r, cy + (m.top(1) + 0.2) * r, ...tip(-1)], [cx - (m.half + 0.07) * r, cy + m.top(1) * r, ...up[0]]]); g.fill(); g.stroke();
  // the cheeks
  g.lineWidth = r * 0.036; g.lineCap = "round"; for (const s of [-1, 1]) { const x = cx + s * (m.half + 0.1) * r, y = cy + (m.top(1) - 0.02) * r; g.beginPath(); g.moveTo(x - s * r * 0.045, y - r * 0.085); g.quadraticCurveTo(x + s * r * 0.075, y - r * 0.03, x + s * r * 0.085, y + r * 0.075); g.stroke(); }
  if (!text) return; g.fillStyle = col; const q = m.half - pad * 0.7, e = (u) => ((u * 2 - 1) * q) / m.half; pour(g, text, cx - q * r, 2 * q * r, (u) => cy + (m.top(e(u)) + pad) * r, (u) => cy + (m.low(e(u)) - pad) * r, { gap: 0.05 });
}
/** The hat, with the name on it. */
const hatShape = (g, cx, cy, r) => {
  curve(g, [[cx - 0.63 * r, cy - 0.46 * r], [cx - 0.52 * r, cy - 1.12 * r], [cx, cy - 1.24 * r, cx + 0.52 * r, cy - 1.12 * r], [cx + 0.63 * r, cy - 0.46 * r]]); g.fill();
  curve(g, [[cx - 0.6 * r, cy - 0.6 * r], [cx - 0.92 * r, cy - 0.5 * r, cx - 1.1 * r, cy - 0.23 * r], [cx, cy - 0.5 * r, cx + 1.1 * r, cy - 0.23 * r], [cx + 0.92 * r, cy - 0.5 * r, cx + 0.6 * r, cy - 0.6 * r], [cx, cy - 0.74 * r, cx - 0.6 * r, cy - 0.6 * r]]); g.fill();
};
function hat(g, cx, cy, r) {
  g.fillStyle = K; hatShape(g, cx, cy, r); g.strokeStyle = PINK; g.lineWidth = Math.max(1, r * 0.008); g.setLineDash([r * 0.026, r * 0.02]);
  for (const k of [0.2, 0.42, 0.64]) { const a = lerp(0.62, 1.06, k), y0 = lerp(-0.57, -0.26, k), y1 = lerp(-0.72, -0.5, k); g.beginPath(); g.moveTo(cx - a * r, cy + y0 * r); g.quadraticCurveTo(cx, cy + y1 * r, cx + a * r, cy + y0 * r); g.stroke(); } g.setLineDash([]);
  g.fillStyle = Y; const edge = (y) => (u) => cy + (y - 0.055 * (1 - (2 * u - 1) ** 2)) * r; pour(g, "BUFF", cx - 0.47 * r, 0.94 * r, edge(-1.075), edge(-0.865), { gap: 0.05 }); pour(g, "SQUAD", cx - 0.51 * r, 1.02 * r, edge(-0.835), edge(-0.625), { gap: 0.05 });
}
/** The whole thing. */
function boss(g, cx, cy, r, text, mood) { g.fillStyle = K; g.beginPath(); g.arc(cx, cy, r * 1.018, 0, 7); g.fill(); g.fillStyle = Y; g.beginPath(); g.arc(cx, cy, r * 0.99, 0, 7); g.fill(); shade(g, cx, cy, r * 0.99); eyes(g, cx, cy, r, mood); grin(g, cx, cy, r, text); hat(g, cx, cy, r); }

// ---- the main menu
/** A pin badge with a word swollen to fill it. */
function badge(r, cx, cy, d, col = INK[r.id][0]) {
  const g = canvas(R(cx - d / 2 - 4, cy - d / 2 - 4, d + 8, d + 8), { zIndex: 6 }), c = d / 2 + 4, q = d / 2; g.fillStyle = K; g.beginPath(); g.arc(c, c, q, 0, 7); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(c, c, q * 0.93, 0, 7); g.fill();
  const lines = { HARDCORE: ["HARD", "CORE"], "START THE NIGHT": ["START THE", "NIGHT"], VERSUS: ["VERSUS"], OPTIONS: ["OPTIONS"] }[r.name], n = lines.length, a = q * 0.79; g.fillStyle = K;
  const y = (v, u) => { const x = (2 * u - 1) * 0.97; return c + v * a * Math.sqrt(1 - x * x * (n > 1 ? 0.72 : 0.86)); };
  if (n > 1) { pour(g, lines[0], c - a, 2 * a, (u) => y(-0.86, u), () => c - q * 0.03, { gap: 0.05 }); pour(g, lines[1], c - a, 2 * a, () => c + q * 0.03, (u) => y(0.86, u), { gap: 0.05 }); } else pour(g, lines[0], c - a, 2 * a, (u) => y(-0.62, u), (u) => y(0.62, u), { gap: 0.05 });
  hit(r.id, R(cx - d / 2, cy - d / 2, d, d));
}
const CREW = ["acid_red.webp", "acid_teal.webp", "acid_lime.webp", "acid_yellow.webp"];
const crew = (i, x, y, w, css = {}) => { const im = IMG[CREW[i]]; return el("crew", R(x, y, w, (w * im.height) / im.width), "", { background: `url(a/${CREW[i]}) 0 0 / 100% 100%`, zIndex: 2, filter: CUT(4), ...css }); };
const CUT = (n) => { const k = n * (phone ? 0.5 : U); return `drop-shadow(${px(k)} 0 0 #fff) drop-shadow(${px(-k)} 0 0 #fff) drop-shadow(0 ${px(k)} 0 #fff) drop-shadow(0 ${px(-k)} 0 #fff)`; };
/** A black pill for the small print. */
const pill = (x, y, html, size, css = {}) => el("pill", { x, y, w: null, h: null }, html, { fontSize: px(size), zIndex: 7, ...css });
export async function menu() { await load(CREW); tall ? menuUp() : menuFlat(); }
function menuFlat() {
  const strip = phone ? 50 + safe.b : 108 * U, r = phone ? 152 : Math.min(468 * U, H * 0.44), cx = W / 2, cy = (phone ? 5 : 24 * U) + r * 1.2, floor = H - strip;
  rings(canvas(R(0, 0, W, H), { zIndex: 1 }), R(0, 0, W, H), (g) => { g.fillStyle = "#000"; g.beginPath(); g.arc(cx, cy, r * 1.018, 0, 7); g.fill(); hatShape(g, cx, cy, r); }, bands(INK[row.id]), { grow: 1.1 });
  const cw = r * 1.45, ch = cw * (1152 / 1408), low = floor - ch * 0.84, x = Math.min(r * 1.12, W / 2 - cw * 0.42);
  crew(2, cx - x * 0.98 - cw / 2, cy - r * 0.62 - ch / 2, cw, { transform: "rotate(-34deg)" }); crew(1, cx + x * 0.98 - cw / 2, cy - r * 0.62 - ch / 2, cw, { transform: "rotate(34deg)" }); crew(0, cx - x * 1.2 - cw / 2, low, cw, { transform: "rotate(-4deg)" }); crew(3, cx + x * 1.2 - cw / 2, low, cw, { transform: "rotate(4deg)" });
  boss(canvas(R(0, 0, W, H), { zIndex: 4 }), cx, cy, r, row.name, row.id); hit(row.id, R(cx - r, cy - r, 2 * r, 2 * r));
  el("strip", R(0, floor, W, strip), "", { zIndex: 5 }); const m = phone ? safe.l : 56 * U, d = phone ? 86 : 200 * U, gap = phone ? 8 : 18 * U, x0 = W - (phone ? safe.r : m) - 3 * d - 2 * gap; rest.forEach((q, i) => badge(q, x0 + d / 2 + i * (d + gap), floor - d * (phone ? 0.08 : 0.08), d));
  para("soft", R(m, floor + (phone ? 7 : 17 * U), x0 - m - (phone ? 14 : 40 * U), strip - safe.b - (phone ? 6 : 26 * U)), `${row.tag ? `<b class="tag">${row.tag}</b>` : ""}${phone ? row.short : row.line}`, phone ? 14.5 : 24 * U, { color: WHITE, zIndex: 6 });
  if (phone) { pill(null, 10, VERSION, 12, { right: px(8) }); return; } pill(m - 14 * U, 26 * U, `<span class="keys">${menuKeys("side")}</span>`, fs(19)); pill(null, 26 * U, VERSION, fs(17), { right: px(m - 14 * U) });
}
function menuUp() {
  const top = 33, floor = 602, r = 176, cx = W / 2, cy = top + 7 + r * 1.2;
  rings(canvas(R(0, 0, W, H), { zIndex: 1 }), R(0, 0, W, H), (g) => { g.fillStyle = "#000"; g.beginPath(); g.arc(cx, cy, r * 1.018, 0, 7); g.fill(); hatShape(g, cx, cy, r); }, bands(INK[row.id]), { grow: 1.1 });
  boss(canvas(R(0, 0, W, H), { zIndex: 3 }), cx, cy, r, row.name, row.id); hit(row.id, R(0, top, W, floor - top - 90));
  const cw = 178, ch = cw * (1152 / 1408); [[2, 0.13, 8, -9], [1, 0.87, 8, 9], [0, 0.35, -4, -3], [3, 0.65, -4, 3]].forEach(([i, u, dy, a]) => crew(i, u * W - cw / 2, floor - ch * 0.86 + dy - 8, cw, { zIndex: 4, transform: `rotate(${a}deg)` }));
  el("strip", R(0, 0, W, top), "", { zIndex: 5 }); el("mid soft", R(4, 8, W - 8, 18), NOTES, { fontSize: "12px", whiteSpace: "nowrap", zIndex: 6 }); el("strip", R(0, floor, W, H - floor), "", { zIndex: 5 });
  para("soft mid", R(14, floor + 11, W - 28, 44), `${row.tag ? `<b class="tag">${row.tag}</b>` : ""}${row.short}`, 14.5, { zIndex: 6 }); const d = 116, g = (W - 3 * d) / 4; rest.forEach((q, i) => badge(q, g + d / 2 + i * (d + g), floor + 62 + d / 2, d)); el("mid", R(0, H - safe.b - 17, W, 16), VERSION, { fontSize: "12px", zIndex: 6, color: Y });
}

// ---- the genre select: a rack of day-glo flyers, each with its own pattern
const PIC = (g) => `acid_${g.id}.webp`, PAPER = [GREEN, PINK, BLUE, ORANGE], paper = (i) => PAPER[i % 4];
/** One black pattern a genre, drawn from the middle of the fighter's face outwards. `u`: the size of one step. */
const OP = {
  "glitch-psydub"(g, w, h, cx, cy, u) { const d = dice(5); for (let y = 0; y < h; y += u * 2.2) { const o = (d() - 0.5) * u * 4; for (let x = -4 * u; x < w + 4 * u; x += 2 * u) g.fillRect(x + o, y, u, u * 2.2); } },
  house(g, w, h, cx, cy) { const n = 18, q = w + h; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, b = a + Math.PI / n; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + q * Math.cos(a), cy + q * Math.sin(a)); g.lineTo(cx + q * Math.cos(b), cy + q * Math.sin(b)); g.fill(); } },
  krushfunk(g, w, h, cx, cy, u) { for (let k = 0; k < 60; k++) for (const s of [-1, 1]) { const y = cy + s * (k * 2 * u + u); g.beginPath(); g.moveTo(-2, y + s * cx * 0.8); g.lineTo(cx, y); g.lineTo(w + 2, y + s * (w - cx) * 0.8); g.lineTo(w + 2, y + s * ((w - cx) * 0.8 + u)); g.lineTo(cx, y + s * u); g.lineTo(-2, y + s * (cx * 0.8 + u)); g.fill(); } },
  "world-montagem"(g, w, h, cx, cy, u) { g.lineWidth = u; for (let k = 1; k < 60; k++) { const q = k * 2 * u; g.beginPath(); g.moveTo(cx, cy - q * 1.3); g.lineTo(cx + q, cy); g.lineTo(cx, cy + q * 1.3); g.lineTo(cx - q, cy); g.closePath(); g.stroke(); } },
  "uk-garage"(g, w, h, cx, cy, u) { const q = u * 1.7; for (let j = 0; j * q < h; j++) for (let i = -2; i * q < w + q; i++) if ((i + (j >> 1)) % 2 === 0) g.fillRect(i * q + (j % 2) * q * 0.5, j * q, q, q); },
  phonk(g, w, h, cx, cy, u) { g.lineWidth = u; for (let x = -4 * u; x < w + 4 * u; x += 2 * u) { g.beginPath(); for (let y = 0; y <= h; y += 3) g.lineTo(x + Math.sin(y / (u * 2.6)) * u * 1.5 * (y / h + 0.25), y); g.stroke(); } },
  synthwave(g, w, h, cx, cy, u) { let y = 0, k = 0; while (y < h) { const t = u * (0.35 + k * 0.13); g.fillRect(0, y, w, t); y += t + u * 1.1; k++; } },
  techno(g, w, h, cx, cy, u) { for (let x = (cx % (2 * u)) - 2 * u - u / 2; x < w; x += 2 * u) g.fillRect(x, 0, u, h); },
  psytrance(g, w, h, cx, cy, u) { g.lineWidth = u * 1.15; g.beginPath(); for (let a = 0; a < 90; a += 0.08) { const q = (a / 6.283) * 2.3 * u; g.lineTo(cx + q * Math.cos(a), cy + q * Math.sin(a)); } g.stroke(); },
  dubstep(g, w, h, cx, cy, u) { g.lineWidth = u * 1.25; for (let y = -3 * u; y < h + 3 * u; y += 2.5 * u) { g.beginPath(); for (let x = -4; x <= w + 4; x += 2) g.lineTo(x, y + Math.sin((x / w) * 6.283 * 1.25) * u * 1.7); g.stroke(); } },
  purplesound(g, w, h, cx, cy, u) { g.lineWidth = u; for (let q = u; q < w + h; q += 2 * u) { g.beginPath(); g.arc(cx, cy, q, 0, 7); g.stroke(); } },
  "uk-grime"(g, w, h, cx, cy, u) { const q = u * 2.7; for (let j = 0; j * q < h + q; j++) for (let i = -1; i * q < w + q; i++) { const x = i * q + (j % 2) * q * 0.5, y = j * q; g.beginPath(); g.moveTo(x, y + q); g.lineTo(x + q * 0.5, y); g.lineTo(x + q, y + q); g.fill(); } },
  "tech-house"(g, w, h, cx, cy, u) { for (let j = 0, y = 0; y < h; j++, y += 1.9 * u) for (let x = -3 * u + (j % 2) * 2 * u; x < w; x += 4 * u) g.fillRect(x, y, 2.6 * u, u); },
  jungle(g, w, h, cx, cy, u) { const d = dice(9); for (let y = -u; y < h + u; y += 2.3 * u) for (const s of [0, 1]) { const l = w * (0.42 + d() * 0.34), t = u * (0.9 + d() * 0.5), k = (d() - 0.5) * u * 2, x0 = s ? w + 2 : -2, x1 = s ? w - l : l, yy = y + s * 1.15 * u; g.beginPath(); g.moveTo(x0, yy - t * 0.5); g.quadraticCurveTo((x0 + x1) / 2, yy - t + k, x1, yy + k * 1.4); g.quadraticCurveTo((x0 + x1) / 2, yy + t * 0.5 + k, x0, yy + t); g.fill(); } },
  "dnb-gabber"(g, w, h, cx, cy, u) { g.lineWidth = u; g.lineJoin = "miter"; for (let k = 1; k < 50; k++) { const q = k * 2.1 * u, n = 12; g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2, e = q * (i % 2 ? 0.66 : 1.12); g.lineTo(cx + e * Math.cos(a), cy + e * Math.sin(a)); } g.closePath(); g.stroke(); } },
};
/** A sheet of day-glo paper with the genre's pattern on it. */
function sheet(g0, r, ink, cx, cy, u, parent) { const g = canvas(R(0, 0, r.w, r.h), {}, parent); g.fillStyle = ink; g.fillRect(0, 0, r.w, r.h); g.fillStyle = g.strokeStyle = K; (OP[g0.id] ?? OP.techno)(g, r.w, r.h, cx, cy, u); return g; }

/** How hard the record is, as a mouth: a small smile, a wide one, a grin, teeth, gritted teeth, a roar. */
export function mouth(g, cx, cy, r, step) {
  const X = (v) => cx + v * r, Yy = (v) => cy + v * r, arc = (x0, y0, d) => { g.beginPath(); g.moveTo(X(-x0), Yy(y0)); g.quadraticCurveTo(X(0), Yy(y0 + d), X(x0), Yy(y0)); }; g.save(); g.strokeStyle = g.fillStyle = K; g.lineCap = g.lineJoin = "round"; g.lineWidth = r * 0.085;
  const cheeks = (x, y) => { for (const s of [-1, 1]) { g.beginPath(); g.moveTo(X(s * (x - 0.06)), Yy(y - 0.07)); g.quadraticCurveTo(X(s * (x + 0.06)), Yy(y - 0.04), X(s * (x + 0.08)), Yy(y + 0.08)); g.stroke(); } };
  const moon = (x, y, d) => { g.beginPath(); g.moveTo(X(-x), Yy(y)); g.quadraticCurveTo(X(0), Yy(y + d * 0.22), X(x), Yy(y)); g.bezierCurveTo(X(x * 0.9), Yy(y + d * 0.95), X(-x * 0.9), Yy(y + d * 0.95), X(-x), Yy(y)); g.closePath(); };
  if (step === 0) { arc(0.36, 0.4, 0.4); g.stroke(); }
  else if (step === 1) { arc(0.56, 0.3, 0.86); g.stroke(); cheeks(0.56, 0.3); }
  else if (step === 2) { moon(0.56, 0.28, 0.72); g.fill(); g.save(); g.clip(); g.fillStyle = PINK; g.beginPath(); g.ellipse(X(0), Yy(0.84), r * 0.3, r * 0.2, 0, 0, 7); g.fill(); g.restore(); moon(0.56, 0.28, 0.72); g.stroke(); cheeks(0.56, 0.28); }
  else if (step === 3) { moon(0.62, 0.25, 0.8); g.fillStyle = WHITE; g.fill(); g.save(); g.clip(); g.lineWidth = r * 0.05; for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(X(i * 0.15), Yy(0)); g.lineTo(X(i * 0.14), Yy(1)); g.stroke(); } g.restore(); moon(0.62, 0.25, 0.8); g.stroke(); cheeks(0.62, 0.25); }
  else if (step === 4) { g.beginPath(); g.roundRect(X(-0.58), Yy(0.3), 1.16 * r, 0.42 * r, 0.16 * r); g.fillStyle = WHITE; g.fill(); g.stroke(); g.lineWidth = r * 0.055; g.beginPath(); g.moveTo(X(-0.56), Yy(0.51)); g.lineTo(X(0.56), Yy(0.51)); for (let i = -2; i <= 2; i++) { g.moveTo(X(i * 0.2), Yy(0.32)); g.lineTo(X(i * 0.2), Yy(0.7)); } g.stroke(); }
  else { g.beginPath(); g.ellipse(X(0), Yy(0.56), r * 0.5, r * 0.33, 0, 0, 7); g.fill(); g.save(); g.clip(); g.fillStyle = WHITE; g.fillRect(X(-0.6), Yy(0.2), 1.2 * r, 0.17 * r); g.fillRect(X(-0.6), Yy(0.77), 1.2 * r, 0.2 * r); g.fillStyle = PINK; g.beginPath(); g.ellipse(X(0), Yy(0.74), r * 0.22, r * 0.12, 0, 0, 7); g.fill(); g.restore(); g.lineWidth = r * 0.07; g.beginPath(); g.ellipse(X(0), Yy(0.56), r * 0.5, r * 0.33, 0, 0, 7); g.stroke(); }
  g.restore();
}
/** The fighter, cut out, with a mouth on their yellow face. Returns where the face is. */
function man(g0, r, { d, top, cx = r.w / 2, step = stepOf(g0.lo), cut = 3 } = {}, parent) {
  const name = PIC(g0), h = HEADS[name], e = figure(name, r, { head: d, top, cx, cut: true, css: { filter: CUT(cut) } }, parent), b = { x: e.at.x + h.cx * e.at.w, y: e.at.y + h.cy * e.at.h, r: (h.w * e.at.w) / 2 }; if (step != null) mouth(canvas(R(0, 0, r.w, r.h), {}, parent), b.x, b.y, b.r, step); return b;
}
/** Where the rings start: the middle of the open tape's face. */
let eye = { x: 0, y: 0, r: 100 };
const radii = () => { const out = []; let q = eye.r * 1.5, w = phone ? 15 : 30 * U; while (q < W + H) { out.push([q, w]); q += w * 2; w *= 1.035; } return out; };
/** The same rings, wherever they are drawn. `dx`, `dy`: where this canvas sits on the screen. */
function ringsOn(g, dx, dy, w, h, a, b) { if (b) { g.fillStyle = b; g.fillRect(0, 0, w, h); } g.strokeStyle = a; for (const [q, t] of radii()) { g.lineWidth = t; g.beginPath(); g.arc(eye.x - dx, eye.y - dy, q, 0, 7); g.stroke(); } }
/** A line of letters that waves, on a yellow ribbon that waves with it. */
function wave(t, x, y, cap) {
  const w = ems(t) * (cap / CAP) * 1.06, p = cap * 0.42, amp = cap * 0.16, e = cap * 0.1, g = canvas(R(x - p - e, y - p * 1.7, w + 2 * (p + e), cap + 3.4 * p), { zIndex: 4 }), f = (u) => Math.sin(u * Math.PI * 3) * amp, n = 80; g.translate(p + e, p * 1.7);
  const lean = cap * 0.13, edge = (sgn) => { const out = []; for (let i = 0; i <= n; i++) { const u = (i / n) * (1 + (2 * p) / w) - p / w; out.push([u * w - sgn * lean, f(u) + (sgn < 0 ? -p * 0.62 : cap + p * 0.62)]); } return out; }; g.beginPath(); for (const q of [...edge(-1), ...edge(1).reverse()]) g.lineTo(...q); g.closePath(); g.fillStyle = Y; g.strokeStyle = K; g.lineWidth = e * 2; g.lineJoin = "round"; g.stroke(); g.fill();
  g.fillStyle = K; pour(g, t, 0, w, f, (u) => f(u) + cap, { gap: 0.05 });
}
/** The open tape's grin: wider than the face it is on, with the genre's name for teeth. All in pixels. */
function wideGrin(g, cx, y, w, h, text) {
  const m = { half: w / 2, top: (t) => y + h * 0.3 * (1 - t * t), low: (t) => y + h * (0.36 + 0.64 * ((Math.sqrt(Math.max(0, 1 - (t * 0.93) ** 2)) - 0.3676) / 0.6324)) }, n = 90, up = [], low = [], k = h * 0.045; for (let i = 0; i <= n; i++) { const t = (i / n) * 2 - 1; up.push([cx + t * m.half, m.top(t) - k]); low.unshift([cx + t * m.half, m.low(t) + k]); }
  g.fillStyle = g.strokeStyle = K; g.lineJoin = g.lineCap = "round"; g.lineWidth = h * 0.09; curve(g, [...up, ...low]); g.fill(); g.stroke(); g.lineWidth = h * 0.075; for (const s of [-1, 1]) { const x = cx + s * (w / 2 + h * 0.03); g.beginPath(); g.moveTo(x - s * h * 0.09, y - h * 0.18); g.quadraticCurveTo(x + s * h * 0.05, y - h * 0.12, x + s * h * 0.05, y + h * 0.02); g.stroke(); }
  g.fillStyle = WHITE; pour(g, text, cx - w / 2 + h * 0.07, w - h * 0.14, (u) => m.top((u * 2 - 1) * (1 - (h * 0.14) / w)) + h * 0.02, (u) => m.low((u * 2 - 1) * (1 - (h * 0.14) / w)) - h * 0.02, { gap: 0.05 });
}
const bdg = (t, x, y, d, col, parent, css = {}) => el("bdg", R(x, y, d, d), t, { background: col, fontSize: px(d * 0.44), borderWidth: px(Math.max(2, d * 0.055)), ...css }, parent);
const speed = (g0, d, x, y, parent, z = 8) => { const e = el("speed", R(x, y, d, d), "", { zIndex: z }, parent), c = (d * 0.46) / CAP; type("", 0, d * 0.2, d * 0.4, String(g0.lo), { width: px(d), textAlign: "center" }, e); type("", 0, d * 0.68, Math.max(d * 0.13, 8.4), "BPM", { width: px(d), textAlign: "center", letterSpacing: ".12em", paddingLeft: ".12em" }, e); void c; return e; };
export async function genre() {
  await load(G.map(PIC));
  await screen({
    plan: { gap: 7 }, up: { openH: 284 + more(6, 20) }, lift: 20,
    pip: (v, d) => `<svg width="${px(d)}" height="${px(d)}" viewBox="0 0 20 20" style="display:block"><circle cx="10" cy="10" r="8.6" fill="${v ? v.col : "none"}" stroke="${v ? v.col : Y}" stroke-width="1.8"/><g fill="none" stroke="${v ? K : Y}" stroke-width="1.8" stroke-linecap="round"><path d="M7.4 6.4v2M12.6 6.4v2"/><path d="${v ? "M5.4 11.4q4.6 5.4 9.2 0" : "M6.6 13.4h6.8"}"/></g></svg>`,
    wall(P) {
      const b = P.big, up = tall && phone; eye = up ? { x: W * 0.5, y: b.y + 84, r: 66 } : { x: b.x + b.w / 2, y: b.y + (phone ? 92 : 236 * U), r: phone ? 66 : 176 * U };
      ringsOn(canvas(R(0, 0, W, H)), 0, 0, W, H, K, paper(at)); if (phone) return; const y = P.scale.y; el("strip", R(0, y, W, H - y)); 
    },
    title(t, x, y, cap) { wave(t, x + (phone ? 6 : 14 * U), y - (phone ? 0 : 9 * U), cap * (tall ? 0.92 : phone ? 0.96 : 0.86)); },
    spine({ g, i, r, here }, P) {
      const e = el("spine", r, "", { background: paper(i), borderRadius: px(phone ? 5 : 9 * U), boxShadow: here.length ? `0 0 0 ${px(7 * U)} ${here[0].col}, 0 0 0 ${px(10 * U)} ${K}` : `0 0 0 ${px(phone ? 1.2 : 2.5 * U)} ${K}` }), nameH = r.h * (phone ? 0.5 : 0.45), hd = phone ? 24 : 64 * U, top = r.h - nameH; e.dataset.tape = g.id;
      const pic = el("", R(0, hd, r.w, top - hd), "", { overflow: "hidden" }, e); ringsOn(canvas(R(0, 0, r.w, top - hd), {}, pic), r.x, r.y + hd, r.w, top - hd, K); man(g, R(0, 0, r.w, top - hd), { d: r.w * (phone ? 0.92 : 0.84), top: phone ? 5 : 12 * U, cut: phone ? 2.4 : 3 }, pic);
      const cap = Math.min(phone ? 15 : 36 * U, ((r.w * 0.84) / ems("168")) * CAP); type("", 0, (hd - cap) / 2, cap, String(g.lo), { width: px(r.w), textAlign: "center" }, e); el("", R(0, hd - (phone ? 0.75 : 1.5 * U), r.w, phone ? 1.5 : 3 * U), "", { background: K }, e); el("", R(0, top, r.w, phone ? 1.5 : 3 * U), "", { background: K }, e);
      down("name", g, R(0, top + (phone ? 5 : 10 * U), r.w, nameH - (phone ? 10 : 20 * U)), {}, e, { k: 1.04, two: 0.405 }); void P;
    },
    scale(r, P) {
      const [a, b] = ends(P, { css: { color: Y } }), x0 = a + 34 * U, x1 = b - 34 * U, X = (v) => lerp(x0, x1, (v - LO) / (HI - LO)), g = canvas(R(0, r.y - 8 * U, W, r.h + 16 * U), { zIndex: 7 }), y = r.h / 2 + 8 * U; g.strokeStyle = g.fillStyle = Y; g.lineWidth = 2.5 * U; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke();
      const ball = (x, q, step, eyesToo) => { g.fillStyle = K; g.beginPath(); g.arc(x, y, q * 1.16, 0, 7); g.fill(); g.fillStyle = Y; g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); g.fillStyle = K; if (eyesToo) for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * q * 0.27, y - q * 0.22, q * 0.11, q * 0.24, 0, 0, 7); g.fill(); } mouth(g, x, y, q, step); };
      const seen = new Set(); G.forEach((t) => { if (seen.has(t.lo) || t.lo === now.lo) return; seen.add(t.lo); g.fillStyle = Y; g.beginPath(); g.arc(X(t.lo), y, 6 * U, 0, 7); g.fill(); }); ball(X(now.lo), 24 * U, stepOf(now.lo), true); void P;
    },
    open(r, P) {
      const low = phone ? 126 + more(15, 30) : ((square ? 206 : 186) + more(14, 42)) * U, room = r.h - low, q = eye.r, e = el("open", r, "", { zIndex: 6, borderRadius: px(phone ? 10 : 20 * U) }), box = el("", R(0, 0, r.w, room), "", { overflow: "hidden", borderRadius: "inherit", borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }, e); e.dataset.tape = now.id;
      const fy = eye.y - r.y; sheet(now, R(0, 0, r.w, room), paper(at), r.w / 2, fy, phone ? 13 : 30 * U, box); const h = HEADS[PIC(now)], k = (q * 2) / (h.w * IMG[PIC(now)].width); man(now, R(0, 0, r.w, room), { d: q * 2, top: fy - (h.cy - h.top) * IMG[PIC(now)].height * k, step: null, cut: 5 }, box);
      el("strip", R(0, room, r.w, low), "", { borderRadius: `0 0 ${px(phone ? 10 : 20 * U)} ${px(phone ? 10 : 20 * U)}` }, e); info(R(0, room + (phone ? 6 : 10 * U), r.w, low - (phone ? 6 : 10 * U)), { pad: phone ? 12 : 26 * U, buttons: phone ? 48 : 0, soft: { color: WHITE } }, e);
      const gw = r.w * (phone ? 1.03 : 1.06), gh = phone ? 74 : 178 * U, top = fy + q * 0.16 - gh * 0.3, g = canvas(R(-60 * U, 0, r.w + 120 * U, room + 60 * U), { zIndex: 7 }, e); g.translate(60 * U, 0); wideGrin(g, r.w / 2, top, gw - gh * 0.16, gh, oneName(now)); speed(now, phone ? 50 : (square ? 104 : 128) * U, phone ? 7 : 16 * U, phone ? 7 : 16 * U, e); void P;
      if (!phone) votes.forEach((c, i) => bdg(`P${c.p + 1}`, r.w - 100 * U, 16 * U + i * 92 * U, 84 * U, c.col, e, { zIndex: 9 }));
    },
    card(c, r) {
      const g = c.g, e = el("card", r, "", { background: paper(c.at), borderRadius: px(14 * U) }), pw = r.h * (square ? 0.66 : 0.92), box = el("", R(r.w - pw, 0, pw, r.h), "", { overflow: "hidden", borderRadius: `0 ${px(14 * U)} ${px(14 * U)} 0`, borderLeft: `${px(3 * U)} solid ${K}` }, e); sheet(g, R(0, 0, pw, r.h), paper(c.at), pw / 2, r.h * 0.48, 9 * U, box); man(g, R(0, 0, pw, r.h), { d: r.h * 0.5, top: r.h * 0.1, cut: 3 }, box);
      const d = 62 * U, x = 14 * U, tx = x + d + 13 * U, room = r.w - pw - tx - 10 * U, nm = c.name.toUpperCase(), t = choice(c, room); bdg(`P${c.p + 1}`, x, 12 * U, d, c.col, e); type("", tx, 17 * U, Math.min(28 * U, (room / ems(nm)) * CAP), nm, {}, e); type("", tx, 54 * U, Math.min(fs(21) * CAP, (room / ems(t)) * CAP), t, { letterSpacing: ".01em" }, e);
      if (!square) el("facts", R(x, 86 * U, null, null), `<span>${word(g)}</span><span>${range(g)}</span>`, { fontSize: px(fs(17)) }, e); el("facts", R(x, r.h - 38 * U, null, 28 * U), `<kbd class="on">${c.key}</kbd><span>${c.weight}</span>`, { fontSize: px(fs(17)), gap: ".5em" }, e);
    },
    head(r) { el("strip", r); },
    btn: (cls, r, html, size) => el(`btn ${cls}`, r, html, { fontSize: px(size), borderRadius: px(r.h / 2) }),
    line({ g, i, r }) {
      const e = el("spine", R(0, r.y, W, r.h), "", { background: paper(i), borderBottom: `1.5px solid ${K}` }), box = el("", R(58, 0, 74, r.h - 1.5), "", { overflow: "hidden", borderLeft: `1.5px solid ${K}`, borderRight: `1.5px solid ${K}` }, e); e.dataset.tape = g.id; ringsOn(canvas(R(0, 0, 74, r.h), {}, box), 58, r.y, 74, r.h, K); { const h = HEADS[PIC(g)], im = IMG[PIC(g)], q = 28, k = q / (h.w * im.width); man(g, R(0, 0, 71, r.h), { d: q, top: r.h * 0.5 - (h.cy - h.top) * im.height * k, cut: 2.2 }, box); }
      type("", 10, (r.h - 19) / 2, 19, String(g.lo), {}, e); const n = g.name.toUpperCase(), cap = Math.min(20, ((W - 144 - 74) / ems(n)) * CAP); type("name", 144, (r.h - cap) / 2, cap, n, {}, e); type("", 0, (r.h - 11) / 2, 11, word(g), { left: "", right: "12px", letterSpacing: ".04em" }, e);
    },
    openUp(r) {
      const e = el("open", r, "", { zIndex: 6 }), room = 160, box = el("", R(0, 0, W, room), "", { overflow: "hidden" }, e), fy = eye.y - r.y, q = eye.r, h = HEADS[PIC(now)], k = (q * 2) / (h.w * IMG[PIC(now)].width); e.dataset.tape = now.id; sheet(now, R(0, 0, W, room), paper(at), W / 2, fy, 13, box); man(now, R(0, 0, W, room), { d: q * 2, top: fy - (h.cy - h.top) * IMG[PIC(now)].height * k, step: null, cut: 5 }, box);
      el("strip", R(0, room, W, r.h - room), "", {}, e); const g = canvas(R(0, 0, W, r.h), { zIndex: 7 }, e); wideGrin(g, W / 2, fy - 4, W - 48, 84, oneName(now)); info(R(0, room + 2, W, r.h - 216), { pad: 12, track: false, soft: { color: WHITE } }, e); speed(now, 60, 10, 8, e);
    },
  });
}
void [DPR, NOTES, ROWS, VERSION, clamp, men, para, safe, stage, wide];
