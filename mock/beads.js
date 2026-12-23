// Kandi: pony beads, letter cubes and the elastic they hang on, drawn as a flash photo sees them.
import { clamp, dice, lerp, mix, rgba } from "./base.js";
import { glyph } from "./glyph.js";
export const NEON = { pink: "#ff2f9e", yellow: "#ffe41a", green: "#35f25a", blue: "#1fb4ff", orange: "#ff8412", purple: "#a24dff", white: "#ffffff", red: "#ff2b2b", black: "#1d1a22", aqua: "#3ff0e0" };
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
/** A pony bead, its hole along x: `w` along the string, `h` across it. */
export function pony(g, x, y, w, h, hex, rot = 0, dim = 0) {
  const c = dim ? mix(hex, "#08040f", dim) : hex; g.save(); g.translate(x, y); g.rotate(rot); const r = Math.min(w, h) * 0.42, v = g.createLinearGradient(0, -h / 2, 0, h / 2);
  v.addColorStop(0, mix(c, "#ffffff", 0.35)); v.addColorStop(0.2, mix(c, "#ffffff", 0.12)); v.addColorStop(0.55, c); v.addColorStop(0.86, mix(c, "#1a0030", 0.42)); v.addColorStop(1, mix(c, "#1a0030", 0.18)); rr(g, -w / 2, -h / 2, w, h, r); g.fillStyle = v; g.fill();
  const s = g.createLinearGradient(-w / 2, 0, w / 2, 0); s.addColorStop(0, rgba("#1a0030", 0.42)); s.addColorStop(0.2, rgba("#1a0030", 0)); s.addColorStop(0.8, rgba("#1a0030", 0)); s.addColorStop(1, rgba("#1a0030", 0.48)); g.fillStyle = s; g.fill();
  g.globalAlpha = 1 - dim; g.fillStyle = "rgba(255,255,255,.92)"; g.beginPath(); g.ellipse(-w * 0.04, -h * 0.27, w * 0.25, h * 0.085, 0, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,.28)"; g.beginPath(); g.ellipse(0, h * 0.33, w * 0.26, h * 0.05, 0, 0, 7); g.fill(); g.restore();
}
/** A letter cube. */
export function cube(g, x, y, s, ch, { rot = 0, plastic = "#ffffff", ink = "#14101c", dim = 0, glow = null } = {}) {
  g.save(); g.translate(x, y); g.rotate(rot); const c = dim ? mix(plastic, "#08040f", dim) : plastic, v = g.createLinearGradient(-s * 0.2, -s / 2, s * 0.2, s / 2);
  v.addColorStop(0, mix(c, "#ffffff", 0.8)); v.addColorStop(0.5, c); v.addColorStop(1, mix(c, "#3a2a5a", 0.34)); if (glow) { g.shadowColor = glow; g.shadowBlur = s * 0.55 * (g.getTransform().a ? 1 : 1); } rr(g, -s / 2, -s / 2, s, s, s * 0.2); g.fillStyle = v; g.fill(); g.shadowBlur = 0; g.shadowColor = "transparent";
  // the front face, a little raised, and the hole's shadow at both ends
  rr(g, -s * 0.425, -s * 0.43, s * 0.85, s * 0.85, s * 0.15); const f = g.createLinearGradient(0, -s / 2, 0, s / 2); f.addColorStop(0, mix(c, "#ffffff", 0.9)); f.addColorStop(1, mix(c, "#5a4a7a", 0.1)); g.fillStyle = f; g.fill(); g.lineWidth = Math.max(0.5, s * 0.014); g.strokeStyle = rgba("#2a1a4a", 0.22); g.stroke();
  const l = glyph(ch), cap = s * 0.6, w = (l.x1 - l.x0) * cap, k = Math.min(1, (s * 0.72) / w); g.save(); g.translate(-((l.x0 + l.x1) / 2) * cap * k, cap / 2); g.scale(cap * k, cap); g.fillStyle = dim ? mix(ink, "#08040f", dim * 0.5) : ink; g.fill(l.path); g.lineWidth = 0.035; g.strokeStyle = g.fillStyle; g.lineJoin = "round"; g.stroke(l.path); g.restore();
  g.globalAlpha = 0.9 - dim; g.fillStyle = "#fff"; g.beginPath(); g.ellipse(-s * 0.2, -s * 0.39, s * 0.15, s * 0.022, 0, 0, 7); g.fill(); g.restore();
}
/** A plastic star or heart, for the gaps between words. */
export function charm(g, x, y, s, kind, hex, rot = 0, dim = 0) {
  const c = dim ? mix(hex, "#08040f", dim) : hex; g.save(); g.translate(x, y); g.rotate(rot); g.beginPath();
  if (kind === "star") for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2, r = (i % 2 ? 0.27 : 0.56) * s; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  else { const k = s * 0.5; g.moveTo(0, k * 0.95); g.bezierCurveTo(-k * 1.75, -k * 0.25, -k * 0.85, -k * 1.35, 0, -k * 0.5); g.bezierCurveTo(k * 0.85, -k * 1.35, k * 1.75, -k * 0.25, 0, k * 0.95); }
  g.closePath(); g.lineJoin = "round"; g.lineWidth = s * 0.13; const v = g.createLinearGradient(0, -s / 2, 0, s / 2); v.addColorStop(0, mix(c, "#ffffff", 0.4)); v.addColorStop(0.55, c); v.addColorStop(1, mix(c, "#1a0030", 0.35)); g.strokeStyle = g.fillStyle = v; g.stroke(); g.fill(); g.globalAlpha = 0.85 - dim; g.fillStyle = "#fff"; g.beginPath(); g.ellipse(-s * 0.1, -s * 0.24, s * 0.12, s * 0.045, -0.5, 0, 7); g.fill(); g.restore();
}
/** The beads of a string, in order: { k: "cube"|"pony"|"charm", s: how long it is on the string }. */
export function strung(text, cap, { space = null, pw = 0.5 } = {}) { return [...text].map((c) => (c === " " ? { k: "charm", s: cap * 0.86, kind: space ?? "star" } : c === "-" ? { k: "pony", s: cap * pw, dash: true } : { k: "cube", s: cap * 1.02, ch: c })); }
/** Hangs a string of beads across from x0 to x1, its middle `sag` lower than its ends. The word sits in the middle. Returns the word's box. */
export function hang(g, text, { x0, x1, y, sag, cap, colours, seed = 1, plastic = "#ffffff", ink = "#14101c", dim = 0, glow = null, at = 0.5, shade = 1, space, charmC = "#ffe41a", bead = 0.82 } = {}) {
  const roll = dice(seed), word = strung(text, cap, { space }), len = word.reduce((s, b) => s + b.s, 0), mid = lerp(x0, x1, at), ph = cap * bead, pw = ph * 0.66, list = []; let x = mid - len / 2; const from = x;
  const yAt = (u) => { const t = (u - x0) / (x1 - x0); return y + sag * 4 * t * (1 - t); }, turn = (u) => Math.atan((sag * 4 * (1 - (2 * (u - x0)) / (x1 - x0))) / (x1 - x0));
  for (const b of word) { list.push({ ...b, x: x + b.s / 2, r: (roll() - 0.5) * 0.11 }); x += b.s; } const to = x; let i = 0;
  for (let a = from - pw / 2 - 1; a > x0 - pw; a -= pw) list.push({ k: "pony", s: pw, x: a, c: colours[i++ % colours.length], r: (roll() - 0.5) * 0.08 }); i = 0; for (let a = to + pw / 2 + 1; a < x1 + pw; a += pw) list.push({ k: "pony", s: pw, x: a, c: colours[i++ % colours.length], r: (roll() - 0.5) * 0.08 });
  // the shadow on what is behind, then the elastic, then the beads
  const all = new Path2D(); for (const b of list) { const one = new Path2D(), h = b.k === "pony" ? ph : cap; one.roundRect(-b.s / 2, -h / 2, b.s, h, h * 0.25); const t = turn(b.x); all.addPath(one, new DOMMatrix([Math.cos(t), Math.sin(t), -Math.sin(t), Math.cos(t), b.x + cap * 0.07, yAt(b.x) + cap * 0.17])); }
  g.save(); g.fillStyle = `rgba(6,0,16,${0.62 * shade})`; g.filter = `blur(${Math.max(1, cap * 0.085)}px)`; g.fill(all); g.restore();
  g.save(); g.strokeStyle = "rgba(255,255,255,.7)"; g.lineWidth = Math.max(1, cap * 0.035); g.beginPath(); for (let u = x0; u <= x1; u += 12) g.lineTo(u, yAt(u)); g.stroke(); g.restore();
  for (const b of list) { const yy = yAt(b.x), r = turn(b.x) + b.r; if (b.k === "pony") pony(g, b.x, yy, b.s * 0.985, ph, b.dash ? charmC : b.c, turn(b.x) + b.r * 0.5, dim); else if (b.k === "charm") charm(g, b.x, yy, cap * 0.78, b.kind, charmC, r, dim); else cube(g, b.x, yy, cap, b.ch, { rot: r, plastic, ink, dim, glow }); }
  return { x: from, y: yAt(mid) - cap / 2, w: len, h: cap };
}
const PIX = { B: ["1110", "1001", "1110", "1001", "1110"], U: ["1001", "1001", "1001", "1001", "0110"], F: ["1111", "1000", "1110", "1000", "1000"], S: ["0111", "1000", "0110", "0001", "1110"], Q: ["01110", "10001", "10101", "10010", "01101"], A: ["0110", "1001", "1111", "1001", "1001"], D: ["1110", "1001", "1001", "1001", "1110"], " ": ["00", "00", "00", "00", "00"] };
/** A wide cuff woven from pony beads with words in it, one line or two. The beads stand upright, their holes across. */
export function cuff(g, text, { x, y, w, bead, ground = "#1d1a22", faces = [NEON.pink, NEON.yellow, NEON.green, NEON.blue, NEON.orange], edge = ["#ffe41a", "#ff2f9e"], seed = 3, dim = 0 } = {}) {
  const lines = [text].flat(), cols = Math.round(w / bead), bw = w / cols, bh = bw * 0.98, roll = dice(seed), grid = []; let letter = 0;
  const blank = () => Array(cols).fill(ground), zig = (k) => Array.from({ length: cols }, (_, c) => edge[(c + k) % 2]); grid.push(zig(0), blank());
  for (const l of lines) { const rows = [...Array(5)].map(blank), wide = [...l].reduce((s, c) => s + PIX[c][0].length + 1, -1); let c0 = Math.round((cols - wide) / 2); for (const ch of l) { const f = ch === " " ? null : faces[letter++ % faces.length]; PIX[ch].forEach((bits, r) => [...bits].forEach((v, i) => { if (v === "1") rows[r][c0 + i] = f; })); c0 += PIX[ch][0].length + 1; } grid.push(...rows, blank()); }
  grid.push(zig(1)); const tallH = grid.length * bh;
  g.save(); g.shadowColor = "rgba(6,0,16,.7)"; g.shadowBlur = bw * 1.2; g.shadowOffsetY = bw * 0.5; g.fillStyle = "#12040f"; g.fillRect(x, y + bh * 0.2, w, tallH - bh * 0.4); g.restore();
  grid.forEach((r, j) => r.forEach((col, c) => pony(g, x + (c + 0.5) * bw + (roll() - 0.5) * bw * 0.05, y + (j + 0.5) * bh + (roll() - 0.5) * bh * 0.05, bw * 0.98, bh * 0.99, col, (roll() - 0.5) * 0.05, dim))); return { h: tallH, bw };
}
/** Names down a tape: letter cubes one under the other, a column for each word. */
export function stack(g, words, r, { most = 40, two = 0.415, one = 0.6, seed = 5, colour = "#ff2f9e", plastic = "#ffffff" } = {}) {
  words = words.map((l) => l.replace(" /", "/")); const roll = dice(seed), n = words.length, s = Math.min(most, r.w * (n > 1 ? two : one), ...words.map((l) => r.h / (l.length + (l.length < 9 ? 0.9 : 0.5)))), gap = n > 1 ? s * 0.1 : 0;
  words.forEach((l, i) => {
    const x = r.x + r.w / 2 + (i - (n - 1) / 2) * (s + gap), len = l.length * s * 1.015, y0 = r.y + (r.h - len) / 2, end = s * 0.32; g.save(); g.shadowColor = "rgba(20,0,20,.6)"; g.shadowBlur = s * 0.2 * g.getTransform().a; g.shadowOffsetY = s * 0.1 * g.getTransform().a; g.fillStyle = "#2a0820"; g.fillRect(x - s * 0.4, y0, s * 0.8, len); g.restore();
    for (const yy of [y0 - end * 0.55, y0 + len + end * 0.45]) { g.save(); g.translate(x, yy); g.rotate(Math.PI / 2); pony(g, 0, 0, end, s * 0.74, colour); g.restore(); }
    [...l].forEach((c, k) => { const y = y0 + (k + 0.5) * s * 1.015; c === " " ? charm(g, x, y, s * 0.92, "star", "#ffe41a", 0.1) : cube(g, x + (roll() - 0.5) * s * 0.04, y, s, c, { rot: (roll() - 0.5) * 0.09, plastic }); });
  }); return s;
}
/** A row of cubes on its own, for a short label. Returns its width. */
export function row(g, text, x, y, s, { plastic = "#ffffff", ink = "#14101c", seed = 2, star = "#ffe41a", glow = null } = {}) { const roll = dice(seed); let u = x; for (const c of text) { if (c === " ") { charm(g, u + s * 0.42, y + s / 2, s * 0.72, "star", star, (roll() - 0.5) * 0.3); u += s * 0.84; continue; } if (c === "-") { pony(g, u + s * 0.25, y + s / 2, s * 0.48, s * 0.7, "#1d1a22"); u += s * 0.5; continue; } cube(g, u + s / 2, y + s / 2, s, c, { rot: (roll() - 0.5) * 0.09, plastic, ink, glow }); u += s * 1.015; } return u - x; }
export const rowW = (text, s) => [...text].reduce((a, c) => a + (c === " " ? 0.84 : c === "-" ? 0.5 : 1.015) * s, 0);
void clamp;
