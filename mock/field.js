// Two small tools for lettering: how far every pixel is from a shape, and a word poured into a shape.
/** Distance from every pixel to the nearest solid pixel (Felzenszwalb and Huttenlocher). `solid`: one value a pixel, true inside. */
export function distance(solid, w, h) {
  const INF = 1e12, f = new Float64Array(w * h), n = Math.max(w, h), v = new Int32Array(n), z = new Float64Array(n + 1), a = new Float64Array(n), b = new Float64Array(n);
  for (let i = 0; i < f.length; i++) f[i] = solid[i] ? 0 : INF;
  const pass = (len) => { let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF; for (let q = 1; q < len; q++) { let s; do { const p = v[k]; s = (a[q] + q * q - (a[p] + p * p)) / (2 * q - 2 * p); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = INF; } k = 0; for (let q = 0; q < len; q++) { while (z[k + 1] < q) k++; const d = q - v[k]; b[q] = d * d + a[v[k]]; } };
  for (let x = 0; x < w; x++) { for (let y = 0; y < h; y++) a[y] = f[y * w + x]; pass(h); for (let y = 0; y < h; y++) f[y * w + x] = b[y]; }
  for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) a[x] = f[y * w + x]; pass(w); for (let x = 0; x < w; x++) f[y * w + x] = Math.sqrt(b[x]); }
  return f;
}
/** Rings round a shape, out to the edges of the picture. `draw(g)` paints the shape, in CSS pixels, in any solid colour.
 *  `bands`: [[colour, width], ...] from the shape outwards, going round again; every time round they are `grow` times wider. */
export function rings(g, r, draw, bands, { grow = 1.12, step = devicePixelRatio > 1 ? 2 : 1, start = 0 } = {}) {
  const W = g.canvas.width, H = g.canvas.height, k = W / r.w, w = Math.ceil(r.w * step), h = Math.ceil(r.h * step), m = document.createElement("canvas"); m.width = w; m.height = h;
  const mg = m.getContext("2d", { willReadFrequently: true }); mg.scale(step, step); mg.translate(-r.x, -r.y); draw(mg); const px = mg.getImageData(0, 0, w, h).data, solid = new Uint8Array(w * h); for (let i = 0; i < solid.length; i++) solid[i] = px[i * 4 + 3] > 127;
  const d = distance(solid, w, h), hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), stops = []; let at = start, s = 1; const most = Math.hypot(r.w, r.h); while (at < most) { for (const [c, b] of bands) { stops.push([at, hex(c)]); at += b * s; } s *= grow; }
  const out = g.getImageData(0, 0, W, H), o = out.data; let j = 0;
  for (let y = 0; y < H; y++) { const v = Math.min(h - 1.001, Math.max(0, ((y + 0.5) / k) * step - 0.5)), y0 = v | 0, fy = v - y0; for (let x = 0; x < W; x++, j += 4) {
    const u = Math.min(w - 1.001, Math.max(0, ((x + 0.5) / k) * step - 0.5)), x0 = u | 0, fx = u - x0, i = y0 * w + x0, t = ((d[i] * (1 - fx) + d[i + 1] * fx) * (1 - fy) + (d[i + w] * (1 - fx) + d[i + w + 1] * fx) * fy) / step;
    let lo = 0, hi = stops.length - 1; while (lo < hi) { const c = (lo + hi + 1) >> 1; stops[c][0] <= t ? (lo = c) : (hi = c - 1); }
    const A = stops[lo], e = lo ? Math.min(1, (t - A[0]) * k + 0.5) : 1, B = lo ? stops[lo - 1][1] : A[1]; o[j] = A[1][0] * e + B[0] * (1 - e); o[j + 1] = A[1][1] * e + B[1] * (1 - e); o[j + 2] = A[1][2] * e + B[2] * (1 - e); o[j + 3] = 255; } }
  g.putImageData(out, 0, 0);
}
/** Pours a word into a shape: `top(u)` and `bottom(u)` give the shape's edges for u from 0 to 1 across the box. Every column of the word is stretched to fit.
 *  `letters`: how wide each letter is allowed to be, or nothing for the font's own widths. Returns nothing; paints with g.fillStyle. */
export function pour(g, text, x, w, top, bottom, { font = "Anton", weight = "", gap = 0.045, k = 2 * (devicePixelRatio || 1) } = {}) {
  const s = 300, c = document.createElement("canvas"), p = c.getContext("2d"); p.font = `${weight} ${s}px ${font}`; const cap = p.measureText("H").actualBoundingBoxAscent; let wide = 0; const at = [...text].map((l) => { const m = p.measureText(l), a = { l, x: wide + m.actualBoundingBoxLeft, w: m.actualBoundingBoxRight + m.actualBoundingBoxLeft }; wide += (l === " " ? s * 0.13 : a.w) + s * gap; return a; }); wide -= s * gap;
  const over = s * 0.02; c.width = Math.ceil(wide); c.height = Math.ceil(cap + over * 2); p.font = `${weight} ${s}px ${font}`; p.fillStyle = g.fillStyle; for (const a of at) p.fillText(a.l, a.x, cap + over);
  // one column of the screen at a time, on whole pixels, so that no seams show
  const n = Math.ceil(w * k); let lo = Infinity, hi = -Infinity; for (let i = 0; i <= 60; i++) { lo = Math.min(lo, top(i / 60)); hi = Math.max(hi, bottom(i / 60)); } lo = Math.floor(lo) - 2; hi = Math.ceil(hi) + 2;
  const o = document.createElement("canvas"), q = o.getContext("2d"); o.width = n; o.height = Math.max(1, Math.ceil((hi - lo) * k)); q.imageSmoothingQuality = "high"; const sw = Math.max(1, c.width / n);
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, y0 = top(u), y1 = bottom(u); if (y1 > y0) q.drawImage(c, Math.min(c.width - sw, (i / n) * c.width), 0, sw, c.height, i, (y0 - lo) * k, 1, (y1 - y0) * k); }
  g.imageSmoothingQuality = "high"; g.drawImage(o, x, lo, w, hi - lo);
}
/** Lines that follow a shape, inside it and out, like thread wound round it. `list`: [[from, to, colour], ...] in CSS pixels, below 0 inside the shape. `glow`: how far the light spreads. */
export function threads(g, r, draw, list, { glow = 0, bright = 0.8 } = {}) {
  const k = g.getTransform().a, w = Math.ceil(r.w * k), h = Math.ceil(r.h * k), c = document.createElement("canvas"), m = c.getContext("2d", { willReadFrequently: true }); c.width = w; c.height = h; m.scale(k, k); m.translate(-r.x, -r.y); draw(m);
  const im = m.getImageData(0, 0, w, h), p = im.data, on = new Uint8Array(w * h), off = new Uint8Array(w * h); for (let i = 0; i < on.length; i++) { on[i] = p[i * 4 + 3] > 127; off[i] = !on[i]; }
  const out = distance(on, w, h), ins = distance(off, w, h), hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)), L = list.map(([a, b, s]) => [a * k, b * k, hex(s)]);
  for (let i = 0, j = 0; i < on.length; i++, j += 4) { const a = p[j + 3] / 255, d = on[i] ? (ins[i] <= 1 ? 0.5 - a : 0.5 - ins[i]) : out[i] <= 1 ? 0.5 - a : out[i] - 0.5; let best = 0, col = null; for (const [lo, hi, s] of L) { const e = Math.min(1, Math.max(0, d - lo + 0.5)) * Math.min(1, Math.max(0, hi - d + 0.5)); if (e > best) { best = e; col = s; } } if (col) { p[j] = col[0]; p[j + 1] = col[1]; p[j + 2] = col[2]; } p[j + 3] = best * 255; }
  m.putImageData(im, 0, 0); g.save(); if (glow) { g.globalCompositeOperation = "lighter"; g.globalAlpha = bright; g.filter = `blur(${glow * k}px)`; g.drawImage(c, r.x, r.y, w / k, h / k); g.filter = `blur(${glow * 0.35 * k}px)`; g.drawImage(c, r.x, r.y, w / k, h / k); g.filter = "none"; g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; } g.drawImage(c, r.x, r.y, w / k, h / k); g.restore();
}
