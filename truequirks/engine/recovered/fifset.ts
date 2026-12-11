// "What if EA lost the name FIFA over a billion dollars?" (our own look): a sunny football stadium STAD (striped pitch with
// lines, goals with nets, 4 tiered stands with a painted crowd, floodlights, ad boards, a big screen), a giant game box on the
// centre spot that can swap its label (FIFA -> EA SPORTS FC), a ball, and a corporate office OFF (desk, whiteboard, window).
import * as THREE from "three";
import { Batch, V, lam, boxGeo } from "./build";
import { ctex } from "./paint";
import { STAD, OFF, PL, PW } from "./story";

const box = (b: Batch, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: THREE.Material) =>
  b.add(boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1))), m);
const rr = (i: number) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const cyl = (m: THREE.Material, r: number, h: number, seg = 16) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m); o.castShadow = true; return o; };
const bx = (m: THREE.Material | THREE.Material[], w: number, h: number, d: number, x: number, y: number, z: number) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; return o; };

export type GameBox = { root: THREE.Group; fifa: THREE.Mesh; fc: THREE.Mesh };
export type FifSet = { gbox: GameBox; ball: THREE.Mesh; flags: THREE.Mesh[]; screen: THREE.Mesh };

const pitchTex = () => ctex("fifPitch", 1280, 840, (g) => {
  for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? "#3fa83a" : "#4cb846"; g.fillRect(i * 80, 0, 80, 840); }
  g.strokeStyle = "#ffffff"; g.lineWidth = 7; const L = 40, T = 40, W = 1200, H = 760;
  g.strokeRect(L, T, W, H); g.beginPath(); g.moveTo(640, T); g.lineTo(640, T + H); g.stroke();
  g.beginPath(); g.arc(640, 420, 110, 0, Math.PI * 2); g.stroke(); g.fillStyle = "#fff"; g.beginPath(); g.arc(640, 420, 8, 0, Math.PI * 2); g.fill();
  for (const s of [0, 1]) { const x = s ? L + W : L, d = s ? -1 : 1; g.strokeRect(Math.min(x, x + d * 200), 220, 200, 400); g.strokeRect(Math.min(x, x + d * 70), 320, 70, 200);
    g.beginPath(); g.arc(x + d * 140, 420, 7, 0, Math.PI * 2); g.fill(); }
});
const crowdTex = (k: number) => ctex("fifCrowd" + k, 512, 128, (g, r) => {
  g.fillStyle = ["#2a3a6a", "#6a2a2a", "#2a5a3a", "#3a3a4a"][k % 4]; g.fillRect(0, 0, 512, 128);
  const cols = ["#ffffff", "#f2c230", "#d8262e", "#3a6ab8", "#2a9a3a", "#f08a2c", "#f0c8a0", "#8a5a3a", "#111111"];
  for (let j = 0; j < 4; j++) for (let i = 0; i < 40; i++) { const x = i * 12.8 + 6 + (r() - 0.5) * 3, y = 20 + j * 30 + (r() - 0.5) * 4;
    g.fillStyle = cols[Math.floor(r() * cols.length)]; g.fillRect(x - 5, y, 10, 14); g.fillStyle = cols[6 + Math.floor(r() * 2)]; g.beginPath(); g.arc(x, y - 4, 5, 0, Math.PI * 2); g.fill(); }
  t0(g); });
const t0 = (_g: CanvasRenderingContext2D) => {};
const adTex = () => { const t = ctex("fifAds", 1024, 64, (g) => { const cols = ["#d8262e", "#1f6ae0", "#f2c230", "#2a9a3a", "#7a4ab8", "#111111"];
  for (let i = 0; i < 8; i++) { g.fillStyle = cols[i % 6]; g.fillRect(i * 128, 0, 128, 64); g.fillStyle = "#ffffff"; g.font = '900 30px "Inter Display", Inter, sans-serif'; g.textAlign = "center";
    g.fillText(["GOAL!", "PLAY", "QUIRK", "KICK", "SCORE", "PASS", "WIN", "QUIRKERS"][i], i * 128 + 64, 42); } }); t.wrapS = THREE.RepeatWrapping; t.repeat.set(4, 1); return t; };
/** our own made-up game-box covers */
const coverTex = (fc: boolean) => ctex(fc ? "fifCovFC" : "fifCovFIFA", 512, 720, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 720); gr.addColorStop(0, fc ? "#0a3a2a" : "#0a2a5a"); gr.addColorStop(1, fc ? "#14b86a" : "#2a8af0"); g.fillStyle = gr; g.fillRect(0, 0, 512, 720);
  g.fillStyle = "rgba(255,255,255,0.12)"; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(i * 120 - 100, 720); g.lineTo(i * 120 + 60, 0); g.lineTo(i * 120 + 110, 0); g.lineTo(i * 120 - 50, 720); g.fill(); }
  g.fillStyle = "#ffffff"; g.beginPath(); g.arc(256, 470, 120, 0, Math.PI * 2); g.fill(); g.fillStyle = "#111";
  for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; g.beginPath(); g.arc(256 + Math.cos(a) * 80, 470 + Math.sin(a) * 80, 26, 0, Math.PI * 2); g.fill(); }
  g.beginPath(); g.arc(256, 470, 32, 0, Math.PI * 2); g.fill();
  g.textAlign = "center"; g.fillStyle = "#ffffff"; g.font = '900 44px "Inter Display", Inter, sans-serif'; g.fillText("EA SPORTS", 256, 70);
  g.font = fc ? '900 130px "Inter Display", Inter, sans-serif' : '900 190px "Inter Display", Inter, sans-serif';
  g.lineWidth = 14; g.strokeStyle = "#101828"; g.lineJoin = "round"; const tx = fc ? "FC" : "FIFA"; g.strokeText(tx, 256, 270); g.fillText(tx, 256, 270);
  g.fillStyle = "#f2c230"; g.fillRect(40, 640, 432, 40); g.fillStyle = "#101828"; g.font = '900 28px "Inter Display", Inter, sans-serif'; g.fillText(fc ? "THE NEW NAME" : "THE FOOTBALL GAME", 256, 670);
});
const buildBox = (): GameBox => {
  const side = lam("fifBoxSide", () => ({ color: "#101828" })), root = new THREE.Group();
  const mk = (fc: boolean) => { const front = new THREE.MeshLambertMaterial({ map: coverTex(fc), emissive: new THREE.Color("#ffffff"), emissiveMap: coverTex(fc), emissiveIntensity: 0.25 });
    const m = bx([side, side, side, side, front, side], 3.6, 5.0, 0.5, 0, 2.5, 0); root.add(m); return m; };
  const fifa = mk(false), fc = mk(true); fc.visible = false; return { root, fifa, fc };
};

export const buildFif = (root: THREE.Object3D): FifSet => {
  const [X, , Z] = STAD; const b = new Batch();
  const around = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), lam("fifOut", () => ({ color: "#3a9a3a" }))); around.rotation.x = -Math.PI / 2; around.position.set(X, -0.02, Z); around.receiveShadow = true; root.add(around);
  const pitch = new THREE.Mesh(new THREE.PlaneGeometry(PL + 4, PW + 4), lam("fifPitch", () => ({ map: pitchTex() }))); pitch.rotation.x = -Math.PI / 2; pitch.position.set(X, 0, Z); pitch.receiveShadow = true; root.add(pitch);
  // goals
  const white = lam("fifWhite", () => ({ color: "#ffffff" })), net = new THREE.MeshLambertMaterial({ color: "#ffffff", transparent: true, opacity: 0.35, side: THREE.DoubleSide });
  for (const s of [-1, 1]) { const gx = X + s * PL / 2;
    for (const zz of [-3.66, 3.66]) root.add(bx(white, 0.15, 2.44, 0.15, gx, 1.22, Z + zz)); root.add(bx(white, 0.15, 0.15, 7.5, gx, 2.44, Z));
    const back = new THREE.Mesh(new THREE.PlaneGeometry(7.3, 2.4), net); back.position.set(gx + s * 1.8, 1.2, Z); back.rotation.y = Math.PI / 2; root.add(back);
    const top = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 7.3), net); top.rotation.x = -Math.PI / 2; top.position.set(gx + s * 0.9, 2.42, Z); root.add(top); }
  // ad boards
  const ad = lam("fifAd", () => ({ map: adTex(), emissive: new THREE.Color("#222222") }));
  for (const s of [-1, 1]) { root.add(bx(ad, PL + 4, 0.9, 0.2, X, 0.45, Z + s * (PW / 2 + 3))); const e = bx(ad, PW + 6, 0.9, 0.2, X + s * (PL / 2 + 4), 0.45, Z); e.rotation.y = Math.PI / 2; root.add(e); }
  // stands: 6 tiers each side, painted crowd on the riser faces
  const conc = lam("fifConc", () => ({ color: "#b8b8c0" })), roofM = lam("fifRoof", () => ({ color: "#e8e8ee" }));
  const side = (cx: number, cz: number, len: number, rot: number, k: number) => { const g = new THREE.Group(); g.position.set(cx, 0, cz); g.rotation.y = rot; root.add(g);
    const crowd = lam("fifCr" + k, () => ({ map: (() => { const t = crowdTex(k); t.wrapS = THREE.RepeatWrapping; t.repeat.set(len / 12, 1); return t; })() }));
    for (let i = 0; i < 7; i++) { const st = bx([conc, conc, conc, conc, crowd, conc], len, 1.0, 1.4, 0, 0.5 + i * 1.0, i * 1.4); st.scale.y = 1 + i; st.position.y = (1 + i) * 0.5; g.add(st); }
    const roof = bx(roofM, len + 2, 0.4, 12, 0, 13, 6); roof.rotation.x = -0.08; g.add(roof); for (const s of [-1, 1]) g.add(bx(roofM, 0.5, 13, 0.5, s * len / 2, 6.5, 10)); };
  side(X, Z - PW / 2 - 6, PL + 10, Math.PI, 0); side(X, Z + PW / 2 + 6, PL + 10, 0, 1); side(X - PL / 2 - 7, Z, PW + 10, -Math.PI / 2, 2); side(X + PL / 2 + 7, Z, PW + 10, Math.PI / 2, 3);
  // floodlights
  const pole = lam("fifPole", () => ({ color: "#8a8a92" })), lamp = lam("fifLamp", () => ({ color: "#fffbe8", emissive: new THREE.Color("#fff6d0") }));
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const px = X + sx * (PL / 2 + 14), pz = Z + sz * (PW / 2 + 14); const p = cyl(pole, 0.4, 30, 8); p.position.set(px, 15, pz); root.add(p);
    const l = bx(lamp, 5, 3, 0.5, px, 31, pz); l.lookAt(X, 0, Z); root.add(l); }
  // big screen above the far (west) stand
  const scr = bx(lam("fifScr", () => ({ color: "#101018" })), 14, 7.5, 0.6, X - PL / 2 - 12, 17, Z); scr.rotation.y = Math.PI / 2; root.add(scr);
  // corner flags
  const flagM = lam("fifFlag", () => ({ color: "#f2c230" })), flags: THREE.Mesh[] = [];
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const p = cyl(white, 0.04, 1.6, 6); p.position.set(X + sx * PL / 2, 0.8, Z + sz * PW / 2); root.add(p);
    const f = bx(flagM, 0.02, 0.4, 0.55, X + sx * PL / 2, 1.4, Z + sz * PW / 2 + 0.28); root.add(f); flags.push(f); }
  // the office
  const [OX, , OZ] = OFF;
  const wall = lam("fifWall", () => ({ color: "#dfe4ea" })), floor = lam("fifFloor", () => ({ color: "#5a6270" })), desk = lam("fifDesk", () => ({ color: "#3a3f4a" }));
  box(b, OX - 7, -0.1, OZ - 5, OX + 7, 0, OZ + 7, floor); box(b, OX - 7, 0, OZ - 5, OX + 7, 3.4, OZ - 4.8, wall); for (const s of [-1, 1]) box(b, OX + s * 7, 0, OZ - 5, OX + s * 6.8, 3.4, OZ + 7, wall);
  box(b, OX - 7, 3.4, OZ - 5, OX + 7, 3.5, OZ + 7, lam("fifCeil", () => ({ color: "#f4f6f8" })));
  box(b, OX + 1.2, 0.8, OZ - 4.8, OX + 6.4, 3.0, OZ - 4.74, lam("fifWin", () => ({ color: "#bfe0ff", emissive: new THREE.Color("#8ab8e8") })));
  for (let i = 0; i < 5; i++) box(b, OX + 1.2 + i * 1.3, 0.8, OZ - 4.78, OX + 1.28 + i * 1.3, 3.0, OZ - 4.7, desk);
  box(b, OX - 6.4, 0.9, OZ - 4.8, OX - 1.6, 2.9, OZ - 4.72, lam("fifWbF", () => ({ color: "#9aa0a8" }))); box(b, OX - 6.3, 1.0, OZ - 4.72, OX - 1.7, 2.8, OZ - 4.68, lam("fifWb", () => ({ color: "#ffffff" })));
  box(b, OX - 2.2, 0.72, OZ - 2.6, OX + 2.2, 0.8, OZ - 1.2, desk); for (const [x, z] of [[-2.1, -2.5], [2.1, -2.5], [-2.1, -1.3], [2.1, -1.3]]) box(b, OX + x - 0.05, 0, OZ + z - 0.05, OX + x + 0.05, 0.72, OZ + z + 0.05, desk);
  box(b, OX - 0.5, 0.8, OZ - 2.5, OX + 0.5, 1.5, OZ - 2.44, lam("fifMon", () => ({ color: "#111118" })));
  b.build(root);
  for (const [x, z] of [[0, 1.5], [-3, 2.5], [3, 1.0]]) { const l = new THREE.PointLight("#fff2dc", 5, 9); l.position.set(OX + x, 3.0, OZ + z); root.add(l); }
  const gbox = buildBox(); root.add(gbox.root); gbox.root.position.set(X, 0, Z);
  const ballTex = ctex("fifBall", 256, 128, (g) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 128); g.fillStyle = "#111111";
    for (let i = 0; i < 12; i++) { g.beginPath(); g.arc((i % 6) * 44 + 20 + (i > 5 ? 22 : 0), i > 5 ? 90 : 36, 13, 0, Math.PI * 2); g.fill(); } });
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 16), lam("fifBallM", () => ({ map: ballTex }))); ball.castShadow = true; root.add(ball);
  return { gbox, ball, flags, screen: scr };
};
