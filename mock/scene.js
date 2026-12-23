// A 1993 rave video's computer graphics, for real: a chequered floor, a smooth sky, and everything made of mirrors.
// One unit is one CSS pixel on the plane z = 0; y goes up from the floor. The camera looks straight ahead, so nothing upright leans.
import * as THREE from "three";
import { FontLoader } from "three/addons/loaders/FontLoader.js";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { DPR, H, W, clamp, el, px, rgb } from "./base.js";
export { THREE };
export const SKY = ["#071a6e", "#2a2bb0", "#7a35c8", "#d8409f", "#ff6f45", "#ffb866"];
export const GOLD = { sky: ["#3a1200", "#a24a00", "#ff9d1a", "#ffd766", "#fff6cf"], black: [44, 12, 2], white: [255, 196, 84] };
let font;
export async function ready() { font = await new Promise((ok, no) => new FontLoader().load("vendor/helvetiker_bold.typeface.json", ok, null, no)); }
const lerp3 = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export const skyAt = (t, sky = SKY) => { const s = clamp(t, 0, 1) * (sky.length - 1), i = Math.min(sky.length - 2, Math.floor(s)); return lerp3(rgb(sky[i]), rgb(sky[i + 1]), s - i); };
/** The world as a mirror sees it: the sky above, the floor below, and two long lamps for the highlights. */
export function world({ sky = SKY, tile = 0.42, black = [14, 10, 34], white = [232, 226, 246], lamps = true, w = 2048 } = {}) {
  const h = w / 2, c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"), d = g.createImageData(w, h);
  for (let y = 0; y < h; y++) { const el = Math.PI * (0.5 - (y + 0.5) / h), sy = Math.sin(el), cy = Math.cos(el);
    for (let x = 0; x < w; x++) { const az = ((x + 0.5) / w) * 2 * Math.PI, i = (y * w + x) * 4; let v;
      if (el >= 0) { v = skyAt(1 - Math.pow(el / (Math.PI / 2), 0.62), sky); if (lamps) { const a = ((az / Math.PI) * 180 + 360) % 360, e = (el / Math.PI) * 180; for (const [a0, a1, e0, e1, p] of LAMPS) { const k = clamp(Math.min(a - a0, a1 - a) / 3, 0, 1) * clamp(Math.min(e - e0, e1 - e) / 3, 0, 1) * p; v = lerp3(v, [255, 255, 255], k); } } }
      else { const r = cy / -sy, X = (Math.cos(az) * r) / tile, Z = (Math.sin(az) * r) / tile, far = clamp((r - 3) / 11, 0, 1), on = (Math.floor(X) + Math.floor(Z)) & 1; v = lerp3(on ? white : black, skyAt(0.98, sky), 0.12 + 0.75 * far); }
      d.data[i] = v[0]; d.data[i + 1] = v[1]; d.data[i + 2] = v[2]; d.data[i + 3] = 255; } }
  g.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}
/** Tilts a flat face's normals as if it bulged: the top looks up, the foot looks down. */
function swell(geo, cap, k) { const p = geo.attributes.position, n = geo.attributes.normal; geo.computeBoundingBox(); const b = geo.boundingBox, cx = (b.min.x + b.max.x) / 2, hw = (b.max.x - b.min.x) / 2 || 1; for (let i = 0; i < p.count; i++) { if (n.getZ(i) < 0.9) continue; const y = ((p.getY(i) - cap * 0.49) / (cap * 0.5)) * k, x = ((p.getX(i) - cx) / hw) * k * 0.28, l = Math.hypot(x, y, 1); n.setXYZ(i, x / l, y / l, 1 / l); } n.needsUpdate = true; }
const LAMPS = [[205, 262, 38, 62, 1], [286, 304, 14, 74, 0.95], [70, 120, 40, 60, 0.9], [150, 168, 20, 60, 0.8], [330, 352, 44, 58, 0.8]];
export class Scene {
  /** `horizon` and `floor` in px from the top: where the sky ends, and where the floor is on the plane z = 0. `depth` how far away the camera is. */
  constructor({ horizon, floor, depth = 1500, cx = W / 2, sky = SKY, tile = 92, env = null, dark = [14, 10, 34], light = [232, 226, 246], see = 0.42, far = 60000, parent } = {}) {
    Object.assign(this, { horizon, floor, depth, cx, sky, eye: floor - horizon });
    this.back = el("sky", { x: 0, y: 0, w: W, h: H }, "", {}, parent); this.paintSky(this.back);
    const r = (this.r = new THREE.WebGLRenderer({ antialias: true, alpha: true, stencil: true, preserveDrawingBuffer: true })); r.setPixelRatio(DPR); r.setSize(W, H, false); r.setClearColor(0, 0); r.sortObjects = true;
    const holder = el("gl", { x: 0, y: 0, w: W, h: H }, "", {}, parent); Object.assign(r.domElement.style, { width: px(W), height: px(H) }); holder.append(r.domElement);
    const n = 40, k = n / depth, cam = (this.cam = new THREE.PerspectiveCamera()); cam.position.set(cx, this.eye, depth); cam.projectionMatrix.makePerspective(-cx * k, (W - cx) * k, horizon * k, -(H - horizon) * k, n, far); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld(); cam.updateProjectionMatrix = () => {};
    this.scene = new THREE.Scene(); this.env = env ?? world({ sky }); this.up = new THREE.Group(); this.mirror = new THREE.Group(); this.mirror.scale.y = -1; this.shade = new THREE.Group(); this.scene.add(this.mirror, this.shade, this.up);
    // the floor: tiles you can see the world in
    const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: true, uniforms: { t: { value: tile }, o: { value: cx }, dk: { value: new THREE.Vector3(...dark.map((v) => v / 255)) }, lt: { value: new THREE.Vector3(...light.map((v) => v / 255)) }, see: { value: see }, e: { value: new THREE.Vector3(cx, this.eye, depth) } },
      vertexShader: "varying vec3 p; void main(){ p = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }",
      fragmentShader: "uniform float t, o, see; uniform vec3 dk, lt, e; varying vec3 p; float tri(float x){ float h = fract(x * .5) - .5; return x * 0. + h * sign(h); } void main(){ vec2 q = vec2(p.x - o, p.z) / t; vec2 w = max(abs(dFdx(q)), abs(dFdy(q))) + .001; vec2 i = 2. * (abs(fract((q - .5 * w) / 2.) - .5) - abs(fract((q + .5 * w) / 2.) - .5)) / w; float c = .5 - .5 * i.x * i.y; vec3 v = normalize(e - p); float f = pow(1. - clamp(v.y, 0., 1.), 3.); float a = mix(1. - see * mix(1., .62, c), .16, smoothstep(.55, 1., f)); gl_FragColor = vec4(mix(dk, lt, c), a); }" });
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(80000, 60000), mat); pl.rotation.x = -Math.PI / 2; pl.position.set(cx, 0, -28000); pl.renderOrder = 5; this.scene.add(pl); this.ground = pl;
    this.sun = new THREE.Vector3(-0.55, 1, 0.5);
  }
  paintSky(e) { const s = (list, a, b) => list.map((c, i) => `${c} ${px(a + ((b - a) * i) / (list.length - 1))}`); e.style.background = `linear-gradient(${[...s(this.sky, 0, this.horizon), ...s([...this.sky].reverse(), this.horizon, this.horizon * 2)].join(",")})`; }
  metal(hex = "#ffffff", boost = 1, env = this.env) { const c = new THREE.Color(hex); c.multiplyScalar(boost); return new THREE.MeshPhongMaterial({ color: 0, specular: 0, emissive: c, envMap: env, combine: THREE.MultiplyOperation, reflectivity: 1, side: THREE.DoubleSide }); }
  get edge() { return (this.edgeM ??= this.metal("#6a62c8", 0.62)); }
  get ink() { return (this.inkM ??= new THREE.MeshBasicMaterial({ color: "#0a0433" })); }
  /** What lettering reflects when it must read small: blue sky, white horizon, big dark tiles. */
  get pale() { return (this.paleEnv ??= world({ sky: ["#7f90ff", "#b9c4ff", "#eceeff", "#ffffff"], tile: 1.5, black: [128, 92, 205], white: [255, 214, 246], lamps: false, w: 1024 })); }
  get plain() { return (this.plainEnv ??= world({ sky: ["#1b2fd8", "#6f86ff", "#c9d2ff", "#ffffff"], tile: 1.5, black: [40, 14, 110], white: [236, 150, 224], lamps: false, w: 1024 })); }
  /** The place in the scene of something `h` above the floor that lands on the screen at (x, y). */
  onFloor(x, y, h) { const k = (y - this.horizon) / (this.eye - h); return [this.cx + (x - this.cx) / k, h, this.depth * (1 - 1 / k), k]; }
  get gold() { return (this.goldEnv ??= world(GOLD)); }
  /** Puts a thing in the scene, with its reflection in the floor and its shadow on it. */
  add(o, { reflect = true, shadow = 0, order = 10 } = {}) {
    o.traverse((m) => (m.renderOrder = order)); this.up.add(o);
    if (reflect) { const c = o.clone(true); c.traverse((m) => (m.renderOrder = 1)); this.mirror.add(c); }
    if (shadow) { const c = o.clone(true); c.traverse((m) => { if (!m.isMesh) return; const map = m.userData.cut ? m.material.map : null; m.renderOrder = 7; m.material = new THREE.MeshBasicMaterial({ color: 0x05021a, map: null, alphaMap: null, transparent: true, opacity: shadow, depthWrite: false, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc, stencilZPass: THREE.ReplaceStencilOp, side: THREE.DoubleSide }); if (map) { m.material.map = map; m.material.alphaTest = 0.5; m.material.color.set(0x000000); } }); const g = new THREE.Group(), s = this.sun; g.matrixAutoUpdate = false; g.matrix.set(1, -s.x / s.y, 0, 0, 0, 0.0001, 0, 1.2, 0, -s.z / s.y, 1, 0, 0, 0, 0, 1); g.add(c); this.shade.add(g); }
    return o;
  }
  /** Words cut from metal. `cap` how tall, `deep` how thick. Its middle is at the origin. */
  word(text, cap, mat, { deep = 0.34, bevel = 0.045, track = 0.05, side = this.edge, puff = 0.5, rim = 0.075 } = {}) {
    const size = cap / 1.0, g = new THREE.Group(), k = size / 1.0; let x = 0; const f = font.data, sc = k / f.resolution, capH = 0.987; void capH;
    for (const ch of text) { const gl = f.glyphs[ch] ?? f.glyphs["?"]; if (ch !== " ") { const geo = new TextGeometry(ch, { font, size: k, depth: cap * deep, curveSegments: 10, bevelEnabled: bevel > 0, bevelThickness: cap * bevel, bevelSize: cap * bevel * 0.8, bevelSegments: 4 }); if (puff) swell(geo, cap, puff); const m = new THREE.Mesh(geo, side ? [mat, side] : mat); m.position.x = x; g.add(m); if (rim) { const b = new THREE.Mesh(new TextGeometry(ch, { font, size: k, depth: cap * 0.02, curveSegments: 6, bevelEnabled: true, bevelThickness: cap * 0.01, bevelSize: cap * (bevel * 0.8 + rim), bevelSegments: 1 }), this.ink); b.position.set(x, 0, -cap * 0.06); g.add(b); } } x += gl.ha * sc + track * cap; }
    const b = new THREE.Box3().setFromObject(g); if (rim) { const e = cap * rim; b.min.x += e; b.max.x -= e; b.min.y += e; b.max.y -= e; } const c = b.getCenter(new THREE.Vector3()), out = new THREE.Group(); g.position.set(-c.x, -(b.min.y + cap * 0.0) - (cap * 0.987 - 0) / 2 + (0 - b.min.y > cap * 0.12 ? b.min.y : 0), -c.z); out.add(g); out.w = b.max.x - b.min.x; out.size = b.getSize(new THREE.Vector3()); return out;
  }
  static wide(text, cap, track = 0) { const f = font.data; return [...text].reduce((s, c) => s + ((f.glyphs[c] ?? f.glyphs["?"]).ha / f.resolution) * cap + track * cap, 0); }
  ball(r, mat = this.metal("#ffffff", 1.05)) { return new THREE.Mesh(new THREE.SphereGeometry(r, 96, 64), mat); }
  ring(r, t, mat) { return new THREE.Mesh(new THREE.TorusGeometry(r, t, 48, 128), mat); }
  slab(w, h, d, r, mat) { return new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 6, r), mat); }
  /** A flat picture that stands in the scene. */
  card(tex, w, h) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide })); m.userData.cut = true; return m; }
  async texture(src) { const t = await new THREE.TextureLoader().loadAsync(src); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; return t; }
  render() { this.r.render(this.scene, this.cam); }
  /** Where a point lands on the screen, in px. */
  at(x, y, z = 0) { const k = this.depth / (this.depth - z); return [this.cx + (x - this.cx) * k, this.horizon - (y - this.eye) * k, k]; }
}
