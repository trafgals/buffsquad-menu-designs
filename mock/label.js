// 10. White Label: the sleeve of a techno twelve-inch around 2001, and the racing games that borrowed the look.
import { CAP, G, H, HI, LO, NOTES, R, ROWS, U, VERSION, W, at, clamp, dice, el, ems, face, fs, hit, lerp, load, men, menuKeys, mix, nameLines, now, oneName, para, phone, px, range, rest, row, safe, square, stage, tall, type, votes } from "./base.js";
import { BLOCK, PEN, set } from "./strokes.js";
import { ends, screen } from "./screen.js";
import { dots, facts, figure, info } from "./tapes.js";
const INK = "#0b0c0f", PAPER = "#f4f5f6", PALE = "#e4e7ea", HOT = "#ff4b00", GAP = 2.02, TALL = 6 + PEN;
/** How wide a line of block letters is for one unit of height. */
const wideBy = (t) => (set(t, BLOCK, GAP).width + PEN) / TALL;
/** A line of block letters, `h` tall with its strokes. `down` turns it to read from top to bottom. */
function blk(t, x, y, h, { col = INK, css = {}, cls = "", down = false } = {}, parent) {
  const s = set(t, BLOCK, GAP), w = wideBy(t) * h, p = PEN / 2, d = s.out.flatMap(([dx, ls]) => ls.map((l) => "M" + l.map(([a, b]) => `${(dx + a + p).toFixed(2)} ${(b + p).toFixed(2)}`).join("L"))).join("");
  const e = el(`blk ${cls}`, R(down ? x + h : x, y, w, h), `<svg viewBox="0 0 ${(s.width + PEN).toFixed(2)} ${TALL}" width="${w}" height="${h}" style="display:block;overflow:visible"><path d="${d}" fill="none" stroke="${col}" stroke-width="${PEN}" stroke-linejoin="miter" stroke-miterlimit="2.2"/></svg>`, { ...(down ? { transformOrigin: "0 0", transform: "rotate(90deg)" } : {}), ...css }, parent); e.w = w; return e;
}
/** A line of block letters as large as it goes. */
const fit = (t, most, h) => Math.min(h, most / wideBy(t));
/** A box with two corners cut off, the way the letters are cut. Put things in its `.body`. */
function plate(r, c, { fill = "#fff", line = INK, lw = phone ? 1.5 : 2.5 * U, css = {}, cls = "" } = {}, parent) {
  const e = el(cls, r, "", css, parent), k = lw / 2, w = r.w, h = r.h; e.body = el("", R(0, 0, w, h), "", { background: fill, clipPath: `polygon(${c}px 0, 100% 0, 100% calc(100% - ${c}px), calc(100% - ${c}px) 100%, 0 100%, 0 ${c}px)` }, e);
  if (line) el("", R(0, 0, w, h), `<svg width="${w}" height="${h}" style="display:block"><path d="M${c} ${k}H${w - k}V${h - c}L${w - c} ${h - k}H${k}V${c}z" fill="none" stroke="${line}" stroke-width="${lw}"/></svg>`, { zIndex: 5, pointerEvents: "none" }, e); return e;
}
const svg = (w, h, body, css = {}, r = R(0, 0, w, h), parent) => el("", r, `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block;overflow:visible">${body}</svg>`, { pointerEvents: "none", ...css }, parent);
const cross = (x, y, s, col = INK, lw = 1.5) => `<path d="M${x - s} ${y}H${x + s}M${x} ${y - s}V${y + s}" stroke="${col}" stroke-width="${lw}" fill="none"/>`;
const chev = (n, s, col) => `<svg width="${px(s * (0.52 * n + 0.2))}" height="${px(s)}" viewBox="0 0 ${5.2 * n + 2} 10" style="display:block">${[...Array(n)].map((_, i) => `<path d="M${i * 5.2} 0h3l4 5-4 5h-3l4-5z" fill="${col}"/>`).join("")}</svg>`;
const bars = (t, w, h, col = INK) => { const r = dice([...t].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)); let x = 0, d = ""; while (x < 98) { const b = 1 + Math.floor(r() * 3), s = 1 + Math.floor(r() * 2.3); d += `M${x} 0h${b}v10h-${b}z`; x += b + s; } return `<svg viewBox="0 0 100 10" preserveAspectRatio="none" width="${px(w)}" height="${px(h)}" style="display:block"><path d="${d}" fill="${col}"/></svg>`; };
/** Every genre's own mark, on a 24 x 24 grid. */
const line = (d, w = 2.8) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}"/>`, solid = (d, t = "") => `<path d="${d}" fill="currentColor" fill-rule="evenodd"${t ? ` transform="translate(${t})"` : ""}/>`;
const MARK = {
  "glitch-psydub": solid("M2.6 8.6A10 10 0 0 1 21.4 8.6z", "-2 0") + solid("M2.4 9.8H21.6A10 10 0 0 1 21.6 14.2H2.4A10 10 0 0 1 2.4 9.8z", "2 0") + solid("M2.6 15.4H21.4A10 10 0 0 1 2.6 15.4z", "-1 0"), house: solid("M12 1.6 22 10.6V22H15V14H9V22H2V10.6z"), krushfunk: solid("M1 3.5 8.8 12 1 20.5zM23 3.5 15.2 12 23 20.5zM10.4 2h3.2v20h-3.2z"),
  "world-montagem": `<g fill="none" stroke="currentColor" stroke-width="2.3"><circle cx="12" cy="12" r="9.8"/><ellipse cx="12" cy="12" rx="4.4" ry="9.8"/><path d="M2.5 12h19M4 6.8h16M4 17.2h16"/></g>`, "uk-garage": solid("M2 22V13.4H11.4V4.6H22V22z"), phonk: solid("M8 1.5h8V7h4L22.5 22.5h-21L4 7H8zM10.4 3.9V7h3.2V3.9z"),
  synthwave: solid("M2 11.6a10 10 0 0 1 20 0zM2.2 13.4H21.8L21.2 15.8H2.8zM4 17.6H20L18.4 19.4H5.6zM8 21H16L14.6 22H9.4z"), techno: line("M1 17.5V6.5H8.6V17.5H15.4V6.5H23V17.5", 3.2), psytrance: line("M12 12a2.2 2.2 0 0 1 4.4 0a4.6 4.6 0 0 1-9.2 0a7 7 0 0 1 14 0a9.4 9.4 0 0 1-17 5.6", 2.6),
  dubstep: line("M1 12C2.2 8.6 3.6 8.6 4.8 12S7.4 15.4 8.6 12C10.4 1 13 1 14.4 12S18.4 23 20 12L23 12", 2.8), purplesound: solid("M12 1.2 21.4 6.6V17.4L12 22.8 2.6 17.4V6.6zM12 4.6 5.6 8.3V15.7L12 19.4 18.4 15.7V8.3zM12 8.6a3.4 3.4 0 1 0 .01 0z"), "uk-grime": solid("M2 22V9.5H7.4V22zM9.2 22V2H14.8V22zM16.6 22V6.4H22V22z"),
  "tech-house": line("M3.4 21V11L12 3.4 20.6 11V21z", 2.8) + solid("M12 10.6a3.4 3.4 0 1 0 .01 0z"), jungle: solid("M2.6 21.4C1 9 9 1.6 22.4 1.6 22.4 15 15 23 2.6 21.4zM5.6 19.8 17.6 7.6 16.4 6.4 4.2 18.4z"), "dnb-gabber": solid("M12 .6 14.4 7 20.1 3.9 17 9.6 23.4 12 17 14.4 20.1 20.1 14.4 17 12 23.4 9.6 17 3.9 20.1 7 14.4.6 12 7 9.6 3.9 3.9 9.6 7z"),
};
const mark = (g, x, y, s, col, parent, css = {}) => el("mark", R(x, y, s, s), `<svg width="${px(s)}" height="${px(s)}" viewBox="0 0 24 24" style="display:block">${MARK[g.id] ?? ""}</svg>`, { color: col, ...css }, parent);
/** Slow is white, fast is red, the fastest is black. */
const HEAT = [[0, "#ffffff"], [0.1, "#e3e8ec"], [0.24, "#ffe45e"], [0.4, "#ffb21f"], [0.56, "#ff7a12"], [0.72, "#ff4300"], [0.88, "#d8160c"], [1, "#1a1b20"]];
const heat = (t) => { const k = HEAT.findIndex(([a], i) => i === HEAT.length - 2 || t <= HEAT[i + 1][0]), [a, x] = HEAT[k], [b, y] = HEAT[k + 1]; return mix(x, y, clamp((t - a) / (b - a), 0, 1)); };
const chip = (i) => heat(i / (G.length - 1)), over = (i) => (i >= G.length - 2 ? "#fff" : INK);
/** The big mark behind a fighter: a shade of the tape's own colour. */
const ghost = (c) => mix(c, at < 2 ? INK : "#ffffff", at < 2 ? 0.12 : at > G.length - 3 ? 0.16 : 0.42);
/** How fast the open tape is, on a label of its own so nothing behind it gets in the way. */
function price(x, y, h, parent) { const n = String(now.lo), pad = h * 0.36, w = wideBy(n) * h + pad * 2, hh = h * 1.9 + (phone ? 4 : 0), e = plate(R(x, y, w, hh), h * 0.3, { css: { zIndex: 4 } }, parent), c = phone ? 9.6 : Math.max(h * 0.3, 11); blk(n, pad, h * 0.32, h, {}, e.body); type("", 0, h * 1.32 + (hh - h * 1.32 - c) / 2, c, "BPM", { width: px(w), textAlign: "center", letterSpacing: ".22em", paddingLeft: ".22em" }, e.body); return e; }
async function begin() { face('700 condensed Bahnschrift, "DIN Alternate", "Roboto Condensed", "Arial Narrow", sans-serif'); }

// ---- the main menu
export async function menu() { await begin(); await load(tall ? ["label_a.webp", "label_b.webp"] : ["label_squad.webp"]); tall ? menuUp() : menuFlat(); }
/** One row of the menu: a number, a name and, when it's lit, a run of arrows into the picture. */
function bar(r, x, y, w, h, on, { size, lead = 0, cut = h * 0.26, lines = [r.name], ix = h * 0.98 } = {}) {
  const e = plate(R(x, y, w, h), cut, { fill: on ? INK : "#fff", line: on ? null : INK, cls: "bar" }), n = `0${ROWS.indexOf(r) + 1}`, nh = Math.min(size, (h / lines.length) * 0.56), nw = wideBy(n) * nh;
  el("", R(0, 0, lead + ix, h), "", { background: on ? HOT : PALE }, e.body); blk(n, lead + (ix - nw) / 2, (h - nh) / 2, nh, { col: INK }, e.body);
  const step = size * 1.24, y0 = (h - size - (lines.length - 1) * step) / 2; lines.forEach((t, i) => blk(t, lead + ix + size * 0.55, y0 + i * step, size, { col: on ? "#fff" : INK }, e.body));
  if (on) { const s = Math.min(h * 0.44, size), n3 = phone ? 2 : 3; el("", { x: null, y: lines.length > 1 ? y0 + (size - s) / 2 : (h - s) / 2, w: null, h: null }, chev(n3, s, HOT), { right: px(lines.length > 1 ? 22 : h * 0.3) }, e.body); } hit(r.id, R(x, y, w, h)); return e;
}
function menuFlat() {
  const u = phone ? 0.38 : U, m = phone ? safe.l + 4 : 60 * U, sw = phone ? 590 : Math.min(1520 * U, W * 0.92), sh = sw * 0.5625, sx = W - sw - (phone ? 18 : 6 * U), foot = phone ? 6 : 24 * U, words = phone ? 22 : 88 * U, y1 = H - foot - words - (phone ? 5 : (square ? 80 : 17) * U), floor = y1 + (phone ? 21 : 73 * U), sy = floor - sh * 0.957, x0 = Math.max(phone ? 250 : 500 * U, sx - 40 * u);
  const cut = 150 * u; el("", R(x0, 0, W - x0, y1), "", { background: HOT, clipPath: `polygon(${cut}px 0, 100% 0, 100% 100%, 0 100%, 0 ${cut}px)` });
  // big letters out of the edge of the sleeve, and the printer's marks
  blk("SQUAD", x0 + 210 * u, y1 - 560 * u, 620 * u, { col: "#ff6a1f", css: { clipPath: `inset(-40px ${px(Math.max(0, x0 + 210 * u + wideBy("SQUAD") * 620 * u - W))} ${px(Math.max(0, y1 - 560 * u + 620 * u - y1))} 0)` } });
  let lines = ""; const lw = phone ? 1 : 2 * U; for (const [x, y] of [[m, y1], [x0 + cut + 40 * u, 26 * u], [W - 40 * u, 26 * u], [W - 40 * u, y1 - 40 * u]]) lines += cross(x, y, 13 * u, INK, lw); lines += `<path d="M0 ${y1}H${W}" stroke="${INK}" stroke-width="${lw}"/>`; svg(W, H, lines);
  const th = fit("BUFF SQUAD", phone ? 400 : W * 0.76, phone ? 52 : 196 * U); blk("BUFF SQUAD", m, phone ? 14 : 38 * U, th);
  el("squad", R(sx, sy, sw, sh), "", { background: "url(a/label_squad.webp) 0 0 / 100% 100%" });
  const hOn = phone ? 52 : 122 * U, hOff = phone ? 35 : 72 * U, g = phone ? 4 : 11 * U, all = hOn + 3 * (hOff + g), big = phone ? 27 : 66 * U, small = phone ? 16.5 : 35 * U; let y = y1 - all;
  for (const r of ROWS) { const on = r === row; if (on) bar(r, 0, y, m + hOn * 0.98 + wideBy(r.name) * big + big * 0.55 + hOn * (phone ? 1.05 : 1.35), hOn, true, { size: big, lead: m }); else bar(r, m, y, phone ? 230 : 520 * U, hOff, false, { size: small }); y += (on ? hOn : hOff) + g; }
  const tw = Math.max(phone ? 250 : 480 * U, Math.min(sx + sw * 0.152 - m - (phone ? 6 : 14 * U), 900 * U)); para("line", R(m, H - foot - words, tw, words), `${row.tag ? `<b class="label">${row.tag}</b>` : ""}${phone ? row.short : row.line}`, phone ? 15 : fs(23));
  if (phone) { const v = el("", { x: null, y: 13, w: null, h: null }, VERSION, { right: px(safe.r - 26), fontSize: "12px" }); void v; return; }
  el("keys", { x: null, y: H - 48 * U, w: null, h: 34 * U }, menuKeys("up"), { right: px(590 * U), fontSize: px(fs(21)) }); el("", { x: null, y: H - 46 * U, w: null, h: 30 * U }, bars(VERSION, 200 * U, 30 * U), { right: px(m) }); el("", { x: null, y: H - 43 * U, w: null, h: null }, VERSION, { right: px(m + 216 * U), fontSize: px(fs(18)) });
}
function menuUp() {
  const y0 = 82, y1 = 566, cut = 46; el("", R(0, y0, W, y1 - y0), "", { background: HOT, clipPath: `polygon(${cut}px 0, 100% 0, 100% 100%, 0 100%, 0 ${cut}px)` }); blk("SQ", 74, y0 + 60, 330, { col: "#ff6a1f", css: { clipPath: "inset(-20px 0 0 0)" } }); el("mid", R(8, 8, W - 16, 18), NOTES, { fontSize: "12px", whiteSpace: "nowrap" });
  const th = fit("BUFF SQUAD", W - 28, 60); blk("BUFF SQUAD", 14, 38, th);
  el("", R(W - 334, 104, 340, 340 * 1.1555), "", { background: "url(a/label_a.webp) 0 0 / 100% 100%" }); el("", R(-6, 286, 404, 404 * 1.001), "", { background: "url(a/label_b.webp) 0 0 / 100% 100%", filter: "drop-shadow(2px 0 0 #fff) drop-shadow(-2px 0 0 #fff) drop-shadow(0 -2px 0 #fff)" }); el("", R(0, y1, W, H - y1), "", { background: PAPER, borderTop: `2px solid ${INK}` });
  const hOn = 112, y = y1 - 42; bar(row, 0, y, W - 14, hOn, true, { size: row.id === "night" ? 40 : 44, lines: row.id === "night" ? ["START", "THE NIGHT"] : [row.name], lead: 8, ix: 62, cut: 22 });
  para("line", R(14, y + hOn + 9, W - 28, 22), `${row.tag ? `<b class="label">${row.tag}</b>` : ""}${row.short}`, 14.5); const a = y + hOn + 38, h = (H - safe.b - 20 - a) / 3; rest.forEach((r, i) => bar(r, 14, a + h * i, W - 28, h - 5, false, { size: 21, ix: 48 })); el("mid", R(0, H - safe.b - 16, W, 16), VERSION, { fontSize: "12px" });
}

// ---- the genre select: a colour card of tapes, white for the slowest and black for the fastest
const PIC = (g) => `label_${g.id}.webp`;
export async function genre() {
  await begin(); await load(G.map(PIC));
  await screen({
    plan: { gap: 8 }, pip: (v, d) => `<i style="display:block;width:${px(d)};height:${px(d)};border:${px(3 * U)} solid ${INK};background:${v ? v.col : "transparent"};clip-path:polygon(28% 0,100% 0,100% 72%,72% 100%,0 100%,0 28%)"></i>`,
    wall(P) { blk(String(now.lo), phone ? -10 : -30 * U, phone ? (tall ? 60 : 30) : 96 * U, phone ? (tall ? 260 : 380) : 1010 * U, { col: "#e9ecee" }); if (phone) return; const y = 96 * U; svg(W, H, `<path d="M${P.M} ${y}H${W - P.M}" stroke="${INK}" stroke-width="${2 * U}"/>${[P.M, W - P.M].map((x) => cross(x, y, 10 * U, INK, 2 * U)).join("")}`); },
    title(t, x, y, cap) { blk(t, x, y, fit(t, W - x - (tall ? 14 : 0), cap * (phone ? 1 : 1.02))); },
    spine({ g, i, r, here }, P) {
      const c = chip(i), ink = over(i), k = phone ? 6 : 16 * U, halo = here.length && plate(R(r.x - 7 * U, r.y - 7 * U, r.w + 14 * U, r.h + 14 * U), k + 4 * U, { fill: here[0].col }), e = plate(r, k, { cls: "spine" }), b = e.body, nameH = r.h * (phone ? 0.52 : 0.485), top = r.h - nameH; e.dataset.tape = g.id; void halo;
      el("", R(0, 0, r.w, top), "", { background: c }, b); const n = String(g.lo), nh = Math.min(phone ? 15.5 : 33 * U, (r.w - (phone ? 8 : 18 * U)) / wideBy("168")); const claps = g.id === "tech-house", hw = r.w * (claps ? (phone ? 0.7 : 0.62) : phone ? 0.96 : 0.8); figure(PIC(g), R(0, 0, r.w, top), { head: hw, top: (phone ? 31 : 90 * U) + (claps ? hw * 1.17 : phone ? 0 : 2 * U), cls: i === G.length - 1 ? "grey rim" : "grey", cut: true }, b);
      blk(n, (r.w - wideBy(n) * nh) / 2, phone ? 8 : 18 * U, nh, { col: ink }, b); if (!phone) type("", 0, 60 * U, fs(13) * CAP, "BPM", { width: px(r.w), textAlign: "center", letterSpacing: ".2em", paddingLeft: ".2em", color: ink }, b);
      el("", R(0, top, r.w, phone ? 1.5 : 2.5 * U), "", { background: INK }, b); const ls = nameLines(g).map((l) => l.replace(" /", "/")), ms = phone ? 17 : 38 * U, room = nameH - ms - (phone ? 30 : 74 * U), y0 = top + (phone ? 6 : 14 * U), h = Math.min((r.w * (ls.length > 1 ? 0.71 : 0.44)) / ls.length, ...ls.map((l) => room / wideBy(l))), gap = h * 0.26, all = h * ls.length + gap * (ls.length - 1); ls.forEach((l, j) => blk(l, (r.w - all) / 2 + (ls.length - 1 - j) * (h + gap), y0, h, { down: true }, b));
      mark(g, (r.w - ms) / 2, r.h - ms - (phone ? 18 : 44 * U), ms, INK, b); el("dots", R(0, r.h - (phone ? 13 : 33 * U), r.w, phone ? 9 : 18 * U), dots(g, phone ? 5.4 : 10.5 * U, phone ? 0.7 : 2 * U, INK, "transparent", phone ? 1 : 1.5), {}, b); void P;
    },
    scale(r, P) {
      const [a, b] = ends(P, { y: 1 * U }), x0 = a + 26 * U, x1 = b - 26 * U, X = (v) => lerp(x0, x1, (v - LO) / (HI - LO)), y = r.y + 9 * U; let s = `<path d="M${x0} ${y}H${x1}" stroke="${INK}" stroke-width="${2 * U}"/>`; for (let v = LO; v <= HI; v += 1) { const big = v % 10 === 0; s += `<path d="M${X(v)} ${y}v${(big ? 15 : 8) * U}" stroke="${INK}" stroke-width="${(big ? 2.6 : 1.4) * U}"/>`; }
      G.forEach((g, i) => { if (G[i - 1]?.lo !== g.lo) s += `<rect x="${X(g.lo) - 6 * U}" y="${y - 6 * U}" width="${12 * U}" height="${12 * U}" fill="${chip(i)}" stroke="${INK}" stroke-width="${2 * U}"/>`; }); s += `<path d="M${X(now.lo) - 13 * U} ${y - 21 * U}h${26 * U}l${-13 * U} ${20 * U}z" fill="${HOT}" stroke="${INK}" stroke-width="${2 * U}"/>`; svg(W, H, s, { zIndex: 7 });
      for (let v = 120; v < HI; v += 10) if (Math.abs(X(v) - X(now.lo)) > 0) type("ends", X(v) - 20 * U, y + 17 * U, fs(14) * CAP, String(v), { width: px(40 * U), textAlign: "center" });
    },
    open(r, P) {
      const c = chip(at), k = phone ? 16 : 40 * U, low = phone ? 134 : (square ? 232 : 206) * U, bh = phone ? 46 : 100 * U, room = r.h - low - bh, e = plate(r, k, { css: { zIndex: 6 }, lw: phone ? 2 : 4 * U }), b = e.body, n = String(now.lo); e.dataset.tape = now.id; if (votes[0] && !phone) plate(R(r.x - 9 * U, r.y - 9 * U, r.w + 18 * U, r.h + 18 * U), k + 5 * U, { fill: votes[0].col, css: { zIndex: 5 } });
      el("", R(0, 0, r.w, room), "", { background: c }, b); const ms = room * 0.96; mark(now, r.w * 0.56 - ms / 2, room * 0.03, ms, ghost(c), b); figure(PIC(now), R(0, 0, r.w, room), { head: Math.min(r.w * 0.27, room * 0.36), top: phone ? 12 : room * 0.09, cx: r.w * 0.56, cut: true, cls: at === G.length - 1 ? "rim" : "" }, b); price(phone ? 9 : 24 * U, phone ? 10 : 24 * U, phone ? 22 : (square ? 46 : 58) * U, b);
      el("", R(0, room, r.w, bh), "", { background: INK }, b); mark(now, phone ? 11 : 26 * U, room + bh * 0.2, bh * 0.6, HOT, b); const t = oneName(now).replace(" / ", "/"), nx = phone ? 48 : 106 * U, tw = r.w - nx - (phone ? 12 : 26 * U), h = fit(t, tw, bh * 0.52); blk(t, nx, room + (bh - h) / 2, h, { col: "#fff" }, b);
      info(R(0, room + bh, r.w, low), { pad: phone ? 12 : 26 * U, buttons: phone ? 48 : 0 }, b); if (!phone) el("", { x: null, y: r.h - 58 * U, w: null, h: null }, bars(now.id, 118 * U, 30 * U), { right: px(48 * U), background: "#fff", padding: `0 0 0 ${px(14 * U)}` }, b);
      if (!phone) votes.forEach((v, i) => { const d = 92 * U, s = plate(R(r.w - d - 22 * U, 24 * U + i * (d + 10 * U), d, d), 18 * U, { fill: v.col, css: { zIndex: 6 } }, e), t2 = `P${v.p + 1}`, q = 36 * U; blk(t2, (d - wideBy(t2) * q) / 2, 16 * U, q, {}, s.body); type("", 0, 62 * U, 14 * U, "VOTED", { width: px(d), textAlign: "center", letterSpacing: ".08em" }, s.body); });
    },
    card(c, r) {
      const e = plate(r, 22 * U, { cls: "card" }), b = e.body, g = c.g, pw = r.h * (square ? 0.64 : 0.8), x = 72 * U, room = r.w - pw - x - 10 * U; el("", R(0, 0, 56 * U, r.h), "", { background: c.col }, b); blk(`P${c.p + 1}`, 10 * U, 0, 36 * U, { down: true, css: { top: px(r.h / 2 - (wideBy("P1") * 36 * U) / 2) } }, b); el("", R(56 * U, 0, 2.5 * U, r.h), "", { background: INK }, b);
      el("", R(r.w - pw, 0, pw, r.h), "", { background: chip(c.at), borderLeft: `${px(2.5 * U)} solid ${INK}` }, b); figure(PIC(g), R(r.w - pw + 2.5 * U, 0, pw, r.h), { head: r.h * 0.4, top: r.h * 0.1, cls: c.at === G.length - 1 ? "grey rim" : "grey", cut: true }, b);
      const nm = c.name.toUpperCase(); type("", x, 18 * U, Math.min(31 * U, (room / ems(nm)) * CAP), nm, {}, b); const t = c.voted ? `VOTED ${oneName(g)}` : `ON ${oneName(g)}`; type("", x, 64 * U, Math.min(fs(22) * CAP, (room / ems(t)) * CAP), t, { color: c.voted ? "#e03c00" : INK, letterSpacing: ".01em" }, b);
      if (!square) el("facts", R(x, 92 * U, null, null), facts(g, "label", false), { fontSize: px(fs(16)), gap: ".3em" }, b); el("facts", R(x, r.h - 46 * U, null, 28 * U), `<kbd>${c.key}</kbd><span>${c.weight}</span>`, { fontSize: px(fs(18)), gap: ".5em" }, b);
    },
    head(r) { el("", r, "", { background: "#fff", borderBottom: `2px solid ${INK}` }); },
    btn(cls, r, html, size) { const go = cls.includes("go"), e = plate(r, 9, { fill: go ? HOT : "#fff", css: { zIndex: 14 } }); el("btn", R(0, 0, r.w, r.h), html, { fontSize: px(size) }, e.body); return e; },
    line({ g, i, r }) {
      const e = plate(R(5, r.y + 1.5, W - 10, r.h - 3), 7, { cls: "spine" }), b = e.body, h = r.h - 3; e.dataset.tape = g.id; el("", R(0, 0, 112, h), "", { background: chip(i), borderRight: `1.5px solid ${INK}` }, b); blk(String(g.lo), 11, (h - 15) / 2, 15, { col: over(i) }, b); figure(PIC(g), R(61, 0, 50, h), { head: 22, top: 1.5, cx: 25, cls: i === G.length - 1 ? "grey rim" : "grey", cut: true }, b);
      const n = g.name.toUpperCase().replace(" / ", "/"), k = fit(n, W - 10 - 124 - 78, 17); blk(n, 124, (h - k) / 2, k, {}, b); el("dots", R(null, 0, null, h), dots(g, 9.5, 2, INK), { right: "10px" }, b);
    },
    openUp(r) {
      const c = chip(at), w = W - 10, e = plate(R(5, r.y + 1, w, r.h - 2), 18, { css: { zIndex: 6 }, lw: 2.5 }), b = e.body, room = 116, bh = 46, n = String(now.lo); e.dataset.tape = now.id; el("", R(0, 0, w, room), "", { background: c }, b); mark(now, w * 0.64 - 62, 2, 124, ghost(c), b); figure(PIC(now), R(0, 0, w, room), { head: 62, top: 9, cx: w * 0.64, cut: true, cls: at === G.length - 1 ? "rim" : "" }, b); price(10, 11, 26, b); void n;
      el("", R(0, room, w, bh), "", { background: INK }, b); mark(now, 12, room + 9, 28, HOT, b); const t = oneName(now).replace(" / ", "/"), h = fit(t, w - 52 - 14, 27); blk(t, 52, room + (bh - h) / 2, h, { col: "#fff" }, b); info(R(0, room + bh, w, 68), { pad: 12, track: false }, b);
    },
  });
}
void [men, stage, range, solid];
