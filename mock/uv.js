// 12 Blacklight: the inside of an outdoor trance party's big tent. Fluorescent thread and cloth on black. Every thread leads to whatever is lit, and pulls it tight.
import { choice, more, CAP, DPR, G, H, HI, IMG, LO, NOTES, R, ROWS, U, VERSION, W, at, canvas, clamp, dice, el, ems, fs, hit, lerp, load, men, menuKeys, mix, now, oneName, para, phone, px, range, rest, rgba, row, safe, square, stage, stepOf, tall, type, votes, wide, word } from "./base.js";
import { pour, threads } from "./field.js";
import { cloth, mandala, nail, shine, star, web } from "./thread.js";
import { ends, screen } from "./screen.js";
import { HEADS, down, figure, info } from "./tapes.js";
export const INK = { green: "#4dff3a", orange: "#ff7a1a", pink: "#ff2bd0", yellow: "#e8ff2a", aqua: "#19f5e1", violet: "#7a3bff" }, NIGHT = "#07020f", DIM = "#a88bff";
/** Every row has inks of its own: the cloth, the second thread, and what the cloth fades to at its corners. */
const INKS = { night: [INK.green, INK.pink, INK.yellow], hardcore: [INK.orange, INK.pink, INK.yellow], versus: [INK.pink, INK.aqua, INK.orange], options: [INK.aqua, "#a45bff", INK.green] };
const CREW = ["uv_red.webp", "uv_teal.webp", "uv_lime.webp", "uv_yellow.webp"], k1 = phone ? 0.5 : U;
/** Ultraviolet haze and a few big dark sails, tied up at the back. */
function dark(sails) {
  const g = canvas(R(0, 0, W, H), { zIndex: 0 }); g.fillStyle = NIGHT; g.fillRect(0, 0, W, H); for (const [x, y, r, a] of [[0.5, -0.1, 0.75, 0.62], [0.05, 0.9, 0.5, 0.32], [0.95, 0.9, 0.5, 0.32]]) { const s = g.createRadialGradient(x * W, y * H, 0, x * W, y * H, r * Math.max(W, H)); s.addColorStop(0, rgba("#4a14d8", a)); s.addColorStop(0.5, rgba("#2a0a80", a * 0.45)); s.addColorStop(1, "rgba(20,4,60,0)"); g.fillStyle = s; g.fillRect(0, 0, W, H); }
  for (const [pts, col] of sails) { g.save(); g.beginPath(); pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], c = pts.reduce((s, v) => [s[0] + v[0] / pts.length, s[1] + v[1] / pts.length], [0, 0]), m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; if (!i) g.moveTo(p[0] * W, p[1] * H); g.quadraticCurveTo(lerp(m[0], c[0], 0.42) * W, lerp(m[1], c[1], 0.42) * H, q[0] * W, q[1] * H); }); g.closePath(); const [a, b] = [pts[0], pts[2]], s = g.createLinearGradient(a[0] * W, a[1] * H, b[0] * W, b[1] * H); s.addColorStop(0, rgba(col, 0.5)); s.addColorStop(0.5, rgba(col, 0.16)); s.addColorStop(1, rgba(col, 0.42)); g.fillStyle = s; g.fill(); g.strokeStyle = rgba(col, 0.75); g.lineWidth = 1.5 * k1; g.stroke(); g.restore(); }
  return g;
}
/** Letters made of thread wound round them: pink outside, then orange, yellow and green towards the middle. */
export function woven(g, text, x, y, cap, { w = null, t = cap * 0.021, gap = t * 0.8, inks = [INK.pink, INK.orange, INK.yellow, INK.green], halo = true, glow = cap * 0.06 } = {}) {
  const wide = w ?? ems(text) * (cap / CAP), p = cap * 0.4, r = R(x - p, y - p, wide + 2 * p, cap + 2 * p), draw = (m) => { m.fillStyle = "#fff"; pour(m, text, x, wide, () => y, () => y + cap, { gap: 0.055 }); }, list = inks.map((c, i) => [-(i + 1) * t - i * gap, -i * (t + gap), c]); if (halo) list.push([t * 2.2, t * 2.2 + t * 0.7, INK.violet]);
  threads(g, r, (m) => { draw(m); }, [[-1e4, t * 2.2, NIGHT]]); threads(g, r, draw, list, { glow, bright: 0.55 }); return wide;
}
/** Folds in a cloth that is pulled at its corners: light and dark streaks running from each corner. Drawn inside the current path's clip. */
function folds(g, x0, y0, x1, y1, a = 0.16) { const d = dice(4), h = y1 - y0, w = x1 - x0; g.save(); for (const [x, y, sx, sy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x1, y1, -1, -1], [x0, y1, 1, -1]]) for (let i = 0; i < 9; i++) { const v = 0.06 + d() * 1.2, l = (0.18 + d() * 0.3) * w, dx = sx * l * Math.cos(v), dy = sy * Math.min(l * Math.sin(v), h * 0.62), q = h * (0.03 + d() * 0.05), s = g.createLinearGradient(x, y, x + dx, y + dy), c = i % 2 ? "255,255,255" : "0,40,20"; s.addColorStop(0, `rgba(${c},${a * 1.6})`); s.addColorStop(1, `rgba(${c},0)`); g.fillStyle = s; g.beginPath(); g.moveTo(x, y); g.lineTo(x + dx, y + dy - q); g.lineTo(x + dx, y + dy + q); g.fill(); } g.restore(); }
/** Fluorescent cloth, pulled tight at four corners, with its edge thread and its glow. */
function lycra(g, [x0, y0, x1, y1], d, e, [A, B, C = B], { glow = 26, edge = 3.2 } = {}) {
  g.save(); g.filter = `blur(${glow * k1 * DPR}px)`; g.globalAlpha = 0.75; cloth(g, x0, y0, x1, y1, d, e); g.fillStyle = A; g.fill(); g.restore();
  g.save(); cloth(g, x0, y0, x1, y1, d, e); const m = [(x0 + x1) / 2, (y0 + y1) / 2], s = g.createRadialGradient(...m, 0, ...m, (x1 - x0) * 0.56); s.addColorStop(0, mix(A, "#ffffff", 0.34)); s.addColorStop(0.5, A); s.addColorStop(1, C); g.fillStyle = s; g.fill(); g.clip(); folds(g, x0, y0, x1, y1); g.restore();
  g.save(); g.lineJoin = "miter"; g.miterLimit = 20; cloth(g, x0, y0, x1, y1, d, e); g.globalCompositeOperation = "lighter"; g.strokeStyle = B; g.filter = `blur(${6 * k1 * DPR}px)`; g.lineWidth = edge * 2.6 * k1; g.stroke(); g.filter = "none"; g.lineWidth = edge * k1; g.stroke(); g.restore();
}
/** The word that is lit: painted on cloth and stretched with it. */
function taut(g, text, b, d, cols, { m = 0.1, wide = 0.045, ink = NIGHT } = {}) {
  const [x0, y0, x1, y1] = b, h = y1 - y0, e = d * 0.55, w = x1 - x0; lycra(g, b, d, e, cols); const X0 = x0 + w * wide + e * 0.5, X1 = x1 - w * wide - e * 0.5, v = (u) => (lerp(X0, X1, u) - x0) / w; g.fillStyle = ink; pour(g, text, X0, X1 - X0, (u) => y0 + d * 4 * v(u) * (1 - v(u)) + h * m, (u) => y1 - d * 4 * v(u) * (1 - v(u)) - h * m, { gap: 0.05 });
}
/** A word that is not lit hangs slack from two nails. */
function slack(q, cx, y, cap, { sag = 0.62 } = {}) {
  const w = ems(q.name, "Anton", 0.05) * (cap / CAP), e = type("slack", cx - w / 2, y, cap, q.name, { letterSpacing: ".05em", zIndex: 6 }), g = canvas(R(cx - w / 2 - cap, y, w + 2 * cap, cap * 2.1), { zIndex: 6 }), y0 = cap * 0.55; g.strokeStyle = INK.violet; g.lineWidth = 2 * k1 * (phone ? 1.3 : 1); g.beginPath(); g.moveTo(cap * 0.35, y0); g.quadraticCurveTo(w / 2 + cap, y0 + cap * sag * 3.1, w + cap * 1.65, y0); g.stroke(); nail(g, cap * 0.35, y0, 2.2 * k1, INK.violet); nail(g, w + cap * 1.65, y0, 2.2 * k1, INK.violet); hit(q.id, R(cx - w / 2 - cap, y - cap * 0.5, w + 2 * cap, cap * 2)); return e;
}
export async function menu() { await load(CREW); tall ? menuUp() : menuFlat(); }
const member = (i, x, y, w, css = {}) => el("", R(x, y, w, w * 1.25), "", { background: `url(a/${CREW[i]}) 0 0 / 100% 100%`, zIndex: 3, ...css });
const TENT = [[[[-0.04, -0.06], [0.42, -0.04], [0.3, 0.36], [0.02, 0.5]], "#3a12b8"], [[[1.04, -0.06], [0.58, -0.04], [0.7, 0.36], [0.98, 0.5]], "#3a12b8"], [[[0.2, 1.05], [0.8, 1.05], [0.66, 0.6], [0.34, 0.6]], "#2a0a80"]];
/** The four rows down the middle: the lit one stretched to the corners of the screen, the others slack. `long`: how wide the longest word is stretched. */
function column({ cx, top, long, h, cap, pitch, d, nails = [[0, 0], [W, 0], [W, H], [0, H]], gap = pitch * 0.34 }) {
  const w = long * { night: 1, hardcore: 0.86, versus: 0.72, options: 0.78 }[row.id], A = INKS[row.id], under = canvas(R(0, 0, W, H), { zIndex: 1 }), over = canvas(R(0, 0, W, H), { zIndex: 5 }), k = ROWS.indexOf(row), y = top + k * pitch, b = [cx - w / 2, y, cx + w / 2, y + h];
  star(under, b, nails, phone ? 20 : 30, A, { t: phone ? 1.2 : 1.9 * U, a: phone ? 0.6 : 0.62, glow: phone ? 5 : 9 * U });
  for (const [a, z] of [[top, y], [y + h + gap, top + 3 * pitch + h + gap]]) if (z - a > 2) { const m = (a + z) / 2, q = (z - a) / 2 + pitch * 0.6; under.save(); under.translate(cx, m); under.scale(cap * 8.7, q * 1.25); const s = under.createRadialGradient(0, 0, 0, 0, 0, 1); s.addColorStop(0, "rgba(9,3,24,.93)"); s.addColorStop(0.55, "rgba(9,3,24,.8)"); s.addColorStop(1, "rgba(9,3,24,0)"); under.fillStyle = s; under.fillRect(-1, -1, 2, 2); under.restore(); }
  ROWS.forEach((q, i) => { if (q !== row) slack(q, cx, (i < k ? top + i * pitch : top + h + gap + (i - 1) * pitch) + (pitch - cap) / 2 - cap * 0.17, cap); }); taut(over, row.name, b, d, A); for (const [i, j] of [[0, 1], [2, 1], [2, 3], [0, 3]]) nail(over, b[i], b[j], phone ? 2 : 4 * U); hit(row.id, R(b[0], b[1], w, h));
}
/** The bottom of the screen, dark enough to read on. */
function ground(h, solid = 0.62) { const g = canvas(R(0, H - h, W, h), { zIndex: 4 }), s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, "rgba(7,2,15,0)"); s.addColorStop(solid, "rgba(7,2,15,.9)"); s.addColorStop(1, NIGHT); g.fillStyle = s; g.fillRect(0, 0, W, h); }
function menuFlat() {
  dark(TENT); const cx = W / 2; if (phone) {
    column({ cx, top: 66, long: 372, h: 100, cap: 18, pitch: 44, d: 20 }); const cw = 236, x = [-22, 112, W - 112 - cw, W - cw + 22]; [0, 1, 2, 3].forEach((i) => member(i, x[i], H - cw * 1.25 * [0.98, 0.84, 0.86, 0.96][i], cw, { zIndex: [3, 2, 2, 3][i] })); woven(canvas(R(0, 0, W, 90), { zIndex: 4 }), "BUFF SQUAD", cx - 150, 11, 44, { w: 300, t: 1.7, gap: 1.2, inks: [INK.pink, INK.orange, INK.yellow] }); ground(110, 0.5);
    para("soft mid", R(cx - 230, H - 62, 460, 40), `${row.tag ? `<b class="tag">${row.tag}</b>` : ""}${row.short}`, 15, { zIndex: 7 }); el("soft", { x: null, y: H - 22, w: null, h: null }, VERSION, { right: px(safe.r), fontSize: "12px", zIndex: 7 }); return;
  }
  column({ cx, top: 262 * U, long: 1000 * U, h: 268 * U, cap: 46 * U, pitch: 100 * U, d: 58 * U }); const cw = 590 * U, x = [cx - 1075 * U, cx - 735 * U, cx + 735 * U - cw, cx + 1075 * U - cw]; [0, 1, 2, 3].forEach((i) => member(i, square ? [-0.2 * cw, 0.12 * cw, W - cw * 1.12, W - 0.8 * cw][i] : x[i], H - cw * 1.25 * [0.98, 0.84, 0.88, 0.96][i], cw, { zIndex: [3, 2, 2, 3][i] }));
  const tw = 860 * U; woven(canvas(R(0, 0, W, 300 * U), { zIndex: 4 }), "BUFF SQUAD", cx - tw / 2, 44 * U, 150 * U, { w: tw }); ground(260 * U);
  para("soft mid", R(cx - 470 * U, H - 146 * U, 940 * U, 74 * U), `${row.tag ? `<b class="tag">${row.tag}</b>` : ""}${row.line}`, 24 * U, { zIndex: 7 }); el("keys soft", { x: 56 * U, y: H - 56 * U, w: null, h: 34 * U }, menuKeys("up"), { fontSize: px(fs(19)), zIndex: 7 }); el("soft", { x: null, y: H - 48 * U, w: null, h: null }, VERSION, { right: px(56 * U), fontSize: px(fs(17)), zIndex: 7 });
}
function menuUp() {
  dark([[[[-0.1, -0.03], [1.1, -0.03], [0.9, 0.2], [0.1, 0.2]], "#3a12b8"], [[[-0.1, 0.4], [0.3, 0.55], [0.2, 0.8], [-0.1, 0.9]], "#2a0a80"], [[[1.1, 0.4], [0.7, 0.55], [0.8, 0.8], [1.1, 0.9]], "#2a0a80"]]); const cx = W / 2; el("mid soft", R(4, 9, W - 8, 18), NOTES, { fontSize: "12px", whiteSpace: "nowrap", zIndex: 6 });
  woven(canvas(R(0, 30, W, 130), { zIndex: 4 }), "BUFF SQUAD", 27, 26, 74, { w: W - 54, t: 2.4, gap: 1.7 }); column({ cx, top: 152, long: 350, h: 116, cap: 24, pitch: 54, d: 22, nails: [[0, 34], [W, 34], [W, 706], [0, 706]] });
  const cw = 208; [[0, -46, 0.93], [3, W - cw + 46, 0.93], [1, 36, 0.8], [2, W - cw - 36, 0.8]].forEach(([i, x, u], k) => member(i, x, 704 - cw * 1.25 * u, cw, { zIndex: k < 2 ? 2 : 3 })); const g = canvas(R(0, 600, W, H - 600), { zIndex: 4 }), s = g.createLinearGradient(0, 0, 0, 130); s.addColorStop(0, "rgba(7,2,15,0)"); s.addColorStop(0.8, "rgba(7,2,15,.94)"); s.addColorStop(1, NIGHT); g.fillStyle = s; g.fillRect(0, 0, W, H - 600);
  para("soft mid", R(18, 716, W - 36, 66), `${row.tag ? `<b class="tag">${row.tag}</b>` : ""}${row.short}`, 17, { zIndex: 6 }); el("mid soft", R(0, H - safe.b - 17, W, 16), VERSION, { fontSize: "12px", zIndex: 6 });
}

// ---- the genre select: a line of cloths hung from the open one, like a bridge from its tower
const PIC = (g) => `uv_${g.id}.webp`, I = INK;
/** Three inks a genre: the cloth, the second thread, and what the cloth fades to. */
const TWO = { "glitch-psydub": [I.green, I.aqua, I.yellow], house: [I.pink, I.yellow, "#ff7ad9"], krushfunk: [I.orange, I.yellow, I.yellow], "world-montagem": ["#ffc21a", I.pink, I.orange], "uk-garage": [I.aqua, "#a45bff", I.green], phonk: [I.yellow, I.green, I.green], synthwave: [I.pink, I.orange, I.orange], techno: ["#5cc8ff", "#a45bff", I.aqua], psytrance: [I.orange, I.green, I.pink], dubstep: [I.green, "#a45bff", I.aqua], purplesound: ["#c45bff", I.aqua, I.pink], "uk-grime": ["#7fe9ff", "#5b7bff", "#5cc8ff"], "tech-house": ["#ff8a1a", I.aqua, I.yellow], jungle: [I.yellow, I.green, "#ffc21a"], "dnb-gabber": ["#ff4258", I.yellow, I.orange] };
const two = (g) => TWO[g.id];
/** The fighter in front of the genre's string figure: one petal more for every harder record. */
function shrine(g0, r, { d, top, cx = r.w / 2, ring = 2.3, a = 0.42, n = 120 } = {}, parent) { const [A, B] = two(g0), g = canvas(R(0, 0, r.w, r.h), {}, parent), i = G.indexOf(g0), q = (d * ring) / 2, y = top + d * 0.62; mandala(g, cx, y, q, i + 1, [A, B], { n, t: phone ? 0.7 : 1.1 * U, a, rim: d > 60 * U }); return figure(PIC(g0), r, { head: d, top, cx, cut: true }, parent); }
const glowText = (c) => ({ color: c, textShadow: `0 0 ${px(phone ? 7 : 14 * U)} ${rgba(c, 0.55)}` });
/** A cloth with a dark face: a tape that isn't open, or a player's card. */
function panel(r, { d = 8 * U, e = 3 * U, line, t = 2 * U, face = ["#1d0a4a", "#0b0320"], z, nails = true, col = line } = {}, parent) {
  const m = 10 * k1, g = canvas(R(r.x - m, r.y - m, r.w + 2 * m, r.h + 2 * m), z ? { zIndex: z } : {}, parent); g.translate(m, m); const s = g.createLinearGradient(0, 0, 0, r.h); s.addColorStop(0, face[0]); s.addColorStop(1, face[1]); cloth(g, 0, 0, r.w, r.h, d, e); g.fillStyle = s; g.fill(); g.save(); g.shadowColor = col; g.shadowBlur = 9 * k1 * DPR; g.strokeStyle = line; g.lineWidth = t; g.lineJoin = "round"; g.stroke(); g.restore(); if (nails) for (const [x, y] of [[0, 0], [r.w, 0], [r.w, r.h], [0, r.h]]) nail(g, x, y, (phone ? 1.1 : 2.4 * U), col); return g;
}
const clip = (r, d, e) => { const n = 8, out = []; const q = (a, b, c, t) => (1 - t) ** 2 * a + 2 * t * (1 - t) * b + t * t * c; for (let i = 0; i <= n; i++) out.push([(i / n) * r.w, q(0, 2 * d, 0, i / n)]); for (let i = 0; i <= n; i++) out.push([r.w - q(0, 2 * e, 0, i / n), (i / n) * r.h]); for (let i = n; i >= 0; i--) out.push([(i / n) * r.w, r.h - q(0, 2 * d, 0, i / n)]); for (let i = n; i >= 0; i--) out.push([q(0, 2 * e, 0, i / n), (i / n) * r.h]); return `polygon(${out.map(([x, y]) => `${px(x)} ${px(y)}`).join(",")})`; };
export async function genre() {
  await load(G.map(PIC)); const A = two(now), TOP = phone ? 0 : 30 * U, tight = { d: phone ? 9 : 20 * U, e: phone ? 4 : 9 * U };
  await screen({
    plan: { y0: 176, rise: 52, gap: 9 }, up: { openH: 286 + more(15, 26) }, lift: 16, flagUp: 34,
    pip: (v, d) => `<svg width="${px(d)}" height="${px(d)}" viewBox="0 0 20 20" style="display:block"><path d="M1 1Q10 5 19 1Q15 10 19 19Q10 15 1 19Q5 10 1 1Z" fill="${v ? v.col : "none"}" stroke="${v ? v.col : DIM}" stroke-width="1.6"/></svg>`,
    wall(P) {
      dark(tall ? [] : [[[[-0.04, -0.06], [0.5, -0.04], [0.4, 0.3], [0.02, 0.5]], "#3a12b8"], [[[1.04, -0.06], [0.5, -0.04], [0.6, 0.3], [0.98, 0.5]], "#3a12b8"]]); const b = P.big, g = canvas(R(0, 0, W, H), { zIndex: 1 }), lit = [b.x, b.y, b.x + b.w, b.y + b.h];
      if (tall) { star(g, lit, [[-W * 0.5, P.head], [W * 1.5, P.head], [W * 1.5, H], [-W * 0.5, H]], 18, A, { t: 1, a: 0.4, glow: 4 }); return; }
      // every closed cloth hangs from the tower: lower the further away it is
      for (const t of P.tapes) { const far = Math.abs(t.i - at) / (G.length - 1), dy = (phone ? 9 : 30 * U) * (1 - (1 - far) ** 2); t.r.y += dy; t.r.h -= dy; }
      star(g, lit, [[0, phone ? 40 : 0], [W, phone ? 40 : 0], [W, H], [0, H]], phone ? 18 : 28, A, { t: phone ? 1 : 1.6 * U, a: 0.5, glow: phone ? 4 : 8 * U }); shine(g, (p) => { p.globalCompositeOperation = "lighter"; for (const t of P.tapes) { const left = t.i < at, x = left ? b.x : b.x + b.w, ty = t.r.y - (t.here.length ? 16 * U : 0), [c] = two(t.g); for (const u of [0, 1]) { p.strokeStyle = rgba(c, 0.85); p.lineWidth = phone ? 1 : 2 * U; p.beginPath(); p.moveTo(t.r.x + u * t.r.w, ty); p.lineTo(x, b.y); p.stroke(); } } }, { glow: phone ? 3 : 6 * U }); void TOP;
    },
    title(t, x, y, cap) { const g = canvas(R(0, y - cap * 0.5, x + ems(t) * (cap / CAP) * 1.12 + cap, cap * 2), { zIndex: 4 }); woven(g, t, x + cap * 0.1, cap * 0.5, cap * 0.94, { t: cap * 0.045, gap: 0, inks: [INK.pink, INK.yellow, INK.yellow, INK.yellow, INK.yellow], glow: cap * 0.09, w: ems(t) * (cap / CAP) * 1.06 }); },
    spine({ g, i, r, here }) {
      const [a] = two(g), who = here[0], d = phone ? 3 : 7 * U, e = phone ? 1.5 : 4 * U; panel(r, { d, e, line: who ? who.col : rgba(a, 0.8), col: who ? who.col : a, t: who ? 6 * U : phone ? 1.1 : 2 * U, z: 2 }); const box = el("", r, "", { clipPath: clip(r, d, e), zIndex: 3 }); box.dataset.tape = g.id;
      const hd = phone ? 24 : 62 * U, nameH = r.h * (phone ? 0.48 : 0.43), ph = r.h - hd - nameH, pic = el("", R(0, hd, r.w, ph), "", { overflow: "hidden", maskImage: "linear-gradient(#000 78%, transparent)" }, box); shrine(g, R(0, 0, r.w, ph), { d: r.w * (phone ? 0.62 : 0.6), top: phone ? 9 : 22 * U, ring: 2.1, a: 0.5, n: 90 }, pic);
      const cap = Math.min(phone ? 14 : 33 * U, ((r.w * 0.76) / ems("168")) * CAP); type("", 0, (hd - cap) / 2 + (phone ? 1 : 5 * U), cap, String(g.lo), { width: px(r.w), textAlign: "center", ...glowText(a) }, box); down("name", g, R(0, r.h - nameH, r.w, nameH - (phone ? 6 : 16 * U)), glowText(a), box, { k: 0.98, two: 0.405 }); void i;
    },
    scale(r, P) {
      // one long thread, plucked at the tempo that is open
      const [x0, x1] = ends(P, { css: { color: DIM } }), a = x0 + 34 * U, b = x1 - 34 * U, X = (v) => lerp(a, b, (v - LO) / (HI - LO)), g = canvas(R(0, r.y - 6 * U, W, r.h + 12 * U), { zIndex: 7 }), y = r.h / 2 + 17 * U, x = X(now.lo); shine(g, (p) => { p.globalCompositeOperation = "lighter"; for (let k = 0; k < 6; k++) { p.strokeStyle = rgba(k ? A[1] : A[0], k ? 0.7 - k * 0.1 : 1); p.lineWidth = (k ? 1.4 : 3) * U; p.beginPath(); p.moveTo(a, y); p.lineTo(x, y - (30 - k * 6) * U); p.lineTo(b, y); p.stroke(); } }, { glow: 5 * U }); const seen = new Set(); for (const t of G) if (!seen.has(t.lo) && seen.add(t.lo)) nail(g, X(t.lo), t.lo === now.lo ? y - 30 * U : y, (t.lo === now.lo ? 5.5 : 3) * U, t.lo === now.lo ? A[0] : INK.violet);
    },
    open(r, P) {
      const { d, e } = tight, low = phone ? 144 + more(14, 30) : ((square ? 228 : 208) + more(16, 44)) * U, nh = phone ? 74 : 150 * U, room = r.h - low; panel(r, { d: d * 0.6, e: e * 0.7, line: A[0], t: phone ? 1.8 : 4 * U, z: 5, face: ["#2a0a6e", "#0b0320"] }); const box = el("", r, "", { clipPath: clip(r, d * 0.6, e * 0.7), zIndex: 6 }); box.dataset.tape = now.id;
      const pic = el("", R(0, 0, r.w, room + (phone ? 14 : 30 * U)), "", { overflow: "hidden", maskImage: "linear-gradient(#000 82%, transparent)" }, box); shrine(now, R(0, 0, r.w, room + (phone ? 14 : 30 * U)), { d: phone ? 64 : 148 * U, top: phone ? 24 : 52 * U, ring: phone ? 2.9 : 2.75, a: 0.6, n: 200 }, pic);
      el("", R(0, room - nh * 0.3, r.w, low + nh * 0.3), "", { background: "linear-gradient(transparent, rgba(11,3,32,.9) 26%)" }, box); info(R(phone ? 4 : 14 * U, room + (phone ? 18 : 39 * U), r.w - (phone ? 8 : 28 * U), low - (phone ? 22 : 51 * U)), { pad: phone ? 10 : 22 * U, buttons: phone ? 46 : 0, soft: { color: "#efe6ff" } }, box);
      const cap = phone ? 32 : 76 * U; type("", phone ? 16 : 34 * U, phone ? 16 : 36 * U, cap, String(now.lo), glowText(A[0]), box); type("", phone ? 17 : 36 * U, (phone ? 16 : 36 * U) + cap + (phone ? 6 : 12 * U), phone ? 9 : 18 * U, "BPM", { letterSpacing: ".14em", ...glowText(A[0]) }, box);
      const over = Math.min(phone ? 8 : 22 * U, r.x - (phone ? 2 : 8 * U), W - r.x - r.w - (phone ? 2 : 8 * U)), b = [r.x - over, r.y + room - nh * 0.62, r.x + r.w + over, r.y + room + nh * 0.38], g = canvas(R(0, 0, W, H), { zIndex: 8, pointerEvents: "none" }); taut(g, oneName(now), b, phone ? 13 : 27 * U, A, { m: 0.11, wide: 0.035 }); for (const [i, j] of [[0, 1], [2, 1], [2, 3], [0, 3]]) nail(g, b[i], b[j], phone ? 1.8 : 4 * U); if (!phone) votes.forEach((c, i) => bead(c, r.x + r.w - 108 * U, r.y + 34 * U + i * 88 * U, 70 * U, 9)); void P;
    },
    card(c, r) {
      const g = c.g, [a] = two(g), d = 9 * U, e = 6 * U; panel(r, { d, e, line: c.col, t: 3.5 * U, z: 2 }); const box = el("", r, "", { clipPath: clip(r, d, e), zIndex: 3 }), pw = r.h * (square ? 0.7 : 0.98); shrine(g, R(0, 0, pw, r.h), { d: r.h * 0.36, top: r.h * 0.17, ring: 2.5, a: 0.5 }, el("", R(r.w - pw, 0, pw, r.h), "", {}, box));
      const q = 58 * U, x = 24 * U, tx = x + q + 14 * U, room = r.w - pw * 0.86 - tx, nm = c.name.toUpperCase(), t = choice(c, room); bead(c, x, 26 * U, q, 4, box); type("", tx, 29 * U, Math.min(27 * U, (room / ems(nm)) * CAP), nm, { color: "#fff" }, box); type("", tx, 65 * U, Math.min(fs(21) * CAP, (room / ems(t)) * CAP), t, glowText(a), box);
      if (!square) el("facts soft", R(x, 98 * U, null, null), `<span>${word(g)}</span><span>${range(g)}</span>`, { fontSize: px(fs(17)) }, box); el("facts soft", R(x, r.h - 50 * U, null, 28 * U), `<kbd>${c.key}</kbd><span>${c.weight}</span>`, { fontSize: px(fs(17)), gap: ".5em" }, box);
    },
    head(r) { el("", r, "", { background: "linear-gradient(rgba(7,2,15,.92), rgba(7,2,15,.55))", zIndex: 2 }); },
    btn(cls, r, html, size) { const go = cls === "go", e = el(`btn ${cls}`, r, html, { fontSize: px(size), zIndex: 10, background: "none", color: go ? NIGHT : "#efe6ff" }), g = canvas(R(0, 0, r.w, r.h), { zIndex: -1 }, e); if (go) { cloth(g, 0, 0, r.w, r.h, 3, 4); g.fillStyle = A[0]; g.fill(); } else { cloth(g, 1, 1, r.w - 1, r.h - 1, 2.5, 3); g.fillStyle = "#1d0a4a"; g.fill(); g.strokeStyle = DIM; g.lineWidth = 1.5; g.stroke(); } return e; },
    line({ g, i, r }) {
      const [a] = two(g), e = el("", r, "", { zIndex: 3, background: i % 2 ? "rgba(29,10,74,.86)" : "rgba(17,5,46,.86)", borderBottom: `1.5px solid ${rgba(a, 0.8)}` }); e.dataset.tape = g.id; const box = el("", R(56, 0, 78, r.h - 1.5), "", { overflow: "hidden" }, e); shrine(g, R(0, 0, 78, r.h), { d: 21, top: 5, ring: 3.2, a: 0.6, n: 70 }, box); type("", 12, (r.h - 19) / 2, 19, String(g.lo), glowText(a), e); const n = g.name.toUpperCase(), cap = Math.min(19, ((W - 146 - 74) / ems(n)) * CAP); type("name", 146, (r.h - cap) / 2, cap, n, glowText(a), e); type("", 0, (r.h - 11) / 2, 11, word(g), { left: "", right: "12px", letterSpacing: ".04em", color: "#cbb8ff" }, e);
    },
    openUp(r) {
      const room = 158, e = el("", r, "", { zIndex: 5, background: "linear-gradient(#2a0a6e, #0b0320 62%)", overflow: "hidden" }); e.dataset.tape = now.id; const pic = el("", R(0, 0, W, room + 12), "", { overflow: "hidden" }, e); shrine(now, R(0, 0, W, room + 12), { d: 62, top: 14, ring: 3.1, a: 0.6, n: 200 }, pic); el("", R(0, 96, W, r.h - 96), "", { background: "linear-gradient(transparent, #0b0320 34%)" }, e);
      type("", 14, 14, 34, String(now.lo), glowText(A[0]), e); type("", 15, 55, 9.4, "BPM", { letterSpacing: ".14em", ...glowText(A[0]) }, e); info(R(0, room + 9, W, r.h - 221), { pad: 12, track: false, soft: { color: "#efe6ff" } }, e); const g = canvas(R(0, r.y, W, r.h), { zIndex: 8, pointerEvents: "none" }), b = [12, 88, W - 12, 164]; taut(g, oneName(now), b, 13, A, { m: 0.11, wide: 0.03 }); for (const [i, j] of [[0, 1], [2, 1], [2, 3], [0, 3]]) nail(g, b[i], b[j], 1.8);
    },
  });
}
/** Which player: a bead in their colour. */
const bead = (c, x, y, d, z, parent) => el("anton", R(x, y, d, d), `P${c.p + 1}`, { display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", background: c.col, color: NIGHT, fontSize: px(d * 0.44), lineHeight: 1, zIndex: z, boxShadow: `0 0 ${px(d * 0.3)} ${rgba(c.col, 0.6)}` }, parent);
void [G, HI, IMG, LO, NOTES, at, clamp, dice, men, now, oneName, range, rest, safe, square, stage, stepOf, votes, wide, word, mandala, web, ends, screen, HEADS, down, figure, info];
