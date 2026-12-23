// 2. Toy Aisle: each mode is a toy in its pack, hanging in a shop. The lit pack comes forward off its hook.
import { ALL, H, NOTES, R, ROWS, U, W, el, ems, fit, fs, hit, img, kept, legendHtml, lit, now, open, para, phone, px, safe, settings, square, tall, versionHtml } from "./common.js";
// each pack's shape, and where the name is printed on the START one (for the RESTART sticker)
const PACK = { continue: [801, 1071], night: [818, 1087], hardcore: [608, 1063], versus: [787, 1045], options: [444, 552] };
const FILE = { continue: "toy_continue", night: "toy_start", hardcore: "toy_hard", versus: "toy_versus", options: "toy_options" };
const SMALL = 0.62; // the options pack is a small one
export function draw() {
  const strip = tall ? 112 + safe.b : phone ? 50 + safe.b : square ? 112 : Math.max(96, 132 * U), room = H - strip;
  // the wall, lit by its one tube
  const ws = Math.max(W / 2048, room / 1152), wy = tall ? safe.t - 44 : 0;
  if (tall) el("above", R(0, 0, W, wy + 4));
  img("toy_wall.jpg", R((W - 2048 * ws) / 2, wy, 2048 * ws, 1152 * ws), "wall");
  el("dusk", R(0, 0, W, H));

  // how large the packs hang: as large as the row allows
  const wide = (id, h) => (PACK[id][0] / PACK[id][1]) * h * (id === "options" ? SMALL : 1);
  const gap = (phone ? 12 : 44) * (phone ? 1 : U), top = (tall ? safe.t + 22 : phone ? 26 : 96 * U), left = safe.l + (phone ? 10 : 40 * U), inner = W - 2 * left;
  const tick = phone ? 24 : 46 * U; // the ticket at the front of each hook
  const boxes = {};
  const free = room - top - (phone ? 10 : 30 * U);
  if (tall) {
    // a big one and OPTIONS beside it, then the other two; with a night to continue, two and two, then OPTIONS
    const place = (ids, y, h, small = SMALL) => {
      const w = (id) => (PACK[id][0] / PACK[id][1]) * h * (id === "options" ? small : 1), sum = ids.reduce((n, id) => n + w(id), 0) + gap * (ids.length - 1);
      let x = (W - sum) / 2;
      for (const id of ids) { boxes[id] = R(x, y, w(id), h * (id === "options" ? small : 1)); x += w(id) + gap; }
      return y + h + tick * 0.6 + 8;
    };
    const across = (ids, small) => (inner - gap * (ids.length - 1)) / ids.reduce((n, id) => n + (PACK[id][0] / PACK[id][1]) * (id === "options" ? small : 1), 0), row = tick * 0.6 + 8;
    if (kept) { const a = across(["continue", "night"]), c = across(["hardcore", "versus"]), o = free - a - c - 2 * row; let y = place(["continue", "night"], top, a); y = place(["hardcore", "versus"], y, c - Math.max(0, 118 - o)); place(["options"], y, Math.max(118, Math.min(140, o)), 1); }
    else { const c = across(["hardcore", "versus"]), a = Math.min(free - c - row, across(["night", "options"], 0.5)); place(["hardcore", "versus"], place(["night", "options"], top, a, 0.5), c); }
  } else {
    // one row. The lit pack is as much larger as the height allows, while the others keep nearly all their size
    const n = ALL.length, plain = ALL.reduce((a, r) => a + wide(r.id, 1), 0), at = (g) => Math.min((inner - gap * (n - 1)) / (plain + wide(lit, g - 1)), free / g);
    let grow = 1.16;
    while (grow < 1.42 && at(grow + 0.02) > 0.92 * at(1.16) && at(grow + 0.02) * (grow + 0.02) <= free) grow += 0.02;
    const h = at(grow), sum = (plain + wide(lit, grow - 1)) * h + gap * (n - 1), drop = (free - h * grow) * 0.42;
    let x = (W - sum) / 2;
    for (const { id } of ALL) { const k = id === lit ? grow : 1, w = wide(id, h) * k; boxes[id] = R(x, top + drop + (id === lit ? 0 : h * (grow - 1) * 0.36), w, h * k * (id === "options" ? SMALL : 1)); x += w + gap; }
  }

  // the packs
  const on = boxes[lit];
  el("lamp", R(0, 0, W, room), "", { background: `radial-gradient(ellipse ${px(on.w * 1.25)} ${px(on.h * 0.95)} at ${px(on.x + on.w / 2)} ${px(on.y + on.h * 0.5)}, rgba(255,250,235,.62), rgba(255,250,235,.2) 55%, transparent 100%)` });
  for (const { id, tag } of ALL) {
    const b = boxes[id], is = id === lit;
    const p = img(`${FILE[id]}.webp`, b, `pack${is ? " on" : ""}`, { "--o": px(Math.max(2, 4 * U)) });
    if (id === "night" && kept) {
      const f = fit(["RESTART THE NIGHT"], b.w * 0.86, b.h * 0.105, { lead: 1 });
      el("sticker anton", R(b.w * 0.015, b.h * 0.822, b.w * 0.97, b.h * 0.128), "RESTART THE NIGHT", { fontSize: px(f) }, p);
    }
    if (tag) {
      const [a, z] = tag.includes("PLAYERS") ? ["1–4", "PLAYERS"] : tag.startsWith("VS 3") ? ["VS 3", "CPUS"] : [tag, ""], th = is ? tick * 1.12 : tick, f = th * 0.66;
      const tw = Math.min(b.w * 0.8, ems(a) * f + (z ? ems(z) * Math.max(12, f * 0.55) + f * 0.3 : 0) + f * 1.0);
      el(`ticket anton${is ? " on" : ""}`, R(b.x + (b.w - tw) / 2, b.y - th * 0.42, tw, th), `<span style="font-size:${px(f)}">${a}</span>${z ? `<span style="font-size:${px(Math.max(12, f * 0.55))}">${z}</span>` : ""}`);
    }
    hit(id, b);
  }

  // the shelf's edge
  const y = room, bar = el("shelf", R(0, y, W, strip)), m = safe.l + (phone ? 10 : 44 * U);
  if (tall) {
    open || para("say mid", R(14, 12, W - 28, 50), now.short, 17, { parent: bar, mid: true });
    el("notes mid", R(8, strip - safe.b - 40, W - 16), NOTES, { fontSize: px(12) }, bar);
    el("version mid", R(8, strip - safe.b - 20, W - 16), versionHtml(), { fontSize: px(12) }, bar);
  } else if (phone) {
    open || para("say", R(m, 8, W - m * 2 - 190, 38), now.short, 17, { parent: bar, mid: true });
    el("version", R(W - m - 178, 18, 178), versionHtml(), { fontSize: px(12), justifyContent: "flex-end" }, bar);
  } else {
    const lw = 440 * U;
    open || para("say", R(m, 14 * U, W - 2 * m - lw - 40 * U, strip - 28 * U), now.line, 28 * U, { parent: bar, mid: true });
    el("legend", R(W - m - lw, strip / 2 - 34 * U, lw), legendHtml("left"), { fontSize: fs(20), justifyContent: "flex-end" }, bar);
    el("version", R(W - m - lw, strip / 2 + 16 * U, lw), versionHtml(), { fontSize: fs(15), justifyContent: "flex-end" }, bar);
  }

  // the options: the pack turned over, its settings printed on the back. On a sideways phone they take nearly all of it, so each is still 44 px high to press
  if (open) {
    el("dim", R(0, 0, W, room));
    const side = phone && !tall, h = Math.min(room - (tall ? safe.t + 60 : phone ? 8 : 70 * U), phone ? 340 : 760 * U), w = Math.min(W - 2 * left, h * (side ? 1.13 : 0.92)), c = el("backcard", R((W - w) / 2, tall ? safe.t + 40 : (room - h) / 2 + 8 * U, w, h));
    const head = h * (side ? 0.14 : 0.17);
    el("head anton", R(0, 0, w, head), "OPTIONS", { fontSize: px(head * 0.62) }, c);
    settings(R(w * 0.05, head + h * (side ? 0.015 : 0.03), w * 0.9, h * (side ? 0.84 : 0.78)), "", phone ? 21 : 36 * U, c);
  }
}
