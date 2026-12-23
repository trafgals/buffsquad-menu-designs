// 8. Raytrace: the computer graphics of a 1993 rave video.
import { CAP, DPR, G, H, HI, IMG, LO, NOTES, R, ROWS, U, VERSION, W, at, canvas, clamp, el, ems, fs, hit, lit, load, men, menuKeys, mix, nameLines, now, oneName, para, phone, px, rest, rgba, row, safe, square, stage, tall, type, votes, wide } from "./base.js";
import { GOLD, SKY, Scene, THREE, ready } from "./scene.js";
import { ends, screen } from "./screen.js";
import { HEADS, dots, facts, info, nameBox } from "./tapes.js";
void [LO, HI, NOTES, clamp, rgba, GOLD, SKY, ems, at];

export async function menu() { await ready(); await (tall ? menuUp() : menuFlat()); }
const CREW = ["red", "teal", "lime", "yellow"], DANCE = (i) => `dance_${CREW[i]}.webp`;
/** What a podium's front is made of: dark glass, lit from below. */
function glass(w, h, on) { const c = document.createElement("canvas"), k = DPR; c.width = Math.max(2, w * k); c.height = Math.max(2, h * k); const g = c.getContext("2d"); g.scale(k, k); const l = g.createLinearGradient(0, 0, 0, h); (on ? ["#2a0b52", "#7a1470", "#e0459a"] : ["#0c0a3c", "#231a86", "#5a49d8"]).forEach((v, i) => l.addColorStop([0, 0.62, 1][i], v)); g.fillStyle = l; g.fillRect(0, 0, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
let blot; const shadow = () => { if (blot) return blot; const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"), l = g.createRadialGradient(64, 64, 6, 64, 64, 62); l.addColorStop(0, "rgba(4,1,24,.9)"); l.addColorStop(1, "rgba(4,1,24,0)"); g.fillStyle = l; g.fillRect(0, 0, 128, 128); return (blot = new THREE.CanvasTexture(c)); };
/** A dancer standing on something: feet at (x, y), `h` tall. */
async function dancer(s, i, x, y, z, h) { const im = IMG[DANCE(i)], w = (h * im.width) / im.height, t = await s.texture(`a/${DANCE(i)}`), c = s.card(t, w, h); c.position.set(x, y + h / 2 - h * 0.012, z); const o = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.05, h * 0.2), new THREE.MeshBasicMaterial({ map: shadow(), transparent: true, depthWrite: false })); o.rotation.x = -Math.PI / 2; o.position.set(x, y + 0.8, z + h * 0.03); s.add(o, { reflect: false, order: 11 }); s.add(c, { reflect: false, order: 12 }); return w; }
/** A podium with a row's name on its front in solid metal. */
function podium(s, r, x, w, h, d, on, { lines = [r.name], cap, edge, z = 0, y = 0, up = 0, side = 0.95 }) {
  const g = new THREE.Group(), b = s.slab(w, h, d, Math.min(edge * 1.3, h * 0.2), on ? s.metal("#ffffff", 1.1, s.gold) : s.metal("#ffffff", 1.05)), f = new THREE.Mesh(new THREE.PlaneGeometry(w - 2 * edge, h - 2 * edge), new THREE.MeshBasicMaterial({ map: glass(w - 2 * edge, h - 2 * edge, on) })); b.position.z = -d / 2; f.position.z = 0.6; g.add(b, f);
  const c = Math.min(cap, ...lines.map((l) => (w - 2 * edge) / (Scene.wide(l, 1, 0.05) + side))), step = c * 1.32, mat = on ? s.metal("#ffffff", 1.12, s.gold) : s.metal("#ffffff", 1.12, s.plain); lines.forEach((l, i) => { const o = s.word(l, c, mat, { deep: 0.4, side: on ? s.metal("#a8621a", 0.8, s.gold) : s.edge }); o.position.set(-(x + w / 2 - s.cx) * ((c * 0.42) / s.depth), ((lines.length - 1) / 2 - i) * step + up, c * 0.24); g.add(o); });
  g.position.set(x + w / 2, y + h / 2, z); s.add(g); return g;
}
async function menuFlat() {
  await load(CREW.map((_, i) => DANCE(i))); const foot = phone ? 44 + safe.b : 132 * U, floor = H - foot - (phone ? 16 : 34 * U), s = new Scene({ horizon: H * (phone ? 0.47 : 0.44), floor, depth: phone ? 760 : 1900 * U, tile: phone ? 42 : 112 * U, see: 0.5 });
  const M = phone ? safe.l + 2 : Math.max(76 * U, (W - 1980 * U) / 2), gap = phone ? 9 : 24 * U, inner = W - 2 * M - 3 * gap, wOn = inner * 0.335, wOff = (inner - wOn) / 3, hOn = phone ? 116 : 318 * U, hOff = phone ? 66 : 172 * U, d = phone ? 90 : 250 * U, tall1 = phone ? 176 : 510 * U, tall0 = phone ? 150 : 430 * U; let x = M;
  for (const [i, r] of ROWS.entries()) { const on = r === row, w = on ? wOn : wOff, h = on ? hOn : hOff; podium(s, r, x, w, h, d, on, { lines: on && r.id === "night" ? ["START", "THE NIGHT"] : [r.name], cap: on ? (phone ? 33 : 92 * U) : phone ? 21 : 56 * U, edge: phone ? 3.5 : 9 * U }); await dancer(s, i, x + w / 2, h, -d * 0.5, on ? tall1 : tall0); hit(r.id, R(x, floor - h, w, h)); x += w + gap; }
  // the title hangs in the sky, over the three that are lower
  const k = ROWS.indexOf(row), left = k < 2, tx0 = left ? M + (k ? wOff + gap : 0) + wOn + gap : M, tw = k === 0 || k === 3 ? inner - wOn + 2 * gap : inner - wOn - wOff + gap, tc = Math.min(phone ? 47 : 150 * U, (tw * 0.97) / Scene.wide("BUFF SQUAD", 1, 0.05)), t = s.word("BUFF SQUAD", tc, s.metal("#ffffff", 1.12), { deep: 0.42 }); t.position.set(tx0 + tw / 2, floor - (phone ? 13 : 62 * U) - tc / 2, phone ? 0 : 0); s.add(t, { reflect: false });
  s.render(); el("bar", R(0, H - foot, W, foot)); const m = phone ? safe.l + 6 : 76 * U, by = H - foot;
  if (phone) { para("soft", R(m, by + 7, W - 2 * m, 22), `<b class="label" style="margin-right:.6em">${row.tag || "SOUND"}</b>${row.short}`, 15); el("soft", R(m, by + 28, W - 2 * m, 18), VERSION, { fontSize: "12px" }); return; }
  para("soft", R(m, by + 18 * U, W * 0.6, 66 * U), `${row.tag ? `<b class="label" style="margin-right:.6em">${row.tag}</b>` : ""}${row.line}`, 25 * U); el("keys soft", { x: null, y: by + 20 * U, w: null, h: 36 * U }, menuKeys("side"), { right: px(m), fontSize: px(fs(21)) }); el("soft", { x: null, y: by + 72 * U, w: null, h: null }, VERSION, { right: px(m), fontSize: px(fs(16)) });
}
async function menuUp() {
  // a stack of blocks with the squad on top: two on the gold one, two on a chrome one behind it
  await load(CREW.map((_, i) => DANCE(i))); const floor = H - safe.b - 26, s = new Scene({ horizon: 330, floor, depth: 1100, tile: 52, see: 0.5 }), x = 14, w = W - 28, h0 = 60, gap = 5, hOn = 156, d = 120, base = 3 * (h0 + gap), top = base + hOn, back = top + 140;
  [...rest].reverse().forEach((r, i) => { const y = i * (h0 + gap); podium(s, r, x, w, h0, d, false, { cap: 25, edge: 4, y }); hit(r.id, R(x, floor - y - h0, w, h0)); });
  podium(s, row, x, w, hOn, d, true, { lines: row.id === "night" ? ["START", "THE NIGHT"] : [row.name], cap: row.id === "night" ? 43 : 52, edge: 5, y: base, up: 14, side: 0.7 }); hit(row.id, R(x, floor - top, w, hOn));
  const b = s.slab(w - 26, back, 110, 6, s.metal("#ffffff", 1.05)); b.position.set(W / 2, back / 2, -d - 75); s.add(b, { reflect: false });
  for (const [i, dx, y, z, h] of BACK) await dancer(s, i, W / 2 + dx, back + y, z, h); for (const [i, dx, y, z, h] of FRONT) await dancer(s, i, W / 2 + dx, top + y, z, h);
  const tc = Math.min(60, (W - 26) / Scene.wide("BUFF SQUAD", 1, 0.05)), t = s.word("BUFF SQUAD", tc, s.metal("#ffffff", 1.12), { deep: 0.42 }); t.position.set(W / 2, floor - 36 - tc / 2, 0); s.add(t, { reflect: false });
  s.render(); el("soft mid", R(8, 8, W - 16, 18), NOTES, { fontSize: "12px", whiteSpace: "nowrap" }); para("soft mid", R(x + 6, floor - base - 31, w - 12, 22), `${row.tag ? `<b class="label" style="margin-right:.6em">${row.tag}</b>` : ""}${row.short}`, 14.5); el("soft mid", R(0, H - safe.b - 17, W, 16), VERSION, { fontSize: "12px" });
}
const BACK = [[1, -98, 0, -165, 232], [3, 104, 0, -165, 240]], FRONT = [[0, -70, 0, -52, 236], [2, 74, 0, -52, 236]];

// ---- the genre select: a row of chrome tapes on the chequered floor
const PIC = (g) => `ray_${g.id}.webp`;
/** A fighter's picture cut to a tape's front and put on a surface in the scene. */
function front(name, w, h, { head, top = 0, cx = w / 2, low = 1, over, sky = false }) {
  const im = IMG[name], hd = HEADS[name] ?? { cx: 0.5, top: 0.06, w: 0.16 }, k = DPR * 1.25, c = document.createElement("canvas"); c.width = Math.round(w * k); c.height = Math.round(h * k); const g = c.getContext("2d"); g.scale(k, k);
  const s = Math.max(head / (hd.w * im.width), (h * low - top) / ((1 - hd.top) * im.height), cx / (hd.cx * im.width), (w - cx) / ((1 - hd.cx) * im.width)); const x = cx - hd.cx * im.width * s, y = sky ? top - hd.top * im.height * s : Math.min(0, top - hd.top * im.height * s); if (y > 0) g.drawImage(im, 0, 0, im.width, 5, x, 0, im.width * s, y + 1); g.drawImage(im, x, y, im.width * s, im.height * s); over?.(g);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const shadeUp = (g, w, h, from, hex, a = 0.94) => { const l = g.createLinearGradient(0, h * from, 0, h); l.addColorStop(0, rgba(hex, 0)); l.addColorStop(0.5, rgba(hex, a)); l.addColorStop(1, rgba(hex, a)); g.fillStyle = l; g.fillRect(0, h * from, w, h); };
export async function genre() {
  await ready(); await load(G.map(PIC)); let s;
  await screen({
    wall(P) { const f = P.scale ? P.scale.y : tall ? H : P.big.y + P.big.h - 4; s = new Scene({ horizon: tall ? H * 0.5 : phone ? H * 0.5 : f * 0.62, floor: tall ? H - 2 : f, depth: phone ? 700 : 1700 * U, tile: phone ? 34 : 88 * U, see: 0.5 }); this.steel = s.metal("#ffffff", 1.05); this.f = tall ? H - 2 : f; },
    /** A slab with a mirror frame. Its front is at z = 0. */
    tape(r, tex, frame, edge, deep) {
      const g = new THREE.Group(), b = s.slab(r.w, r.h, deep, Math.min(deep * 0.45, edge * 1.4), frame), p = new THREE.Mesh(new THREE.PlaneGeometry(r.w - 2 * edge, r.h - 2 * edge), new THREE.MeshBasicMaterial({ map: tex })); b.position.z = -deep / 2; p.position.z = 0.6; g.add(b, p); g.position.set(r.x + r.w / 2, this.f - r.y - r.h / 2, 0); s.add(g); return g;
    },
    title(t, x, y, cap) { const c = tall ? Math.min(cap, (W - x - 14) / Scene.wide(t, 1, 0.05)) : cap; y += (cap - c) / 2; cap = c; const g = s.word(t, cap, phone ? s.metal("#ffffff", 1.1, s.plain) : this.steel, { deep: 0.36 }); g.position.set(x + g.w / 2, this.f - y - cap / 2, 0); s.add(g, { reflect: false }); },
    spine({ g: gn, r, here }, P) {
      const on = here[0], edge = phone ? 2 : 5 * U, w = r.w - 2 * edge, h = r.h - 2 * edge, dark = mix("#05020f", gn.acc, 0.16), nameH = h * (phone ? 0.46 : 0.41);
      const tex = front(PIC(gn), w, h, { head: w * (phone ? 0.95 : 0.8), top: phone ? 30 : 98 * U, low: 0.78, sky: true, over: (g) => { shadeUp(g, w, h, 0.4, dark, 1); const l = g.createLinearGradient(0, 0, 0, phone ? 40 : 122 * U); l.addColorStop(0, rgba("#05020f", 0.86)); l.addColorStop(1, rgba("#05020f", 0)); g.fillStyle = l; g.fillRect(0, 0, w, h); } });
      this.tape(r, tex, on ? s.metal(on.col, 1.5) : this.steel, edge, phone ? 12 : 46 * U); const e = el("spine", r, "", { zIndex: 4 }); e.dataset.tape = gn.id;
      // its name, in solid metal down the front
      const ls = nameLines(gn), n = ls.length, cap = Math.min(w * (n > 1 ? 0.3 : 0.46), ...ls.map((l) => (nameH - (phone ? 16 : 40 * U)) / Scene.wide(l, 1, 0.05))), mat = s.metal(mix("#ffffff", gn.acc, 0.22), 1.1, s.plain), mid = r.y + r.h - edge - (phone ? 15 : 36 * U) - (nameH - (phone ? 16 : 40 * U)) / 2;
      ls.forEach((l, i) => { const o = s.word(l, cap, mat, { deep: 0.2, rim: 0.05, puff: 0.42 }); const q = new THREE.Group(); q.add(o); q.rotation.z = -Math.PI / 2; q.position.set(r.x + r.w / 2 + ((n - 1) / 2 - i) * cap * 1.36, this.f - mid, cap * 0.14); s.add(q); });
      const bc = Math.min(phone ? 12.5 : 32 * U, (w * 0.84) / Scene.wide("168", 1, 0.04)), num = s.word(String(gn.lo), bc, this.gold ??= s.metal("#ffffff", 1.08, s.gold), { deep: 0.25, track: 0.04, side: this.goldEdge ??= s.metal("#a8621a", 0.8, s.gold), rim: 0.06 }); num.position.set(r.x + r.w / 2, this.f - r.y - edge - (phone ? 7 : 20 * U) - bc / 2, bc * 0.15); s.add(num);
      if (!phone) type("soft", 0, 66 * U, fs(13) * CAP, "BPM", { width: px(r.w), textAlign: "center", letterSpacing: ".16em", paddingLeft: ".16em" }, e); el("dots", R(0, r.h - (phone ? 13 : 32 * U), r.w, phone ? 9 : 18 * U), dots(gn, phone ? 5.4 : 10 * U, phone ? 0.7 : 2 * U, "#ffe9a8"), {}, e); void P;
    },
    scale(r, P) {
      const [a, b] = ends(P, { css: { color: "#fff" } }), x0 = a + 26 * U, x1 = b - 26 * U, y = r.y + r.h * 0.5, rod = s.onFloor(x0, y, 8 * U), end = s.onFloor(x1, y, 8 * U), bar = new THREE.Mesh(new THREE.CylinderGeometry(3.2 * U, 3.2 * U, end[0] - rod[0], 20), s.metal("#ffffff", 1.1, s.plain)); bar.rotation.z = Math.PI / 2; bar.position.set((rod[0] + end[0]) / 2, rod[1], rod[2]); s.add(bar);
      G.forEach((t, i) => { const d = (i === at ? 13 : 7.5) * U, o = s.ball(d, i === at ? s.metal(votes[0]?.col ?? "#ffffff", 1.6) : s.metal("#ffffff", 1.05)), p = s.onFloor(x0 + ((t.lo - LO) / (HI - LO)) * (x1 - x0), y, 8 * U); o.position.set(p[0], Math.max(d, 8 * U), p[2]); s.add(o, { shadow: 0.4 }); });
    },
    open(r, P) {
      const edge = phone ? 4 : 11 * U, w = r.w - 2 * edge, h = r.h - 2 * edge, pad = phone ? 10 : 22 * U, low = phone ? 138 : (square ? 232 : 216) * U, room = r.h - low, on = votes[0];
      const tex = front(PIC(now), w, h, { head: Math.min(w * 0.29, room * 0.34), top: phone ? 14 : room * 0.1, cx: w * 0.54, low: 0.95, over: (g) => shadeUp(g, w, h, (room / r.h) * 0.62, "#0a0530", 1) }); this.tape(r, tex, on ? s.metal(on.col, 1.5) : this.steel, edge, phone ? 20 : 70 * U);
      const e = el("open", r, "", { zIndex: 6 }); e.dataset.tape = now.id; if (!phone) el("bar", { x: 0, y: H - 50 * U, w: W, h: 50 * U }); info(R(edge, room, r.w - 2 * edge, low - edge), { pad, buttons: phone ? 48 : 0 }, e);
      const n = oneName(now), m = nameBox(r, { M: phone ? 6 : P.M * 0.6, over: phone ? 12 : 76 * U, room, share: 0.3, wide: Scene.wide(n, 1, 0.05), cap: 1 }), o = s.word(n, m.h, this.steel, { deep: 0.42 }); o.position.set(m.x + m.w / 2, this.f - r.y - room + (phone ? 10 : 26 * U) + m.h / 2, m.h * 0.3); s.add(o);
      const bc = phone ? 34 : (square ? 62 : 80) * U, num = s.word(String(now.lo), bc, this.gold, { deep: 0.36, side: this.goldEdge }); num.position.set(r.x + edge + pad + num.w / 2, this.f - r.y - edge - pad - bc / 2, bc * 0.2); s.add(num); type("soft", edge + pad, edge + pad + bc + (phone ? 7 : 15 * U), phone ? 11 : 21 * U, "BPM", { letterSpacing: ".18em" }, e);
      if (!phone) votes.forEach((c, i) => { const d = 46 * U, b = s.ball(d, s.metal(c.col, 1.6)), x = r.x + r.w - edge - d - 18 * U, y = r.y + edge + d + 18 * U + i * d * 2.1; b.position.set(x, this.f - y, d * 0.6); s.add(b); el("voted anton", R(x - d - r.x, y - d - r.y, 2 * d, 2 * d), `<b>P${c.p + 1}</b><span>VOTED</span>`, { fontSize: px(33 * U) }, e); });
    },
    card(c, r) {
      const e = el("card", r, "", { "--c": c.col }), pw = r.h * (c.voted ? 1.25 : 1), gn = c.g, im = document.createElement("div"); void im; const g = canvas(R(r.w - pw, 0, pw, r.h), { webkitMask: "linear-gradient(90deg, transparent, #000 45%)", mask: "linear-gradient(90deg, transparent, #000 45%)" }, e), hd = HEADS[PIC(gn)] ?? { cx: 0.5, top: 0.06, w: 0.16 }, pc = IMG[PIC(gn)], k = Math.max((r.h * 0.42) / (hd.w * pc.width), pw / 2 / (Math.min(hd.cx, 1 - hd.cx) * pc.width)); g.drawImage(pc, pw / 2 - hd.cx * pc.width * k, Math.min(0, r.h * 0.1 - hd.top * pc.height * k), pc.width * k, pc.height * k);
      const x = 18 * U, cap = 30 * U; type("pn", x, 16 * U, cap, `P${c.p + 1}`, {}, e); const nx = x + ems("P4") * (cap / CAP) + 16 * U; type("soft", nx, 16 * U, Math.min(cap, ((r.w - nx - pw * 0.34) / ems(c.name.toUpperCase())) * CAP), c.name.toUpperCase(), {}, e);
      const t = c.voted ? `VOTED ${oneName(gn)}` : `ON ${oneName(gn)}`; type("soft", x, 64 * U, Math.min(fs(22) * CAP, ((r.w - x - pw * 0.5) / ems(t)) * CAP), t, { color: c.voted ? "#ffe45c" : "#fff", letterSpacing: ".02em" }, e);
      if (!square) el("facts soft", R(x, 94 * U, null, null), facts(gn, "label", false), { fontSize: px(fs(16)) }, e); el("facts soft", R(x, r.h - 40 * U, null, 28 * U), `<kbd>${c.key}</kbd><span>${c.weight}</span>`, { fontSize: px(fs(17)), gap: ".5em" }, e);
    },
    head() {}, btn: (cls, r, html, size) => el(`btn ${cls}`, r, html, { fontSize: px(size) }),
    line({ g: gn, r }) {
      const w = r.w - 4, h = r.h - 3, dark = mix("#05020f", gn.acc, 0.2), hd = HEADS[PIC(gn)] ?? { cx: 0.5, top: 0.06, w: 0.16 }, im = IMG[PIC(gn)]; const k = DPR * 1.5, c = document.createElement("canvas"); c.width = w * k; c.height = h * k; const g = c.getContext("2d"); g.scale(k, k); g.fillStyle = dark; g.fillRect(0, 0, w, h); const q = 40 / (hd.w * im.width), a = 50, b = 150; g.save(); g.beginPath(); g.rect(a, 0, b - a, h); g.clip(); g.drawImage(im, 100 - hd.cx * im.width * q, -4 - hd.top * im.height * q, im.width * q, im.height * q); for (const [u, v] of [[a, a + 26], [b, b - 40]]) { const l = g.createLinearGradient(u, 0, v, 0); l.addColorStop(0, rgba(dark, 1)); l.addColorStop(1, rgba(dark, 0)); g.fillStyle = l; g.fillRect(a, 0, b - a, h); } g.restore();
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; this.tape(R(r.x + 1, r.y + 0.5, r.w - 2, r.h - 1), t, this.steel, 1.6, 10); el("spine", r, "", { zIndex: 4 }).dataset.tape = gn.id;
      const num = s.word(String(gn.lo), 15, this.gold ??= s.metal("#ffffff", 1.08, s.gold), { deep: 0.2, track: 0.04, rim: 0.06, side: this.goldEdge ??= s.metal("#a8621a", 0.8, s.gold) }); num.position.set(12 + num.w / 2, this.f - r.y - r.h / 2, 3); s.add(num, { reflect: false }); const n = gn.name.toUpperCase(), cap = Math.min(16, (W - 152 - 88) / Scene.wide(n, 1, 0.05)), o = s.word(n, cap, s.metal(mix("#ffffff", gn.acc, 0.2), 1.16, s.pale), { deep: 0.2, rim: 0.05, puff: 0.42 }); o.position.set(152 + o.w / 2, this.f - r.y - r.h / 2, 3); s.add(o, { reflect: false });
      el("dots", R(null, r.y, null, r.h), dots(gn, 10, 2.2, "#ffe9a8"), { right: "12px", zIndex: 4 });
    },
    openUp(r) {
      const w = r.w - 8, h = r.h - 8; this.tape(R(1, r.y, W - 2, r.h), front(PIC(now), w, h, { head: 78, top: 12, cx: w * 0.66, low: 0.95, over: (g) => shadeUp(g, w, h, 0.26, "#0a0530", 1) }), s.metal("#ff5f9a", 1.4), 4, 24); const e = el("open", r, "", { zIndex: 6 }); e.dataset.tape = now.id; info(R(4, 168, W - 8, 68), { pad: 9, track: false }, e);
      const n = oneName(now), cap = Math.min(52, (W - 36) / Scene.wide(n, 1, 0.05)), o = s.word(n, cap, this.steel, { deep: 0.4 }); o.position.set(16 + o.w / 2, this.f - r.y - 160 + cap / 2, 8); s.add(o, { reflect: false }); const num = s.word(String(now.lo), 38, this.gold, { deep: 0.36, side: this.goldEdge }); num.position.set(16 + num.w / 2, this.f - r.y - 16 - 19, 6); s.add(num, { reflect: false }); type("soft", 16, 63, 11, "BPM", { letterSpacing: ".18em" }, e);
    },
  });
  s.render();
}
void [men, stage, hit, rest, wide];
