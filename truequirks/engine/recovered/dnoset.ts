// "What if the Chrome dinosaur is a joke about having no internet?" (our own look): a sunny grey-voxel desert DES where a
// voxel T-Rex runs along a dark ground line (voxel cacti, pterodactyls, flat clouds, a smoking volcano), a kid's bedroom ROOM
// (desk, laptop, Wi-Fi router with lights, bed, window) and a bright 2014 tech office GOO (whiteboard, desks, monitors, beanbags).
import * as THREE from "three";
import { Batch, V, lam, boxGeo } from "./build";
import { DES, ROOM, GOO, CACTI } from "./story";

const box = (b: Batch, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: THREE.Material) =>
  b.add(boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1))), m);
const rr = (i: number) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const sph = (m: THREE.Material, r: number, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1) => {
  const o = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = true; return o; };
const bx = (m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; return o; };

export type Dino = { root: THREE.Group; body: THREE.Group; jaw: THREE.Group; legL: THREE.Group; legR: THREE.Group; arm: THREE.Group; eye: THREE.Mesh; eyeX: THREE.Group };
export type Ptero = { root: THREE.Group; wl: THREE.Group; wr: THREE.Group };
export type Led = { m: THREE.MeshLambertMaterial };
export type DnoSet = { dino: Dino; dino2: Dino; pteros: Ptero[]; clouds: THREE.Group[]; smoke: THREE.Mesh[]; leds: THREE.MeshLambertMaterial[] };

const GREY = "#545454";
/** our own voxel T-Rex, facing +x, feet at y=0, voxel size v */
const HEAD = ["..........XXXXXXXXX..", ".........XX.XXXXXXXX.", ".........XXXXXXXXXXX.", ".........XXXXXXXXXXX.", ".........XXXXX......."];
const JAW = [".........XXXXXXXXX..."];
const BODY = ["X.......XXXXXX.......", "X......XXXXXXXX......", "XX....XXXXXXXXXX.....", "XXX..XXXXXXXXXX......", "XXXXXXXXXXXXXX.......", ".XXXXXXXXXXXXX.......", "..XXXXXXXXXXX........", "...XXXXXXXXX........."];
const buildDino = (v: number): Dino => {
  const m = lam("dnoDino", () => ({ color: GREY })), wh = lam("dnoEyeW", () => ({ color: "#ffffff" }));
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const D = 4 * v, rows = 17, px = (c: number) => (c - 9) * v, py = (r: number) => (rows - r - 0.5) * v;
  const put = (g: THREE.Object3D, map: string[], r0: number, ox = 0, oy = 0) => map.forEach((row, i) => [...row].forEach((ch, c) => { if (ch === "X") g.add(bx(m, v * 1.001, v * 1.001, D, px(c) - ox, py(r0 + i) - oy, 0)); }));
  put(body, HEAD, 0); put(body, BODY, 6);
  const eye = bx(wh, v * 1.02, v * 1.02, D + 0.02, px(11), py(1), 0); body.add(eye);
  const eyeX = new THREE.Group(); eyeX.position.set(px(11), py(1), 0); body.add(eyeX);
  for (const s of [-1, 1]) { const l = bx(m, v * 1.3, v * 0.25, D + 0.04, 0, 0, 0); l.rotation.z = s * 0.7; eyeX.add(l); } eyeX.visible = false;
  const jaw = new THREE.Group(); jaw.position.set(px(9) - v / 2, py(5) + v / 2, 0); body.add(jaw); put(jaw, JAW, 5, px(9) - v / 2, py(5) + v / 2);
  const arm = new THREE.Group(); arm.position.set(px(15), py(8), 0); body.add(arm); arm.add(bx(m, v * 2, v, D * 0.6, v, 0, 0)); arm.add(bx(m, v, v, D * 0.6, v * 1.5, -v, 0));
  const leg = (c: number) => { const g = new THREE.Group(); g.position.set(px(c), py(13.5), 0); body.add(g);
    g.add(bx(m, v * 2, v * 3, D * 0.8, 0, -v * 1.5, 0)); g.add(bx(m, v * 3, v, D * 0.8, v * 0.5, -v * 3, 0)); return g; };
  return { root, body, jaw, legL: leg(5), legR: leg(9), arm, eye, eyeX };
};
const buildPtero = (): Ptero => {
  const m = lam("dnoDino", () => ({ color: GREY })), root = new THREE.Group();
  root.add(bx(m, 1.4, 0.3, 0.4, 0, 0, 0)); root.add(bx(m, 0.9, 0.2, 0.25, 1.0, 0.1, 0)); root.add(bx(m, 0.4, 0.3, 0.25, -0.6, 0.25, 0));
  const wing = (s: number) => { const g = new THREE.Group(); g.position.set(0.1, 0.1, s * 0.2); root.add(g); const w = bx(m, 0.8, 0.08, 1.6, 0, 0, s * 0.8); g.add(w); const w2 = bx(m, 0.4, 0.08, 0.8, -0.2, 0, s * 1.9); g.add(w2); return g; };
  return { root, wl: wing(-1), wr: wing(1) };
};
const cactus = (root: THREE.Object3D, x: number, z: number, h: number, k: number) => {
  const m = lam("dnoCac", () => ({ color: "#4a5a48" })), g = new THREE.Group(); g.position.set(x, 0, z);
  g.add(bx(m, 0.45, h, 0.45, 0, h / 2, 0));
  const arm = (s: number, y: number, len: number) => { g.add(bx(m, 0.25, 0.25, 0.3, s * 0.35, y, 0)); g.add(bx(m, 0.25, len, 0.3, s * 0.5, y + len / 2 - 0.1, 0)); };
  arm(1, h * (0.35 + 0.15 * rr(k)), h * 0.35); arm(-1, h * (0.45 + 0.1 * rr(k + 3)), h * 0.3); root.add(g);
};

export const buildDno = (root: THREE.Object3D): DnoSet => {
  const [X, , Z] = DES; const b = new Batch();
  const sand = lam("dnoSand", () => ({ color: "#efe6d2" }));
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(900, 500), sand); ground.rotation.x = -Math.PI / 2; ground.position.set(X + 200, -0.01, Z); ground.receiveShadow = true; root.add(ground);
  const ink = lam("dnoLine", () => ({ color: "#3e3e3e" }));
  box(b, X - 80, 0, Z - 1.7, X + 500, 0.03, Z - 1.62, ink); box(b, X - 80, 0, Z + 1.62, X + 500, 0.03, Z + 1.7, ink);
  for (let i = 0; i < 700; i++) { const x = X - 80 + rr(i) * 580, z = Z + (rr(i + 7) - 0.5) * 40, s = 0.08 + rr(i + 3) * 0.14; box(b, x, 0, z, x + s * 1.6, s * 0.5, z + s, ink); }
  for (let i = 0; i < 60; i++) { const x = X - 80 + rr(i + 400) * 580, z = Z + (rr(i + 500) < 0.5 ? -1 : 1) * (6 + rr(i + 600) * 25); cactus(root, x, z, 1.4 + rr(i) * 2.2, i); }
  CACTI.forEach((cx, k) => cactus(root, X + cx, Z, 1.25 + 0.25 * (k % 2), k + 90));
  // far mesas + volcano with smoke
  const mesa = lam("dnoMesa", () => ({ color: "#c9b79a" })), mesa2 = lam("dnoMesa2", () => ({ color: "#b8a487" }));
  for (let k = 0; k < 24; k++) { const x = X - 60 + k * 26 + rr(k) * 10, z = Z - 70 - rr(k + 2) * 40, w = 14 + rr(k + 4) * 16, h = 6 + rr(k + 5) * 12;
    box(b, x, 0, z, x + w, h, z + 10, k % 2 ? mesa : mesa2); box(b, x + 2, h, z + 1, x + w - 2, h + 2, z + 9, k % 2 ? mesa2 : mesa); }
  const volc = new THREE.Mesh(new THREE.ConeGeometry(30, 34, 8, 1, true), lam("dnoVolc", () => ({ color: "#6a5a50" }))); volc.position.set(X + 120, 15, Z - 115); root.add(volc);
  const lava = new THREE.Mesh(new THREE.CylinderGeometry(6, 7, 3, 8), lam("dnoLava", () => ({ color: "#ff6a20", emissive: new THREE.Color("#ff4a10") }))); lava.position.set(X + 120, 31.5, Z - 115); root.add(lava);
  const smokeM = lam("dnoSmoke", () => ({ color: "#9a948c" })), smoke: THREE.Mesh[] = [];
  for (let k = 0; k < 8; k++) { const s = sph(smokeM, 5, X + 120, 36, Z - 115); s.castShadow = false; root.add(s); smoke.push(s); }
  const cloudM = lam("dnoCloud", () => ({ color: "#f4f4f4" })), cloudO = lam("dnoCloudO", () => ({ color: "#8a8a8a" })); const clouds: THREE.Group[] = [];
  for (let k = 0; k < 22; k++) { const g = new THREE.Group(); g.add(bx(cloudO, 6.2, 1.2, 0.5, 0, 0, -0.1)); g.add(bx(cloudO, 3.2, 1.2, 0.5, 0.4, 1.0, -0.1)); g.add(bx(cloudM, 6, 1, 0.6, 0, 0, 0)); g.add(bx(cloudM, 3, 1, 0.6, 0.4, 1.0, 0));
    g.position.set(X - 40 + k * 26 + rr(k) * 12, 12 + rr(k + 60) * 14, Z - 20 - rr(k + 70) * 40); g.children.forEach((c) => (c.castShadow = false)); root.add(g); clouds.push(g); }
  // ---- the bedroom
  const [RX, , RZ] = ROOM;
  const wallR = lam("dnoWallR", () => ({ color: "#8fc4e8" })), floor = lam("dnoFloor", () => ({ color: "#b08a5a" })), wood = lam("dnoDesk", () => ({ color: "#f2f2f2" })), dark = lam("dnoDark", () => ({ color: "#2a2a30" }));
  box(b, RX - 6, -0.1, RZ - 4, RX + 6, 0, RZ + 6, floor); box(b, RX - 6, 0, RZ - 4, RX + 6, 3.2, RZ - 3.8, wallR); for (const s of [-1, 1]) box(b, RX + s * 6, 0, RZ - 4, RX + s * 5.8, 3.2, RZ + 6, wallR);
  box(b, RX - 6, 3.2, RZ - 4, RX + 6, 3.3, RZ + 6, lam("dnoCeil", () => ({ color: "#ffffff" })));
  box(b, RX - 1.2, 0.74, RZ - 3.8, RX + 1.2, 0.8, RZ - 2.9, wood); for (const x of [-1.15, 1.1]) box(b, RX + x, 0, RZ - 3.75, RX + x + 0.05, 0.74, RZ - 2.95, wood);
  box(b, RX - 0.4, 0.8, RZ - 3.5, RX + 0.4, 0.83, RZ - 3.0, lam("dnoLap", () => ({ color: "#b8bcc4" })));
  box(b, RX - 0.4, 0.83, RZ - 3.53, RX + 0.4, 1.36, RZ - 3.49, lam("dnoLap", () => ({ color: "#b8bcc4" })));
  box(b, RX + 0.7, 0.8, RZ - 3.6, RX + 1.1, 0.88, RZ - 3.3, lam("dnoRouter", () => ({ color: "#f8f8f8" })));
  for (const x of [0.75, 1.05]) box(b, RX + x, 0.88, RZ - 3.58, RX + x + 0.03, 1.12, RZ - 3.55, dark);
  const leds: THREE.MeshLambertMaterial[] = [];
  for (let k = 0; k < 3; k++) { const mm = new THREE.MeshLambertMaterial({ color: "#20e050", emissive: new THREE.Color("#20e050") }); leds.push(mm); root.add(bx(mm, 0.05, 0.03, 0.02, RX + 0.8 + k * 0.1, 0.85, RZ - 3.29)); }
  box(b, RX - 5.8, 0, RZ - 1, RX - 3.6, 0.5, RZ + 2.4, lam("dnoBed", () => ({ color: "#e8563a" }))); box(b, RX - 5.8, 0.5, RZ - 0.9, RX - 5.2, 0.7, RZ + 0.2, lam("dnoPil", () => ({ color: "#ffffff" })));
  box(b, RX + 2.0, 1.2, RZ - 3.8, RX + 4.2, 2.6, RZ - 3.75, lam("dnoWin", () => ({ color: "#fff6c8", emissive: new THREE.Color("#c8d8f0") })));
  box(b, RX + 1.9, 1.1, RZ - 3.79, RX + 4.3, 1.2, RZ - 3.7, wood); box(b, RX + 3.05, 1.2, RZ - 3.79, RX + 3.15, 2.6, RZ - 3.7, wood);
  box(b, RX - 0.35, 0, RZ - 2.3, RX + 0.35, 0.48, RZ - 1.7, lam("dnoChair", () => ({ color: "#3a6ab8" })));
  // ---- the 2014 office
  const [GX, , GZ] = GOO;
  const wallG = lam("dnoWallG", () => ({ color: "#f4f4f0" })), gf = lam("dnoGFloor", () => ({ color: "#8a8a92" }));
  box(b, GX - 7, -0.1, GZ - 5, GX + 7, 0, GZ + 7, gf); box(b, GX - 7, 0, GZ - 5, GX + 7, 3.4, GZ - 4.8, wallG); for (const s of [-1, 1]) box(b, GX + s * 7, 0, GZ - 5, GX + s * 6.8, 3.4, GZ + 7, wallG);
  ["#4285f4", "#ea4335", "#fbbc05", "#34a853"].forEach((c, k) => box(b, GX - 7 + k * 3.5, 3.0, GZ - 4.79, GX - 3.5 + k * 3.5, 3.25, GZ - 4.75, lam("dnoStripe" + k, () => ({ color: c }))));
  box(b, GX - 7, 3.4, GZ - 5, GX + 7, 3.5, GZ + 7, lam("dnoCeil", () => ({ color: "#ffffff" })));
  box(b, GX - 2.7, 0.9, GZ - 4.8, GX + 2.7, 2.9, GZ - 4.72, lam("dnoWbF", () => ({ color: "#9aa0a8" }))); box(b, GX - 2.6, 1.0, GZ - 4.72, GX + 2.6, 2.8, GZ - 4.68, lam("dnoWb", () => ({ color: "#ffffff" })));
  for (const dx of [-4.5, 3.0]) { box(b, GX + dx, 0.72, GZ - 2.4, GX + dx + 2.2, 0.78, GZ - 1.4, wood); for (const [x, z] of [[0.1, -2.3], [2.1, -2.3], [0.1, -1.5], [2.1, -1.5]]) box(b, GX + dx + x - 0.04, 0, GZ + z - 0.04, GX + dx + x + 0.04, 0.72, GZ + z + 0.04, dark);
    box(b, GX + dx + 0.5, 0.78, GZ - 2.3, GX + dx + 1.7, 1.55, GZ - 2.24, dark); }
  b.build(root);
  ["#4285f4", "#ea4335", "#fbbc05"].forEach((c, k) => root.add(sph(lam("dnoBean" + k, () => ({ color: c })), 0.55, GX - 3 + k * 2.6, 0.35, GZ + 3.5, 1, 0.65, 1)));
  for (const [cx, cz] of [[RX, RZ + 1], [GX, GZ + 1.5], [GX - 3, GZ + 3]]) { const l = new THREE.PointLight("#fff2dc", 5, 9); l.position.set(cx, 2.9, cz); root.add(l); }
  const dino = buildDino(0.16); root.add(dino.root); const dino2 = buildDino(0.16); root.add(dino2.root);
  const pteros = [0, 1, 2].map(() => { const p = buildPtero(); root.add(p.root); return p; });
  return { dino, dino2, pteros, clouds, smoke, leds };
};
