// What all five designs share: the window's size, the game's own words, and a few helpers.
// ?o=1..5 the design, ?row=night|hardcore|versus|continue|options the lit one, ?kept=1 a night to continue, ?open=1 the options open, ?update=1 a newer build is out
export const q = new URLSearchParams(location.search);
export const W = innerWidth, H = innerHeight, tall = H > W, phone = Math.min(W, H) <= 500, square = !tall && W / H < 1.45;
/** What a notch, a rounded corner or a home bar takes on a phone. */
export const safe = !phone ? { l: 0, r: 0, t: 0, b: 0 } : tall ? { l: 0, r: 0, t: 47, b: 22 } : { l: 47, r: 47, t: 0, b: 14 };
/** One unit: a pixel at 1080p. */
export const U = phone ? 1 : Math.max(0.64, Math.min(W / 1920, H / 1080));
export const kept = q.has("kept"), open = q.has("open"), update = q.has("update");
export const lit = open ? "options" : (q.get("row") ?? (kept ? "continue" : "night"));

// The game's own words. New here: Versus's tag on PC, which says how many can play, and OPTIONS.
// `short` is also new: it is the line for phones, where the full one doesn't fit.
const NIGHT = { area: "Neon Gutter Strip", room: 2, genre: "Jungle", players: 3 };
const gone = kept ? " The kept night is replaced once the new one starts." : "";
export const ROWS = [
  kept && { id: "continue", name: "CONTINUE YOUR NIGHT", tag: "SAVED", line: `Back to ${NIGHT.area}\u00a0· Room\u00a0${NIGHT.room}\u00a0·\u00a0${NIGHT.genre}, with the ${NIGHT.players}\u00a0players who were in. Straight to the fight.`, short: `${NIGHT.area}\u00a0· Room\u00a0${NIGHT.room}\u00a0·\u00a0${NIGHT.genre}` },
  { id: "night", name: kept ? "RESTART THE NIGHT" : "START THE NIGHT", tag: phone ? "SOLO" : "1–4 PLAYERS",
    line: kept ? `A new night from the All-Night Diner, on the record the room votes for.${gone}` : "Clock in at the All-Night Diner and fight the night through, area after area, on the record the room votes for. No CPU squadmates.",
    short: kept ? "The kept night is replaced." : "Fight the night through, area after area." },
  { id: "hardcore", name: "HARDCORE", tag: phone ? "SOLO" : "1–4 PLAYERS",
    line: `The night, with your limbs at stake. Get hit for a dropped note and one comes off: walk over it and play its notes to put it back on. Hit with none left, you're out.${gone}`, short: kept ? "Limbs at stake. The kept night is replaced." : "The night, with your limbs at stake." },
  { id: "versus", name: "VERSUS", tag: phone ? "VS 3 CPUS" : "1–4 PLAYERS",
    line: "Four-way Tower Ring-Out, CPUs in the empty seats: clash on the beat, whoever drops a timing gets thrown, Peril % launches you further — last fighter on the rooftop wins.", short: "Four-way Tower Ring-Out against three CPUs." },
].filter(Boolean);
export const OPTIONS = { id: "options", name: "OPTIONS", tag: "", line: "Blood, rumble, flashing, prompts, buttons, fullscreen and sound.", short: "Blood, rumble, flashing, prompts, fullscreen, sound." };
export const ALL = [...ROWS, OPTIONS];
export const row = (id) => ALL.find((r) => r.id === id);
export const now = row(lit);
export const SETTINGS = [["Blood", "On"], ["Rumble", "On"], ["Flashing", "Full"], ["Prompts", "Normal"], ...(phone ? [] : [["Buttons", "Auto"]]), ["Fullscreen", "Off"], ["Sound", "On"]];
export const VERSION = "VERSION #872 (23 DEC)";
export const NOTES = "SWITCH TO LANDSCAPE TO PLAY · PUT ON HEADPHONES";

// ---- helpers
export const stage = document.getElementById("stage");
stage.className = `${phone ? "phone" : "pc"} ${tall ? "tall" : "flat"}`;
stage.style.setProperty("--u", `${U}px`);
export const px = (n) => `${Math.round(n * 100) / 100}px`;
export const R = (x, y, w, h) => ({ x, y, w, h });
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** A letter size: `n` at 1080p, never under 12. */
export const fs = (n, min = 12) => px(Math.max(min, n * U));
export function el(cls, r, html = "", vars = {}, parent = stage) {
  const e = document.createElement("div");
  e.className = cls;
  if (r) Object.assign(e.style, { position: "absolute", left: px(r.x), top: px(r.y), width: r.w == null ? "" : px(r.w), height: r.h == null ? "" : px(r.h) });
  for (const [k, v] of Object.entries(vars)) k.startsWith("--") ? e.style.setProperty(k, v) : (e.style[k] = v);
  e.innerHTML = html;
  parent.append(e);
  return e;
}
export const img = (src, r, cls = "", vars = {}, parent = stage) => el(`pic ${cls}`, r, `<img src="a/${src}" alt="">`, vars, parent);
/** Something to press: a pad's cursor stops on it, a mouse or a finger picks it. */
export const hit = (id, r, parent = stage) => { const e = el("hit", r, "", {}, parent); e.dataset.tape = id; e.setAttribute("role", "button"); e.setAttribute("aria-label", row(id).name); return e; };

const pen = document.createElement("canvas").getContext("2d");
/** How wide a line sets, in ems. */
export const ems = (s, font = "Anton") => { pen.font = font.startsWith("bold ") ? `bold 100px ${font.slice(5)}` : `100px ${font}`; return pen.measureText(s).width / 100; };
/** The largest letters that fit `lines` into a box. */
export const fit = (lines, w, h, { font = "Anton", lead = 1.06, track = 0, max = 1e3 } = {}) => Math.min(max, h / (lines.length * lead), ...lines.map((l) => w / (ems(l, font) + track * l.length)));
/** Letter size for a paragraph of the body face in a box, found by setting it. */
export function para(cls, r, text, size, { min = 12, parent = stage, vars = {}, foot = false, mid = false } = {}) {
  // a line never breaks inside "Ring-Out"
  const e = el(cls, { ...r, h: null }, text.replace(/Four-way|Ring-Out/g, '<span style="white-space:nowrap">$&</span>'), vars, parent);
  for (let f = Math.max(min, size); ; f -= 0.5) { e.style.fontSize = px(f); if (f <= min || e.offsetHeight <= r.h) break; }
  if (foot || mid) e.style.top = px(r.y + (r.h - e.offsetHeight) / (mid ? 2 : 1));
  return e;
}
const key = (k) => `<kbd class="${k.length > 1 && !/^[◀▶▲▼]+$/.test(k) ? "word" : ""}">${k}</kbd>`;
/** The keys, in the shape of whichever device was pressed last. Here: an Xbox pad. */
export const legendHtml = (dir) => (open ? [["▲▼", "CHOOSE"], ["◀▶", "CHANGE"], ["B", "BACK"]] : [[dir === "up" ? "▲▼" : "◀▶", "CHOOSE"], ["A", "PICK"]]).map(([k, t]) => `<span>${key(k)}${t}</span>`).join("");
export const versionHtml = () => `${update ? '<b class="update">UPDATE</b>' : ""}<span>${VERSION}</span>`;
/** The settings, one to a line. The lit one shows the arrows that change it. */
export function settings(r, cls, size, parent = stage) {
  const h = r.h / SETTINGS.length, box = el(`set ${cls}`, r, "", { fontSize: px(size) }, parent);
  SETTINGS.forEach(([k, v], i) => { const e = el(`line${i === 2 ? " on" : ""}`, R(0, i * h, r.w, h), `<span>${k.toUpperCase()}</span><b>${i === 2 ? "<i>◀</i>" : ""}${v.toUpperCase()}${i === 2 ? "<i>▶</i>" : ""}</b>`, {}, box); e.dataset.tape = k; });
  return box;
}
