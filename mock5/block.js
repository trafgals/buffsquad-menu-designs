// 1. The Block: one wet street, one doorway for each mode. The lit mode's building has its lights on and its crew outside.
import { ALL, H, NOTES, R, ROWS, U, W, clamp, el, ems, fit, fs, hit, img, kept, legendHtml, lit, now, open, para, phone, px, safe, settings, square, tall, versionHtml } from "./common.js";
const GLOW = { night: "255,190,96", hardcore: "255,70,56", versus: "255,236,190", options: "255,210,90", continue: "255,214,120" };
/** A sign's words, as large as the board allows, with how many can play under them (or beside them, on a phone held upright). */
function board(id, r, lines, tag, beside = false) {
  const on = id === lit, small = tag && !beside && r.h > (phone ? 48 : 40) ? Math.max(12, r.h * 0.125) : 0, side = beside && tag ? ems(tag) * 12.5 + 26 : 0;
  const f = fit(lines, (r.w - side) * 0.92, r.h * 0.9 - small * 1.3, { track: 0.02, lead: 1.1 });
  el(`board${on ? " on" : ""}${side ? " beside" : ""}`, r, `<b class="anton" style="font-size:${px(f)}">${lines.join("<br>")}</b>${small ? `<span style="font-size:${px(small)}">${tag}</span>` : side ? `<em>${tag}</em>` : ""}`, { "--g": GLOW[id] });
}
const crewOf = { night: ["crew_night.webp", 1189, 712], continue: ["crew_night.webp", 1189, 712], hardcore: ["crew_hard.webp", 1183, 679], versus: ["crew_versus.webp", 1050, 736] };
function crew(cx, feet, h) {
  const c = crewOf[lit];
  if (!c) return;
  const w = (h * c[1]) / c[2], x = clamp(cx - w / 2, 4, W - w - 4);
  img(c[0], R(x, feet - h, w, h), "crew", { "--g": GLOW[lit] });
}
export function draw() { tall ? upright() : street(); }

function street() {
  // the whole street, wall to wall. On a square screen a little comes off both ends so the buildings stay large
  const P = { w: 2560, h: 1600 }, from = square ? 150 : 0, s = W / (P.w - (square ? 232 : 0)), y0 = P.h * s >= H ? H - P.h * s : 0, X = (x) => (x - from) * s, Y = (y) => y0 + y * s, B = (x, y, w, h) => R(X(x), Y(y), w * s, h * s);
  img("block_dark.jpg", B(0, 0, P.w, P.h));
  const at = { night: ["diner", 140, 1068], hardcore: ["surgery", 1128, 750], versus: ["tower", 1798, 682] }[lit];
  if (at) img(`block_${at[0]}.webp`, B(at[1], 1000, at[2], 600));
  const end = Y(P.h);
  if (end < H - 1) el("asphalt", R(0, end - 40 * U, W, H - end + 40 * U));

  // the title on the roofs, as large as the sky lets it be
  const seen = Math.max(0, -y0 / s), low = seen > 300, sw = low ? 900 : 1150, sh = (sw * 528) / 1536, top = low ? Math.max(seen - sh * 0.12, 770 - sh * 0.8) : Math.max(seen + 20, 150) - sh * 0.1;
  img("block_sign.webp", B(low ? 262 : 270, top, sw, sh), "roof");

  // the boards
  const night = kept ? ["RESTART THE", "NIGHT"] : ["START THE", "NIGHT"], by = Object.fromEntries(ROWS.map((r) => [r.id, r]));
  const bs = { night: B(462, 784, 458, 218), hardcore: B(1329, 962, 341, 104), versus: B(1968, 900, 365, 166) };
  board("night", bs.night, night, by.night.tag); board("hardcore", bs.hardcore, ["HARDCORE"], by.hardcore.tag); board("versus", bs.versus, ["VERSUS"], by.versus.tag);
  hit("night", R(bs.night.x, bs.night.y, X(1130) - bs.night.x, Y(1400) - bs.night.y)); hit("hardcore", B(1175, 962, 640, 438)); hit("versus", B(1850, 900, 520, 500));

  // OPTIONS is the blade sign on the last building. On a phone it's a button a thumb can reach
  const o = phone ? R(W - safe.r - 100, 12, 100, 46) : B(square ? 2386 : 2446, Math.max(square ? 440 : 520, seen + 34), 90, 400);
  el(`blade anton${lit === "options" ? " on" : ""}${phone ? " flat" : ""}`, o, phone ? "OPTIONS" : [..."OPTIONS"].map((c) => `<i>${c}</i>`).join(""), { fontSize: px(phone ? 21 : Math.min(o.w * 0.66, (o.h * 0.88) / 7 / 1.04)), "--g": GLOW.options });
  hit("options", o);

  // a cab waits for the night that was kept
  if (kept) cab(X(square ? 190 : 50), Y(1492), 720 * s * (phone ? 1.12 : 1));
  const spot = { night: kept ? 1030 : 700, hardcore: 1500, versus: 2140, continue: 1130 }[lit];
  crew(X(spot ?? 0), Y(1476), (kept && lit === "continue" ? 330 : 318) * s * (phone ? 1.12 : 1));

  // the words, on the road
  const m = safe.l + (phone ? 10 : 44 * U), road = Math.max(Y(1452), H - (phone ? 52 : 128 * U)), hgt = H - safe.b - road;
  el("road", R(0, road - 46 * U, W, H - road + 46 * U));
  const lw = phone ? 184 : 440 * U, words = phone ? now.short : now.line, x = m, w = W - 2 * m - lw - 30 * U;
  if (!open) para("say", R(x, road + 4 * U, w, hgt - 12 * U), `${phone && now.tag ? `<b class="tag">${now.tag}</b>` : ""}${words}`, phone ? 16 : 26 * U, { foot: true });
  if (!phone) el("legend", R(W - m - lw, H - 74 * U, lw), legendHtml("left"), { fontSize: fs(20), justifyContent: "flex-end" });
  el("version", R(open && phone ? m : W - m - lw, H - safe.b - (phone ? 22 : 32 * U), lw), versionHtml(), { fontSize: phone ? px(12) : fs(15), justifyContent: open && phone ? "flex-start" : "flex-end" });
  if (open) panel(phone ? R(W - safe.r - 336, 66, 330, H - safe.b - 80) : R(Math.min(X(2446) - 640 * U, W - 760 * U), Math.max(40 * U, Y(520) - 60 * U), 600 * U, 560 * U));
}

function upright() {
  const P = { w: 832, h: 1792 }, s = Math.max(W / P.w, H / P.h), x0 = (W - P.w * s) / 2, Y = (y) => y * s, B = (x, y, w, h) => R(x0 + x * s, y * s, w * s, h * s);
  img("block_tall_dark.jpg", R(x0, 0, P.w * s, P.h * s));
  const floor = { versus: [268, 730], hardcore: [722, 1150], night: [1140, 1792] }[lit];
  if (floor) { const g = `linear-gradient(180deg, transparent ${px(Y(floor[0]))}, #000 ${px(Y(floor[0] + 24))}, #000 ${px(Y(floor[1] - 24))}, transparent ${px(Y(floor[1]))})`; img("block_tall.jpg", R(x0, 0, P.w * s, P.h * s), "", { webkitMaskImage: floor[0] === 1140 ? `linear-gradient(180deg, transparent ${px(Y(1140))}, #000 ${px(Y(1164))})` : g }); }
  const sw = W * 1.02, sh = (sw * 528) / 1536;
  img("block_sign.webp", R((W - sw) / 2, safe.t - sh * 0.16, sw, sh), "roof");
  const by = Object.fromEntries(ROWS.map((r) => [r.id, r])), bs = { versus: B(100, 306, 636, 108), hardcore: B(100, 738, 636, 114), night: B(100, 1164, 636, 106) };
  for (const [id, z] of [["versus", 716], ["hardcore", 1140], ["night", 1470]]) { const b = bs[id]; board(id, b, [by[id].name], by[id].tag, true); hit(id, R(b.x, b.y, b.w, Y(z) - b.y)); }
  const kerb = kept && (lit === "night" || lit === "continue");
  if (kept) cab(6, Y(1560), 262);
  crew(kerb ? W : W / 2, { versus: Y(716), hardcore: Y(1132), night: Y(1552), continue: Y(1552) }[lit] ?? 0, kerb ? 112 : lit === "night" ? 132 : 104);
  const road = Y(1560);
  el("road", R(0, road - 20, W, H - road + 20));
  const o = R(W - 112, H - safe.b - 84, 102, 46);
  el(`blade anton flat${lit === "options" ? " on" : ""}`, o, "OPTIONS", { fontSize: px(21), "--g": GLOW.options }); hit("options", o);
  if (!open) para("say", R(14, H - safe.b - 84, W - 14 - 122, 46), now.short, 16, { mid: true });
  el("notes", R(8, H - safe.b - 32, W - 16), NOTES, { fontSize: px(12), textAlign: "center" });
  el("version", R(8, H - safe.b - 15, W - 16), versionHtml(), { fontSize: px(12), justifyContent: "center" });
  if (open) panel(R(28, safe.t + 90, W - 56, 336));
}
/** The options: a lit board, let down over the street. */
function panel(r) {
  el("dim", R(0, 0, W, H));
  const p = el("panel", r, "", { "--g": GLOW.options });
  settings(R(r.w * 0.04, r.h * 0.04, r.w * 0.92, r.h * 0.92), "", phone ? 21 : 36 * U, p);
}
/** The cab at the kerb: x of its back bumper, y of its wheels, its width. Its light box is drawn larger than life so it can be read. */
function cab(x, y, w) {
  const h = (w * CAB.h) / CAB.w, on = lit === "continue", c = img("cab.webp", R(x, y - h, w, h), `cab${on ? " on" : ""}`, { "--g": GLOW.continue });
  const bw = w * (phone ? 0.74 : 0.66), bh = Math.max(tall ? 40 : phone ? 44 : 0, bw * 0.155), l = R(w * CAB.x - bw / 2, h * CAB.y - bh, bw, bh), one = ["CONTINUE YOUR NIGHT"], two = ["CONTINUE", "YOUR NIGHT"];
  const f1 = fit(one, l.w * 0.92, l.h * 0.84, { lead: 1 }), f2 = fit(two, l.w * 0.92, l.h * 0.88, { lead: 1.06 }), f = Math.max(f1, f2);
  el("cablight anton", l, (f1 >= f2 ? one : two).join("<br>"), { fontSize: px(f) }, c);
  hit("continue", R(x, y - h + l.y, w, h - l.y));
}
/** The cab's picture: its size, the middle of its roof light, and the bottom of it. */
const CAB = { w: 928, h: 379, x: 0.4257, y: 0.115 };
