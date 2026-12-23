// The genre select, printed like Overprint: every tape in one ink on paper, and the open one's name in a second ink over them.
// ?g=<genre id> the open one, which also chooses the paper and both inks. ?own: every tape keeps its own paper, on a dark wall.
import { G, PCOL, WORDS, stepOf } from "./data.js";
const q = new URLSearchParams(location.search);
export const W = innerWidth, H = innerHeight, tall = H > W, phone = Math.min(W, H) <= 500, square = !tall && W / H < 1.45, DPR = devicePixelRatio || 1;
export const U = phone ? 1 : Math.max(0.64, Math.min(W / 1920, H / 1080));
// paper, the ink everything is printed in, the ink of the open one
export const SHEET = {
  "glitch-psydub": ["#def3dc", "#0d4a3a", "#ff4a12"], house: ["#ffcfe0", "#2138b4", "#e8261c"], krushfunk: ["#f3e2d8", "#4a0f22", "#e3173e"],
  "world-montagem": ["#ffbe55", "#3b1d6b", "#d6200f"], "uk-garage": ["#dcf1f1", "#17255c", "#f5285a"], phonk: ["#dcf25a", "#1b1330", "#f5261c"],
  synthwave: ["#f4e6e2", "#2c1c86", "#f21d72"], techno: ["#dfe5e4", "#11171c", "#0084a3"], psytrance: ["#ffdcae", "#4a169c", "#ea400a"],
  dubstep: ["#eceadb", "#15451f", "#e65300"], purplesound: ["#efddf8", "#4b1175", "#d2149e"], "uk-grime": ["#dce7f3", "#14213d", "#ee2a1c"],
  "tech-house": ["#f6e7cd", "#16484d", "#e8560a"], jungle: ["#ffdb2b", "#14301c", "#d6200f"], "dnb-gabber": ["#efe9e0", "#17120f", "#da1d17"],
};
// with ?own, the paper of a closed tape: stronger, as it has only the main ink to carry
const SHUT = { "glitch-psydub": "#9deeb0", house: "#ffabd0", krushfunk: "#ff9f94", "uk-garage": "#8fe5e8", synthwave: "#ff8fbd", techno: "#c2cfd3", psytrance: "#ffc37c", dubstep: "#cfe58f", purplesound: "#dab2f7", "uk-grime": "#a9c8f2", "tech-house": "#ddbb8d", "dnb-gabber": "#ff6555" };
export const at = Math.max(0, G.findIndex((g) => g.id === (q.get("g") ?? "synthwave"))), now = G[at];
export const [paper, ink, hot] = SHEET[now.id], own = q.has("own");
const inks = (g) => (!own || g === now ? SHEET[now.id] : [SHUT[g.id] ?? SHEET[g.id][0], ...SHEET[g.id].slice(1)]), scope = (g) => { const [a, b, c] = inks(g); return { "--paper": a, "--ink": b, "--hot": c }; };
const LO = G[0].lo, HI = G[G.length - 1].lo;
// who is where: two have voted for the open one, two are still looking
const CREWS = {
  synthwave: [["synthwave-outrun", "Outrun", 6, "Normal", "L"], ["psy-lowrider", "Low Rider", 8, "Overweight", "Num4"], ["synthwave-diner", "Neon Diner", 6, "Obese", "X"], ["jungle-tape", "Tape Machine", 13, "Hyper-Obese", "X"]],
  jungle: [["jungle-runner", "Runner", 13, "Normal", "L"], ["house-neon-mesh", "Neon Mesh", 1, "Overweight", "Num4"], ["jungle-tape", "Tape Machine", 13, "Hyper-Obese", "X"], ["synthwave-grid", "Grid Runner", 6, "Overweight", "X"]],
};
const NAMES = { "gp-dub-squelch": "Dub Squelch", "house-neon-mesh": "Neon Mesh", "kf-crush-boss": "Crush Boss", "wm-saz-runner": "Saz Runner", "garage-cargo-camo": "Cargo Camo", "ph-cold-hashbrown": "Cold Hashbrown", "synthwave-outrun": "Outrun", "techno-303": "Three-Oh-Three", "psy-spiral": "Spiral", "dub-welding": "Welding Goggles", "purple-gfunk-glide": "G-Funk Glide", "ug-estate-eski": "Estate Eski", "th-mop-bucket": "Mop Bucket", "jungle-runner": "Runner", "dnb-riot": "Riot Gear", };
export const crew = () => (CREWS[now.id] ?? [[now.looks[now.pick], NAMES[now.looks[now.pick]], at, "Normal", "L"], ...CREWS.synthwave.slice(1)]).map(([look, name, on, weight, key], p) => ({ look, name, at: on, weight, key, p, voted: on === at }));

// ---- helpers
export const stage = document.getElementById("stage");
for (const [k, v] of [["--paper", paper], ["--ink", ink], ["--hot", hot], ["--u", U], ["--key", `${phone ? 1.5 : Math.max(1.5, 2.5 * U)}px`]]) stage.style.setProperty(k, v);
Object.assign(stage.style, own ? { background: ink, color: paper } : {});
export const px = (n) => `${Math.round(n * 100) / 100}px`;
export const R = (x, y, w, h) => ({ x, y, w, h });
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const fs = (n, min = 12) => Math.max(min, n * U);
export function el(cls, r, html = "", css = {}, parent = stage) {
  const e = document.createElement("div"); e.className = `b ${cls}`;
  if (r) Object.assign(e.style, { left: px(r.x), top: px(r.y), width: r.w == null ? "" : px(r.w), height: r.h == null ? "" : px(r.h) });
  for (const [k, v] of Object.entries(css)) k.startsWith("--") ? e.style.setProperty(k, v) : (e.style[k] = v);
  e.innerHTML = html; parent.append(e); return e;
}
const pen = document.createElement("canvas").getContext("2d"); let CAP = 0.86, TOP = 0.1;
export const ems = (s) => { pen.font = "100px Anton"; return pen.measureText(s).width / 100 + 0.01 * s.length; };
export function measure() { pen.font = "100px Anton"; const m = pen.measureText("H"); CAP = m.actualBoundingBoxAscent / 100; TOP = (1 + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 100) / 2 - CAP; }
export const cap = () => CAP;
/** A line of Anton with the top of its capitals at y. */
export const type = (cls, x, y, size, text, parent = stage, css = {}) => el(`anton ${cls}`, { x, y: y - TOP * size, w: null, h: null }, text, { fontSize: px(size), ...css }, parent);
/** A paragraph as large as it goes in a box, never larger than `size`. */
export function para(cls, r, html, size, parent = stage, min = 12) { const e = el(cls, { ...r, h: null }, html, {}, parent); for (let f = Math.max(min, size); ; f -= 0.5) { e.style.fontSize = px(f); if (f <= min || (e.offsetHeight <= r.h + 0.5 && e.scrollWidth <= r.w + 1)) break; } return e; }

const pics = {};
export const load = (looks) => Promise.all([...new Set(looks)].map((l) => new Promise((ok, no) => { const i = new Image(); i.onload = () => { pics[l] = i; ok(); }; i.onerror = no; i.src = `a/${l}.webp`; })));
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const ANGLE = (22.5 * Math.PI) / 180;
/** Turns a map of how dark each pixel is (0-1) into round dots of one ink. */
function screen(c, dark, w, h, pitch, colour, ox = 0, oy = 0) {
  const g = c.getContext("2d"), out = g.createImageData(w, h), [r0, g0, b0] = rgb(colour), soft = Math.max(0.12, 1.7 / pitch), k = (2 * Math.PI) / pitch, ca = Math.cos(ANGLE) * k, sa = Math.sin(ANGLE) * k;
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    const d = dark[i]; if (d <= 0.004) continue;
    const X = x + ox, Y = y + oy, t = 0.5 + (Math.cos(X * ca + Y * sa) + Math.cos(Y * ca - X * sa)) / 4, v = clamp((d * 1.04 - t) / soft + 0.5, 0, 1);
    if (v > 0) { const j = i * 4; out.data[j] = r0; out.data[j + 1] = g0; out.data[j + 2] = b0; out.data[j + 3] = v * 255; }
  }
  g.putImageData(out, 0, 0);
}
function sheet(r, parent, css = {}) { const c = document.createElement("canvas"), w = Math.round(r.w * DPR), h = Math.round(r.h * DPR); c.width = w; c.height = h; Object.assign(c.style, { left: px(r.x), top: px(r.y), width: px(w / DPR), height: px(h / DPR), ...css }); parent.append(c); return c; }
/** A fighter in dots. `fig` is how large the whole plate is, `cx` where the head's middle is, `top` where the plate starts; `ground` prints solid ink round them, with a cut edge of paper. */
export function print(look, r, { calm = null, fig, cx = r.w / 2, top = 0, pitch = 5, ground = false, edge = 0, colour = ink, low = 0.05, high = 0.86, fade = 0, side = 0 }, parent = stage, css = {}) {
  const c = sheet(r, parent, ground ? { background: paper, ...css } : css), w = c.width, h = c.height, t = document.createElement("canvas"); t.width = w; t.height = h; const g = t.getContext("2d", { willReadFrequently: true }); g.imageSmoothingQuality = "high";
  const f = fig * DPR, x0 = cx * DPR - f / 2, y0 = top * DPR; g.drawImage(pics[look], x0, y0, f, f);
  const src = g.getImageData(0, 0, w, h).data, dark = new Float32Array(w * h); let rim = null;
  if (edge) { const m = document.createElement("canvas"); m.width = w; m.height = h; const n = m.getContext("2d", { willReadFrequently: true }); for (let a = 0; a < 20; a++) n.drawImage(pics[look], x0 + Math.cos((a * Math.PI) / 10) * edge * DPR, y0 + Math.sin((a * Math.PI) / 10) * edge * DPR, f, f); rim = n.getImageData(0, 0, w, h).data; }
  for (let i = 0; i < w * h; i++) {
    const a = src[i * 4 + 3] / 255, v = src[i * 4] / 255, own = a * Math.pow(clamp((1 - v - low) / (high - low), 0, 1), 0.92), y = Math.floor(i / w) / h;
    const out = ground ? 1 - (rim ? Math.max(a, rim[i * 4 + 3] / 255) : a) : 0;
    dark[i] = Math.min(1, own * (side ? clamp((i % w) / DPR / side, 0, 1) : 1) * (calm ? 1 - calm[2] * clamp((y * h / DPR - calm[0]) / calm[1], 0, 1) : 1) + out + (fade ? clamp((y - (1 - fade)) / fade, 0, 1) ** 1.5 : 0));
  }
  screen(c, dark, w, h, pitch * DPR, colour); return c;
}
/** A band of dots that grow from nothing to solid ink. */
export function wedge(r, pitch, f, colour = ink, parent = stage) { const c = sheet(r, parent), w = c.width, h = c.height, d = new Float32Array(w * h); for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) d[i] = clamp(f(x / w, y / h), 0, 1); screen(c, d, w, h, pitch * DPR, colour); return c; }

// ---- what a tape says
export const word = (g) => WORDS[stepOf(g.lo)][0];
export const range = (g) => `${g.lo}–${g.hi} BPM`;
export const factsHtml = (g, count = true) => `<b class="label">${word(g).toUpperCase()}</b><span>${range(g)}</span>${count ? `<span>${g.n} tracks</span>` : ""}`;
const dotsHtml = (g, size, gap, flat = false) => `<span style="display:flex;gap:${px(gap)};align-items:center">${WORDS.map((_, k) => { const s = size * (0.62 + k * 0.076); return `<i class="pip${k <= stepOf(g.lo) ? " on" : ""}" style="flex:none;width:${px(s)};height:${px(s)};border-width:${phone ? 1.1 : Math.max(1.2, 1.8 * U)}px"></i>`; }).join("")}</span>`;
/** A name down a tape, on two lines if it has them. */
function down(g, r, parent, one = false) {
  const lines = (one || !g.two ? [g.name] : g.two).map((s) => s.toUpperCase()), n = lines.length, f = Math.min(r.w * (n > 1 ? 0.455 : 0.66), (r.h * 0.97) / Math.max(...lines.map(ems)));
  const e = el("vert anton", r, lines.map((l) => `<span>${l}</span>`).join(""), { fontSize: px(f), lineHeight: px(f * 1.04) }, parent); e.style.flexDirection = "column"; if (f > 30 * U) e.classList.add("wear"); return e;
}
export function standing(g, i, r, { capH, extra = 0, artH, nameH, dotH, bpm, pitch, over = null, held = false }) {
  const neg = !own && Math.abs(i - at) % 2 === 0, e = el(`tape ${neg ? "neg" : own && !held ? "" : "line"}`, r, "", scope(g)), base = capH - extra; e.dataset.tape = g.id;
  const calm = over && r.x < over.x + over.w + 8 * U && r.x + r.w > over.x - 4 * U ? [over.y - r.y - capH - (phone ? 14 : 34 * U), phone ? 12 : 30 * U, 0.55] : null;
  const f = Math.min((base * (bpm ? 0.62 : 0.74)) / CAP, (r.w * 0.86) / ems("168")), y = bpm ? base * 0.14 : (base - f * CAP) / 2 + 1, n = type("wear", 0, y, f, g.lo, e); n.style.left = px((r.w - n.offsetWidth) / 2);
  if (bpm) el("anton", R(0, base * 0.14 + f * CAP + 4 * U, r.w, null), "BPM", { fontSize: px(fs(14)), letterSpacing: ".16em", textAlign: "center", paddingLeft: ".16em" }, e);
  const fig = Math.max(artH * 1.1, r.w * 3.55); print(g.looks[g.pick], R(0, capH, r.w, artH), { fig, top: -fig * 0.018 + 2, pitch, ground: neg, edge: neg ? Math.max(1, 2.4 * U) : 0, colour: inks(g)[1], calm }, e);
  el("", R(0, capH + artH, r.w, phone ? 1.5 : 3 * U), "", { background: "currentColor" }, e);
  down(g, R(0, capH + artH + 5 * U, r.w, nameH - 6 * U), e, phone && r.w < 26);
  el("", R(0, r.h - dotH, r.w, dotH * 0.8), dotsHtml(g, phone ? 6.2 : Math.min(12 * U, r.w * 0.135), phone ? 0.7 : r.w * 0.022), { display: "flex", alignItems: "center", justifyContent: "center" }, e);
  return e;
}
/** The open one's name: the second ink, over whatever is there, and its outline printed a little out of place. */
export function overName(lines, x, y, f, lead, parent = stage, slip = phone ? 2 : 5 * U) {
  lines.forEach((l, i) => { const yy = y + i * (f * CAP + lead); type("over hot wear", x, yy, f, l, parent, { zIndex: 6 }); type("key", x + slip, yy + slip, f, l, parent, { zIndex: 7, "--stroke": px(Math.max(1.2, f * 0.011)) }); });
}
export const oneLine = (g) => { const l = namesOf(g); return [l.join(l[0].endsWith("-") ? "" : " ")]; };
export const namesOf = (g) => (g.two ?? [g.name]).map((s) => s.toUpperCase());

// ---- a desk: a TV or a monitor, up to four players
function desk() {
  const M = (square ? 26 : 52) * U, n = G.length, block = H - (square ? 300 : 326) * U, y0 = (square ? 163 : 166) * U, gap = (square ? 5 : 7) * U;
  type("wear", M, 27 * U, 50 * U / CAP, "PICK MUSICAL STYLE");
  const men = crew(), votes = men.filter((c) => c.voted);
  el("facts", { x: null, y: 28 * U, w: null, h: 46 * U }, `<span style="display:flex;gap:${px(8 * U)}">${[0, 1, 2].map((i) => `<i class="pip" style="width:${px(34 * U)};height:${px(34 * U)};${votes[i] ? `background:${PCOL[votes[i].p]}` : ""}"></i>`).join("")}</span><b class="anton" style="font-size:${px(fs(33))};letter-spacing:.03em">3 VOTES LOCKS THE VIBE</b><span style="font-size:${px(fs(21))}">${votes.length} of 4 cast</span>`, { left: "auto", right: px(M) });
  const inner = W - 2 * M, sw = Math.min((inner * 0.685 - gap * (n - 1)) / (n - 1), 118 * U), cw = inner - (n - 1) * (sw + gap), h = block - y0, extra = U < 0.86 ? 15 - 14 * U : 0, capH = Math.max(46 * U, sw * 0.8) + extra, dotH = 26 * U, info = (square ? 212 : 190) * U, nameH = info + 14 * U - dotH, artH = h - capH - nameH - dotH, big = R(M + at * (sw + gap), y0 - 46 * U, cw, h + 46 * U), name = nameBox(big, { info, over: Math.min(sw * 0.9, 90 * U), M });
  // the foot: solid ink, with the tempo as a wedge of dots along its top
  const wh = 38 * U; el("ink", R(0, block + wh - 1, W, H - block - wh + 1)); wedge(R(0, block, W, wh), 8 * U, (x) => (x - 0.15) / 0.72, own ? paper : ink);
  el("", R(0, block, W, Math.max(2, 4 * U)), "", { background: own ? paper : ink });
  const tf = fs(21); type("", M, block + (wh + 3 * U - tf * CAP) / 2 + 2 * U, tf, `◀ EASIEST · ${LO} BPM`, stage, { letterSpacing: ".04em" }); const hard = type("", 0, block + (wh + 3 * U - tf * CAP) / 2 + 2 * U, tf, `${HI} BPM · HARDEST ▶`, stage, { letterSpacing: ".04em", color: own ? ink : paper }); hard.style.left = px(W - M - hard.offsetWidth);
  let x = M;
  G.forEach((g, i) => {
    if (i === at) { x += cw + gap; return; }
    const here = men.filter((c) => c.at === i), up = here.length ? 18 * U : 0, r = R(x, y0 - up, sw, h);
    if (here.length) { el("", R(r.x - 5 * U, r.y - 5 * U, sw + 10 * U, h + up + 5 * U), "", { background: PCOL[here[0].p], boxShadow: `0 0 0 ${px(Math.max(1.5, 2.5 * U))} ${ink}` }); const fw = 52 * U; el("flag", R(r.x + (sw - fw) / 2, r.y - 38 * U, fw, 36 * U), `P${here[0].p + 1}`, { background: PCOL[here[0].p], fontSize: px(fs(25)), boxShadow: `0 0 0 ${px(Math.max(1.5, 2.5 * U))} ${ink}` }); }
    standing(g, i, { ...r, h: h + up }, { capH, extra, artH: artH + up, nameH, dotH, bpm: sw >= 60 * U, pitch: Math.max(2.6, 4.6 * U), over: name, held: !!here.length });
    x += sw + gap;
  });
  poster(big, name, { info, pad: 24 * U });
  // the votes for it, stuck on
  const d = 92 * U; votes.forEach((c, i) => el("sticker", R(big.x + big.w - d - 20 * U, big.y + 24 * U + i * d * 0.95, d, d), `<b style="font-size:${px(fs(33))};font-weight:400">P${c.p + 1}</b><span style="font-size:${px(fs(16))}">VOTED</span>`, { background: PCOL[c.p], transform: `rotate(${i % 2 ? 7 : -8}deg)`, zIndex: 9, boxShadow: `0 0 0 ${px(Math.max(1.5, 2.5 * U))} ${ink}` }));
  const fw = 72 * U; votes.forEach((c, i) => el("flag", R(big.x + big.w / 2 + (i - votes.length / 2) * fw, big.y - 34 * U, fw, 35 * U), `P${c.p + 1}<svg width="${px(17 * U)}" height="${px(17 * U)}" viewBox="0 0 12 12" style="margin-left:${px(5 * U)}"><path d="M1.5 6.5 4.7 9.6 10.5 2.6" fill="none" stroke="currentColor" stroke-width="2.6"/></svg>`, { background: PCOL[c.p], fontSize: px(fs(25)), zIndex: 9, boxShadow: `0 0 0 ${px(Math.max(1.5, 2.5 * U))} ${ink}` }));
  // the players
  const cy = block + wh + 16 * U, legendH = 52 * U, ch = H - cy - legendH, g4 = 16 * U, w4 = (W - 2 * M - 3 * g4) / 4;
  men.forEach((c, i) => card(c, R(M + i * (w4 + g4), cy, w4, ch)));
  el("legend", R(0, H - legendH + 2 * U, W, legendH - 4 * U), [["A", "D", "choose a tape"], ["J", "Enter", "vote"], ["K", "take it back"], ["L", "your weight"]].map((k) => `<span>${k.slice(0, -1).map((v) => `<kbd>${v}</kbd>`).join("")}${k.at(-1)}</span>`).join(""), { color: paper, fontSize: px(fs(19)) });
}
/** Where the open one's name is printed: over its neighbours too, but never past the screen's margins. */
function nameBox(r, { info, over, M = 0 }) {
  const line = oneLine(now)[0], room = r.h - info, width = r.w + Math.min(over, Math.max(0, r.x - M)) + Math.min(over, Math.max(0, W - M - r.x - r.w)), f = Math.min(width / ems(line), (room * 0.4) / CAP), w = ems(line) * f, hh = f * CAP;
  return { line, f, w, hh, x: clamp(r.x + (r.w - w) / 2, M, W - M - w), y: r.y + room - hh - (phone ? 9 : 20 * U) };
}
/** The open tape: a poster of its own. */
function poster(r, name, { info, pad, buttons = 0 }) {
  const e = el("poster", r, "", { zIndex: 4 }); e.dataset.tape = now.id; const room = r.h - info, look = now.looks[now.pick];
  const fig = Math.min(Math.max(r.w * 1.62, room * 1.85), room * 2.15), pitch = phone ? 3.4 : Math.max(4.4, 8 * U);
  print(look, R(0, 0, r.w, room + 2), { fig, cx: r.w * (phone ? 0.56 : 0.53), top: phone ? 2 : 6 * U - fig * 0.012, pitch, calm: [room - name.hh - (phone ? 26 : 60 * U), phone ? 22 : 50 * U, 0.6] }, e);
  const box = el("ink", R(0, room, r.w, info), "", {}, e), f1 = phone ? 13 : fs(24), f2 = phone ? 13 : fs(24);
  const facts = el("facts", R(pad, pad * (phone ? 0.8 : 0.75), null, null), factsHtml(now), { fontSize: px(f1) }, box); for (let f = f1; facts.offsetWidth > r.w - 2 * pad && f > 11; f -= 0.25) facts.style.fontSize = px(f);
  const y = facts.offsetTop + facts.offsetHeight + (phone ? 5 : 9 * U), left = info - y - pad * 0.7 - buttons - (phone ? 0 : 30 * U);
  para("", R(pad, y, r.w - 2 * pad, left), now.blurb, f2, box); if (!phone) el("facts", R(pad, info - pad * 0.7 - 27 * U, r.w - 2 * pad, 27 * U), `<svg width="${px(24 * U)}" height="${px(18 * U)}" viewBox="0 0 24 18" fill="currentColor"><path d="M0 8h3v10H0zM5 2h3v16H5zM10 6h3v12h-3zM15 0h3v18h-3zM20 9h3v9h-3z"/></svg><span style="overflow:hidden;text-overflow:ellipsis">${now.track}</span>`, { fontSize: px(fs(19)), gap: ".55em" }, box);
  el("", R(0, 0, r.w, r.h), "", { border: `${px(phone ? 2 : 5 * U)} solid ${own ? paper : ink}`, zIndex: 3 }, e);
  // the tempo, in the second ink
  const bf = (phone ? 54 : (square ? 92 : 128) * U) / CAP, bx = r.x + (phone ? 9 : 24 * U), by = r.y + (phone ? 10 : 26 * U); overName([String(now.lo)], bx, by, bf, 0, stage, phone ? 1.5 : 4 * U);
  type("over", bx + 2 * U, by + bf * CAP + (phone ? 6 : 13 * U), phone ? 13 : fs(25), "BPM", stage, { letterSpacing: ".18em", zIndex: 6, color: ink });
  // the name: wider than the tape, so it prints over its neighbours too
  overName([name.line], name.x, name.y, name.f, 0);
}
/** A player's card: a slip of paper with their colour down its side. */
function card(c, r) {
  const g = G[c.at], e = el("card", r, "", scope(g)), side = (square ? 44 : 60) * U, col = PCOL[c.p], pad = 14 * U, mine = inks(g)[1];
  el("", R(0, 0, side, r.h), "", { background: col, borderRight: `${px(Math.max(1.5, 3 * U))} solid ${mine}` }, e); const no = type("", 0, 16 * U, (square ? 30 : 38) * U / CAP, `P${c.p + 1}`, e, { color: "#14100c" }); no.style.left = px((side - no.offsetWidth) / 2);
  const pw = r.w * (c.voted ? 0.46 : 0.36), fig = c.voted ? r.h * 1.72 : r.h * 1.36; print(c.look, R(r.w - pw, 0, pw, r.h), { fig, cx: pw * 0.52, top: -fig * 0.012, pitch: Math.max(3, 5 * U), side: 46 * U, colour: mine }, e);
  const x = side + pad, w = r.w - x - pad * 0.6, tw = c.voted ? w - pw * 0.72 : r.w - pw - x - 6 * U, nf = Math.min(32 * U / CAP, tw / ems(c.name.toUpperCase()));
  type("", x, 18 * U, nf, c.name.toUpperCase(), e); const y = 18 * U + 32 * U + 9 * U;
  if (c.voted) type("hot", x, y + 2 * U, Math.min(fs(26), (w * 0.55) / ems(`VOTED ${g.name.toUpperCase()}`)), `VOTED ${g.name.toUpperCase()}`, e);
  else {
    type("", x, y, fs(22), `ON ${g.name.toUpperCase()}`, e, { letterSpacing: ".02em" }); if (!square) { const ff = el("facts", R(x, y + 29 * U, null, null), `<b class="label" style="background:var(--ink);color:var(--paper)">${word(g).toUpperCase()}</b><span>${range(g)}</span>`, { fontSize: px(fs(17)) }, e); para("", R(x, y + 29 * U + ff.offsetHeight + 6 * U, tw, r.h - y - 29 * U - ff.offsetHeight - 14 * U), `${g.blurb}`, fs(16), e); }
  }
  el("facts ink", { x: null, y: r.h - 36 * U, w: null, h: 36 * U }, `<kbd style="background:var(--paper);color:var(--ink)">${c.key}</kbd><span>${c.weight}</span>`, { fontSize: px(fs(17)), gap: ".45em", left: "auto", right: 0, padding: `0 ${px(12 * U)} 0 ${px(8 * U)}` }, e);
}

// ---- a phone on its side
function sideways() {
  const n = G.length, head = 48, gap = 3, l = 12, r = 12, w = W - l - r, y0 = head + 16, base = H - 10, cw = 264, sw = (w - cw - gap * (n - 1)) / (n - 1), h = base - y0, capH = 24, dotH = 13, nameH = 128 + 6 - dotH, artH = h - capH - nameH - dotH, big = R(l + at * (sw + gap), y0 - 8, cw, h + 12), name = nameBox(big, { info: 128, over: 16, M: 6 }); let x = l;
  el("ink", R(0, 0, W, head)); back(R(l, 4, 46, 40)); type("", l + 58, 13, 22 / CAP, "PICK MUSICAL STYLE", stage, { color: paper }); const s = type("", 0, 16, 16 / CAP, "TAP IT AGAIN TO PICK IT", stage, { color: paper, letterSpacing: ".03em" }); s.style.left = px(W - r - s.offsetWidth);
  G.forEach((g, i) => { if (i === at) x += cw + gap; else { standing(g, i, R(x, y0, sw, h), { capH, artH, nameH, dotH, bpm: false, pitch: 2.5, over: name }); x += sw + gap; } });
  poster(big, name, { info: 128, pad: 12, buttons: 50 });
  const by = big.y + big.h - 54; button("alt", R(big.x + 12, by, 100, 42), "NORMAL ↻", 17); button("go", R(big.x + 120, by, big.w - 132, 42), "PICK IT", 22);
}
const back = (r) => { const b = el("btn alt", r, `<svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor"><path d="M14 2v14L3 9z"/></svg>`); b.dataset.tape = "back"; return b; };
const button = (cls, r, text, size) => el(`btn ${cls}`, r, text, { fontSize: px(size), zIndex: 9 });

// ---- a phone held upright: the bill of a gig poster
function upright() {
  const n = G.length, head = 92, gap = 0, openH = 274, pitch = (H - head - 4 - openH) / (n - 1); let y = head, big;
  el("ink", R(0, 0, W, head)); el("", R(12, 9, W - 24, 18), "SWITCH TO LANDSCAPE TO PLAY · PUT ON HEADPHONES", { color: paper, fontSize: "12px", textAlign: "center", whiteSpace: "nowrap" });
  back(R(12, 38, 46, 42)); type("", 70, 47, 25 / CAP, "PICK MUSICAL STYLE", stage, { color: paper });
  G.forEach((g, i) => {
    if (i === at) { big = R(0, y, W, openH); y += openH; return; }
    const neg = !own && (i < at ? i : i - at - 1) % 2 === 1, r = R(0, y, W, pitch - gap), e = el(`tape ${neg ? "neg" : ""}`, r, "", scope(g)); e.dataset.tape = g.id;
    const f = 21 / CAP, ty = (r.h - 21) / 2; type("", 12, ty, f, g.lo, e); const nm = type("wear", 136, (r.h - CAP * Math.min(23 / CAP, (W - 136 - 88) / ems(g.name.toUpperCase()))) / 2, Math.min(23 / CAP, (W - 136 - 88) / ems(g.name.toUpperCase())), g.name.toUpperCase(), e); void nm;
    const fig = 158; print(g.looks[g.pick], R(58, 0, 70, r.h), { fig, top: -fig * 0.034, pitch: 2.5, ground: neg, edge: neg ? 1.2 : 0, colour: inks(g)[1] }, e);
    const d = el("", R(0, 0, null, r.h), dotsHtml(g, 11, 2.2, true), { left: "auto", right: "12px", display: "flex", alignItems: "center" }, e); void d;
    y += pitch;
  });
  // the open one
  const e = el("poster", big, "", { zIndex: 4 }); e.dataset.tape = now.id; const room = 174, look = now.looks[now.pick];
  print(look, R(0, 0, W, room + 1), { fig: 420, cx: W * 0.7, top: -10, pitch: 3.4, calm: [84, 22, 0.5] }, e); el("ink", R(0, room, W, openH - room), "", {}, e);
  el("", R(0, 0, W, 4), "", { background: ink }, e);
  const facts = el("facts", R(12, room + 8, null, null), factsHtml(now), { fontSize: "13px", color: paper }, e); void facts; para("", R(12, room + 29, W - 24, 18), now.blurb, 13, e).style.color = paper;
  overName([String(now.lo)], 12, big.y + 14, 50 / CAP, 0, stage, 1.5); type("over", 100, big.y + 50, 14 / CAP, "BPM", stage, { letterSpacing: ".16em", zIndex: 6, color: ink });
  const one = oneLine(now), f = Math.min((W - 24) / Math.max(...one.map(ems)), 76 / CAP); overName(one, 12, big.y + room - f * CAP - 6, f, 5, stage, 2);
  button("alt", R(12, big.y + openH - 52, 112, 44), "NORMAL ↻", 18); button("go", R(132, big.y + openH - 52, W - 144, 44), "PICK IT", 25);
}

export async function run(draw) {
  await document.fonts.load("100px Anton"); measure();
  await load([...G.map((g) => g.looks[g.pick]), ...crew().map((c) => c.look)]);
  const wear = new Image(); wear.src = "a/over_ink.webp"; await wear.decode();
  draw(); await new Promise((ok) => setTimeout(ok, /[?&]live\b/.test(location.search) ? 60 : 700)); document.body.dataset.ready = "1";
}
if (!q.has("bill")) run(tall ? upright : phone ? sideways : desk);
