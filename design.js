// On a design's page: the buttons under a picture swap it for the same screen in another state.
for (const box of document.querySelectorAll(".picker")) {
  const link = box.querySelector(".big"), buttons = [...box.querySelectorAll("button")]; let want = "";
  const show = (b) => {
    want = b.dataset.src; for (const o of buttons) o.setAttribute("aria-pressed", String(o === b));
    const img = new Image(); img.src = want; img.alt = b.dataset.alt; const old = link.firstElementChild; img.width = old.width; img.height = old.height;
    const put = () => { if (want === b.dataset.src) { link.replaceChildren(img); link.href = want; } }; img.decode().then(put, put);
  };
  box.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) show(b); });
  box.addEventListener("keydown", (e) => {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key], k = buttons.indexOf(document.activeElement); if (!by || k < 0) return;
    e.preventDefault(); const b = buttons[(k + by + buttons.length) % buttons.length]; b.focus(); show(b);
  });
}
