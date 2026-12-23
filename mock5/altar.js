// 3. Altarpiece: the crew painted as saints on gold, a panel for each mode, over a bank of candles. The lit panel is the one the candles reach.
import { ALL, H, NOTES, R, U, W, ems, el, fit, fs, hit, img, kept, legendHtml, lit, now, open, para, phone, px, row, safe, settings, square, tall, versionHtml } from "./common.js";
const PIC = { night: "altar_start.jpg", hardcore: "altar_hard.jpg", versus: "altar_versus.jpg", continue: "altar_continue.jpg", options: "altar_options.jpg" };
const FACE = "bold Georgia"; // the plaques are engraved
/** A framed painting. `r` is the frame's outside, `t` how thick it is, `turn` how far a closed wing is swung. */
function panel(id, r, t, { at = "50% 50%", turn = 0, plaque = 1, tag = true } = {}) {
  const on = id === lit, p = el(`panel${on ? " on" : ""}`, r, `<div class="art" style="inset:${px(t * 0.9)};background-image:url(a/${PIC[id]});background-position:${at}"></div><div class="frame" style="border-width:${px(t)}"></div>`, { zIndex: id === "continue" ? 5 : "", ...(turn && !on ? { transform: `perspective(${px(r.w * 3.4)}) rotateY(${turn}deg)`, transformOrigin: turn > 0 ? "100% 50%" : "0 50%" } : {}) }); // the saved night's plaque hangs over the frame below it, lit or not
  // the name, engraved on a plaque at the foot of the frame
  const m = row(id), pw = r.w * (id === "night" || id === "continue" ? 0.74 : 0.9) * plaque, small = tag && m.tag ? Math.max(12, (phone ? 12 : 15 * U)) : 0;
  const f = Math.min(fit([m.name], pw * 0.9, 999, { font: FACE, track: 0.09 }), phone ? 19 : 40 * U), ph = f * 1.34 + (small ? small * 1.3 : 0) + (phone ? 6 : 14 * U);
  el("plaque", R((r.w - pw) / 2, r.h - t * 0.5 - ph / 2, pw, ph), `<b style="font-size:${px(f)}">${m.name}</b>${small ? `<span style="font-size:${px(small)}">${m.tag}</span>` : ""}`, {}, p);
  hit(id, R(r.x, r.y, r.w, r.h + ph / 2 - t * 0.5));
  return ph / 2 - t * 0.5;
}
export function draw() {
  // the chapel: its candles always stand along the bottom of the screen
  const s = Math.max(W / 2560, H / 1088), ww = 2560 * s;
  img("altar_wall.jpg", R((W - ww) / 2, H - 1088 * s, ww, 1088 * s));
  el("gloom", R(0, 0, W, H));
  const word = (cx, y, w) => img("altar_word.webp", R(cx - w / 2, y, w, (w * 307) / 1336), "word");
  if (tall) upright(word); else if (phone) sideways(word); else hall(word);
  if (open) board();
}

function hall(word) {
  const t = (square ? 40 : 46) * U, gap = 16 * U, foot = 86 * U, baseH = (square ? 176 : 158) * U, wordH = (square ? 176 : 124) * U, top = 18 * U, y0 = top + wordH + 12 * U, plate = 46 * U;
  const room = H - foot - baseH - plate - y0, side = 40 * U;
  // the centre is 4:3, the wings half as wide as they are tall
  const ih = Math.min(room - 2 * t, (W - 2 * side - 2 * gap - 6 * t) / (1.334 + 2 * 0.5)), h = ih + 2 * t, cw = ih * 1.334 + 2 * t, vw = ih * 0.5 + 2 * t, spare = Math.max(0, room - h);
  const y = y0 + spare * 0.35, x0 = (W - cw - 2 * vw - 2 * gap) / 2, xc = x0 + vw + gap, xv = xc + cw + gap;
  word(W / 2, top + spare * 0.12, (wordH * 1336) / 307);
  panel("hardcore", R(x0, y, vw, h), t, { at: "50% 20%", turn: 26 });
  panel("versus", R(xv, y, vw, h), t, { at: "50% 15%", turn: -26 });
  if (kept) {
    const a = (h - gap * 0.6) * 0.5;
    panel("night", R(xc, y + h - a, cw, a), t * 0.8, { at: "50% 34%" }); panel("continue", R(xc, y, cw, a), t * 0.8, { at: "50% 40%" });
  } else panel("night", R(xc, y, cw, h), t);
  // under it: what the lit mode is, and OPTIONS
  const yb = y + h + plate + spare * 0.25, d = R(x0, yb, vw + gap + cw, baseH);
  if (!open) { el("slab", d); para("say mid", R(d.x + 34 * U, d.y + 14 * U, d.w - 68 * U, d.h - 28 * U), now.line, 27 * U, { mid: true }); }
  panel("options", R(xv, yb, vw, baseH), t * 0.62, { at: "50% 50%", tag: false });
  el("floor", R(0, H - 84 * U, W, 84 * U));
  el("legend", R(W - 44 * U - 700 * U, H - 44 * U, 700 * U), legendHtml("left"), { fontSize: fs(20), justifyContent: "flex-end" });
  el("version", R(44 * U, H - 36 * U, 700 * U), versionHtml(), { fontSize: fs(15) });
}

function sideways(word) {
  const l = safe.l + 6, right = W - safe.r - 6, t = 17, gap = 6, col = 132, foot = 58 + safe.b, y = 56, h = H - foot - y, ih = h - 2 * t;
  const free = right - l - col - 12, cw = Math.min(free * 0.5, ih * 1.334 + 2 * t), vw = Math.min((free - cw - 2 * gap) / 2, ih * 0.62 + 2 * t), sum = cw + 2 * vw + 2 * gap, x0 = l, xc = x0 + vw + gap, xv = xc + cw + gap;
  word(x0 + sum / 2, 4, 214);
  panel("hardcore", R(x0, y, vw, h), t, { at: "50% 12%", turn: 18, plaque: 1.06 }); panel("versus", R(xv, y, vw, h), t, { at: "50% 14%", turn: -18, plaque: 1.06 });
  if (kept) { const a = (h - 14) / 2; panel("continue", R(xc, y - 4, cw, a), 13, { at: "50% 30%", plaque: 1.24, tag: false }); panel("night", R(xc, y + h - a, cw, a), 13, { at: "50% 40%", plaque: 1.24, tag: false }); }
  else panel("night", R(xc, y, cw, h), t, { plaque: 1.2 });
  panel("options", R(right - col, y, col, 104), 12, { at: "42% 50%" });
  el("floor", R(0, H - 84, W, 84));
  if (!open) para("say", R(l, H - foot + 26, right - l - 190, 30), now.short, 17, { mid: true });
  el("version", R(right - 190, H - safe.b - 24, 190), versionHtml(), { fontSize: px(12), justifyContent: "flex-end" });
}

function upright(word) {
  const m = 12, gap = 8, w = W - 2 * m, base = 58, notes = 40 + safe.b, y0 = safe.t + 4, ww = kept ? 236 : 290, wh = (ww * 307) / 1336, t = 18, plate = 17;
  word(W / 2, y0, ww);
  const top = y0 + wh + 6, room = H - notes - 48 - base - 14 - top - 2 * plate - (kept ? plate : 0), big = kept ? room * 0.62 : room * 0.49;
  let y = top;
  if (kept) { panel("continue", R(m, y, w, big * 0.47), 14, { at: "50% 40%" }); y += big * 0.47 + plate; panel("night", R(m, y, w, big * 0.53), 14, { at: "50% 36%" }); y += big * 0.53 + plate; }
  else { panel("night", R(m, y, w, big), t, { at: "50% 60%" }); y += big + plate; }
  const vh = room - big, vw = (w - gap) / 2;
  panel("hardcore", R(m, y, vw, vh), t, { at: "50% 14%" }); panel("versus", R(m + vw + gap, y, vw, vh), t, { at: "50% 16%" });
  y += vh + plate + 4;
  el("floor", R(0, H - 130, W, 130));
  if (!open) para("say mid", R(m + 4, y, w - 8, 42), now.short, 16, { mid: true });
  panel("options", R(W / 2 - 84, y + 46, 168, base), 10, { at: "42% 46%", tag: false });
  el("notes", R(8, H - safe.b - 30, W - 16), NOTES, { fontSize: px(12), textAlign: "center" });
  el("version", R(8, H - safe.b - 13, W - 16), versionHtml(), { fontSize: px(12), justifyContent: "center" });
}
/** The options: a hymn board, a line for each setting. */
function board() {
  el("dim", R(0, 0, W, H));
  const t = phone ? 20 : 46 * U, h = tall ? 430 : phone ? H - 34 : 800 * U, w = tall ? W - 28 : phone ? 420 : 900 * U, r = R((W - w) / 2, tall ? safe.t + 60 : phone ? 8 : (H - h) / 2 - 20 * U, w, h);
  const p = el("hymn", r, `<div class="wood" style="inset:${px(t * 0.8)}"></div><div class="frame" style="border-width:${px(t)}"></div>`), head = phone ? 0 : 92 * U;
  if (head) el("title", R(t, t, w - 2 * t, head), "OPTIONS", { fontSize: px(54 * U) }, p);
  settings(R(t + (phone ? 6 : 26 * U), t + head + (phone ? 4 : 0), w - 2 * t - (phone ? 12 : 52 * U), h - 2 * t - head - (phone ? 8 : 22 * U)), "", phone ? 19 : 34 * U, p);
}
