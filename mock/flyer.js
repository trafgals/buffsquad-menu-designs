// 6. Flyer: the airbrushed painting on a 1992 rave flyer, and the tape pack that came after it.
import { CAP, DPR, G, H, HI, IMG, LO, NOTES, R, TOP, U, VERSION, W, at, canvas, clamp, dice, el, ems, fs, hit, lit, load, men, menuKeys, mix, now, oneName, para, phone, pic, px, rest, rgba, row, safe, square, stage, tall, type, votes, wide } from "./base.js";
import { FIRE, STEEL, VIOLET, chrome, chromeW, star } from "./chrome.js";
import { ends, screen } from "./screen.js";
import { dots, down, facts, figure, info, nameBox } from "./tapes.js";

/** A line of chrome in the middle of a space, as large as it fits. */
function centred(text, cx, y, cap, most, o) { const c = Math.min(cap, (cap * most) / chromeW(text, cap)); return chrome(text, cx - chromeW(text, c) / 2, y + (cap - c) / 2, c, o); }

export async function menu() {
  await load([tall ? "flyer_up.webp" : "flyer_main.webp"]);
  tall ? menuUp() : menuFlat();
}
function menuFlat() {
  const r = R(0, 0, W, H); pic("flyer_main.webp", r, { cx: 0.5, cy: W / H > 2.2 ? 0 : phone ? 0.42 : 0.5, zoom: 1.014 });
  // darker where the words go
  el("", R(0, H * 0.5, W, H * 0.5), "", { background: "linear-gradient(transparent, rgba(5,2,26,.55) 45%, rgba(5,2,26,.86))" });
  const cx = W / 2, m = phone ? safe.l + 6 : 60 * U, inner = W - 2 * m;
  centred("BUFF SQUAD", cx, phone ? 12 : 34 * U, phone ? 54 : 176 * U, Math.min(inner * 0.94, phone ? 520 : 1500 * U), { pal: STEEL, glints: 3, seed: 5 });
  const cap = phone ? 74 : 178 * U, y = phone ? H - safe.b - 176 : H - 436 * U;
  centred(row.name, cx, y, cap, inner * (phone ? 0.92 : 0.86), { pal: FIRE, glints: 4, seed: 11 }); hit(row.id, R(cx - inner / 2, y, inner, cap));
  const ly = y + cap + (phone ? 15 : 28 * U);
  para("soft mid", R(cx - (phone ? 300 : 640 * U), ly, phone ? 600 : 1280 * U, phone ? 22 : 66 * U), `${row.tag ? `<b class="label" style="margin-right:.6em">${row.tag}</b>` : ""}${phone ? row.short : row.line}`, phone ? 15 : 25 * U);
  others(phone ? H - safe.b - 58 : H - 134 * U, phone ? 21 : 48 * U, inner);
  if (phone) { el("soft mid", R(m, H - safe.b - 21, inner, 18), VERSION, { fontSize: "12px" }); return; }
  el("keys legend soft", R(m, H - 60 * U, inner, 40 * U), menuKeys("side"), { justifyContent: "center", fontSize: px(fs(20)) });
  el("soft", { x: null, y: H - 51 * U, w: null, h: null }, VERSION, { right: px(m), fontSize: px(fs(15)) });
}
/** The rows that aren't lit: one line, with a star between them. */
function others(y, cap, most) {
  const gap = cap * 1.25, w = (c) => rest.reduce((s, r) => s + chromeW(r.name, c), 0) + (rest.length - 1) * 2 * (c * 1.25), k = Math.min(1, most / w(cap)), c = cap * k, g = gap * k; let x = (W - w(c)) / 2;
  const bg = canvas(R(0, y - c * 1.2, W, c * 3.4));
  rest.forEach((r, i) => { const rw = chromeW(r.name, c); chrome(r.name, x, y, c, { pal: VIOLET, glints: 0 }); hit(r.id, R(x - g / 2, y - g / 2, rw + g, c + g)); x += rw; if (i < rest.length - 1) star(bg, x + g, c * 1.7, c * 0.72); x += 2 * g; });
}
function menuUp() {
  pic("flyer_up.webp", R(0, 0, W, H), { cx: 0.5, cy: 0 }); el("", R(0, H * 0.55, W, H * 0.45), "", { background: "linear-gradient(transparent, rgba(5,2,26,.5) 22%, rgba(5,2,26,.72))" });
  el("soft mid", R(8, safe.t - 38, W - 16, 18), NOTES, { fontSize: "12px", whiteSpace: "nowrap" });
  const y0 = Math.round(H * 0.545); centred("BUFF SQUAD", W / 2, y0, 74, W - 22, { pal: STEEL, glints: 3, seed: 5 });
  const y1 = y0 + 92; centred(row.name, W / 2, y1, 58, W - 26, { pal: FIRE, glints: 3, seed: 11 }); hit(row.id, R(0, y1 - 6, W, 66));
  para("soft mid", R(20, y1 + 62, W - 40, 40), `${row.tag ? `<b class="label" style="margin-right:.6em">${row.tag}</b>` : ""}${row.short}`, 14.5);
  const top = y1 + 112, room = H - safe.b - 20 - top, step = room / rest.length; rest.forEach((r, i) => { const y = top + step * i + (step - 25) / 2; centred(r.name, W / 2, y, 25, W * 0.8, { pal: VIOLET, glints: 0 }); hit(r.id, R(0, top + step * i, W, step)); });
  el("soft mid", R(0, H - safe.b - 17, W, 18), VERSION, { fontSize: "12px" });
}

// ---- the tape pack: every tape's spine is a strip of its own flyer
const PIC = (g) => `flyer_${g.id}.webp`;
export async function genre() {
  await load([...G.map(PIC), "flyer_main.webp"]);
  await screen({
    plan: { gap: 6 },
    wall(P) {
      pic("flyer_main.webp", R(0, 0, W, H), { cx: 0.5, cy: 0, zoom: 2.4, css: { filter: "blur(2px) brightness(.55) saturate(1.15)" } }); el("", R(0, 0, W, H), "", { background: "linear-gradient(rgba(6,3,24,.35), rgba(6,3,24,.8) 70%)" });
      if (phone) return; const a = P.tapes[0]?.r ?? P.big, k = 15 * U, y = a.y - k; el("case", R(P.M - k, y, W - 2 * P.M + 2 * k, a.h + 2 * k), "", { borderRadius: px(12 * U) }); void a;
    },
    title(t, x, y, cap) { chrome(t, x, y, cap, { pal: STEEL, glints: phone ? 0 : 1, seed: 9 }); },
    spine({ g, r, here }, P) {
      const e = el("spine", r, "", { boxShadow: here.length ? `0 0 0 ${px(5 * U)} ${here[0].col}, 0 0 ${px(26 * U)} ${here[0].col}` : "" }); e.dataset.tape = g.id;
      const nameH = r.h * (phone ? 0.46 : 0.41), artH = r.h - nameH * 0.72, w = r.w; figure(PIC(g), R(0, 0, w, artH), { head: w * (phone ? 0.95 : 0.8), top: phone ? 30 : 104 * U, sky: true }, e);
      el("", R(0, artH - r.h * 0.22, w, r.h * 0.22 + nameH), "", { background: `linear-gradient(transparent, ${mix("#04010f", g.acc, 0.5)} ${px(r.h * 0.22)}, ${mix("#04010f", g.acc, 0.3)})` }, e); el("", R(0, 0, w, phone ? 44 : 130 * U), "", { background: "linear-gradient(rgba(5,2,20,.88), transparent)" }, e);
      const cap = Math.min(phone ? 16 : 40 * U, (w * 0.86 * (phone ? 16 : 40 * U)) / chromeW(String(g.lo), phone ? 16 : 40 * U)); chrome(String(g.lo), (w - chromeW(String(g.lo), cap)) / 2, phone ? 8 : 20 * U, cap, { pal: FIRE, glints: 0, parent: e });
      if (!phone) type("soft", 0, 68 * U, fs(13) * CAP, "BPM", { width: px(w), textAlign: "center", letterSpacing: ".16em", paddingLeft: ".16em" }, e);
      down("name", g, R(0, r.h - nameH, w, nameH - (phone ? 13 : 32 * U)), {}, e, { k: 0.94 }); el("dots", R(0, r.h - (phone ? 12 : 28 * U), w, phone ? 9 : 18 * U), dots(g, phone ? 5.6 : 10.5 * U, phone ? 0.7 : 2 * U, "#ffe9a8"), {}, e);
      el("gloss", R(0, 0, w, r.h), "", {}, e); void P;
    },
    scale(r, P) {
      const [a, b] = ends(P, { css: { color: "#fff" } }), g = canvas(R(0, r.y, W, r.h), { zIndex: 2 }), x0 = a + 20 * U, x1 = b - 20 * U, y = r.h / 2; const l = g.createLinearGradient(x0, 0, x1, 0); ["#36e0ff", "#8a5cff", "#ff3fae", "#ff8a1f", "#ffe45c"].forEach((c, i) => l.addColorStop(i / 4, c)); g.fillStyle = l; g.shadowBlur = 12 * U * DPR; g.shadowColor = "#b36bff"; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y - 7 * U); g.lineTo(x1, y + 7 * U); g.closePath(); g.fill(); g.shadowBlur = 0;
      G.forEach((t, i) => star(g, x0 + ((t.lo - LO) / (HI - LO)) * (x1 - x0), y, (i === at ? 26 : 9) * U));
    },
    open(r, P) {
      const e = el("open", r, "", { zIndex: 6 }); e.dataset.tape = now.id; const pad = phone ? 12 : 24 * U, low = phone ? 138 : (square ? 232 : 216) * U, room = r.h - low;
      figure(PIC(now), R(0, 0, r.w, r.h), { head: Math.min(r.w * 0.3, room * 0.34), top: phone ? 14 : room * 0.1, cx: r.w * 0.54, low: 0.94 }, e); el("", R(0, room * 0.55, r.w, r.h - room * 0.55), "", { background: `linear-gradient(transparent, rgba(6,2,26,.72) ${px(room * 0.42)}, rgba(6,2,26,.9))` }, e);
      info(R(0, room, r.w, low), { pad, buttons: phone ? 50 : 0, css: { zIndex: 3 } }, e); el("gloss", R(0, 0, r.w, r.h), "", {}, e);
      const n = nameBox(r, { M: phone ? 6 : P.M * 0.55, over: phone ? 14 : 84 * U, room, share: 0.36, wide: (chromeW(oneName(now), 1) * CAP) }), cap = n.h; chrome(oneName(now), clamp(r.x + (r.w - chromeW(oneName(now), cap)) / 2, 6, W), r.y + room - cap - (phone ? 6 : 14 * U), cap, { pal: STEEL, glints: phone ? 2 : 3, seed: now.lo, css: { zIndex: 9 } });
      const bc = phone ? 40 : (square ? 74 : 96) * U; chrome(String(now.lo), r.x + pad, r.y + pad * 1.1, bc, { pal: FIRE, glints: 1, seed: 4, css: { zIndex: 8 } }); type("soft", r.x + pad + 4 * U, r.y + pad * 1.1 + bc + (phone ? 7 : 16 * U), phone ? 11 : 21 * U, "BPM", { letterSpacing: ".18em", zIndex: 8 });
      if (!phone) votes.forEach((c, i) => sticker(c, r.x + r.w - 112 * U, r.y + 26 * U + i * 92 * U, 90 * U, i));
    },
    card(c, r) {
      const e = el("card", r, "", { "--c": c.col }), pw = r.h * (c.voted ? 1.2 : 0.98), g = c.g; figure(PIC(g), R(r.w - pw, 0, pw, r.h), { head: r.h * 0.42, top: r.h * 0.1, css: { webkitMask: "linear-gradient(90deg, transparent, #000 45%)", mask: "linear-gradient(90deg, transparent, #000 45%)" } }, e);
      const x = 18 * U, cap = 30 * U; chrome(`P${c.p + 1}`, x, 16 * U, cap, { pal: tone(c.col), glints: 0, parent: e }); const nx = x + chromeW(`P${c.p + 1}`, cap) + 14 * U; type("soft", nx, 16 * U, Math.min(cap, ((r.w - nx - pw * 0.34) / ems(c.name.toUpperCase())) * CAP), c.name.toUpperCase(), {}, e);
      const t = c.voted ? `VOTED ${oneName(g)}` : `ON ${oneName(g)}`; type("soft", x, 64 * U, Math.min(fs(22) * CAP, ((r.w - x - pw * 0.5) / ems(t)) * CAP), t, { color: c.voted ? "#ffe45c" : "#fff", letterSpacing: ".02em" }, e);
      if (!square) { const f = el("facts soft", R(x, 94 * U, null, null), facts(g, "label", false), { fontSize: px(fs(16)) }, e); void f; } el("facts soft", R(x, r.h - 40 * U, null, 28 * U), `<kbd>${c.key}</kbd><span>${c.weight}</span>`, { fontSize: px(fs(17)), gap: ".5em" }, e);
    },
    head(r) { el("", r, "", { background: "linear-gradient(rgba(5,2,22,.94), rgba(5,2,22,.62))" }); },
    btn: (cls, r, html, size) => el(`btn ${cls}`, r, html, { fontSize: px(size) }),
    line({ g, r }) {
      const e = el("spine", r); e.dataset.tape = g.id; figure(PIC(g), R(54, 0, 112, r.h), { head: 36, top: -7, cx: 46 }, e); el("", R(0, 0, W, r.h), "", { background: `linear-gradient(90deg, rgba(5,2,20,.95) 40px, transparent 84px, rgba(5,2,20,0) 104px, ${mix("#04010f", g.acc, 0.42)} 160px)` }, e);
      chrome(String(g.lo), 12, (r.h - 18) / 2, 18, { pal: FIRE, glints: 0, parent: e }); const n = g.name.toUpperCase(), cap = Math.min(20, ((W - 148 - 92) / ems(n)) * CAP); type("name", 148, (r.h - cap) / 2, cap, n, {}, e); el("dots", R(null, 0, null, r.h), dots(g, 10, 2.2, "#ffe9a8"), { right: "12px" }, e); el("gloss", R(0, 0, W, r.h), "", {}, e);
    },
    openUp(r) {
      const e = el("open", r, "", { zIndex: 6 }); e.dataset.tape = now.id; figure(PIC(now), R(0, 0, W, r.h), { head: 62, top: 7, cx: W * 0.68, fill: false }, e); el("", R(0, 70, W, r.h - 70), "", { background: "linear-gradient(transparent, rgba(6,2,26,.8) 70px, rgba(6,2,26,.94))" }, e);
      info(R(0, 168, W, 68), { pad: 12, track: false }, e); const n = oneName(now), cap = Math.min(60, ((W - 40) * 60) / chromeW(n, 60)); chrome(n, 14, r.y + 160 - cap, cap, { pal: STEEL, glints: 2, seed: now.lo, css: { zIndex: 9 } }); chrome(String(now.lo), 14, r.y + 14, 44, { pal: FIRE, glints: 1, css: { zIndex: 8 } }); type("soft", 100, r.y + 46, 12, "BPM", { letterSpacing: ".16em", zIndex: 8 });
    },
  });
}
const tone = (hex) => ({ sky: ["#ffffff", mix("#ffffff", hex, 0.45), hex, mix("#000000", hex, 0.35)], ground: [mix("#000000", hex, 0.75), mix("#000000", hex, 0.3), hex, "#ffffff"], rim: ["#ffffff", hex, mix("#000000", hex, 0.6)], line: "#07041c", glow: rgba(hex, 0.6) });
function sticker(c, x, y, d, i) { const e = el("sticker", R(x, y, d, d), `<b>P${c.p + 1}</b><span>VOTED</span>`, { "--c": c.col, fontSize: px(d * 0.36), transform: `rotate(${i % 2 ? 7 : -8}deg)`, zIndex: 10 }); return e; }
void [IMG, TOP, NOTES, dice, lit, men, HI];
