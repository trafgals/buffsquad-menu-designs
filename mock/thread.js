// String art under a black light: nails, thread, and cloth stretched between them.
import { lerp, rgba } from "./base.js";
const P = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
/** Threads from points along the line a to b to points along c to d. Crossed (c nearest to b), they draw a curve that isn't there. */
export function web(g, [a, b], [c, d], n, [A, B], { t = 1.2, a: al = 0.55 } = {}) {
  g.save(); g.globalCompositeOperation = "lighter"; g.lineWidth = t; for (let i = 0; i <= n; i++) { const u = i / n, p = P(a, b, u), q = P(c, d, u), s = g.createLinearGradient(...p, ...q); s.addColorStop(0, rgba(A, al)); s.addColorStop(1, rgba(B, al)); g.strokeStyle = s; g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); } g.restore();
}
/** Draws something bright once, and once more as its own glow: a quarter-size copy, blurred by being small. */
export function shine(g, draw, { glow = 6, a = 0.9 } = {}) {
  const m = g.getTransform(), c = document.createElement("canvas"), p = c.getContext("2d"); c.width = g.canvas.width; c.height = g.canvas.height; p.setTransform(m); draw(p); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "lighter";
  const k = Math.max(2, Math.round(glow * m.a * 0.6)), s = document.createElement("canvas"), q = s.getContext("2d"); s.width = Math.max(1, Math.round(c.width / k)); s.height = Math.max(1, Math.round(c.height / k)); q.imageSmoothingQuality = "high"; q.filter = "blur(1.2px)"; q.drawImage(c, 0, 0, s.width, s.height); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; g.globalAlpha = a; g.drawImage(s, 0, 0, c.width, c.height); g.globalAlpha = 1; g.drawImage(c, 0, 0); g.restore();
}
/** The figure a thread makes when it goes from nail i to nail i times (petals + 1), round a ring of nails: one petal for the easiest record, one more for every harder one. */
export function mandala(g, cx, cy, r, petals, [A, B], { n = 150, t = 1, a = 0.5, turn = -Math.PI / 2, rim = true } = {}) {
  const at = (i, q = r) => { const w = (i / n) * Math.PI * 2 + turn; return [cx + q * Math.cos(w), cy + q * Math.sin(w)]; }; g.save(); g.globalCompositeOperation = "lighter"; g.lineWidth = t; const s = g.createRadialGradient(cx, cy, r * 0.1, cx, cy, r); s.addColorStop(0, rgba(B, a)); s.addColorStop(0.55, rgba(A, a)); s.addColorStop(1, rgba(A, a * 0.8)); g.strokeStyle = s; g.beginPath(); for (let i = 0; i < n; i++) { g.moveTo(...at(i)); g.lineTo(...at((i * (petals + 1)) % n)); } g.stroke(); if (rim) { g.beginPath(); g.arc(cx, cy, r, 0, 7); g.strokeStyle = rgba(A, 0.9); g.lineWidth = t * 1.6; g.stroke(); g.fillStyle = "#fff"; g.globalAlpha = 0.8; const step = Math.max(1, Math.round(n / 50)); for (let i = 0; i < n; i += step) { const [x, y] = at(i); g.beginPath(); g.arc(x, y, t * 1.3, 0, 7); g.fill(); } } g.restore();
}
/** The edge of a cloth pulled tight at four corners: concave on every side. `d`, `e`: how far the long and the short sides are drawn in. */
export function cloth(g, x0, y0, x1, y1, d, e = d * 0.5) { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, y0 + 2 * d, x1, y0); g.quadraticCurveTo(x1 - 2 * e, (y0 + y1) / 2, x1, y1); g.quadraticCurveTo((x0 + x1) / 2, y1 - 2 * d, x0, y1); g.quadraticCurveTo(x0 + 2 * e, (y0 + y1) / 2, x0, y0); g.closePath(); }
/** Four fans of thread from a cloth's corners to four nails: whatever is lit is pulled tight. `nails`: top left, top right, bottom right, bottom left. */
export function star(g, [x0, y0, x1, y1], nails, n, cols, o = {}) {
  const tips = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; shine(g, (p) => { for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, few = i % 2 ? Math.round(n * 0.75) : n; web(p, [tips[i], nails[i]], [nails[j], tips[j]], few, i % 2 ? [cols[1], cols[0]] : cols, o); } }, o);
}
export function nail(g, x, y, r, col = "#ffffff") { g.save(); g.globalCompositeOperation = "lighter"; const s = g.createRadialGradient(x, y, 0, x, y, r * 4); s.addColorStop(0, rgba(col, 0.9)); s.addColorStop(0.25, rgba(col, 0.35)); s.addColorStop(1, rgba(col, 0)); g.fillStyle = s; g.fillRect(x - r * 4, y - r * 4, r * 8, r * 8); g.fillStyle = "#fff"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore(); }
