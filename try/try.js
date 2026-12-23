// The live version. Every state of a mockup is a page of its own, so this draws the next one out of sight and swaps it in when it is ready.
const { designs, order, rows, genres } = JSON.parse(document.getElementById("data").textContent);
const room = document.getElementById("room"), which = document.getElementById("which"), say = document.getElementById("say"), $ = (q) => document.querySelector(q);
const now = { d: "acid", s: "menu", row: "night", g: "synthwave" };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), step = (list, v, by) => list[(list.indexOf(v) + by + list.length) % list.length];

function read() {
  const [d, s, v] = location.hash.slice(1).split("/"); if (designs[d]) now.d = d; now.s = s === "genre" && designs[now.d].genre ? "genre" : "menu";
  if (now.s === "menu" && rows.includes(v)) now.row = v; if (now.s === "genre" && genres.includes(v)) now.g = v;
}
const address = ({ d, s, row, g }) => { const o = designs[d].o; return o ? (s === "genre" ? `../mock5/tapes/?g=${g}&live` : `../mock5/?o=${o}&row=${row}`) : `../mock/?d=${d}&s=${s}&${s === "genre" ? `g=${g}` : `row=${row}`}&live`; };

/** The size the mockup is drawn at, and how much it is shrunk or grown to fit. The mockups are only checked on phones of 390 x 844 and on windows of 720 lines or more, from 4:3 to 21:9. */
function plan() {
  const w = room.clientWidth, h = room.clientHeight, phone = Math.min(innerWidth, innerHeight) <= 500; let W, H;
  if (innerHeight > innerWidth) [W, H] = [390, 844]; else if (phone) [W, H] = [844, 390];
  else { const a = clamp(w / h, 4 / 3, 64 / 27); H = Math.max(a < 1.6 ? 768 : 720, Math.min(h, w / a)); W = H * a; W = Math.round(W); H = Math.round(H); }
  const k = Math.min(w / W, h / H); return { W, H, k, x: (w - W * k) / 2, y: (h - H * k) / 2 };
}

// ---- the pages, one a frame
const frames = new Map(), few = matchMedia("(pointer: coarse)").matches; let size = plan();
function frame(url) {
  let f = frames.get(url); if (f) { frames.delete(url); frames.set(url, f); return f; }   // the last used goes to the end
  f = { url, el: document.createElement("iframe"), ready: false, then: null }; f.el.title = "The mockup"; f.el.tabIndex = -1; place(f.el); f.el.src = url;
  f.el.addEventListener("load", () => {
    const w = f.el.contentWindow, doc = w.document, style = doc.createElement("style"); style.textContent = "[data-tape]{cursor:pointer}"; doc.head.append(style);
    w.addEventListener("keydown", key); w.addEventListener("click", (e) => press(doc.elementsFromPoint(e.clientX, e.clientY).find((n) => n.closest("[data-tape]"))?.closest("[data-tape]").dataset.tape));
    const done = () => { f.ready = true; f.then?.(); }; if (doc.body.dataset.ready) return done();
    const o = new MutationObserver(() => { if (doc.body.dataset.ready) { o.disconnect(); done(); } }); o.observe(doc.body, { attributes: true });
  });
  frames.set(url, f); room.append(f.el); return f;
}
function place(el) { Object.assign(el.style, { width: `${size.W}px`, height: `${size.H}px`, left: `${size.x}px`, top: `${size.y}px`, transform: `scale(${size.k})` }); }
function tidy(keep) { const most = few ? 3 : 6; for (const [url, f] of frames) { if (frames.size <= most) break; if (!keep.has(url)) { f.el.remove(); frames.delete(url); } } }

let wanted = "", slow = 0;
function draw() {
  const url = wanted = address(now), f = frame(url), was = document.activeElement === which; which.value = now.d;
  for (const b of document.querySelectorAll(".screens button")) { b.setAttribute("aria-pressed", String(b.dataset.s === now.s)); b.disabled = b.dataset.s === "genre" && !designs[now.d].genre; }
  history.replaceState(null, "", `#${now.d}/${now.s}/${now.s === "genre" ? now.g : now.row}`); $("#more").href = `../${designs[now.d].slug}/`; document.title = `${designs[now.d].name}: try it`;
  clearTimeout(slow); if (!f.ready) slow = setTimeout(() => { say.textContent = "Drawing…"; }, 250);
  const put = () => {
    if (wanted !== url) return; clearTimeout(slow); for (const o of frames.values()) o.el.classList.toggle("now", o === f); hint();
    if (!was) f.el.contentWindow.focus();
    // draw the ones on either side while you look at this one
    const by = (n) => address({ ...now, row: step(rows, now.row, n), g: step(genres, now.g, n) }), keep = new Set([url]);
    const next = [by(1), ...(few ? [] : [by(-1)])]; next.forEach((u) => keep.add(u)); let k = 0; const more = () => { if (wanted !== url || k >= next.length) return; const n = frame(next[k++]); if (n.ready) more(); else n.then = more; }; more(); tidy(keep);
  };
  f.then = put; if (f.ready) put();
}
function hint(text) { say.textContent = text ?? (few ? "Tap a name to light it, and tap it again to open it." : now.s === "menu" ? "Arrow keys or clicks choose. Enter opens it." : "Arrow keys or clicks choose. Esc goes back."); }

// ---- what the keys and the clicks do
function move(by) { if (now.s === "genre") now.g = step(genres, now.g, by); else now.row = step(rows, now.row, by); draw(); }
function open() { if (now.s !== "menu") return; if (now.row === "options") return hint(designs[now.d].o ? "The opened options are on this design's page." : "The opened options aren't drawn for this design yet."); if (!designs[now.d].genre) return hint("This design has no genre select."); now.s = "genre"; draw(); }
function back() { if (now.s === "genre") { now.s = "menu"; draw(); } }
function design(by) { now.d = step(order, now.d, by); if (!designs[now.d].genre) now.s = "menu"; draw(); }
function press(id) { if (!id) return; if (id === "back") return back(); if (rows.includes(id) && now.s === "menu") { if (id === now.row) open(); else { now.row = id; draw(); } } else if (genres.includes(id) && id !== now.g) { now.g = id; draw(); } }
const KEYS = { ArrowRight: () => move(1), ArrowDown: () => move(1), ArrowLeft: () => move(-1), ArrowUp: () => move(-1), d: () => move(1), s: () => move(1), a: () => move(-1), w: () => move(-1), Enter: open, " ": open, j: open, Escape: back, Backspace: back, k: back, PageDown: () => design(1), PageUp: () => design(-1) };
function key(e) { if (e.ctrlKey || e.metaKey || e.altKey || (e.target.closest?.("#tools") && !/^(Escape|Page)/.test(e.key))) return; const f = KEYS[e.key] ?? KEYS[e.key.toLowerCase()]; if (f) { e.preventDefault(); f(); } }
addEventListener("keydown", key);
which.addEventListener("change", () => { now.d = which.value; if (!designs[now.d].genre) now.s = "menu"; draw(); }); $("#back").addEventListener("click", () => design(-1)); $("#on").addEventListener("click", () => design(1));
for (const b of document.querySelectorAll(".screens button")) b.addEventListener("click", () => { now.s = b.dataset.s; draw(); });
const full = $("#full"); if (!document.documentElement.requestFullscreen) full.hidden = true; full.addEventListener("click", () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()));
addEventListener("fullscreenchange", () => { full.textContent = document.fullscreenElement ? "Leave full screen" : "Full screen"; });
// a mockup reads the window's size once, so a new size needs new pages
let t = 0; addEventListener("resize", () => { clearTimeout(t); t = setTimeout(() => { const n = plan(); if (n.W !== size.W || n.H !== size.H) { size = n; for (const f of frames.values()) f.el.remove(); frames.clear(); draw(); } else { size = n; for (const f of frames.values()) place(f.el); } }, 200); });
addEventListener("hashchange", () => { const old = address(now); read(); if (address(now) !== old) draw(); });
read(); draw();
