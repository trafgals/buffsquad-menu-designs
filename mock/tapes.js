// The parts of the genre select that every design needs: where the tapes stand, who is on them, and what they say.
import { CAP, DPR, G, HI, IMG, LO, R, U, W, WORDS, at, clamp, el, ems, fs, men, now, oneName, phone, px, range, square, stepOf, votes, word } from "./base.js";
export let HEADS = {};
export const heads = async () => (HEADS = await (await fetch("a/heads.json")).json());
/** Places a fighter's picture in a box by their head: `head` how wide the head is, `top` how far down it starts, `cx` where its middle is. It always fills the box. */
export function figure(name, r, { head, top = 0, cx = r.w / 2, css = {}, cls = "", low = 1, fill = true, cut = false, sky = false } = {}, parent) {
  const im = IMG[name], h = HEADS[name] ?? { cx: 0.5, top: 0.06, w: 0.16 }; let s = head / (h.w * im.width);
  if (cut) s = Math.max(s, (r.h * low - top) / ((1 - h.top) * im.height)); else if (fill) s = Math.max(s, (r.h * low - top) / ((1 - h.top) * im.height), cx / (h.cx * im.width), (r.w - cx) / ((1 - h.cx) * im.width));
  const w = im.width * s, hh = im.height * s, x = cx - h.cx * w, y = cut || sky ? top - h.top * hh : Math.min(0, top - h.top * hh), e = el(cls, r, "", { overflow: "hidden", ...css }, parent), i = document.createElement("div");
  // a hat that touches the top of its picture: the ground above it is the picture's own top edge, drawn out
  if (sky && y > 0) { const q = document.createElement("div"); Object.assign(q.style, { position: "absolute", left: px(x), top: "-6px", width: px(w), height: px(y + 8), background: `url(a/${name}) 0 0 / 100% ${px((y + 8) / 0.006)}`, filter: "blur(3px)" }); e.append(q); }
  Object.assign(i.style, { position: "absolute", left: px(x), top: px(y), width: px(w), height: px(hh), background: `url(a/${name}) 0 0 / 100% 100%` }); e.append(i); e.pic = i; e.at = { x, y, w, h: hh, s }; return e;
}
/** The six dots that say how hard it is, small to large. */
export const dots = (g, size, gap, on = "currentColor", off = "transparent", line = 1.5) => `<span style="display:flex;gap:${px(gap)};align-items:center">${WORDS.map((_, k) => { const s = size * (0.62 + k * 0.076), y = k <= stepOf(g.lo); return `<i style="flex:none;width:${px(s)};height:${px(s)};border-radius:50%;border:${line}px solid ${on};background:${y ? on : off}"></i>`; }).join("")}</span>`;
/** The size a name down a tape is set at, and its lines. */
export function downSize(g, w, h, { one = false, two = 0.455, single = 0.66, widthOf = ems, k = 1 } = {}) { const lines = one || !g.two ? [oneName(g)] : g.two.map((s) => s.toUpperCase()), n = lines.length; return { lines, f: Math.min(w * (n > 1 ? two : single) * k, (h * 0.97) / Math.max(...lines.map((l) => widthOf(l)))) }; }
export function down(cls, g, r, css = {}, parent, o = {}) { const { lines, f } = downSize(g, r.w, r.h, o); return el(`vert anton ${cls}`, r, lines.map((l) => `<span>${l}</span>`).join(""), { fontSize: px(f), lineHeight: px(f * 1.04), ...css }, parent); }
export const facts = (g, cls = "label", count = true) => `<b class="${cls}">${word(g)}</b><span>${range(g)}</span>${count ? `<span>${g.n} tracks</span>` : ""}`;
/** The open tape's words in a box: what kind, how fast, what it is, and the record that is playing. Returns nothing. */
export function info(r, { pad = 24 * U, size = fs(24), track = !phone, buttons = 0, css = {}, soft = {} } = {}, parent) {
  const box = el("info", r, "", { overflow: "hidden", ...css }, parent), f1 = phone ? 13 : size, line = el("facts", R(pad, pad * 0.72, null, null), facts(now), { fontSize: px(f1) }, box);
  for (let f = f1; line.offsetWidth > r.w - 2 * pad && f > 11.5; f -= 0.25) line.style.fontSize = px(f);
  const y = line.offsetTop + line.offsetHeight + (phone ? 5 : 9 * U), left = r.h - y - pad * 0.6 - buttons - (track ? 32 * U : 0), p = el("", R(pad, y, r.w - 2 * pad, null), now.blurb, soft, box);
  for (let f = f1; ; f -= 0.5) { p.style.fontSize = px(f); if (f <= 12 || p.offsetHeight <= left) break; }
  // the longest description on the smallest screen: whole lines only, and dots where it stops
  if (p.offsetHeight > left + 1) Object.assign(p.style, { display: "-webkit-box", webkitBoxOrient: "vertical", webkitLineClamp: String(Math.max(1, Math.floor(left / (parseFloat(getComputedStyle(p).lineHeight) || 16)))), overflow: "hidden" });
  if (track) el("facts", R(pad, r.h - pad * 0.7 - 26 * U, r.w - 2 * pad, 26 * U), `<svg width="${px(24 * U)}" height="${px(18 * U)}" viewBox="0 0 24 18" fill="currentColor" style="flex:none"><path d="M0 8h3v10H0zM5 2h3v16H5zM10 6h3v12h-3zM15 0h3v18h-3zM20 9h3v9h-3z"/></svg><span style="overflow:hidden;text-overflow:ellipsis">${now.track}</span>`, { fontSize: px(fs(19)), gap: ".55em", ...soft }, box);
  return box;
}
/** How wide a name may be over the open tape: past its own edges, but never past the screen's margins. */
export function nameBox(r, { over = 80 * U, M = 0, room = r.h, share = 0.4, wide = ems(oneName(now)), cap = CAP } = {}) {
  const width = r.w + Math.min(over, Math.max(0, r.x - M)) + Math.min(over, Math.max(0, W - M - r.x - r.w)), f = Math.min(width / wide, (room * share) / cap), w = wide * f;
  return { f, w, h: f * cap, x: clamp(r.x + (r.w - w) / 2, M, Math.max(M, W - M - w)) };
}
export const tally = (pip) => `<span class="pips" style="display:flex;gap:${px(8 * U)}">${[0, 1, 2].map((i) => pip(votes[i])).join("")}</span><b class="anton" style="font-size:${px(fs(33))};letter-spacing:.03em">3 VOTES LOCKS THE VIBE</b><span style="font-size:${px(fs(21))}">${votes.length} of 4 cast</span>`;
export const TICK = (s) => `<svg width="${px(s)}" height="${px(s)}" viewBox="0 0 12 12"><path d="M1.5 6.5 4.7 9.6 10.5 2.6" fill="none" stroke="currentColor" stroke-width="2.6"/></svg>`;
/** The little flags that say which player is on a tape. */
export function flags(who, cx, y, { w = 52 * U, h = 36 * U, css = {}, tick = false } = {}, parent) { who.forEach((c, i) => el("flag", R(cx + (i - who.length / 2) * w, y, w, h), `P${c.p + 1}${tick ? TICK(17 * U) : ""}`, { background: c.col, fontSize: px(fs(25)), "--c": c.col, ...css }, parent)); }
export const EASY = `◀ EASIEST · ${LO} BPM`, HARD = `${HI} BPM · HARDEST ▶`;
export { DPR, G, at, clamp, men, now, oneName, square, votes };
