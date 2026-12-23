// Clear plastic, gel, and liquid metal: any shape, rounded off like a drop, puffed up and lit.
import { distance } from "./field.js";
const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const layer = (r, k) => { const c = document.createElement("canvas"), m = c.getContext("2d", { willReadFrequently: true }); c.width = Math.ceil(r.w * k); c.height = Math.ceil(r.h * k); m.scale(k, k); m.translate(-r.x, -r.y); return [c, m]; };
/** The shape `draw` paints, with its corners melted: blurred, then cut off again where it is half there. Shapes that nearly touch run together. */
function melt(r, k, draw, melted) {
  const [a, m] = layer(r, k); draw(m); if (!melted) return m.getImageData(0, 0, a.width, a.height); const [b, n] = layer(r, k); n.setTransform(1, 0, 0, 1, 0, 0); n.filter = `blur(${melted * k}px)`; n.drawImage(a, 0, 0); n.filter = "none"; const im = n.getImageData(0, 0, b.width, b.height), p = im.data, sharp = melted * k * 1.4; for (let i = 3; i < p.length; i += 4) p[i] = 255 * clamp((p[i] / 255 - 0.5) * sharp + 0.5); return im;
}
/** Metal that has only just set: what a polished blob would reflect in a room with a light sky and a dark floor. */
const sky = [[-1, [196, 224, 252]], [-0.6, [255, 255, 255]], [-0.24, [226, 240, 253]], [-0.12, [176, 208, 240]], [0.02, [236, 246, 255]], [0.14, [150, 190, 234]], [0.24, [24, 48, 120]], [0.36, [40, 88, 190]], [0.58, [150, 200, 248]], [0.76, [240, 249, 255]], [0.9, [96, 140, 210]], [1, [22, 42, 110]]];
const metal = (v) => { let i = 1; while (i < sky.length - 1 && v > sky[i][0]) i++; const [a, A] = sky[i - 1], [b, B] = sky[i], t = clamp((v - a) / (b - a)); return [0, 1, 2].map((q) => A[q] + (B[q] - A[q]) * t); };
/** Paints the shape. `b`: how far in from the edge it curves. `liquid(m)`: paints, in colour, where it is filled. `chrome`: liquid metal instead of plastic. `clear`: how much of the plastic itself you see. `ice`: its colour. */
export function gel(g, r, draw, { melted = 0, b = 20, liquid = null, chrome = false, rows = 0, pad = 0, clear = 0.2, ice = [196, 230, 255], shine = 1, rim = 0.75 } = {}) {
  const k = g.getTransform().a, im = melt(r, k, draw, melted), w = im.width, h = im.height, p = im.data, off = new Uint8Array(w * h); for (let i = 0; i < off.length; i++) off[i] = p[i * 4 + 3] < 128; for (let x = 0; x < w; x++) off[x] = off[(h - 1) * w + x] = 1; for (let y = 0; y < h; y++) off[y * w] = off[y * w + w - 1] = 1;
  const d = distance(off, w, h), B = b * k, z = chrome ? puff(off, w, h) : new Float32Array(w * h); if (!chrome) for (let i = 0; i < z.length; i++) { const t = Math.min(1, d[i] / B); z[i] = Math.sqrt(1 - (1 - t) * (1 - t)) * B; } ease(z, w, h, Math.max(1, Math.round(B * (chrome ? 0.035 : 0.07))));
  let L = null; if (liquid) { const [c, m] = layer(r, k); liquid(m); L = m.getImageData(0, 0, c.width, c.height).data; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, j = i * 4, a = p[j + 3] / 255; if (!a) continue; const zx = z[x < w - 1 ? i + 1 : i] - z[x ? i - 1 : i], zy = z[y < h - 1 ? i + w : i] - z[y ? i - w : i], l = 1 / Math.hypot(zx, zy, 2), nx = -zx * l, ny = -zy * l, nz = 2 * l, t = Math.min(1, d[i] / B);
    if (chrome) { const u = (rows ? ((y / k - pad) % rows) / rows : y / h) - 0.5, c = metal(Math.max(-1, Math.min(1, ny * 0.62 + nx * 0.1 + u * 1.16))), s = Math.pow(Math.max(0, -ny * 0.62 - nx * 0.4 + nz * 0.67), 70) * 1.3, e = 1 - smooth(0, 0.13, t); for (let q = 0; q < 3; q++) p[j + q] = Math.min(255, (c[q] + 255 * s) * (1 - e * 0.75) + [8, 22, 76][q] * e * 0.75); continue; }
    const spec = Math.min(1, Math.pow(Math.max(0, -ny * 0.72 - nx * 0.22 + nz * 0.66), 46) * 1.5) * shine, spot = Math.pow(Math.max(0, -ny * 0.5 + nx * 0.62 + nz * 0.6), 90) * 0.7 * shine, low = Math.pow(Math.max(0, ny * 0.82 + nz * 0.36), 5), edge = 1 - smooth(0, 0.5, t), line = 1 - smooth(0, 0.12, t), s = Math.min(1, spec + spot);
    // the plastic
    let R = ice[0], G = ice[1], E = ice[2], A = clear + rim * 0.5 * edge * edge + 0.5 * low + rim * 0.45 * line; R += (255 - R) * low; G += (255 - G) * low; E += (255 - E) * low;
    // what it is filled with
    if (L && L[j + 3]) { const f = L[j + 3] / 255, u = 0.52 + 0.48 * smooth(0, 0.55, t), v = low * 0.75; let c = [0, 1, 2].map((q) => { const C = L[j + q] * u; return C + (255 - C) * v * 0.62; }); R += (c[0] - R) * f; G += (c[1] - G) * f; E += (c[2] - E) * f; A += (0.96 - A) * f; }
    A = clamp(A); const O = A + s * (1 - A); p[j] = (R * A * (1 - s) + 255 * s) / Math.max(O, 0.001); p[j + 1] = (G * A * (1 - s) + 255 * s) / Math.max(O, 0.001); p[j + 2] = (E * A * (1 - s) + 255 * s) / Math.max(O, 0.001); p[j + 3] = 255 * a * clamp(O); }
  const [c, m] = layer(r, k); m.putImageData(im, 0, 0); g.drawImage(c, r.x, r.y, w / k, h / k); return c;
}
/** Takes the stairs out of a slope: three box blurs, across and down. */
function ease(z, w, h, n) { const a = new Float32Array(Math.max(w, h)); const pass = (len, step, from) => { let sum = 0; const N = 2 * n + 1; for (let i = -n; i <= n; i++) sum += z[from + Math.min(len - 1, Math.max(0, i)) * step]; for (let i = 0; i < len; i++) { a[i] = sum / N; sum += z[from + Math.min(len - 1, i + n + 1) * step] - z[from + Math.max(0, i - n) * step]; } for (let i = 0; i < len; i++) z[from + i * step] = a[i]; }; for (let s = 0; s < 3; s++) { for (let y = 0; y < h; y++) pass(w, 1, y * w); for (let x = 0; x < w; x++) pass(h, w, x); } }
/** Blows a flat shape up like a balloon: the height of a skin held at the shape's edge. A stroke comes out as a perfect half tube, with no ridge down the middle. */
function puff(off, w, h) { const z = new Float32Array(w * h), o = 1.9; for (let s = 0; s < 90; s++) for (let c = 0; c < 2; c++) for (let y = 1; y < h - 1; y++) for (let i = y * w + 1 + ((y + c) & 1), e = y * w + w - 1; i < e; i += 2) if (!off[i]) z[i] += o * ((z[i - 1] + z[i + 1] + z[i - w] + z[i + w] + 2) / 4 - z[i]); for (let i = 0; i < z.length; i++) z[i] = z[i] > 0 ? Math.sqrt(z[i]) : 0; return z; }
/** A capsule. */
export const pill = (g, x, y, w, h, r = h / 2) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
/** The window reflected in the upper half of a capsule. */
export function gloss(g, x, y, w, h, a = 0.62, r = h * 0.5) { const m = h * 0.1, s = g.createLinearGradient(0, y + m, 0, y + h * 0.5); s.addColorStop(0, `rgba(255,255,255,${a})`); s.addColorStop(1, `rgba(255,255,255,${a * 0.08})`); g.fillStyle = s; g.beginPath(); g.roundRect(x + r * 0.42, y + m, w - r * 0.84, h * 0.4, [r * 0.62, r * 0.62, r * 0.4, r * 0.4]); g.fill(); }
/** Bubbles in the liquid. */
export function bubbles(g, x, y, w, h, n, rnd, s = 1) { for (let i = 0; i < n; i++) { const r = (2 + rnd() * rnd() * 11) * s, a = x + r + rnd() * (w - 2 * r), b = y + r + rnd() * (h - 2 * r); g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = Math.max(0.6, r * 0.14); g.beginPath(); g.arc(a, b, r, 0, 7); g.stroke(); g.fillStyle = "rgba(255,255,255,.16)"; g.fill(); g.fillStyle = "rgba(255,255,255,.9)"; g.beginPath(); g.arc(a - r * 0.35, b - r * 0.35, r * 0.2, 0, 7); g.fill(); } }
