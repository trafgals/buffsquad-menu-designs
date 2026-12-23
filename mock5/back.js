// 5. Back Piece: the menu is tattooed on a colossal back, and the lit banner is in fresh red ink.
import { ALL, H, NOTES, R, U, W, el, fs, hit, img, kept, legendHtml, lit, now, open, para, phone, px, safe, settings, tall, versionHtml } from "./common.js";
const PLACES = await (await fetch("a/back.json")).json();
export function draw() {
  const set = `${tall ? "tall" : "back"}${kept ? "_saved" : ""}`, places = PLACES[set];
  const P = tall ? { w: 832, h: 1792 } : { w: 1920, h: 1088 };
  // 16:9 and wider, and a phone: the words sit in the dark beside him. Squarer: they get a strip under him.
  const beside = tall || phone || W / H > 1.7;
  const s = beside ? Math.max(tall ? H / P.h : 0, W / H > 2.2 ? 0 : W / P.w, phone ? 0 : H / P.h) : Math.min(W / 1774, (H - 108 * U) / P.h);
  const x = (W - P.w * s) / 2, y = beside ? H - P.h * s : 0, ultra = !phone && W > P.w * s + 2;
  const file = tall ? `back_tall${kept ? "_saved" : ""}.jpg` : `back${kept ? "_saved" : ""}${ultra ? "_wide" : ""}.jpg`, side = ultra ? 400 : 0;
  img(file, R(x - side * s, y, (P.w + 2 * side) * s, P.h * s));
  if (!beside) el("under", R(0, P.h * s - 26 * U, W, H - P.h * s + 26 * U));
  const at = ([a, b, w, h]) => R(x + a * s, y + b * s, w * s, h * s), on = at(places[lit]);
  el("spot", R(0, 0, W, H), "", { background: `radial-gradient(ellipse ${px(on.w * 1.05)} ${px(on.h * 3.4)} at ${px(on.x + on.w / 2)} ${px(on.y + on.h / 2)}, transparent 45%, rgba(3,3,6,.3) 100%)` });
  img(`${set}_${lit}.webp`, on, "ink");
  for (const r of ALL) { const p = at(places[r.id]), grow = Math.max(0, (phone ? 46 : 0) - p.h) / 2; hit(r.id, R(p.x, p.y - grow, p.w, p.h + 2 * grow)); }

  // the words
  if (open) el("dim", R(0, 0, W, H));
  const say = (...a) => open || para(...a), tag = now.tag ? `<b class="tag">${now.tag}</b>` : "";
  if (tall) {
    const top = y + 1392 * s + 8;
    el("fade", R(0, top - 14, W, H - top + 14));
    say("say mid", R(24, top + 6, W - 48, 78), `${tag}<span>${now.short}</span>`, 16);
    el("notes mid", R(12, H - safe.b - 40, W - 24), NOTES, { fontSize: px(12) });
    el("version mid", R(12, H - safe.b - 20, W - 24), versionHtml(), { fontSize: px(12) });
  } else if (phone) {
    say("say foot", R(safe.l + 8, H - safe.b - 124, 186, 124), `${tag}<span>${now.short}</span>`, 15, { foot: true });
    el("version", R(W - safe.r - 178, H - safe.b - 18, 178), versionHtml(), { fontSize: px(12), justifyContent: "flex-end" });
  } else if (beside) {
    const m = 52 * U, w = Math.min(500 * U, x + 560 * s - m);
    say("say foot", R(m, H - 380 * U, w, 380 * U - m), `${tag}<span>${now.line}</span>`, 25 * U, { foot: true });
    el("legend", R(W - m - 480 * U, H - m - 62 * U, 480 * U), legendHtml("up"), { fontSize: fs(20), justifyContent: "flex-end" });
    el("version", R(W - m - 480 * U, H - m - 16 * U, 480 * U), versionHtml(), { fontSize: fs(15), justifyContent: "flex-end" });
  } else {
    const top = P.h * s + 10 * U, m = 30 * U, w = W * 0.6;
    say("say", R(m, top, w, H - top - 12 * U), `${tag}<span>${now.line}</span>`, 28 * U);
    el("legend", R(W - m - 480 * U, top + 4, 480 * U), legendHtml("up"), { fontSize: fs(18), justifyContent: "flex-end" });
    el("version", R(W - m - 480 * U, H - 32 * U, 480 * U), versionHtml(), { fontSize: fs(14), justifyContent: "flex-end" });
  }

  // the options: the label sticks out of his waistband
  if (open) {
    const band = at(places.options), h = phone ? (tall ? 330 : Math.min(330, band.y - 14)) : Math.min(560 * U, band.y * 0.62), w = phone ? 320 : 600 * U;
    const L = el("label", R((W - w) / 2, band.y - h + 8 * s, w, h + 6), "", { "--r": "-1.6deg" });
    settings(R(w * 0.05, h * 0.05, w * 0.9, h * 0.88), "", phone ? 21 : 34 * U, L);
    img(`${set}_options.webp`, on, "ink");
  }
}
