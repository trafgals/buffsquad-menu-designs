// The 3D library's own bold letters (open licence), as flat paths.
let F; export async function letters() { F ??= await (await fetch("vendor/helvetiker_bold.typeface.json")).json(); return F; }
const cache = {};
/** One letter as a path, its capitals 1 tall, its foot on y = 0, its left edge at x = 0. */
export function glyph(ch) {
  if (cache[ch]) return cache[ch]; const gl = F.glyphs[ch] ?? F.glyphs["?"], k = 1 / 987, p = new Path2D(), o = (gl.o ?? "").split(" "); let i = 0;
  while (i < o.length) { const c = o[i++], n = () => +o[i++] * k; if (c === "m") p.moveTo(n(), -n()); else if (c === "l") p.lineTo(n(), -n()); else if (c === "q") { const x = n(), y = -n(), a = n(), b = -n(); p.quadraticCurveTo(a, b, x, y); } else if (c === "b") { const x = n(), y = -n(), a = n(), b = -n(), u = n(), v = -n(); p.bezierCurveTo(a, b, u, v, x, y); } }
  return (cache[ch] = { path: p, x0: (gl.x_min ?? 0) * k, x1: (gl.x_max ?? 0) * k, w: gl.ha * k });
}
export const wideOf = (s, track = 0) => [...s].reduce((a, c) => a + glyph(c).w + track, 0) - track;
/** Writes a line, its capitals `cap` tall with their tops at y. */
export function write(g, s, x, y, cap, { track = 0, fill = "#000", stroke = null, lw = 1 } = {}) { let u = x; for (const c of s) { const l = glyph(c); g.save(); g.translate(u, y + cap); g.scale(cap, cap); if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw / cap; g.lineJoin = "round"; g.stroke(l.path); } if (fill) { g.fillStyle = fill; g.fill(l.path); } g.restore(); u += (l.w + track) * cap; } return u - x; }
