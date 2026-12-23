// What all ten designs share, on both screens: the window's size, the game's own words, and a few helpers.
// ?d=flyer|laser|ray|kandi|label|acid|uv|cyber|club|tee  ?s=menu|genre  menu: ?row=night|hardcore|versus|options  genre: ?g=<genre id>
import { G, PCOL, WORDS, stepOf } from "./data.js";
export { G, PCOL, WORDS, stepOf };
export const q = new URLSearchParams(location.search);
export const W = innerWidth, H = innerHeight, tall = H > W, phone = Math.min(W, H) <= 500, square = !tall && W / H < 1.45, wide = W / H > 2.1, DPR = devicePixelRatio || 1;
/** What a notch, a rounded corner or a home bar takes on a phone. */
export const safe = !phone ? { l: 0, r: 0, t: 0, b: 0 } : tall ? { l: 0, r: 0, t: 47, b: 22 } : { l: 47, r: 47, t: 0, b: 14 };
/** One unit: a pixel at 1080p. */
export const U = phone ? 1 : Math.max(0.64, Math.min(W / 1920, H / 1080));
export const stage = document.getElementById("stage");
stage.className = `${q.get("d")} ${phone ? "phone" : "pc"} ${tall ? "tall" : "flat"}`;

// ---- the main menu's words
export const lit = q.get("row") ?? "night";
export const ROWS = [
  { id: "night", name: "START THE NIGHT", tag: phone ? "SOLO" : "1–4 PLAYERS", line: "Clock in at the All-Night Diner and fight the night through, area after area, on the record the room votes for. No CPU squadmates.", short: "Fight the night through, area after area." },
  { id: "hardcore", name: "HARDCORE", tag: phone ? "SOLO" : "1–4 PLAYERS", line: "The night, with your limbs at stake. Get hit for a dropped note and one comes off: walk over it and play its notes to put it back on. Hit with none left, you're out.", short: "The night, with your limbs at stake." },
  { id: "versus", name: "VERSUS", tag: phone ? "VS 3 CPUS" : "1–4 PLAYERS", line: "Four-way Tower Ring-Out, CPUs in the empty seats: clash on the beat, whoever drops a timing gets thrown, Peril % launches you further — last fighter on the rooftop wins.", short: "Four-way Tower Ring-Out against three CPUs." },
  { id: "options", name: "OPTIONS", tag: "", line: "Blood, rumble, flashing, prompts, buttons, fullscreen and sound.", short: "Blood, rumble, flashing, prompts, fullscreen, sound." },
];
export const row = ROWS.find((r) => r.id === lit), rest = ROWS.filter((r) => r !== row);
export const VERSION = "VERSION #872 (23 DEC)", NOTES = "SWITCH TO LANDSCAPE TO PLAY · PUT ON HEADPHONES";

// ---- the genre select's words
/** What a player is on, in the room there is. When the whole words would be too small to read, a tick stands in for VOTED. */
export const choice = (c, room) => { const n = oneName(c.g), t = `${c.voted ? "VOTED" : "ON"} ${n}`; return room / ems(t) >= (phone ? 11 : Math.max(11.5, 15 * U)) ? t : c.voted ? `✓ ${n}` : n; };
/** Extra room for a longer description: `a` for one that takes two lines, `b` for the longest. */
export const more = (a, b) => (now.blurb.length > 95 ? b : now.blurb.length > 58 ? a : 0);
export const at = Math.max(0, G.findIndex((g) => g.id === (q.get("g") ?? "synthwave"))), now = G[at], LO = G[0].lo, HI = G.at(-1).lo;
export const word = (g) => WORDS[stepOf(g.lo)][0].toUpperCase();
export const range = (g) => `${g.lo}–${g.hi} BPM`;
export const oneName = (g) => (g.two ? g.two.join(g.two[0].endsWith("-") ? "" : " ") : g.name).toUpperCase();
export const nameLines = (g) => (g.two ?? [g.name]).map((s) => s.toUpperCase());
// who is where: one or two have voted for the open tape, the others are still looking
const NAMES = { "gp-dub-squelch": "Dub Squelch", "house-neon-mesh": "Neon Mesh", "kf-crush-boss": "Crush Boss", "wm-saz-runner": "Saz Runner", "garage-cargo-camo": "Cargo Camo", "ph-cold-hashbrown": "Cold Hashbrown", "synthwave-outrun": "Outrun", "techno-303": "Three-Oh-Three", "psy-spiral": "Spiral", "dub-welding": "Welding Goggles", "purple-gfunk-glide": "G-Funk Glide", "ug-estate-eski": "Estate Eski", "th-mop-bucket": "Mop Bucket", "jungle-runner": "Runner", "dnb-riot": "Riot Gear" };
const seat = (i, weight, key) => ({ at: i, g: G[i], name: NAMES[G[i].looks[G[i].pick]], weight, key });
const spare = [8, 1, 13, 6, 3].filter((i) => i !== at);
export const men = [seat(at, "Normal", "L"), seat(spare[0], "Overweight", "Num4"), seat(spare[1], "Obese", "X"), seat(spare[2], "Hyper-Obese", "X")].map((c, p) => ({ ...c, p, col: PCOL[p], voted: c.at === at }));
export const votes = men.filter((c) => c.voted);

// ---- helpers
export const px = (n) => `${Math.round(n * 100) / 100}px`;
export const R = (x, y, w, h) => ({ x, y, w, h });
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const fs = (n, min = 12) => Math.max(min, n * U);
export function el(cls, r, html = "", css = {}, parent = stage) {
  const e = document.createElement("div"); e.className = `b ${cls}`;
  if (r) Object.assign(e.style, { left: r.x == null ? "" : px(r.x), top: r.y == null ? "" : px(r.y), width: r.w == null ? "" : px(r.w), height: r.h == null ? "" : px(r.h) });
  for (const [k, v] of Object.entries(css)) k.startsWith("--") ? e.style.setProperty(k, v) : (e.style[k] = v);
  e.innerHTML = html; parent.append(e); return e;
}
/** A picture that fills a box. `at`: the point of the picture (0-1) that stays in the middle, `zoom`: how much larger than it needs to be. */
export function pic(src, r, { cx = 0.5, cy = 0.5, zoom = 1, css = {}, cls = "" } = {}, parent = stage) {
  const im = IMG[src], e = el(cls, r, "", { overflow: "hidden", ...css }, parent), s = Math.max(r.w / im.width, r.h / im.height) * zoom, w = im.width * s, h = im.height * s, i = document.createElement("div");
  Object.assign(i.style, { position: "absolute", left: px(clamp(r.w / 2 - cx * w, r.w - w, 0)), top: px(clamp(r.h / 2 - cy * h, r.h - h, 0)), width: px(w), height: px(h), background: `url(a/${src}) 0 0 / 100% 100%` }); e.append(i); e.pic = i; return e;
}
export const IMG = {};
const fetchPic = (n) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(`no picture ${n}`)); i.src = `a/${n}`; });
export const load = (names) => Promise.all([...new Set(names)].map(async (n) => { IMG[n] = await fetchPic(n); }));
/** A canvas over a box, drawn in CSS pixels. */
export function canvas(r, css = {}, parent = stage, over = 1) {
  const c = document.createElement("canvas"), k = DPR * over; c.width = Math.max(1, Math.round(r.w * k)); c.height = Math.max(1, Math.round(r.h * k)); c.className = "b";
  Object.assign(c.style, { left: px(r.x), top: px(r.y), width: px(r.w), height: px(r.h), ...css }); parent.append(c); const g = c.getContext("2d"); g.scale(k, k); g.c = c; return g;
}
const pen = document.createElement("canvas").getContext("2d");
/** The face the short bold lines are set in. White Label swaps it. */
export let FACE = "Anton"; export function face(f) { FACE = f; measure(); }
/** How wide a line sets, in ems. */
export const ems = (s, font = FACE, track = 0) => { pen.font = `100px ${font}`; if (/^(bold|italic|condensed|[0-9]00) /.test(font)) pen.font = font.replace(/^((?:bold|italic|condensed|[0-9]00) )+/, (m) => `${m}100px `); return pen.measureText(s).width / 100 + track * s.length; };
export let CAP = 0.86, TOP = 0.1;
export function measure() { ems("H"); const m = pen.measureText("H"); CAP = m.actualBoundingBoxAscent / 100; TOP = (1 + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 100) / 2 - CAP; }
/** A line of Anton with the top of its capitals at y, `cap` tall. */
export const type = (cls, x, y, cap, text, css = {}, parent = stage) => el(`anton ${cls}`, { x, y: y - (TOP * cap) / CAP, w: null, h: null }, text, { fontSize: px(cap / CAP), ...css }, parent);
/** A paragraph as large as it goes in a box, never larger than `size`. */
export function para(cls, r, html, size, css = {}, parent = stage, min = phone ? 12 : 12) { const e = el(cls, { ...r, h: null }, html, css, parent); for (let f = Math.max(min, size); ; f -= 0.5) { e.style.fontSize = px(f); if (f <= min || (e.offsetHeight <= r.h + 0.5 && e.scrollWidth <= r.w + 1)) break; } return e; }
/** Something to press. */
export const hit = (id, r) => { const e = el("hit", r); e.dataset.tape = id; return e; };
export const kbd = (k) => `<kbd class="${k.length > 1 && !/^[◀▶▲▼]+$/.test(k) ? "word" : ""}">${k}</kbd>`;
export const menuKeys = (dir = "up") => [[dir === "up" ? "▲▼" : "◀▶", "CHOOSE"], ["A", "PICK"]].map(([k, t]) => `<span>${kbd(k)}${t}</span>`).join("");
export const tapeKeys = [["A", "D", "choose a tape"], ["J", "Enter", "vote"], ["K", "take it back"], ["L", "your weight"]].map((k) => `<span>${k.slice(0, -1).map(kbd).join("")}${k.at(-1)}</span>`).join("");
/** Numbers that look random and never change. */
export function dice(seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export const rgba = (hex, a) => `rgba(${rgb(hex).join(",")},${a})`;
export const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return `#${x.map((v, i) => Math.round(lerp(v, y[i], t)).toString(16).padStart(2, "0")).join("")}`; };

// ---- where the tapes stand
/** On a TV or a monitor. All in 1080p units: M the margin, y0 the top of the tapes, foot what is kept under them, scaleH the line's own height. */
export function deskPlan({ M = 52, y0 = 166, foot = 326, gap = 7, open = 0.315, most = 118, rise = 46, scaleH = 38, legendH = 52, cardGap = 16, cardTop = 16 } = {}) {
  const sq = square; M = (sq ? M * 0.5 : M) * U; const n = G.length, block = H - (sq ? foot - 26 : foot) * U, top = y0 * U, g = (sq ? gap * 0.7 : gap) * U, inner = W - 2 * M;
  const sw = Math.min((inner * (1 - open) - g * (n - 1)) / (n - 1), most * U), cw = inner - (n - 1) * (sw + g), h = block - top; let x = M;
  const tapes = G.map((gn, i) => { if (i === at) { x += cw + g; return null; } const r = R(x, top, sw, h); x += sw + g; return { g: gn, i, r, here: men.filter((c) => c.at === i) }; }).filter(Boolean);
  const cy = block + (scaleH + cardTop) * U, ch = H - cy - legendH * U, g4 = cardGap * U, w4 = (W - 2 * M - 3 * g4) / 4;
  return { M, tapes, sw, h, gap: g, big: R(M + at * (sw + g), top - rise * U, cw, h + rise * U), scale: R(0, block, W, scaleH * U), cards: men.map((c, i) => ({ c, r: R(M + i * (w4 + g4), cy, w4, ch) })), legend: R(0, H - legendH * U, W, legendH * U) };
}
/** On a phone on its side. */
export function sidePlan({ head = 48, gap = 3, cw = 264, l = 12, r = 12, foot = 10, rise = 8 } = {}) {
  const n = G.length, w = W - l - r, y0 = head + 16, sw = (w - cw - gap * (n - 1)) / (n - 1), h = H - foot - y0; let x = l;
  const tapes = G.map((g, i) => { if (i === at) { x += cw + gap; return null; } const t = R(x, y0, sw, h); x += sw + gap; return { g, i, r: t, here: [] }; }).filter(Boolean);
  return { head, l, r, tapes, sw, h, gap, big: R(l + at * (sw + gap), y0 - rise, cw, h + rise + 4) };
}
/** On a phone held upright: the line turned on its side, slowest at the top. */
export function upPlan({ head = 92, openH = 288, foot = 4, gap = 0 } = {}) {
  const n = G.length, pitch = (H - head - foot - openH) / (n - 1); let y = head, big;
  const tapes = G.map((g, i) => { if (i === at) { big = R(0, y, W, openH); y += openH; return null; } const r = R(0, y, W, pitch - gap); y += pitch; return { g, i, r, here: [] }; }).filter(Boolean);
  return { head, tapes, pitch, big };
}
