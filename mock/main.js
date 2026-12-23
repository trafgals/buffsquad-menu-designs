import { q, measure, stage } from "./base.js";
await document.fonts.load("100px Anton"); measure();
const d = q.get("d") ?? "flyer", css = document.createElement("link"); css.rel = "stylesheet"; css.href = `${d}.css`; await new Promise((ok) => { css.onload = ok; css.onerror = ok; document.head.append(css); });
const m = await import(`./${d}.js`);
await (q.get("s") === "genre" ? m.genre() : m.menu());
await Promise.all([...document.images].map((i) => i.decode().catch(() => {}))); await new Promise((ok) => setTimeout(ok, q.has("live") ? 60 : 500));
document.body.dataset.ready = "1"; void stage;
