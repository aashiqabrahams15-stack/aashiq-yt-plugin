// "What if Mario Kart's blue shell exists to stop you winning?" (our own look): a round race track TRK (radius RT,
// grass, curbs, a checkered finish arch, fences, crowd stands, hills), four simple karts, a winged spiky blue shell,
// and a 1996 game-design office OFF (cork board, desk with a CRT TV and a grey console).
import * as THREE from "three";
import { Batch, V, lam, boxGeo } from "./build";
import { ctex } from "./paint";
import { TRK, OFF, RT } from "./story";

const box = (b: Batch, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: THREE.Material) =>
  b.add(boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1))), m);
const rr = (i: number) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const sph = (m: THREE.Material, r: number, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1) => {
  const o = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = true; return o; };
const cone = (m: THREE.Material, r: number, h: number) => { const o = new THREE.Mesh(new THREE.ConeGeometry(r, h, 12), m); o.castShadow = true; return o; };
const cyl = (m: THREE.Material, r: number, h: number, seg = 16) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m); o.castShadow = true; return o; };
const bx = (m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; return o; };

export type Kart = { root: THREE.Group; body: THREE.Group; wheels: THREE.Mesh[] };
export type Shell = { root: THREE.Group; spin: THREE.Group; wingL: THREE.Group; wingR: THREE.Group };
export type BshSet = { karts: Kart[]; shell: Shell; clouds: THREE.Group[]; flags: THREE.Group[] };

const KCOL = ["#d8262e", "#2a9a3a", "#f2c230", "#7a4ab8"];
const buildKart = (k: number): Kart => {
  const col = lam("bshK" + k, () => ({ color: KCOL[k] })), dark = lam("bshKd", () => ({ color: "#1d1b22" })), grey = lam("bshKg", () => ({ color: "#9a9aa8" }));
  const white = lam("bshKw", () => ({ color: "#ffffff" }));
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  body.add(bx(col, 1.1, 0.28, 1.8, 0, 0.32, 0)); body.add(bx(col, 0.9, 0.22, 0.6, 0, 0.5, 0.62)); body.add(bx(dark, 0.7, 0.4, 0.12, 0, 0.6, -0.5));
  body.add(bx(col, 1.3, 0.08, 0.35, 0, 0.75, -0.85)); for (const s of [-1, 1]) body.add(bx(dark, 0.06, 0.35, 0.06, s * 0.45, 0.58, -0.85));
  const sw = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.03, 8, 20), dark); sw.position.set(0, 0.72, 0.28); sw.rotation.x = -0.9; body.add(sw);
  const plate = bx(white, 0.5, 0.3, 0.03, 0, 0.5, 0.93); body.add(plate);
  const wheels: THREE.Mesh[] = [];
  for (const [x, z, r] of [[-0.68, 0.62, 0.25], [0.68, 0.62, 0.25], [-0.7, -0.6, 0.3], [0.7, -0.6, 0.3]]) {
    const w = cyl(dark, r, 0.28, 18); w.rotation.z = Math.PI / 2; w.position.set(x, r, z); body.add(w); wheels.push(w);
    const hub = cyl(grey, r * 0.45, 0.3, 12); hub.rotation.z = Math.PI / 2; hub.position.set(x, r, z); body.add(hub); }
  return { root, body, wheels };
};
const buildShell = (): Shell => {
  const blue = lam("bshShell", () => ({ color: "#1f6ae0", emissive: new THREE.Color("#0a2a6a") })), white = lam("bshShW", () => ({ color: "#ffffff" }));
  const root = new THREE.Group(), spin = new THREE.Group(); root.add(spin);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.42, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), blue); dome.castShadow = true; dome.scale.y = 0.85; spin.add(dome);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.07, 10, 32), white); rim.rotation.x = Math.PI / 2; spin.add(rim);
  const under = sph(lam("bshShU", () => ({ color: "#f2e6c8" })), 0.4, 0, 0, 0, 1, 0.25, 1); spin.add(under);
  for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2, c = cone(white, 0.07, 0.24); c.position.set(Math.cos(a) * 0.24, 0.3, Math.sin(a) * 0.24); c.rotation.set(Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6); spin.add(c); }
  const top = cone(white, 0.08, 0.26); top.position.y = 0.45; spin.add(top);
  const wing = (s: number) => { const g = new THREE.Group(); g.position.set(s * 0.4, 0.12, -0.05);
    for (let i = 0; i < 3; i++) { const f = sph(white, 0.2, s * (0.18 + i * 0.1), 0.05 + i * 0.06, 0, 1.4, 0.3, 0.7 - i * 0.12); f.rotation.z = s * (0.3 + i * 0.15); g.add(f); }
    root.add(g); return g; };
  return { root, spin, wingL: wing(-1), wingR: wing(1) };
};
const roadTex = () => { const t = ctex("bshRoad", 256, 256, (g, r) => { g.fillStyle = "#5a5a66"; g.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 900; k++) { g.fillStyle = r() > 0.5 ? "#62626e" : "#52525c"; g.fillRect(r() * 256, r() * 256, 2, 2); }
  g.fillStyle = "#ffffff"; g.fillRect(124, 0, 8, 110); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 60); return t; };
const checkTex = (nx: number, ny: number) => ctex("bshChk" + nx + "_" + ny, 256, 256 * ny / nx, (g) => { const s = 256 / nx;
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { g.fillStyle = (i + j) % 2 ? "#111111" : "#ffffff"; g.fillRect(i * s, j * s, s, s); } });

export const buildBsh = (root: THREE.Object3D): BshSet => {
  const [X, , Z] = TRK;
  const grass = lam("bshGrass", () => ({ color: "#4fb83a" }));
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), grass); ground.rotation.x = -Math.PI / 2; ground.position.set(X, -0.01, Z); ground.receiveShadow = true; root.add(ground);
  // road as a ring strip with lengthwise texture (u along the lap)
  const N = 160, W = 5.5, pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= N; i++) { const a = (i / N) * Math.PI * 2;
    for (const [r, u] of [[RT - W, 0], [RT + W, 1]] as [number, number][]) { pos.push(X + Math.cos(a) * r, 0.01, Z + Math.sin(a) * r); uv.push(u, i / N); } }
  for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const rg = new THREE.BufferGeometry(); rg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); rg.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); rg.setIndex(idx); rg.computeVertexNormals();
  const road = new THREE.Mesh(rg, lam("bshRoad", () => ({ map: roadTex(), side: THREE.DoubleSide }))); road.receiveShadow = true; root.add(road);
  const red = lam("bshCurbR", () => ({ color: "#d8262e" })), wht = lam("bshCurbW", () => ({ color: "#f4f4f4" }));
  const b = new Batch();
  for (let i = 0; i < 120; i++) { const a0 = (i / 120) * Math.PI * 2, a1 = ((i + 1) / 120) * Math.PI * 2, m = i % 2 ? red : wht;
    for (const r of [RT - W - 0.5, RT + W]) { const am = (a0 + a1) / 2, cx = X + Math.cos(am) * (r + 0.25), cz = Z + Math.sin(am) * (r + 0.25);
      const seg = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, (a1 - a0) * r + 0.02), m); seg.position.set(cx, 0.04, cz); seg.rotation.y = -am; seg.receiveShadow = true; root.add(seg); } }
  // finish line + arch at angle 0
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(2 * W, 1.2), lam("bshFin", () => ({ map: checkTex(16, 2) }))); fl.rotation.x = -Math.PI / 2; fl.position.set(X + RT, 0.02, Z); root.add(fl);
  const pole = lam("bshPole", () => ({ color: "#e8e8ee" }));
  for (const s of [-1, 1]) { const p = cyl(pole, 0.15, 5.5); p.position.set(X + RT + s * (W + 0.9), 2.75, Z); root.add(p); }
  const ban = new THREE.Mesh(new THREE.BoxGeometry(2 * W + 2.2, 1.1, 0.15), [pole, pole, pole, pole, lam("bshBan", () => ({ map: checkTex(16, 2) })), lam("bshBan", () => ({ map: checkTex(16, 2) }))]);
  ban.position.set(X + RT, 5.2, Z); ban.castShadow = true; root.add(ban);
  // fences + stands outside, trees inside
  const fen = lam("bshFence", () => ({ color: "#2a5fb8" })), seat = lam("bshSeat", () => ({ color: "#c8c8d0" }));
  for (let i = 0; i < 90; i++) { const a = (i / 90) * Math.PI * 2, r = RT + W + 2.2; box(b, X + Math.cos(a) * r - 0.06, 0, Z + Math.sin(a) * r - 0.06, X + Math.cos(a) * r + 0.06, 1.0, Z + Math.sin(a) * r + 0.06, fen); }
  const crowd = ["#e0622a", "#3a6ab8", "#f2c230", "#d8262e", "#2a9a3a", "#ffffff", "#7a4ab8"].map((c, i) => lam("bshCr" + i, () => ({ color: c })));
  for (const a0 of [-0.35, 0.35, 2.4, 4.0]) for (let row = 0; row < 4; row++) { const r = RT + W + 5 + row * 1.2;
    for (let i = 0; i < 22; i++) { const a = a0 + (i - 11) * 0.012 * 40 / r * 1.0; const cx = X + Math.cos(a) * r, cz = Z + Math.sin(a) * r;
      const st = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.5, 1.0), seat); st.position.set(cx, 0.25 + row * 0.5, cz); st.rotation.y = -a; root.add(st);
      const h = sph(crowd[(i * 3 + row) % 7], 0.22, cx, 0.8 + row * 0.5, cz); h.castShadow = false; root.add(h); } }
  const trunk = lam("bshTrunk", () => ({ color: "#7a5a3a" })), leaf = lam("bshLeaf", () => ({ color: "#2e9a3a" }));
  for (let k = 0; k < 40; k++) { const a = rr(k) * Math.PI * 2, r = 8 + rr(k + 9) * (RT - W - 12), tx = X + Math.cos(a) * r, tz = Z + Math.sin(a) * r;
    const t = cyl(trunk, 0.25, 2.4, 8); t.position.set(tx, 1.2, tz); root.add(t); const l = sph(leaf, 1.6 + rr(k + 3), tx, 3.4, tz); root.add(l); }
  for (let k = 0; k < 30; k++) { const a = (k / 30) * Math.PI * 2 + rr(k), d = 110 + rr(k + 5) * 60, r = 20 + rr(k + 2) * 25;
    const h = sph(k % 2 ? lam("bshHill", () => ({ color: "#3fa834" })) : lam("bshHill2", () => ({ color: "#5cc24a" })), r, X + Math.cos(a) * d, -r * 0.4, Z + Math.sin(a) * d, 1.5, 0.8, 1.2); h.castShadow = false; root.add(h); }
  const flags: THREE.Group[] = [];
  for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2 + 0.1, r = RT + W + 3.2, g = new THREE.Group(); g.position.set(X + Math.cos(a) * r, 0, Z + Math.sin(a) * r);
    const p = cyl(pole, 0.05, 3.2, 6); p.position.y = 1.6; g.add(p); const f = bx(lam("bshFl" + (k % 4), () => ({ color: KCOL[k % 4] })), 0.03, 0.5, 0.8, 0, 2.9, 0.4); g.add(f); g.userData.f = f; root.add(g); flags.push(g); }
  const cloudM = lam("bshCloud", () => ({ color: "#ffffff" })); const clouds: THREE.Group[] = [];
  for (let k = 0; k < 16; k++) { const g = new THREE.Group(); for (let i = 0; i < 4; i++) g.add(sph(cloudM, 2.5 + rr(k * 5 + i) * 1.5, i * 2.6 - 4, rr(k + i), 0));
    const a = rr(k + 40) * Math.PI * 2; g.position.set(X + Math.cos(a) * 120, 26 + rr(k + 60) * 14, Z + Math.sin(a) * 120); g.children.forEach((c) => (c.castShadow = false)); root.add(g); clouds.push(g); }
  // ---- the 1996 office
  const [OX, , OZ] = OFF;
  const wall = lam("bshWall", () => ({ color: "#d8d0c0" })), floor = lam("bshFloor", () => ({ color: "#6a5a4a" })), wood = lam("bshDesk", () => ({ color: "#7a5a3a" }));
  const beige = lam("bshBeige", () => ({ color: "#e0d6bc" })), cork = lam("bshCork", () => ({ color: "#b88a5a" })), frame = lam("bshFrame", () => ({ color: "#5a3e26" }));
  box(b, OX - 7, -0.1, OZ - 5, OX + 7, 0, OZ + 7, floor);
  box(b, OX - 7, 0, OZ - 5, OX + 7, 3.4, OZ - 4.8, wall); for (const s of [-1, 1]) box(b, OX + s * 7, 0, OZ - 5, OX + s * 6.8, 3.4, OZ + 7, wall);
  box(b, OX - 7, 3.4, OZ - 5, OX + 7, 3.5, OZ + 7, lam("bshCeil", () => ({ color: "#efe8dc" })));
  box(b, OX - 2.6, 0.9, OZ - 4.8, OX + 2.6, 2.9, OZ - 4.72, frame); box(b, OX - 2.5, 1.0, OZ - 4.72, OX + 2.5, 2.8, OZ - 4.68, cork);
  box(b, OX + 2.6, 0.72, OZ - 2.4, OX + 5.2, 0.78, OZ - 1.2, wood);
  for (const [x, z] of [[2.7, -2.3], [5.1, -2.3], [2.7, -1.3], [5.1, -1.3]]) box(b, OX + x - 0.04, 0, OZ + z - 0.04, OX + x + 0.04, 0.72, OZ + z + 0.04, wood);
  box(b, OX + 3.4, 0.78, OZ - 2.35, OX + 4.6, 1.75, OZ - 1.55, beige);
  box(b, OX + 3.5, 0.78, OZ - 1.35, OX + 4.4, 0.88, OZ - 1.25, lam("bshCons", () => ({ color: "#5a5a66" })));
  box(b, OX - 1.4, 0.74, OZ - 0.6, OX + 1.4, 0.8, OZ + 0.6, wood);
  for (const [x, z] of [[-1.3, -0.5], [1.3, -0.5], [-1.3, 0.5], [1.3, 0.5]]) box(b, OX + x - 0.05, 0, OZ + z - 0.05, OX + x + 0.05, 0.74, OZ + z + 0.05, wood);
  b.build(root);
  for (const [x, z] of [[0, 1.5], [-2.5, 2.5], [3.0, 1.0]]) { const l = new THREE.PointLight("#fff2dc", 5, 9); l.position.set(OX + x, 3.0, OZ + z); root.add(l); }
  const karts = [0, 1, 2, 3].map((k) => { const kk = buildKart(k); root.add(kk.root); return kk; });
  const shell = buildShell(); root.add(shell.root);
  return { karts, shell, clouds, flags };
};
