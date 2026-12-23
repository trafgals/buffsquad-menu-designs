import { q, stage } from "./common.js";
const NAMES = { 1: "block", 2: "toys", 3: "altar", 4: "over", 5: "back" };
await document.fonts.load("20px Anton");
await document.fonts.ready;
const o = q.get("o") ?? "1";
stage.classList.add(NAMES[o]);
(await import(/* @vite-ignore */ `./${NAMES[o]}.js`)).draw();
await Promise.all([...document.images].map((i) => i.decode().catch(() => (i.dataset.bad = 1))));
document.body.dataset.ready = 1;
