// 4. Overprint: a fly-poster in two inks. The lit mode chooses the paper, both inks and the photo, and its name is set as wide as the column.
import { ALL, H, NOTES, OPTIONS, R, SETTINGS, U, W, clamp, el, ems, fit, fs, hit, kept, legendHtml, lit, now, open, para, phone, px, row, safe, square, tall, versionHtml } from "./common.js";
// paper, the photo's ink, the lit name's ink, the photo, how it fills its space
const SHEET = {
  night: ["#f1ead9", "#2138b4", "#ec3a16", "start", "cover"], hardcore: ["#efe9e0", "#17120f", "#da1d17", "hard", "cover"], versus: ["#ffcf2e", "#17120f", "#c9190f", "versus", "cover"],
  continue: ["#d6e5d4", "#0d4a3a", "#ff4313", "continue", "contain"], options: ["#ddd6c8", "#2a2521", "#1f46c4", "options", "cover"],
};
/** How much of a photo's width may be cut away, and how much of that comes off its left: never through a face. A space narrower than that gets a smaller photo, standing on the bar. */
const CROP = { start: [0.124, (c) => Math.min(c, 0.1)], versus: [0.19, (c) => Math.min(c, 0.13)], options: [0.3, (c) => c * 0.62] };
const ROWS_OF = { options: [0.07, 0.9] }; // the dial's photo has a dark rail above and below
function print(r) {
  const [t0, t1] = ROWS_OF[photo] ?? [0, 1], iw = 1536, ih = 1152;
  if (how === "contain") { const s = Math.min(r.w / iw, r.h / ih); return ink1(r, (r.w - iw * s) * 0.6, r.h - ih * s, s); }
  // the part of this photo that has somebody in it
  if (photo === "hard") { const [a, b] = [0.14, 0.92], s = Math.min(Math.max(r.w / iw, r.h / ih), r.w / ((b - a) * iw), (r.h - 6) / ih); return ink1(r, (r.w - (b - a) * iw * s) / 2 - a * iw * s, r.h - ih * s, s); }
  const [most, left] = CROP[photo], s = Math.min(Math.max(r.w / iw, r.h / (ih * (t1 - t0))), r.w / (iw * (1 - most))), h = Math.min(r.h, ih * (t1 - t0) * s);
  ink1(R(r.x, r.y + r.h - h, r.w, h), -left(Math.max(0, 1 - r.w / (iw * s))) * iw * s, -t0 * ih * s, s);
}
function ink1(r, x, y, s) {
  const iw = 1536, ih = 1152, v = `url(a/over_${photo}.webp) ${px(x)} ${px(y)} / ${px(iw * s)} ${px(ih * s)} no-repeat`;
  el("photo", r, "", { webkitMask: v, mask: v });
}
const TWO = { night: kept ? ["RESTART", "THE NIGHT"] : ["START THE", "NIGHT"], continue: ["CONTINUE", "YOUR NIGHT"], hardcore: ["HARDCORE"], versus: ["VERSUS"], options: ["OPTIONS"] };
const [paper, ink, hot, photo, how] = SHEET[lit];
// Anton's capitals, measured, so lines can be stacked by their real height
const pen = document.createElement("canvas").getContext("2d"); let CAP = 0.86, TOP = 0.2;
const wide = (s) => ems(s) + 0.01 * s.length;
/** Sets a line with the top of its capitals at y. */
function type(cls, x, y, size, text, parent) { return el(`type anton ${cls}`, { x, y: y - TOP * size, w: null, h: null }, text, { fontSize: px(size) }, parent); }
export function draw() {
  pen.font = "100px Anton"; const m = pen.measureText("H"); CAP = m.actualBoundingBoxAscent / 100; TOP = (1.06 + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 100) / 2 - CAP;
  const root = document.getElementById("stage"); for (const [k, v] of [["--paper", paper], ["--ink", ink], ["--hot", hot]]) root.style.setProperty(k, v);
  tall ? upright() : flat();
}
/** The names (or, with the options open, the settings) stacked in a column. Returns where the first one starts. */
function names(x, y, w, h, unlit, pitch, mid = 0.5) {
  if (open) {
    const n = SETTINGS.length, step = h / n, f = Math.min((step * 0.74) / CAP, w / 6.4);
    SETTINGS.forEach(([k, v], i) => { const on = i === 2, yy = y + i * step + (step - CAP * f) / 2, e = el(`set1${on ? " on" : ""}`, R(x, y + i * step, w, step)); e.dataset.tape = k; type(on ? "lit" : "", x, yy, f, k.toUpperCase()); const t = type(on ? "lit" : "", x, yy, f, `${on ? "<i>◀</i>" : ""}${v.toUpperCase()}${on ? "<i>▶</i>" : ""}`); t.style.left = px(x + w - t.offsetWidth); });
    return y;
  }
  const lines = TWO[lit], gapL = phone ? 5 : 13 * U, rest = ALL.length - 1, least = (phone ? 5 : 16 * U) * (lit === ALL[0].id || lit === "options" ? 1 : 2), big = Math.min(...lines.map((l) => w / wide(l)), (h - rest * pitch - (lines.length - 1) * gapL - least) / lines.length / CAP), tallLit = lines.length * CAP * big + (lines.length - 1) * gapL;
  const air = Math.min(phone ? 10 : 34 * U, Math.max(0, (h - tallLit - rest * pitch) / 2)); let yy = y + Math.max(0, h - tallLit - rest * pitch - 2 * air) * mid; const start = yy;
  for (const { id, name, tag } of ALL) {
    if (id === lit) {
      const first = id === ALL[0].id; if (!first) yy += air;
      lines.forEach((l, i) => { type("lit", x, yy + i * (CAP * big + gapL), big, l); type("key", x + (phone ? 2.5 : 6 * U), yy + i * (CAP * big + gapL) + (phone ? 2.5 : 6 * U), big, l); });
      hit(id, R(x, yy, w, tallLit)); yy += tallLit + air;
    } else {
      const f = Math.min(unlit, (w * 0.98) / (wide(name) + (tag ? 1.1 : 0))), t = type("", x, yy + (pitch - CAP * f) / 2, f, name);
      if (tag) el("tag", { x: x + wide(name) * f + (phone ? 8 : 14 * U), y: yy + (pitch - CAP * f) / 2 - 1, w: null, h: null }, tag, { fontSize: px(phone ? 12 : Math.max(12, 21 * U)) });
      hit(id, R(x, yy, w, pitch)); yy += pitch;
    }
  }
  return start;
}
function flat() {
  const foot = phone ? 62 + safe.b : (square ? 226 : 186) * U, room = H - foot, m = phone ? safe.l + 4 : 52 * U, top = phone ? 14 : 54 * U;
  const cw = phone ? 330 : square ? W * 0.56 : Math.min(W * 0.46, 900 * U);
  // the photo runs off the right edge and into the block below
  const x0 = open ? m + cw + (phone ? 8 : 26 * U) : m + cw * (photo !== "start" || kept ? 1.01 : phone ? 0.95 : square ? 0.9 : 0.93), pw = W - x0, ph = room + 2;
  print(R(x0, 0, pw, ph));
  names(m, top, cw, room - top - (phone ? 10 : 34 * U), phone ? 50 : (square ? 112 : 118) * U, phone ? 48 : (square ? 124 : 126) * U * (kept ? 0.92 : 1));
  // the block: what it is, the keys, and whose poster it is
  el("block", R(0, room, W, foot));
  const th = phone ? 44 : foot * (square ? 0.6 : 0.7), tf = th / CAP, tw = wide("BUFF SQUAD") * tf, tx = W - m - tw;
  type("title", tx, square ? room + 26 * U : room + (foot - (phone ? safe.b : 0) - th) / 2, tf, "BUFF SQUAD");
  const w = tx - m - (phone ? 16 : 60 * U), tag = now.tag ? `<b class="label">${now.tag}</b>` : "";
  if (phone) { if (!open) para("say", R(m, room + 7, w, 30), `${tag}${now.short}`, 16); el("version", R(m, H - safe.b - 21, w), versionHtml(), { fontSize: px(12) }); return; }
  if (!open) para("say", R(m, room + 22 * U, w, foot - 84 * U), `${tag}${now.line}`, 27 * U);
  el("legend", R(m, H - 50 * U, w), legendHtml("up"), { fontSize: fs(20) });
  el("version", square ? R(tx - 200, H - 44 * U, tw + 200) : R(m, H - 44 * U, w), versionHtml(), { fontSize: fs(15), justifyContent: "flex-end" });
}
function upright() {
  const m = 14, w = W - 2 * m, head = safe.t + 8, tf = (w * 0.995) / wide("BUFF SQUAD"), th = CAP * tf, foot = 104 + safe.b, bar = head + th + 14;
  const pitch = 48, column = kept ? 384 : 330, y = H - foot - column - 8;
  el("block", R(0, 0, W, bar)); type("title", m, head, tf, "BUFF SQUAD");
  const top = names(m, y, w, column, 50, pitch, 1);
  // only the lit name is printed over the photo, and only when it comes first
  print(R(0, bar, W, top - bar + (lit === ALL[0].id ? 10 : open ? -10 : -6)));
  el("block", R(0, H - foot, W, foot));
  if (!open) para("say mid", R(m, H - foot + 8, w, 50), `${now.tag ? `<b class="label">${now.tag}</b>` : ""}${now.short}`, 16, { mid: true });
  el("notes", R(8, H - safe.b - 44, W - 16), NOTES, { fontSize: px(12), textAlign: "center" });
  el("version", R(8, H - safe.b - 24, W - 16), versionHtml(), { fontSize: px(12), justifyContent: "center" });
}
