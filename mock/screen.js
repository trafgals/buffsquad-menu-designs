// The genre select's three layouts: a TV with up to four players, a phone on its side, a phone held upright.
// A design hands over how each thing is drawn: wall, title, spine, scale, open, card, head, bar, btn.
import { CAP, H, HI, LO, NOTES, R, U, W, at, clamp, deskPlan, el, ems, fs, men, now, para, phone, px, sidePlan, square, stage, tall, tapeKeys, type, upPlan, votes } from "./base.js";
import { EASY, HARD, flags, heads, tally } from "./tapes.js";
export async function screen(D) { await heads(); tall ? up(D) : phone ? side(D) : desk(D); }
const flagCss = (c) => ({ zIndex: 12 });
function desk(D) {
  const P = deskPlan({ open: square ? 0.34 : 0.315, ...D.plan }), M = P.M; globalThis.PLAN = P; D.wall(P);
  D.title("PICK MUSICAL STYLE", M, 30 * U, 48 * U); el("facts soft tally", { x: null, y: 28 * U, w: null, h: 48 * U }, tally((v) => (D.pip ?? pip)(v, 34 * U)), { right: px(M), zIndex: 3 });
  for (const t of P.tapes) { const up = t.here.length ? (D.lift ?? 18) * U : 0, r = { ...t.r, y: t.r.y - up, h: t.r.h + up }; D.spine({ ...t, r, up }, P); if (up) flags(t.here, r.x + r.w / 2, r.y - (D.flagUp ?? 38) * U, { css: flagCss() }); }
  D.scale(P.scale, P); D.open(P.big, P);
  flags(votes, P.big.x + P.big.w / 2, P.big.y - 35 * U, { w: 74 * U, h: 36 * U, css: flagCss(), tick: true });
  for (const { c, r } of P.cards) D.card(c, r, P);
  el("keys legend soft", P.legend, tapeKeys, { justifyContent: "center", fontSize: px(fs(19)), zIndex: 3 });
}
const pip = (v, d) => `<i style="display:block;width:${px(d)};height:${px(d)};border-radius:50%;border:${px(Math.max(1.5, 3 * U))} solid ${v ? v.col : "rgba(255,255,255,.75)"};background:${v ? v.col : "transparent"}"></i>`;
/** The low and high end of the line, over whatever the design draws there. */
export function ends(P, { cap = fs(19), css = {}, y = 0 } = {}) { const yy = P.scale.y + (P.scale.h - cap) / 2 + y, a = type("ends", P.M, yy, cap, EASY, { letterSpacing: ".04em", zIndex: 3, ...css }), b = type("ends", 0, yy, cap, HARD, { letterSpacing: ".04em", zIndex: 3, ...css }); b.style.left = px(W - P.M - b.offsetWidth); return [P.M + a.offsetWidth, W - P.M - b.offsetWidth]; }
function side(D) {
  const P = sidePlan(D.side); globalThis.PLAN = P; D.wall(P); D.head(R(0, 0, W, P.head)); const b = D.btn("alt back", R(P.l, 4, 46, 40), `<svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor"><path d="M14 2v14L3 9z"/></svg>`, 18); b.dataset.tape = "back";
  D.title("PICK MUSICAL STYLE", P.l + 60, 13, 22); const s = type("soft", 0, 16, 16, "TAP IT AGAIN TO PICK IT", { letterSpacing: ".03em", zIndex: 3 }); s.style.left = px(W - P.r - s.offsetWidth);
  for (const t of P.tapes) D.spine({ ...t, up: 0 }, P); D.open(P.big, P); const y = P.big.y + P.big.h - 53; D.btn("alt", R(P.big.x + 11, y, 100, 42), "NORMAL ↻", 17); D.btn("go", R(P.big.x + 119, y, P.big.w - 130, 42), "PICK IT", 22);
}
function up(D) {
  const P = upPlan(D.up); globalThis.PLAN = P; D.wall(P); D.head(R(0, 0, W, P.head)); el("soft mid", R(8, 9, W - 16, 18), NOTES, { fontSize: "12px", whiteSpace: "nowrap", zIndex: 3 });
  const b = D.btn("alt back", R(12, 38, 46, 42), `<svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor"><path d="M14 2v14L3 9z"/></svg>`, 18); b.dataset.tape = "back"; D.title("PICK MUSICAL STYLE", 72, 47, 25);
  for (const t of P.tapes) D.line(t, P); D.openUp(P.big, P); const y = P.big.y + P.big.h - 52; D.btn("alt", R(12, y, 112, 43), "NORMAL ↻", 18); D.btn("go", R(132, y, W - 144, 43), "PICK IT", 25);
}
void [CAP, HI, LO, at, clamp, ems, men, now, para, stage];
