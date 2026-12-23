// The gallery's two controls: which screen every design is shown on, and the full-size viewer.
const list = JSON.parse(document.getElementById("data").textContent).map(([id, n, name, have, slug]) => ({ id, n, name, have, slug }));
const SIZES = [["tv", "TV"], ["side", "Phone, sideways"], ["up", "Phone, upright"]], SCREENS = [["menu", "Main menu"], ["genre", "Genre select"]];

// ---- the switch above the designs
const sizes = [...document.querySelectorAll(".bar [data-size]")];
function show(size) {
  // keep the design you are looking at where it is, although everything above it changes height
  const rows = [...document.querySelectorAll(".design")], seen = rows.find((r) => r.getBoundingClientRect().bottom > 120), y = seen?.getBoundingClientRect().top;
  document.body.dataset.show = size; for (const b of sizes) b.setAttribute("aria-pressed", String(b.dataset.size === size));
  if (seen && y < innerHeight && y < 400 && scrollY > 400) scrollBy({ top: seen.getBoundingClientRect().top - Math.max(y, 70), behavior: "instant" });
}
for (const b of sizes) b.addEventListener("click", () => show(b.dataset.size));

// ---- the viewer
const view = document.getElementById("view"); let at = 0, screen = "menu", size = "tv", from = null;
view.innerHTML = `<div class="line"><span class="name" aria-live="polite"></span><span class="set"><button type="button" data-go="-1" aria-label="The design before">◀</button><button type="button" data-go="1" aria-label="The next design">▶</button></span><span class="set">${SCREENS.map(([k, t]) => `<button type="button" data-screen="${k}">${t}</button>`).join("")}</span><span class="set">${SIZES.map(([k, t]) => `<button type="button" data-z="${k}">${t}</button>`).join("")}</span><a class="page" href="">Its page</a><button type="button" class="shut">Close</button></div><div class="see"></div>`;
const see = view.querySelector(".see"), src = (d, s, z) => d.have[s]?.[z] && `img/${d.have[s][z]}.webp`, shown = () => list.filter((d) => d.have[screen]);
function draw() {
  const d = list[at], file = src(d, screen, size), img = file && new Image();
  view.querySelector(".name").innerHTML = `${d.n ? `<b>${d.n}</b> ` : ""}${d.name}`;
  for (const b of view.querySelectorAll("[data-screen]")) { b.setAttribute("aria-pressed", String(b.dataset.screen === screen)); b.disabled = !d.have[b.dataset.screen]; }
  for (const b of view.querySelectorAll("[data-z]")) b.setAttribute("aria-pressed", String(b.dataset.z === size));
  const page = view.querySelector(".page"); page.hidden = !d.slug; page.href = `${d.slug}/`;
  if (img) { img.alt = `${d.name}: the ${screen === "menu" ? "main menu" : "genre select"}`; img.src = file; const put = () => { if (img.src === new URL(src(list[at], screen, size) ?? "", location.href).href) see.replaceChildren(img); }; img.decode().then(put, put); }
  // fetch the ones on either side, so that flipping through is instant
  const all = shown(), k = all.indexOf(d); for (const n of [k + 1, k - 1]) { const f = all[n] && src(all[n], screen, size); if (f) new Image().src = f; }
}
function go(by) { const all = shown(), k = all.indexOf(list[at]); at = list.indexOf(all[(k + by + all.length) % all.length]); draw(); }
function pick(s) { if (list[at].have[s]) { screen = s; draw(); } }
document.addEventListener("click", (e) => {
  const a = e.target.closest?.("a.shot"); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault(); from = a; at = list.findIndex((d) => d.id === a.dataset.d); screen = a.dataset.s; size = a.dataset.z; see.replaceChildren(); draw(); view.showModal();
});
view.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return e.target.closest(".see") && e.target.tagName !== "IMG" ? view.close() : undefined;
  if (b.dataset.go) go(+b.dataset.go); else if (b.dataset.screen) pick(b.dataset.screen); else if (b.dataset.z) { size = b.dataset.z; draw(); } else view.close();
});
view.addEventListener("keydown", (e) => {
  const k = e.key; if (k === "ArrowRight") go(1); else if (k === "ArrowLeft") go(-1); else if (k === "ArrowUp" || k === "ArrowDown") pick(screen === "menu" ? "genre" : "menu"); else return; e.preventDefault();
});
let x0 = null; see.addEventListener("pointerdown", (e) => { x0 = e.pointerType === "mouse" ? null : e.clientX; }); see.addEventListener("pointerup", (e) => { if (x0 !== null && Math.abs(e.clientX - x0) > 50) go(e.clientX < x0 ? 1 : -1); x0 = null; });
// back to the design you ended on
view.addEventListener("close", () => { const d = list[at], a = document.querySelector(`a.shot[data-d="${d.id}"][data-s="${screen}"][data-z="${size}"]`) ?? from; if (a && a !== from) { if (a.classList.contains(size) && document.body.dataset.show !== size) show(size); a.scrollIntoView({ block: "center", behavior: "instant" }); } a?.focus({ preventScroll: true }); });
