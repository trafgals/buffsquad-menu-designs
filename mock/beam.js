// Laser light: thin bright lines, corners that burn, and a fan of light in the smoke from the projector to whatever is being drawn.
import { rgb } from "./base.js";
import { LINE, lines, widthOf } from "./strokes.js";
export const GAP = 1.55;
export const lw = (text, cap, gap = GAP) => widthOf(text, LINE, gap, cap);
export const words = (text, x, y, cap, gap = GAP) => lines(text, LINE, gap, x, y, cap);
const trace = (g, ls) => { g.beginPath(); for (const l of ls) { g.moveTo(l[0][0], l[0][1]); for (let i = 1; i < l.length; i++) g.lineTo(l[i][0], l[i][1]); } };
const css = (c, a) => `rgba(${c.join(",")},${a})`;
/** Draws lines of light. `t` how thick the core is, `a` how bright, `glow` how far the light spreads. */
export function laser(g, ls, hex, { t = 3, a = 1, glow = 9, dots = true, core = 0.86 } = {}) {
  const c = rgb(hex), hotc = c.map((v) => Math.round(v + (255 - v) * core)); g.save(); g.globalCompositeOperation = "lighter"; g.lineJoin = g.lineCap = "round";
  const k = g.getTransform().a; for (const [w, al, b] of [[4.5, 0.55, glow * 1.5], [3, 0.6, glow * 0.55], [2.1, 0.6, 0]]) { g.filter = b ? `blur(${(t * b * k) / 2}px)` : "none"; trace(g, ls); g.lineWidth = t * w; g.strokeStyle = css(c, al * a); g.stroke(); } g.filter = "none";
  trace(g, ls); g.lineWidth = t; g.strokeStyle = css(hotc, 0.96 * a); g.stroke();
  if (dots) for (const l of ls) l.forEach(([x, y], i) => { if (i && i < l.length - 1 && l.length > 7) { const [p, n] = [l[i - 1], l[i + 1]], d = Math.abs(Math.atan2(y - p[1], x - p[0]) - Math.atan2(n[1] - y, n[0] - x)); if (d < 0.5) return; } const r = t * 2.6, h = g.createRadialGradient(x, y, 0, x, y, r); h.addColorStop(0, `rgba(255,255,255,${0.9 * a})`); h.addColorStop(0.35, css(hotc, 0.5 * a)); h.addColorStop(1, css(c, 0)); g.fillStyle = h; g.fillRect(x - r, y - r, 2 * r, 2 * r); });
  g.restore();
}
/** The light on its way from the projector at (px, py) to the lines: a faint sheet for every stroke and a bright ray for every corner. */
export function fan(g, ls, [x0, y0], hex, { sheet = 0.05, ray = 0.16, t = 1.4, near = 0 } = {}) {
  const c = rgb(hex); g.save(); g.globalCompositeOperation = "lighter";
  for (const l of ls) for (let i = 0; i < l.length; i++) {
    const [x, y] = l[i], far = Math.hypot(x - x0, y - y0), gr = g.createRadialGradient(x0, y0, near, x0, y0, Math.max(far, near + 1));
    if (i < l.length - 1) { const [u, v] = l[i + 1]; gr.addColorStop(0, css(c, sheet * 2.4)); gr.addColorStop(0.5, css(c, sheet)); gr.addColorStop(1, css(c, sheet * 0.55)); g.fillStyle = gr; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x, y); g.lineTo(u, v); g.closePath(); g.fill(); }
    const s = g.createRadialGradient(x0, y0, near, x0, y0, Math.max(far, near + 1)); s.addColorStop(0, css(c, Math.min(1, ray * 1.6))); s.addColorStop(1, css(c, ray * 0.6)); g.strokeStyle = s; g.lineWidth = t; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x, y); g.stroke();
  }
  g.restore();
}
/** Where the light comes out. */
export function lamp(g, [x, y], r, hex, a = 1) { const c = rgb(hex); g.save(); g.globalCompositeOperation = "lighter"; for (const [k, al] of [[1, 0.5], [0.4, 0.9], [0.16, 1]]) { const h = g.createRadialGradient(x, y, 0, x, y, r * k); h.addColorStop(0, `rgba(255,255,255,${al * a})`); h.addColorStop(0.3, css(c, al * 0.45 * a)); h.addColorStop(1, css(c, 0)); g.fillStyle = h; g.fillRect(x - r, y - r, 2 * r, 2 * r); } g.restore(); }
/** A cassette from the front, as lines. */
export function cassette(x, y, w, h) {
  const p = (a, b) => [x + a * w, y + b * h], ring = (cx, cy, r, n) => Array.from({ length: n + 1 }, (_, i) => { const t = (i / n) * Math.PI * 2 + Math.PI / 8; return [x + cx * w + Math.cos(t) * r * w, y + cy * h + Math.sin(t) * r * w]; });
  return { body: [[p(0.03, 0), p(0.97, 0), p(1, 0.045), p(1, 0.955), p(0.97, 1), p(0.03, 1), p(0, 0.955), p(0, 0.045), p(0.03, 0)]], reels: [ring(0.3, 0.45, 0.075, 8), ring(0.7, 0.45, 0.075, 8)], foot: [[p(0.2, 1), p(0.25, 0.8), p(0.75, 0.8), p(0.8, 1)]] };
}
export const box = (x, y, w, h, r = 0) => (r ? [[[x + r, y], [x + w - r, y], [x + w, y + r], [x + w, y + h - r], [x + w - r, y + h], [x + r, y + h], [x, y + h - r], [x, y + r], [x + r, y]]] : [[[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]]]);
