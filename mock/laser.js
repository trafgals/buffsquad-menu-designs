// 7. Laser: a smoky warehouse, and every word written in the air by a laser.
import { CAP, G, H, HI, LO, NOTES, R, ROWS, U, VERSION, W, canvas, clamp, el, ems, fs, hit, lerp, lit, load, menuKeys, mix, nameLines, now, oneName, para, phone, pic, px, rest, rgb, row, safe, square, stage, tall, type, votes } from "./base.js";
import { box, fan, lamp, laser, lw, words } from "./beam.js";
import { ends, screen } from "./screen.js";
import { dots, facts, figure, info, nameBox } from "./tapes.js";
export const LIGHT = { night: "#1dff5a", hardcore: "#ff2424", versus: "#4a6bff", options: "#f4f8ff" };
const PALE = "#cfe0ff";
/** The black and white picture, lit in one colour, brighter near the lamp. */
function scene(src, r, hex, o, [lx, ly] = [r.w / 2, r.h / 2], k = 1) { pic(src, r, { ...o, cls: "shot" }); el("tint", r, "", { background: `radial-gradient(circle at ${px(lx)} ${px(ly)}, ${mix("#ffffff", hex, 0.18)} 0, ${hex} ${px(r.h * 0.34 * k)}, ${mix("#000000", hex, 0.42)} ${px(r.h * 1.15 * k)})` }); }

export async function menu() { await load([tall ? "laser_up.webp" : "laser_main.webp"]); tall ? menuUp() : menuFlat(); }
function menuFlat() {
  const hex = LIGHT[lit], m = phone ? safe.l + 4 : 60 * U, eye = [W * 0.5, H * (phone ? 0.69 : 0.6)];
  scene("laser_main.webp", R(0, 0, W, H), hex, { cx: 0.5, cy: phone ? 0.42 : 0.6, zoom: 1 }, eye);
  const g = canvas(R(0, 0, W, H)), t = phone ? 1.7 : 3.4 * U; let y = phone ? 16 : 52 * U;
  // on a phone the others stand side by side under the lit one, clear of the faces
  const line = phone || W / H > 2.2, side = line ? rest : [], sc = phone ? 20 : 48 * U, sg = phone ? 46 : 130 * U; let sx = (W - side.reduce((n, r) => n + lw(r.name, sc) + sg, -sg)) / 2;
  for (const r of line ? [row] : ROWS) {
    const on = r === row, cap0 = on ? (phone ? 66 : 150 * U) : phone ? 21 : 50 * U, cap = Math.min(cap0, (cap0 * (W - 2 * m) * (on ? 0.97 : 0.6)) / lw(r.name, cap0)), w = lw(r.name, cap), x = (W - w) / 2, ls = words(r.name, x, y, cap);
    if (on) { fan(g, ls, eye, hex, { sheet: phone ? 0.034 : 0.03, ray: 0.17, t: phone ? 0.8 : 1.5 * U, near: phone ? 6 : 18 * U }); lamp(g, eye, phone ? 60 : 170 * U, hex); }
    laser(g, ls, on ? hex : mix(hex, "#ffffff", 0.3), { t: on ? t : t * 0.62, a: on ? 1 : 0.62, glow: on ? 9 : 5, dots: on }); hit(r.id, R(x, y, w, cap));
    y += cap + (phone ? 14 : 32 * U) * (on ? 1.2 : 1);
  }
  for (const r of side) { const w = lw(r.name, sc); laser(g, words(r.name, sx, y, sc), mix(hex, "#ffffff", 0.3), { t: phone ? 1.1 : t * 0.62, a: 0.72, glow: 5, dots: false }); hit(r.id, R(sx - sg / 2, y - 12, w + sg, sc + 24)); sx += w + sg; }
  // the words at the foot, over the crowd
  el("", R(0, H * 0.72, W, H * 0.28), "", { background: "linear-gradient(transparent, rgba(0,0,0,.82) 60%)" });
  const tc = phone ? 34 : 92 * U, by = H - (phone ? safe.b + 5 : 60 * U) - tc, tg = canvas(R(0, 0, W, H)); laser(tg, words("BUFF SQUAD", m, by, tc, 1.7), "#ffffff", { t: phone ? 1.6 : 3.4 * U, glow: 6 }); const tw = lw("BUFF SQUAD", tc, 1.7);
  stage.style.setProperty("--c", hex); const x = m + tw + (phone ? 26 : 70 * U), w = W - m - x;
  if (phone) { para("soft", R(x, by - 4, w, 22), `<b class="label" style="margin-right:.6em">${row.tag || "SOUND"}</b>${row.short}`, 15); el("soft", R(x, by + 21, w, 18), VERSION, { fontSize: "12px" }); return; }
  para("soft", R(x, by - 14 * U, w, 74 * U), `${row.tag ? `<b class="label" style="margin-right:.6em">${row.tag}</b>` : ""}${row.line}`, 25 * U);
  el("keys soft", R(x, H - 74 * U, w, 40 * U), menuKeys(line ? "side" : "up"), { fontSize: px(fs(20)) }); el("soft", { x: null, y: H - 65 * U, w: null, h: null }, VERSION, { right: px(m), fontSize: px(fs(15)) });
}
function menuUp() {
  const hex = LIGHT[lit], eye = [W * 0.5, H * 0.52], g = canvas(R(0, 0, W, H), { zIndex: 2 }), parts = lit === "night" ? ["START", "THE NIGHT"] : [row.name], m = 20;
  scene("laser_up.webp", R(0, 0, W, H), hex, { cx: 0.5, cy: 0.5 }, eye); el("", R(0, H * 0.74, W, H * 0.26), "", { background: "linear-gradient(transparent, rgba(0,0,0,.86) 45%)" }); el("soft mid", R(8, safe.t - 38, W - 16, 18), NOTES, { fontSize: "12px", whiteSpace: "nowrap" });
  let y = safe.t + 6; const cap = Math.min(62, ...parts.map((p) => (W - 2 * m) / lw(p, 1))), ls = parts.flatMap((p, i) => words(p, (W - lw(p, cap)) / 2, y + i * (cap + 18), cap)); hit(row.id, R(0, y - 8, W, parts.length * (cap + 18))); y += parts.length * (cap + 18) + 14;
  fan(g, ls, eye, hex, { sheet: 0.034, ray: 0.17, t: 0.8, near: 8 }); lamp(g, eye, 62, hex); laser(g, ls, hex, { t: 2, glow: 9 });
  for (const r of rest) { const c = 23, w = lw(r.name, c); laser(g, words(r.name, (W - w) / 2, y + 10, c), mix(hex, "#ffffff", 0.3), { t: 1.15, a: 0.7, glow: 5, dots: false }); hit(r.id, R(0, y, W, 44)); y += 44; }
  stage.style.setProperty("--c", hex); const tc = (W - 2 * m) / lw("BUFF SQUAD", 1, 1.7), by = H - safe.b - 24 - 46 - tc - 12; laser(g, words("BUFF SQUAD", m, by, tc, 1.7), "#ffffff", { t: 1.8, glow: 6 });
  para("soft mid", R(m, by + tc + 12, W - 2 * m, 42), `${row.tag ? `<b class="label" style="margin-right:.6em">${row.tag}</b>` : ""}${row.short}`, 14.5, { zIndex: 3 }); el("soft mid", R(0, H - safe.b - 18, W, 18), VERSION, { fontSize: "12px", zIndex: 3 });
}

// ---- the genre select: fifteen shafts of light, and a cassette drawn in the air
const PIC = (g) => `laser_${g.id}.webp`;
const hue = (g) => ({ techno: "#e8fbff", "uk-grime": "#6aa8ff", "tech-house": "#ff7a1f", phonk: "#c8ff1f", dubstep: "#3dff2e", "glitch-psydub": "#1fffa0", krushfunk: "#ff2048", "dnb-gabber": "#ff1a1a", purplesound: "#c13dff", psytrance: "#8a4dff", synthwave: "#ff2a9a", house: "#ff5fc0" })[g.id] ?? g.acc;
/** A fighter in the smoke, lit in one colour. */
function lit1(name, r, hex, o, parent, down = 0.62) { const e = figure(name, r, { ...o, cls: "shot" }, parent), [cr, cg, cb] = rgb(hex); e.style.filter = `grayscale(1) contrast(1.06) brightness(${clamp(2.15 - (0.3 * cr + 0.59 * cg + 0.11 * cb) / 150, 1, 1.75).toFixed(2)})`; el("tint", r, "", { background: `linear-gradient(${mix("#ffffff", hex, 0.8)}, ${hex} ${down * 60}%, ${mix("#000000", hex, 0.5)})` }, parent); return e; }
/** A name down a tape in laser lines, on two lines if it has them. */
function downLaser(g, gn, r, hex, t, { a = 1, k = 1 } = {}) {
  const ls = nameLines(gn), n = ls.length, room = r.h * 0.97, cap = Math.min(r.w * (n > 1 ? 0.3 : 0.44) * k, ...ls.map((l) => room / lw(l, 1, 1.35))), lead = cap * 0.62, all = n * cap + (n - 1) * lead;
  ls.forEach((l, i) => { const w = lw(l, cap, 1.35), x = r.x + (r.w + all) / 2 - i * (cap + lead), y = r.y + (r.h - w) / 2; laser(g, words(l, 0, 0, cap, 1.35).map((p) => p.map(([u, v]) => [x - v, y + u])), hex, { t, a, glow: 5, dots: false, core: 0.9 }); });
}
export async function genre() {
  await load([...G.map(PIC), "laser_main.webp"]); const big = hue(now); let g;
  await screen({
    plan: { gap: 9 },
    wall(P) {
      scene("laser_main.webp", R(0, 0, W, H), big, { cx: 0.5, cy: 0.1, zoom: phone ? 1.5 : 1.55 }, [P.big.x + P.big.w / 2, 0], 0.8); el("", R(0, 0, W, H), "", { background: "rgba(0,0,0,.42)" }); stage.style.setProperty("--c", big);
      this.late = []; this.P = P;
    },
    over() { return (g ??= canvas(R(0, 0, W, H), { zIndex: 7, pointerEvents: "none" })); },
    title(t, x, y, cap) { const c = tall ? Math.min(cap, (W - x - 14) / lw(t, 1, 1.5)) : cap * (phone ? 0.92 : 1); laser(this.over(), words(t, x, y + (cap - c) / 2, c, phone ? 1.5 : 1.6), "#ffffff", { t: phone ? 1.3 : 2.6 * U, glow: 5, dots: !phone }); },
    spine({ g: gn, r, here }, P) {
      const hex = hue(gn), e = el("spine", r, "", {}), t = phone ? 1.1 : 2.2 * U, o = this.over(); e.dataset.tape = gn.id; lit1(PIC(gn), R(0, 0, r.w, r.h * 0.72), hex, { head: r.w * (phone ? 0.9 : 0.74), top: phone ? 34 : 98 * U, sky: true }, e);
      el("", R(0, r.h * 0.36, r.w, r.h * 0.64), "", { background: "linear-gradient(transparent, rgba(0,0,0,.88) 45%, #000)" }, e); el("", R(0, 0, r.w, phone ? 36 : 110 * U), "", { background: "linear-gradient(rgba(0,0,0,.85), transparent)" }, e);
      const on = here[0], c = on ? on.col : hex, q = phone ? 4 : 9 * U; laser(o, box(r.x, r.y, r.w, r.h, q), c, { t: on ? t * 2 : t, a: on ? 1 : 0.8, glow: on ? 8 : 6, dots: false });
      const cap = Math.min(phone ? 13 : 31 * U, ((r.w * 0.74) / lw("168", 1, 1.4))), n = String(gn.lo); laser(o, words(n, r.x + (r.w - lw(n, cap, 1.4)) / 2, r.y + (phone ? 10 : 22 * U), cap, 1.4), hex, { t: phone ? 1.1 : 2.3 * U, glow: 5, dots: false, core: 0.92 });
      if (!phone) type("soft", 0, 64 * U, fs(13) * CAP, "BPM", { width: px(r.w), textAlign: "center", letterSpacing: ".16em", paddingLeft: ".16em" }, e);
      const nh = r.h * (phone ? 0.44 : 0.41); downLaser(o, gn, R(r.x, r.y + r.h - nh, r.w, nh - (phone ? 15 : 36 * U)), hex, phone ? 1.05 : 2.2 * U); el("dots", R(0, r.h - (phone ? 13 : 31 * U), r.w, phone ? 9 : 18 * U), dots(gn, phone ? 5.6 : 10.5 * U, phone ? 0.7 : 2 * U, mix("#ffffff", hex, 0.6)), {}, e); void P;
    },
    scale(r, P) {
      // one wave from end to end, and the faster the music, the faster it goes
      const [a, b] = ends(P), o = this.over(), x0 = a + 22 * U, x1 = b - 22 * U, y = r.y + r.h / 2, pts = []; let ph = 0; for (let x = x0; x <= x1; x += 1.5 * U) { const k = (x - x0) / (x1 - x0); ph += (1.5 * U * Math.PI * 2) / lerp(66 * U, 13 * U, k ** 0.8); pts.push([x, y + Math.sin(ph) * lerp(5, 13, k) * U]); } laser(o, [pts], big, { t: 2.2 * U, glow: 6, dots: false });
      const h = x0 + ((now.lo - LO) / (HI - LO)) * (x1 - x0); lamp(o, [h, y], 34 * U, big);
    },
    open(r, P) {
      const e = el("open", r, "", { zIndex: 6 }), o = this.over(), pad = phone ? 12 : 26 * U, low = phone ? 140 : (square ? 238 : 218) * U, room = r.h - low, t = phone ? 1.8 : 3.6 * U; e.dataset.tape = now.id;
      lit1(PIC(now), R(0, 0, r.w, r.h), big, { head: Math.min(r.w * 0.28, room * 0.34), top: phone ? 14 : room * 0.1, cx: r.w * 0.54 }, e); el("", R(0, room * 0.5, r.w, r.h - room * 0.5), "", { background: `linear-gradient(transparent, rgba(0,0,0,.8) ${px(room * 0.42)}, #000 ${px(room * 0.6)})` }, e);
      const n = oneName(now), m = nameBox(r, { M: phone ? 6 : P.M, over: phone ? 10 : 70 * U, room, share: 0.3, wide: lw(n, 1, 1.5), cap: 1 }), y = r.y + room - m.h - (phone ? 10 : 24 * U), ls = words(n, m.x, y, m.h, 1.5), eye = [r.x + r.w / 2, phone ? -30 : r.y + (phone ? 0 : -70 * U)];
      el("", R(m.x - r.x - 20 * U, y - r.y - 24 * U, m.w + 40 * U, m.h + 48 * U), "", { background: "radial-gradient(closest-side, rgba(0,0,0,.72), transparent)" }, e);
      fan(o, ls, eye, big, { sheet: 0.022, ray: 0.12, t: phone ? 0.7 : 1.3 * U, near: 10 }); laser(o, box(r.x, r.y, r.w, r.h, phone ? 9 : 20 * U), big, { t: t * 0.8, glow: 7 }); laser(o, ls, big, { t, glow: 8 });
      const bc = phone ? 34 : (square ? 66 : 84) * U; laser(o, words(String(now.lo), r.x + pad, r.y + pad * 1.1, bc, 1.5), big, { t, glow: 7 }); el("soft anton", R(pad, pad * 1.1 + bc + (phone ? 6 : 15 * U), null, null), "BPM", { fontSize: px(phone ? 13 : 24 * U), letterSpacing: ".18em" }, e);
      info(R(0, room, r.w, low), { pad, buttons: phone ? 50 : 0 }, e); if (!phone) votes.forEach((c, i) => { const d = 78 * U, x = r.x + r.w - d / 2 - 28 * U, yy = r.y + 28 * U + d / 2 + i * d * 1.08, ring = [...Array(25)].map((_, k) => [x + (Math.cos((k / 24) * 2 * Math.PI) * d) / 2, yy + (Math.sin((k / 24) * 2 * Math.PI) * d) / 2]); el("", R(x - d / 2 - r.x, yy - d / 2 - r.y, d, d), "", { background: "rgba(0,0,0,.72)", borderRadius: "50%" }, e); laser(o, [ring, ...words(`P${c.p + 1}`, x - lw(`P${c.p + 1}`, d * 0.34, 1.5) / 2, yy - d * 0.27, d * 0.34, 1.5)], c.col, { t: 2.6 * U, glow: 6, dots: false }); el("soft anton mid", R(x - d / 2 - r.x, yy + d * 0.14 - r.y, d, null), "VOTED", { fontSize: px(fs(15)), letterSpacing: ".05em" }, e); });
    },
    card(c, r) {
      const e = el("card", r, ""), pw = r.h * (c.voted ? 1.25 : 1), gn = c.g, o = this.over(); const f = lit1(PIC(gn), R(r.w - pw, 0, pw, r.h), hue(gn), { head: r.h * 0.42, top: r.h * 0.1 }, e); void f; el("", R(r.w - pw, 0, pw, r.h), "", { background: "linear-gradient(90deg, #000, transparent 55%)" }, e);
      laser(o, box(r.x, r.y, r.w, r.h, 12 * U), c.col, { t: 2.4 * U, glow: 6, dots: false }); const x = 20 * U, cap = 30 * U; laser(o, words(`P${c.p + 1}`, r.x + x, r.y + 20 * U, cap, 1.5), c.col, { t: 2.8 * U, glow: 6 }); const nx = x + lw(`P${c.p + 1}`, cap, 1.5) + 20 * U; type("soft", nx, 20 * U, Math.min(cap, ((r.w - nx - pw * 0.34) / ems(c.name.toUpperCase())) * CAP), c.name.toUpperCase(), {}, e);
      const s = c.voted ? `VOTED ${oneName(gn)}` : `ON ${oneName(gn)}`; type("soft", x, 68 * U, Math.min(fs(22) * CAP, ((r.w - x - pw * 0.5) / ems(s)) * CAP), s, { color: c.voted ? mix("#ffffff", hue(gn), 0.75) : "#fff", letterSpacing: ".02em" }, e);
      if (!square) el("facts soft", R(x, 98 * U, null, null), facts(gn, "label", false), { fontSize: px(fs(16)), "--c": mix("#ffffff", hue(gn), 0.8) }, e); el("facts soft", R(x, r.h - 42 * U, null, 28 * U), `<kbd>${c.key}</kbd><span>${c.weight}</span>`, { fontSize: px(fs(17)), gap: ".5em" }, e);
    },
    head(r) { el("", r, "", { background: "linear-gradient(rgba(0,0,0,.9), rgba(0,0,0,.55))" }); },
    btn(cls, r, html, size) { const e = el(`btn ${cls}`, r, html, { fontSize: px(size) }); if (!/go/.test(cls)) e.style.setProperty("--c", "#ffffff"); return e; },
    line({ g: gn, r }) {
      const hex = hue(gn), e = el("spine", r), o = this.over(); e.dataset.tape = gn.id; lit1(PIC(gn), R(54, 0, 130, r.h), hex, { head: 36, top: -7, cx: 46 }, e); el("", R(0, 0, W, r.h), "", { background: "linear-gradient(90deg, #000 50px, transparent 84px, transparent 108px, #000 176px)" }, e);
      laser(o, words(String(gn.lo), 14, r.y + (r.h - 14) / 2, 14, 1.4), hex, { t: 1.3, glow: 5, dots: false, core: 0.92 }); const n = gn.name.toUpperCase(), cap = Math.min(15, (W - 152 - 92) / lw(n, 1, 1.4)); laser(o, words(n, 152, r.y + (r.h - cap) / 2, cap, 1.4), hex, { t: 1.4, glow: 5, dots: false, core: 0.92 }); el("dots", R(null, 0, null, r.h), dots(gn, 10, 2.2, mix("#ffffff", hex, 0.6)), { right: "12px" }, e); laser(o, [[[0, r.y + r.h], [W, r.y + r.h]]], hex, { t: 0.8, a: 0.6, glow: 4, dots: false });
    },
    openUp(r) {
      const e = el("open", r, "", { zIndex: 6 }), o = this.over(); e.dataset.tape = now.id; lit1(PIC(now), R(0, 0, W, r.h), big, { head: 78, top: 12, cx: W * 0.66 }, e); el("", R(0, 60, W, r.h - 60), "", { background: "linear-gradient(transparent, rgba(0,0,0,.82) 80px, #000 130px)" }, e);
      info(R(0, 168, W, 68), { pad: 12, track: false }, e); const n = oneName(now), cap = Math.min(50, (W - 34) / lw(n, 1, 1.5)), ls = words(n, 16, r.y + 154 - cap, cap, 1.5); fan(o, ls, [W * 0.5, r.y + 3], big, { sheet: 0.02, ray: 0.12, t: 0.7 }); laser(o, ls, big, { t: 1.9, glow: 8 }); laser(o, words(String(now.lo), 16, r.y + 16, 36, 1.5), big, { t: 1.8, glow: 7 }); el("soft anton", R(16, 60, null, null), "BPM", { fontSize: "13px", letterSpacing: ".18em" }, e); laser(o, box(1.5, r.y + 1, W - 3, r.h - 2, 8), big, { t: 1.4, glow: 6, dots: false });
    },
  });
}
