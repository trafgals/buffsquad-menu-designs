// Airbrushed chrome lettering, the way early-nineties flyers had it: a sky and a ground reflected in every letter, a bevel, and a glint.
import { CAP, DPR, dice, el, ems, px, stage } from "./base.js";
export const STEEL = { sky: ["#ffffff", "#c9ecff", "#58a6f2", "#12308f"], ground: ["#160a33", "#6a2a92", "#ff86cf", "#fff4fb"], rim: ["#ffffff", "#7fb4ff", "#23307e"], line: "#07041c", glow: "rgba(90,140,255,.75)" };
export const FIRE = { sky: ["#fffde2", "#ffe45c", "#ff9d14", "#e23c00"], ground: ["#5a0410", "#d3121c", "#ff8a1f", "#fff0a6"], rim: ["#fffbe0", "#ffb52e", "#7d1200"], line: "#1c0304", glow: "rgba(255,120,20,.85)" };
export const VIOLET = { sky: ["#ffffff", "#e6e1ff", "#aea4ff", "#6a5be0"], ground: ["#35249a", "#7564e8", "#cabfff", "#ffffff"], rim: ["#ffffff", "#a49cf0", "#2b2272"], line: "#070318", glow: "rgba(70,50,200,.55)" };
/** A palette for one colour. */
const ramp = (g, stops, y0, y1) => { const l = g.createLinearGradient(0, y0, 0, y1); stops.forEach((c, i) => l.addColorStop(i / (stops.length - 1), c)); return l; };
export function star(g, x, y, r, colour = "#fff") {
  g.save(); g.translate(x, y); g.globalCompositeOperation = "lighter"; const h = g.createRadialGradient(0, 0, 0, 0, 0, r * 0.62); h.addColorStop(0, "rgba(255,255,255,.95)"); h.addColorStop(0.18, "rgba(255,255,255,.5)"); h.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = h; g.fillRect(-r, -r, 2 * r, 2 * r); g.fillStyle = colour;
  for (const [a, l] of [[0, 1], [Math.PI / 2, 1.25], [Math.PI / 4, 0.42], [-Math.PI / 4, 0.42]]) { g.save(); g.rotate(a); g.beginPath(); g.moveTo(-r * l, 0); g.quadraticCurveTo(0, 0, 0, -r * 0.055); g.quadraticCurveTo(0, 0, r * l, 0); g.quadraticCurveTo(0, 0, 0, r * 0.055); g.quadraticCurveTo(0, 0, -r * l, 0); g.fill(); g.restore(); }
  g.restore();
}
const SLANT = 0.17;
/** How wide a line of chrome is, capitals `cap` tall. */
export const chromeW = (text, cap, track = 0.02) => (ems(text, "Anton", track) * cap) / CAP + cap * SLANT;
/** Draws a line of chrome with the top of its capitals at y. `glints`: how many. Returns the element. */
export function chrome(text, x, y, cap, { pal = STEEL, track = 0.02, glints = 2, seed = 7, parent = stage, z = "", css = {}, heavy = 1 } = {}) {
  const k = DPR, f = cap / CAP, w = chromeW(text, cap, track), m = cap * 0.62, c = document.createElement("canvas"); c.width = Math.ceil((w + 2 * m) * k); c.height = Math.ceil((cap + 2 * m) * k);
  const layer = () => { const o = document.createElement("canvas"); o.width = c.width; o.height = c.height; const g = o.getContext("2d"); g.scale(k, k); g.translate(m + cap * SLANT, m + 0); g.font = `${f}px Anton`; g.letterSpacing = `${f * track}px`; g.textBaseline = "alphabetic"; g.lineJoin = "round"; return g; };
  const say = (g, how, dx = 0, dy = 0) => { g.save(); g.transform(1, 0, -SLANT, 1, dx, dy); g[how](text, 0, cap); g.restore(); };
  const g = c.getContext("2d"); g.scale(k, k);
  // the light round it, then a dark edge
  const back = layer(); back.shadowColor = pal.glow; back.shadowBlur = cap * 0.34 * k; back.strokeStyle = back.fillStyle = pal.line; back.lineWidth = cap * 0.17 * heavy; say(back, "strokeText"); say(back, "strokeText"); back.shadowBlur = 0; say(back, "strokeText", cap * 0.012, cap * 0.03); g.drawImage(back.canvas, 0, 0, w + 2 * m, cap + 2 * m);
  // the rim: light above, dark below
  const rim = layer(); rim.lineWidth = cap * 0.092 * heavy; rim.strokeStyle = ramp(rim, pal.rim, -cap * 0.05, cap * 1.05); say(rim, "strokeText"); g.drawImage(rim.canvas, 0, 0, w + 2 * m, cap + 2 * m);
  const thin = layer(); thin.lineWidth = cap * 0.03; thin.strokeStyle = pal.line; say(thin, "strokeText"); g.drawImage(thin.canvas, 0, 0, w + 2 * m, cap + 2 * m);
  // the face: a sky, and a ground with a wavy horizon
  const face = layer(); say(face, "fillText"); face.globalCompositeOperation = "source-atop"; face.fillStyle = ramp(face, pal.sky, 0, cap * 0.56); face.fillRect(-m, -m, w + 2 * m, cap + 2 * m); const roll = dice(seed);
  face.beginPath(); face.moveTo(-m, cap * 2); face.lineTo(-m, cap * 0.53); const step = cap * 0.4; for (let a = -m, i = 0; a < w + m; a += step, i++) face.quadraticCurveTo(a + step / 2, cap * (0.53 + (i % 2 ? 0.075 : -0.075) * (0.6 + roll() * 0.7)), a + step, cap * 0.53); face.lineTo(w + m, cap * 2); face.closePath(); face.fillStyle = ramp(face, pal.ground, cap * 0.5, cap); face.fill();
  // a bevel inside the letters
  for (const [d, colour, a] of [[1, "#ffffff", 0.95], [-1, pal.line, 0.6]]) { const e = layer(); e.fillStyle = colour; say(e, "fillText"); e.globalCompositeOperation = "destination-out"; say(e, "fillText", d * cap * 0.018, d * cap * 0.02); face.save(); face.setTransform(1, 0, 0, 1, 0, 0); face.globalAlpha = a; face.drawImage(e.canvas, 0, 0); face.restore(); }
  g.drawImage(face.canvas, 0, 0, w + 2 * m, cap + 2 * m);
  const pick = dice(seed + 3); for (let i = 0; i < glints; i++) star(g, m + w * ((i + 0.12 + pick() * 0.5) / glints), m + cap * (i % 2 ? 0.9 : 0.06), cap * (0.4 + pick() * 0.18));
  const e = el("chrome", { x: x - m, y: y - m, w: w + 2 * m, h: cap + 2 * m }, "", { pointerEvents: "none", zIndex: z, ...css }, parent); Object.assign(c.style, { width: "100%", height: "100%" }); c.setAttribute("role", "img"); c.setAttribute("aria-label", text); e.append(c); e.w = w; void px; return e;
}
