// 9. Kandi: a disposable camera's flash at a happy hardcore rave in 1999, and the bead bracelets everybody swapped.
import { CAP, G, H, HI, LO, NOTES, R, ROWS, U, VERSION, W, at, canvas, clamp, el, ems, fs, hit, lerp, load, men, menuKeys, mix, nameLines, now, oneName, para, phone, pic, px, rest, rgba, row, safe, square, stage, tall, type, votes } from "./base.js";
import { NEON, charm, cuff, hang, pony, row as cubes, rowW, stack } from "./beads.js";
import { letters } from "./glyph.js";
import { ends, screen } from "./screen.js";
import { dots, facts, figure, info } from "./tapes.js";
const N = NEON, MIX = { night: [N.pink, N.yellow, N.blue, N.green, N.orange, N.purple], hardcore: [N.red, N.black, N.white, N.black], versus: ["#ff3b3b", "#3b8bff", "#4cff6a", "#ffd23b"], options: [N.white, N.aqua, N.purple] };
export async function menu() { await letters(); await load([tall ? "kandi_up.webp" : "kandi_main.webp"]); tall ? menuUp() : menuFlat(); }
/** The four rows on their strings, the lit one brighter and larger. `lay` gives each row's middle and size. */
function strings(g, list) { for (const { r, y, cap, sag } of list) { const on = r === row, b = hang(g, r.name, { x0: -0.6 * cap, x1: W + 0.6 * cap, y: y - sag, sag, cap, colours: MIX[r.id], seed: r.id.length * 7, dim: on ? 0 : 0.26, glow: on ? "rgba(255,240,120,.9)" : null, plastic: on ? "#fffbe0" : "#ffffff" }); hit(r.id, R(0, y - cap / 2 - 4, W, cap + 8)); void b; } }
function menuFlat() {
  pic("kandi_main.webp", R(0, 0, W, H), { cx: 0.5, cy: phone ? 0.46 : W / H > 2.2 ? 0.4 : 0.35 }); el("", R(0, H * 0.42, W, H * 0.58), "", { background: "linear-gradient(transparent, rgba(12,2,14,.62) 55%, rgba(12,2,14,.92))" });
  const g = canvas(R(0, 0, W, H)), bead = phone ? 7.7 : 21 * U; cuff(g, "BUFF SQUAD", { x: -bead / 2, y: -bead * 0.75, w: W + bead, bead });
  const broad = !phone && W / H > 2.2, on = Math.min(phone ? 45 : (broad ? 100 : 112) * U, (W * 0.86) / 15), off = phone ? 22 : 54 * U, step = phone ? 28 : (broad ? 70 : 78) * U, foot = phone ? safe.b + 45 : 150 * U; let y = H - foot - off * 0.6; const list = []; for (const r of [...ROWS].reverse()) { const lit = r === row, cap = lit ? on : off; if (lit) y -= (on - off) / 2 + (phone ? 4 : 10 * U); list.push({ r, y, cap, sag: phone ? 8 : 30 * U }); y -= lit ? (on + step) / 2 + (phone ? 7 : 14 * U) : step; } strings(g, list.reverse());
  if (phone) { para("soft mid", R(safe.l, H - safe.b - 42, W - 2 * safe.l, 22), `<b class="label" style="margin-right:.6em">${row.tag || "SOUND"}</b>${row.short}`, 15); el("stamp", { x: null, y: H - safe.b - 15, w: null, h: null }, VERSION, { right: px(safe.r + 8), fontSize: "12px" }); return; }
  para("soft mid", R(W * 0.17, H - 124 * U, W * 0.66, 66 * U), `${row.tag ? `<b class="label" style="margin-right:.6em">${row.tag}</b>` : ""}${row.line}`, 25 * U); el("keys soft", R(0, H - 54 * U, W, 40 * U), menuKeys("up"), { justifyContent: "center", fontSize: px(fs(20)) }); el("stamp", { x: null, y: H - 48 * U, w: null, h: null }, VERSION, { right: px(56 * U), fontSize: px(fs(18)) });
}
function menuUp() {
  const bead = W / 50, top = safe.t - 18, g0 = 9 * bead * 0.98; pic("kandi_up.webp", R(0, top + g0 - 6, W, H * 0.66 - 24 - (top + g0 - 6)), { cx: 0.5, cy: 0.3 }); el("", R(0, 0, W, top + 6), "", { background: "#1d0a18" }); el("", R(0, H * 0.58, W, H * 0.42), "", { background: "linear-gradient(transparent, #14040f 13%)" });
  el("soft mid", R(8, 8, W - 16, 18), NOTES, { fontSize: "12px", whiteSpace: "nowrap" }); const g = canvas(R(0, 0, W, H)); cuff(g, "BUFF SQUAD", { x: -bead / 2, y: top, w: W + bead, bead });
  const y0 = H * 0.66; if (row.id === "night") { hang(g, "START", { x0: -20, x1: W + 20, y: y0 - 12, sag: 12, cap: 50, colours: MIX.night, seed: 4, glow: "rgba(255,240,120,.9)", plastic: "#fffbe0" }); hang(g, "THE NIGHT", { x0: -20, x1: W + 20, y: y0 + 44, sag: 12, cap: 41, colours: MIX.night, seed: 9, glow: "rgba(255,240,120,.9)", plastic: "#fffbe0" }); hit(row.id, R(0, y0 - 26, W, 106)); }
  else { hang(g, row.name, { x0: -20, x1: W + 20, y: y0 + 14, sag: 12, cap: Math.min(56, (W * 0.9) / row.name.length), colours: MIX[row.id], seed: 4, glow: "rgba(255,240,120,.9)", plastic: "#fffbe0" }); hit(row.id, R(0, y0 - 14, W, 80)); }
  para("soft mid", R(16, y0 + 84, W - 32, 24), `${row.tag ? `<b class="label" style="margin-right:.6em">${row.tag}</b>` : ""}${row.short}`, 14); const a = y0 + 114, step = (H - safe.b - 20 - a) / 3; rest.forEach((r, i) => { hang(g, r.name, { x0: -20, x1: W + 20, y: a + step * (i + 0.5) - 6, sag: 6, cap: 25, colours: MIX[r.id], seed: r.id.length * 7, dim: 0.2 }); hit(r.id, R(0, a + step * i, W, step)); });
  el("stamp mid", R(0, H - safe.b - 15, W, 16), VERSION, { fontSize: "12px" });
}

// ---- the genre select: neon plastic tapes lying on a pair of fluffy trousers
const PIC = (g) => `kandi_${g.id}.webp`;
const HUE = { "glitch-psydub": "#25e878", house: "#ff5fb4", krushfunk: "#ff3a3a", "world-montagem": "#ff9a1c", "uk-garage": "#27dcd6", phonk: "#b4f01e", synthwave: "#ff2f9e", techno: "#e9eef6", psytrance: "#9a5cff", dubstep: "#4be02a", purplesound: "#c44dff", "uk-grime": "#3f9bff", "tech-house": "#ff7420", jungle: "#ffdc1c", "dnb-gabber": "#ff2222" };
const hue = (g) => HUE[g.id] ?? g.acc, plastic = (c) => `linear-gradient(90deg, ${mix(c, "#ffffff", 0.5)}, ${rgba(c, 0.96)} 9%, ${rgba(c, 0.88)} 50%, ${rgba(mix(c, "#4a0040", 0.2), 0.96)} 92%, ${mix(c, "#2a0030", 0.42)})`;
export async function genre() {
  await letters(); await load([...G.map(PIC), "fur.webp"]); let g;
  await screen({
    wall(P) { pic("fur.webp", R(0, 0, W, H), { cx: 0.5, cy: 0.5, zoom: phone ? 1 : 1.05 }); el("", R(0, 0, W, H), "", { background: "radial-gradient(ellipse at 50% 42%, transparent 40%, rgba(110,0,60,.5))" }); void P; },
    over() { return (g ??= canvas(R(0, 0, W, H), { zIndex: 8, pointerEvents: "none" })); },
    title(t, x, y, cap) { const c = this.over(), s = tall ? Math.min(cap * 1.05, (W - x - 10) / rowW(t, 1)) : cap * (phone ? 1.12 : square ? 0.86 : 1.04), yy = y + (cap - s) / 2; if (!phone) hang(c, t, { x0: -30 * U, x1: 2 * x + rowW(t, s) + 40 * U, y: yy + s / 2 - 3 * U, sag: 5 * U, cap: s, colours: MIX.night, seed: 21, space: "star" }); else cubes(c, t, x, yy, s, { seed: 21 }); },
    spine({ g: gn, r, here }, P) {
      const c = hue(gn), on = here[0], e = el("spine", r, "", { background: plastic(c), borderRadius: px(phone ? 6 : 13 * U), boxShadow: `inset 0 0 0 ${px(phone ? 1 : 2 * U)} rgba(255,255,255,.6), 0 ${px(phone ? 2 : 6 * U)} ${px(phone ? 5 : 14 * U)} rgba(90,0,46,.7)${on ? `, 0 0 0 ${px(6 * U)} ${on.col}, 0 0 0 ${px(9 * U)} #1c0a18` : ""}` }), m = phone ? 2.5 : 7 * U, th = phone ? 21 : 66 * U; e.dataset.tape = gn.id;
      const s = el("tag", R(m, m, r.w - 2 * m, th), "", { borderRadius: px(phone ? 4 : 8 * U) }, e), cap = Math.min(phone ? 13.5 : 34 * U, ((r.w - 3 * m) / ems("168")) * CAP); type("", 0, phone ? 3.6 : 9 * U, cap, String(gn.lo), { width: px(r.w - 2 * m), textAlign: "center" }, s); if (!phone) type("", 0, 49 * U, fs(13) * CAP, "BPM", { width: px(r.w - 2 * m), textAlign: "center", letterSpacing: ".14em", paddingLeft: ".14em" }, s);
      const nameH = r.h * (phone ? 0.5 : 0.44), py = m * 1.6 + th, foot = phone ? 15 : 34 * U; figure(PIC(gn), R(m, py, r.w - 2 * m, r.h - py - nameH - foot * 0.2), { head: r.w * (phone ? 0.86 : 0.72), top: phone ? 5 : 16 * U, css: { borderRadius: px(phone ? 4 : 8 * U) }, cls: "shot" }, e);
      stack(this.over(), nameLines(gn), R(r.x, r.y + r.h - nameH, r.w, nameH - foot), { most: phone ? 22 : 38 * U, seed: gn.lo + gn.name.length, colour: mix(c, "#ffffff", 0.2), two: phone ? 0.45 : 0.42 }); el("dots", R(0, r.h - foot + (phone ? 2 : 6 * U), r.w, phone ? 9 : 18 * U), dots(gn, phone ? 5.4 : 10 * U, phone ? 0.7 : 2 * U, "#1c0a18"), {}, e); void P;
    },
    scale(r, P) {
      const [a, b] = ends(P, { cls: "soft" }), o = this.over(), x0 = a + 20 * U, x1 = b - 20 * U, y = r.y + r.h / 2, n = Math.round((x1 - x0) / (12.5 * U)), w = (x1 - x0) / n, ramp = [N.blue, N.aqua, N.green, N.yellow, N.orange, N.red]; o.save(); o.fillStyle = "rgba(70,0,40,.55)"; o.filter = "blur(4px)"; o.fillRect(x0, y - 4 * U, x1 - x0, 16 * U); o.restore();
      for (let i = 0; i < n; i++) { const t = (i / (n - 1)) * (ramp.length - 1), k = Math.min(ramp.length - 2, Math.floor(t)); pony(o, x0 + (i + 0.5) * w, y, w * 0.98, 19 * U, mix(ramp[k], ramp[k + 1], t - k)); } charm(o, lerp(x0, x1, (now.lo - LO) / (HI - LO)), y, 40 * U, "star", "#ffffff", 0.12);
    },
    open(r, P) {
      const c = hue(now), m = phone ? 6 : 15 * U, low = phone ? 136 : (square ? 226 : 206) * U, room = r.h - low, e = el("open", r, "", { zIndex: 6, background: plastic(c), borderRadius: px(phone ? 12 : 24 * U), boxShadow: `inset 0 0 0 ${px(phone ? 1.5 : 3 * U)} rgba(255,255,255,.7), 0 ${px(12 * U)} ${px(30 * U)} rgba(70,0,40,.8)${votes[0] && !phone ? `, 0 0 0 ${px(6 * U)} ${votes[0].col}, 0 0 0 ${px(9 * U)} #1c0a18` : ""}` }); e.dataset.tape = now.id;
      figure(PIC(now), R(m, m, r.w - 2 * m, room), { head: Math.min(r.w * 0.27, room * 0.33), top: phone ? 12 : room * 0.1, cx: r.w * 0.55, css: { borderRadius: px(phone ? 8 : 14 * U) }, cls: "shot" }, e); el("dark", R(m, room + m * 0.2, r.w - 2 * m, low - m * 1.2), "", { borderRadius: px(phone ? 8 : 14 * U) }, e); info(R(m, room + m * 0.2, r.w - 2 * m, low - m * 1.2), { pad: phone ? 9 : 20 * U, buttons: phone ? 46 : 0 }, e);
      const n = oneName(now).replace(" / ", "/"), cap = Math.min(phone ? 34 : 86 * U, (r.w * 0.965) / rowW(n, 1)), y = r.y + room - cap * 0.62; hang(this.over(), n, { x0: r.x - 2 * U, x1: r.x + r.w + 2 * U, y: y - (phone ? 5 : 10 * U), sag: phone ? 5 : 10 * U, cap, colours: MIX.night, seed: now.lo, glow: "rgba(255,240,120,.75)", plastic: "#fffbe0" });
      const tw = phone ? 62 : 128 * U, t = el("tag", R(m * 1.7, m * 1.7, tw, phone ? 48 : 104 * U), "", { borderRadius: px(phone ? 6 : 12 * U), transform: "rotate(-4deg)" }, e), bc = phone ? 25 : 62 * U; type("", 0, phone ? 5 : 11 * U, bc, String(now.lo), { width: px(tw), textAlign: "center" }, t); type("", 0, phone ? 33.5 : 82 * U, phone ? 10.5 : 15 * U, "BPM", { width: px(tw), textAlign: "center", letterSpacing: ".16em", paddingLeft: ".16em" }, t);
      if (!phone) votes.forEach((v, i) => { const d = 116 * U, x = r.x + r.w - m - d * 0.62, yy = r.y + m + d * 0.62 + i * d * 0.98; charm(this.over(), x, yy, d, "star", v.col, i % 2 ? 0.12 : -0.12); el("voted anton", R(x - d / 2, yy - d / 2, d, d), `<b>P${v.p + 1}</b><span>VOTED</span>`, { fontSize: px(30 * U), zIndex: 10, transform: `rotate(${i % 2 ? 7 : -7}deg)` }); });
    },
    card(c, r) {
      const e = el("card dark", r, "", { "--c": c.col, borderRadius: px(16 * U), boxShadow: `inset 0 0 0 ${px(4 * U)} ${c.col}, 0 ${px(5 * U)} ${px(12 * U)} rgba(90,0,46,.7)` }), pw = r.h * (square ? 0.7 : 0.92), m = 9 * U, gn = c.g; figure(PIC(gn), R(r.w - pw - m, m, pw, r.h - 2 * m), { head: r.h * 0.4, top: r.h * 0.07, css: { borderRadius: px(10 * U) }, cls: "shot" }, e);
      const x = 20 * U, s = 37 * U; cubes(this.over(), `P${c.p + 1}`, r.x + x, r.y + 17 * U, s, { plastic: mix(c.col, "#ffffff", 0.25), seed: c.p + 3 }); const nx = x + 2 * s + 16 * U, room = r.w - pw - m - 12 * U; type("soft", nx, 21 * U, Math.min(30 * U, ((room - nx) / ems(c.name.toUpperCase())) * CAP), c.name.toUpperCase(), {}, e); const t = c.voted ? `VOTED ${oneName(gn)}` : `ON ${oneName(gn)}`; type("soft", x, 68 * U, Math.min(fs(22) * CAP, ((room - x) / ems(t)) * CAP), t, { color: c.voted ? "#ffe41a" : "#fff", letterSpacing: ".01em" }, e);
      if (!square) el("facts soft", R(x, 98 * U, null, null), facts(gn, "label", false), { fontSize: px(fs(16)) }, e); el("facts soft", R(x, r.h - 44 * U, null, 28 * U), `<kbd>${c.key}</kbd><span>${c.weight}</span>`, { fontSize: px(fs(17)), gap: ".5em" }, e);
    },
    head(r) { el("dark", r, "", { background: "rgba(38,4,26,.86)" }); }, btn: (cls, r, html, size) => el(`btn ${cls}`, r, html, { fontSize: px(size) }),
    line({ g: gn, r }) {
      const c = hue(gn), e = el("spine", R(3, r.y + 1.5, W - 6, r.h - 3), "", { background: plastic(c).replace("90deg", "180deg"), borderRadius: "7px", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.6), 0 2px 5px rgba(90,0,46,.7)" }), h = r.h - 3; e.dataset.tape = gn.id; const t = el("tag", R(3, 3, 40, h - 6), "", { borderRadius: "5px" }, e); type("", 0, (h - 6 - 14) / 2, 14, String(gn.lo), { width: "40px", textAlign: "center" }, t);
      figure(PIC(gn), R(46, 3, 56, h - 6), { head: 31, top: -7, cx: 28, css: { borderRadius: "5px" }, cls: "shot" }, e); const n = gn.name.toUpperCase().replace(" / ", "/"), s = Math.min(20, (W - 112 - 84) / rowW(n, 1)); cubes(this.over(), n, 112, r.y + (r.h - s) / 2, s, { seed: gn.lo }); el("dots", R(null, 0, null, h), dots(gn, 9.5, 2, "#1c0a18"), { right: "9px" }, e);
    },
    openUp(r) {
      const c = hue(now), e = el("open", R(2, r.y + 1, W - 4, r.h - 2), "", { zIndex: 6, background: plastic(c), borderRadius: "14px", boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,.7), 0 4px 12px rgba(70,0,40,.8)" }); e.dataset.tape = now.id; figure(PIC(now), R(7, 7, W - 18, 150), { head: 72, top: 10, cx: W * 0.62, css: { borderRadius: "9px" }, cls: "shot" }, e); el("dark", R(7, 160, W - 18, r.h - 169), "", { borderRadius: "9px" }, e); info(R(7, 173, W - 18, 62), { pad: 9, track: false }, e);
      const n = oneName(now).replace(" / ", "/"), cap = Math.min(48, (W - 26) / rowW(n, 1)); hang(this.over(), n, { x0: 2, x1: W - 2, y: r.y + 151, sag: 5, cap, colours: MIX.night, seed: now.lo, glow: "rgba(255,240,120,.75)", plastic: "#fffbe0" }); const t = el("tag", R(15, 15, 72, 53), "", { borderRadius: "7px", transform: "rotate(-4deg)" }, e); type("", 0, 6, 28, String(now.lo), { width: "72px", textAlign: "center" }, t); type("", 0, 38, 10.5, "BPM", { width: "72px", textAlign: "center", letterSpacing: ".16em", paddingLeft: ".16em" }, t);
    },
  });
}
void [at, clamp, men, stage];
