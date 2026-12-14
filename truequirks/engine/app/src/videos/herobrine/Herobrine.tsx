// Myth #14 "What if Minecraft's scariest mob was never in the game?" (Wed 16 Dec 2026). Built on Roblox2.tsx.
// Set: our own blocky night forest (pixel textures, fog, moon), a clearing at the origin. Spooky, never gory: it ends as "fake".
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { Scene3D } from "../../engine/Scene3D";
import { Ink } from "../../engine/Ink";
import { Toon3D } from "../../engine/Toon3D";
import { Card, canvasTex, txt, rect, INK } from "../../engine/Card";
import { Overlay, Word, Label } from "../../engine/Overlay";
import { Cam, Shot, glide, push, shotAt, V3 } from "../../engine/cam";
import { Look } from "../../engine/toon";
import { QUIRK } from "../../engine/mascot";
import { stamp, burst, coin } from "../fifa/cards";
import raw from "../../../public/herobrine/voice.json";

const words = raw as Word[];
export const HEROBRINE_FRAMES = Math.ceil((words[words.length - 1].e + 0.35) * 30);
const T = HEROBRINE_FRAMES;
const W = (w: string, n = 1) => { let k = 0; for (const x of words) if (x.w.replace(/[^\w']/g, "").toLowerCase() === w && ++k === n) return Math.round(x.s * 30); throw new Error("word not in voice: " + w + " #" + n); };
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
type G = CanvasRenderingContext2D;

// ---- pixel textures (our own), nearest-filtered so they stay blocky
const rnd = (i: number) => { const x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); };
const pix = (key: string, base: string[], top?: string[]) => { const t = canvasTex(key, 16, 16, (g) => {
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const pal = top && y < 3 + (rnd(x * 7) > 0.6 ? 1 : 0) ? top : base; g.fillStyle = pal[Math.floor(rnd(x * 31 + y * 17 + key.length) * pal.length)]; g.fillRect(x, y, 1, 1); } });
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; return t; };
const GREEN = ["#4a9a2a", "#58aa34", "#3e8a24", "#62b23c"], DIRT = ["#8a5a32", "#7a4e2a", "#966640", "#6e4424"];
const LOG = ["#6a4a2a", "#5a3e22", "#7a5632", "#4e3420"], LEAF = ["#2e7a1e", "#3a8a26", "#256a18", "#46962e"];
const mats = () => { const M = (m: THREE.Texture) => new THREE.MeshStandardMaterial({ map: m, roughness: 0.95 });
  const side = M(pix("gside", DIRT, GREEN)), top = M(pix("gtop", GREEN)), dirt = M(pix("dirt", DIRT));
  return { grass: [side, side, top, dirt, side, side], log: M(pix("log", LOG)), leaf: M(pix("leaf", LEAF)) }; };
let MATS: ReturnType<typeof mats> | null = null;
const getMats = () => (MATS ??= mats());

// ---- terrain: a flat clearing at the origin, rolling hills around it, trees
const N = 44;
const hAt = (x: number, z: number) => { const r = Math.hypot(x, z); if (r < 7) return 0; return Math.max(0, Math.floor((r - 7) * 0.18 + Math.sin(x * 0.31) * 1.2 + Math.cos(z * 0.27) * 1.2)); };
const TREES: V3[] = Array.from({ length: 70 }, (_, i) => { const x = Math.round((rnd(i + 1) - 0.5) * N), z = Math.round((rnd(i + 99) - 0.5) * N); return [x, hAt(x, z), z] as V3; })
  .filter(([x, , z]) => Math.hypot(x, z) > 5.5 && !(Math.abs(x) < 2.5 && z > 0));
const Terrain: React.FC = () => { const m = getMats();
  const ref = React.useMemo(() => { const g = new THREE.BoxGeometry(1, 1, 1); const im = new THREE.InstancedMesh(g, m.grass, N * N * 2); const o = new THREE.Object3D(); let k = 0;
    for (let x = -N / 2; x < N / 2; x++) for (let z = -N / 2; z < N / 2; z++) { const h = hAt(x, z); for (const y of [h - 0.5, h - 1.5]) { o.position.set(x, y, z); o.updateMatrix(); im.setMatrixAt(k++, o.matrix); } }
    im.count = k; im.receiveShadow = true; im.castShadow = true; return im; }, [m]);
  const trees = React.useMemo(() => { const g = new THREE.BoxGeometry(1, 1, 1); const logs = new THREE.InstancedMesh(g, m.log, TREES.length * 5), leaves = new THREE.InstancedMesh(g, m.leaf, TREES.length * 22); const o = new THREE.Object3D(); let a = 0, b = 0;
    for (const [x, h, z] of TREES) { const th = 4 + Math.floor(rnd(x * 3 + z) * 2); for (let y = 0; y < th; y++) { o.position.set(x, h + y + 0.5, z); o.updateMatrix(); logs.setMatrixAt(a++, o.matrix); }
      for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) for (let dy = 0; dy < 2; dy++) { o.position.set(x + dx, h + th - 0.5 + dy, z + dz); o.updateMatrix(); leaves.setMatrixAt(b++, o.matrix); }
      for (const [dx, dz] of [[0, 0], [1, 0], [-1, 0], [0, 1]]) { o.position.set(x + dx, h + th + 1.5, z + dz); o.updateMatrix(); leaves.setMatrixAt(b++, o.matrix); } }
    logs.count = a; leaves.count = b; logs.castShadow = leaves.castShadow = true; return [logs, leaves]; }, [m]);
  return <><primitive object={ref} /><primitive object={trees[0]} /><primitive object={trees[1]} /></>; };

// ---- blocky miners (our own): skin head with a pixel face; "white" = the glowing-eyes legend
type Miner = { skin: string; hair: string; shirt: string; pants: string };
const STEVE: Miner = { skin: "#c8946a", hair: "#3a2412", shirt: "#2aa0a8", pants: "#3a3aa8" };
const FRIENDS: Miner[] = [{ skin: "#f0c8a0", hair: "#e8c040", shirt: "#e8423a", pants: "#2a2e3a" }, { skin: "#8a5a3a", hair: "#141218", shirt: "#f2c230", pants: "#36b856" },
  { skin: "#f6d2b0", hair: "#7a3a1a", shirt: "#a05ad8", pants: "#3a3aa8" }, { skin: "#c88a5a", hair: "#2a1a10", shirt: "#36b856", pants: "#5a3a22" }];
const minerFace = (L: Miner, eyes: "normal" | "white" | "shock" | "closed") => { const t = canvasTex("mf" + L.skin + eyes, 8, 8, (g) => {
  g.fillStyle = L.skin; g.fillRect(0, 0, 8, 8); g.fillStyle = L.hair; g.fillRect(0, 0, 8, 2); g.fillRect(0, 2, 1, 1); g.fillRect(7, 2, 1, 1);
  if (eyes === "closed") { g.fillStyle = "#3a2412"; g.fillRect(1, 4, 2, 1); g.fillRect(5, 4, 2, 1); }
  else if (eyes === "white") { g.fillStyle = "#ffffff"; g.fillRect(1, 4, 2, 1); g.fillRect(5, 4, 2, 1); }
  else { g.fillStyle = "#ffffff"; g.fillRect(1, 4, 2, 1); g.fillRect(5, 4, 2, 1); g.fillStyle = "#3a3aa8"; g.fillRect(eyes === "shock" ? 1 : 2, 4, 1, 1); g.fillRect(eyes === "shock" ? 6 : 5, 4, 1, 1); }
  g.fillStyle = "#6a3a2a"; g.fillRect(3, 6, 2, 1); if (eyes === "shock") g.fillRect(3, 7, 2, 1); });
  t.magFilter = THREE.NearestFilter; return t; };
const MinerFig: React.FC<{ L: Miner; at: V3; ry?: number; eyes?: "normal" | "white" | "shock" | "closed"; walk?: number; arm?: number; ghost?: number; torch?: boolean }> =
  ({ L, at, ry = 0, eyes = "normal", walk = 0, arm = 0, ghost = 1, torch = false }) => {
  const sw = Math.sin(walk) * 0.6 * (walk ? 1 : 0), tr = ghost < 1;
  const M = (c: string) => <meshStandardMaterial color={c} roughness={0.8} transparent={tr} opacity={ghost} />;
  return (
    <group position={at} rotation={[0, ry, 0]}>
      <mesh position={[0, 1.75, 0]} castShadow={!tr}><boxGeometry args={[0.5, 0.5, 0.5]} />{M(L.skin)}</mesh>
      <mesh position={[0, 1.75, 0.252]}><planeGeometry args={[0.5, 0.5]} /><meshBasicMaterial map={minerFace(L, eyes)} transparent={tr} opacity={ghost} /></mesh>
      <mesh position={[0, 2.01, 0]}><boxGeometry args={[0.52, 0.04, 0.52]} />{M(L.hair)}</mesh>
      {eyes === "white" && [-0.125, 0.125].map((x) => <mesh key={x} layers={1} position={[x, 1.72, 0.26]}><planeGeometry args={[0.14, 0.07]} /><meshBasicMaterial color="#ffffff" toneMapped={false} transparent opacity={ghost} /></mesh>)}
      <mesh position={[0, 1.12, 0]} castShadow={!tr}><boxGeometry args={[0.5, 0.75, 0.25]} />{M(L.shirt)}</mesh>
      {[-1, 1].map((d) => <group key={d} position={[d * 0.375, 1.45, 0]} rotation={[(d > 0 ? sw : -sw) + (d > 0 ? arm : 0), 0, 0]}>
        <mesh position={[0, -0.32, 0]} castShadow={!tr}><boxGeometry args={[0.25, 0.75, 0.25]} />{M(d > 0 ? L.skin : L.shirt)}</mesh>
        {torch && d > 0 && <><mesh position={[0, -0.75, 0.15]} rotation={[0.6, 0, 0]}><boxGeometry args={[0.07, 0.45, 0.07]} /><meshStandardMaterial color="#7a5632" /></mesh>
          <mesh layers={1} position={[0, -0.6, 0.35]}><boxGeometry args={[0.1, 0.1, 0.1]} /><meshBasicMaterial color="#ffc040" toneMapped={false} /></mesh></>}</group>)}
      {[-1, 1].map((d) => <group key={"l" + d} position={[d * 0.125, 0.75, 0]} rotation={[d > 0 ? -sw : sw, 0, 0]}>
        <mesh position={[0, -0.375, 0]} castShadow={!tr}><boxGeometry args={[0.25, 0.75, 0.25]} />{M(L.pants)}</mesh></group>)}
    </group>);
};

// ---- drawings (our own)
const moon = (g: G) => { g.fillStyle = "#f4f2e0"; g.fillRect(40, 40, 220, 220); g.fillStyle = "#d8d4bc"; for (const [x, y, s] of [[80, 90, 40], [170, 160, 50], [110, 200, 30]]) g.fillRect(x, y, s, s); };
const forum = (g: G) => { g.fillStyle = "#e8ecf4"; g.fillRect(0, 0, 1024, 640); rect(g, 0, 0, 1024, 90, "#3a5a9a", 0); txt(g, "BLOCK FORUM", 512, 48, 54, "#ffffff", 0);
  rect(g, 50, 130, 924, 460, "#ffffff", 6); txt(g, "I SAW HIM IN MY WROLD", 512, 200, 58, "#d8262e", 0); // spot the mistake: WORLD spelt wrong
  txt(g, "white eyes. in the fog.", 512, 300, 50, "#101828", 0); txt(g, "then he was gone.", 512, 380, 50, "#101828", 0);
  txt(g, "has anyone else seen this??", 512, 470, 46, "#5a6070", 0); txt(g, "REPLIES: 9999+", 512, 550, 42, "#2a8a3a", 0); };
const code = (g: G) => { g.fillStyle = "#0c1018"; g.fillRect(0, 0, 1024, 640); const L = ["spawn(ZOMBIE)", "spawn(CREEPER)", "spawn(SKELETON)", "spawn(SPIDER)", "spawn(PIG)"];
  L.forEach((s, i) => txt(g, s, 330, 80 + i * 78, 50, "#3aff6a", 0)); txt(g, "spawn(HEROBRINE)", 360, 480, 50, "#ff5a5a", 0); txt(g, "ERROR: NOT FOUND", 512, 575, 56, "#ff5a5a", 0); };
const notes = (v: string, k: number) => (g: G) => { rect(g, 10, 10, 580, 780, "#fbf6e6", 10); txt(g, "UPDATE NOTES", 300, 80, 56, "#101828", 0); txt(g, "VERSION " + v, 300, 150, 40, "#5a6070", 0);
  ["- Fixed bugs", "- New blocks", "- Faster loading"].forEach((s, i) => txt(g, s, 300, 260 + i * 80, 44, "#101828", 0));
  rect(g, 40, 500 + k * 0, 520, 100, "#ffd23a", 6); txt(g, "- Removed Herobrine", 300, 552, 46, "#d8262e", 0); txt(g, "- More fixes", 300, 680, 44, "#101828", 0); };
const bubble = (s1: string, s2: string) => (g: G) => { g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(400, 170, 380, 150, 0, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.moveTo(250, 300); g.lineTo(200, 390); g.lineTo(330, 310); g.fillStyle = "#ffffff"; g.fill(); g.stroke(); txt(g, s1, 400, 140, 54, "#101828", 0); txt(g, s2, 400, 215, 54, "#d8262e", 0); };
const qmark = (g: G) => { txt(g, "?!", 150, 150, 220, "#ffd23a", 22); };
const lens = (g: G) => { g.lineWidth = 26; g.strokeStyle = INK; g.fillStyle = "rgba(160,220,255,0.45)"; g.beginPath(); g.arc(130, 130, 95, 0, 7); g.fill(); g.stroke(); g.lineWidth = 40; g.strokeStyle = "#7a4a20"; g.beginPath(); g.moveTo(205, 205); g.lineTo(285, 285); g.stroke(); };
const SKY = canvasTex("hbSky", 64, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#0a0e2a"); gr.addColorStop(0.6, "#1e2a5a"); gr.addColorStop(1, "#4a5a8a"); g.fillStyle = gr; g.fillRect(0, 0, 64, 512); });

const Campfire: React.FC<{ at: V3; t: number }> = ({ at, t }) => <group position={at}>
  {[0, 1.57].map((r) => <mesh key={r} position={[0, 0.12, 0]} rotation={[0, r, 0]} castShadow><boxGeometry args={[0.9, 0.2, 0.2]} /><meshStandardMaterial map={getMats().log.map} /></mesh>)}
  {[0, 1, 2].map((i) => <mesh key={i} layers={1} position={[Math.sin(i * 2) * 0.12, 0.45 + Math.sin(t * 0.5 + i) * 0.05, Math.cos(i * 2) * 0.12]}><coneGeometry args={[0.18 - i * 0.03, 0.6 + Math.sin(t * 0.7 + i) * 0.12, 4]} />
    <meshBasicMaterial color={["#ff8a20", "#ffc040", "#ff5a20"][i]} toneMapped={false} /></mesh>)}
  <pointLight position={[0, 1, 0]} intensity={12 + Math.sin(t * 0.9) * 2} distance={10} color="#ff9a40" />
</group>;

// ---- the legend's spot: up the hill, in the fog
const HB: V3 = [0, hAt(0, -16), -16];
const EX = 9, STAMP = 30;
const HOOKCAM = (t: number): Cam => { const a = 0.35 - Math.min(1, t / EX) * 0.35;
  return t < EX ? { pos: [Math.sin(a) * 6, 1.7, 6], look: [Math.sin(a) * 6 - Math.sin(a) * 3, 1.8, 0], fov: 50, roll: 0.03 } : push({ pos: [0, 1.75, -9.5], look: add(HB, [0, 1.72, 0]), fov: 40 }, t, EX, 0.012); };

const PLAN: [number, (t: number, d: number) => Cam, ((t: number, d: number) => Cam)?][] = [
  [0, (t) => HOOKCAM(t)],
  [W("and"), (t) => push({ pos: [0.5, 2.3, 8.8], look: [0, 1.3, 0], fov: 48, roll: 0.04 }, t, 0, 0.005),
    (t) => push({ pos: [-4.5, 1.8, 6.0], look: [0, 1.3, 0], fov: 44, roll: -0.04 }, t, 0, 0.005)],
  [W("you"), (t, d) => glide({ pos: [6, 4, 10], look: [0, 6, -20], fov: 50 }, { pos: [4, 3, 8], look: [0, 4, -20], fov: 48, roll: 0.03 }, t, 0, d)],
  [W("your"), (t, d) => glide({ pos: [-2, 1.7, 5], look: [0, 1.6, -10], fov: 50 }, { pos: [-1, 1.7, 2], look: [0, 1.7, -10], fov: 48, roll: -0.03 }, t, 0, d)],
  [W("something's"), (t) => push({ pos: [1.5, 1.9, 1.2], look: add(HB, [0, 1.2, 0]), fov: 46, roll: 0.02 }, t, 0, 0.004)],
  [W("steve's"), (t) => push({ pos: [0.8, 2.0, -11], look: add(HB, [0, 1.2, 0]), fov: 44, roll: -0.03 }, t, 0, 0.008)],
  [W("white"), (t) => push({ pos: [0, 1.76, -13.4], look: add(HB, [0, 1.74, 0]), fov: 40 }, t, 0, 0.015)],
  [W("herobrine"), (t) => push({ pos: [1.2, 1.4, -12.6], look: add(HB, [0, 1.6, 0]), fov: 46, roll: 0.05 }, t, 0, 0.008)],
  [W("sound"), (t) => push({ pos: [0.6, 1.5, 4.6], look: [0, 1.3, 0.6], fov: 46, roll: 0.04 }, t, 0, 0.006)],
  [W("people"), (t) => push({ pos: [2.4, 1.6, 5.8], look: [0, 1.6, 0], fov: 48, roll: -0.03 }, t, 0, 0.005),
    (t) => push({ pos: [-1.6, 1.8, 3.4], look: [0, 1.8, 0], fov: 44, roll: 0.03 }, t, 0, 0.006)],
  [W("it"), (t) => push({ pos: [0, 1.6, 5.4], look: [0, 1.6, 0], fov: 46, roll: 0.02 }, t, 0, 0.004),
    (t) => push({ pos: [1.2, 1.5, 4.8], look: [0, 1.5, 0], fov: 44, roll: -0.03 }, t, 0, 0.004)],
  [W("players", 2), (t) => { const a = -0.3 + t * 0.012; return { pos: [Math.sin(a) * 9, 3.2, Math.cos(a) * 9], look: [0, 1.0, 0], fov: 52, roll: 0.03 }; }],
  [W("nobody"), (t) => push({ pos: [-1.5, 1.8, 6.5], look: [0, 1.4, 0], fov: 50, roll: -0.03 }, t, 0, 0.005)],
  [W("because"), (t) => push({ pos: [0, 1.6, 5.2], look: [0, 1.6, 0], fov: 46, roll: 0.03 }, t, 0, 0.004)],
  [W("notch"), (t) => push({ pos: [0.5, 1.5, 5.0], look: [0, 1.4, 0], fov: 46, roll: -0.03 }, t, 0, 0.006),
    (t) => push({ pos: [-1.8, 1.6, 4.0], look: [0.3, 1.6, 0], fov: 44, roll: 0.04 }, t, 0, 0.006)],
  [W("but"), (t) => push({ pos: [0.2, 1.5, 4.4], look: [0, 1.3, 0.6], fov: 44, roll: 0.04 }, t, 0, 0.007)],
  [W("mojang"), (t) => push({ pos: [0, 1.6, 5.4], look: [0, 1.6, 0], fov: 46, roll: -0.03 }, t, 0, 0.004),
    (t) => push({ pos: [1.4, 1.5, 4.8], look: [0, 1.5, 0], fov: 44, roll: 0.03 }, t, 0, 0.004)],
  [W("so"), (t) => push({ pos: [0.3, 1.9, 7.2], look: [0, 1.1, 1.0], fov: 56, roll: -0.03 }, t, 0, 0.004),
    (t) => push({ pos: [-2.0, 1.5, 4.6], look: [0, 1.2, 1.0], fov: 50, roll: 0.03 }, t, 0, 0.004)],
  [T - 25, (t, d) => glide({ pos: [-2.0, 1.5, 4.6], look: [0, 1.2, 1.0], fov: 50, roll: 0.03 }, HOOKCAM(0), t, 0, d - 1)],
];
const S = (i: number) => PLAN[i][0];
const alt = (c: Cam, k: number): Cam => { const [lx, ly, lz] = c.look, dx = c.pos[0] - lx, dz = c.pos[2] - lz, r = (k % 2 ? 1 : -1) * 0.6;
  return { ...c, pos: [lx + (dx * Math.cos(r) - dz * Math.sin(r)) * 0.8, ly + (c.pos[1] - ly) * 0.9, lz + (dx * Math.sin(r) + dz * Math.cos(r)) * 0.8], roll: -(c.roll ?? 0), fov: (c.fov ?? 45) - 3 }; };
// a new picture about every second: shots longer than 42 frames get a second angle halfway
export const SHOTS: Shot[] = PLAN.flatMap(([from, cam, second], i) => { const to = PLAN[i + 1]?.[0] ?? T, d = to - from;
  if (i === 0 || i === PLAN.length - 1 || d <= 42) return [{ from, to, cam: (f: number) => cam(f - from, d) }];
  const mid = from + Math.round(d / 2);
  return [{ from, to: mid, cam: (f: number) => cam(f - from, d) }, { from: mid, to, cam: (f: number) => second ? second(f - mid, to - mid) : alt(cam(f - from, d), i) }]; });
const HITS = [EX, STAMP, W("swore"), W("standing"), W("eyes"), W("herobrine"), W("brother"), W("post"), W("nobody"), W("never", 2), W("real"), W("removed")];
const LABELS: Label[] = [
  { at: W("swore"), until: S(2), title: "PLAYERS:", joke: "I SAW HIM!", color: "#e8423a" },
  { at: W("late"), until: S(3), title: "LATE AT NIGHT", joke: "BAD IDEA", color: "#2f3a8a" },
  { at: W("foggy"), until: S(4), title: "FOG", joke: "CAN'T SEE A THING", color: "#5a6070" },
  { at: W("standing"), until: S(5), title: "SOMETHING...", joke: "IS WATCHING", color: "#5a5650" },
  { at: W("eyes"), until: S(7), title: "WHITE EYES", joke: "NOPE NOPE NOPE", color: "#101828" },
  { at: W("herobrine"), until: S(8), title: "HEROBRINE", joke: "THE LEGEND", color: "#d8262e" },
  { at: W("familiar"), until: S(9), title: "SOUND FAMILIAR?", color: "#e8423a" },
  { at: W("brother"), until: S(10), title: "THE RUMOUR:", joke: "NOTCH'S BROTHER?", color: "#a05ad8" },
  { at: W("post"), until: S(11), title: "ONE POST", joke: "THE INTERNET: 👀", color: "#3a5a9a" },
  { at: W("searched"), until: S(12), title: "THE SEARCH", joke: "EVERY. BLOCK.", color: "#f2a020" },
  { at: W("nobody"), until: S(13), title: "FOUND:", joke: "NOTHING", color: "#5a5650" },
  { at: W("coded"), until: S(14), title: "IN THE CODE?", joke: "NOT THERE", color: "#2a8a3a" },
  { at: W("himself"), until: S(15), title: "NOTCH:", joke: "THE CREATOR", color: "#2f7de0" },
  { at: W("twist") - 4, until: S(16), title: "BUT HERE'S THE TWIST", color: "#f2a020" },
  { at: W("removed"), until: S(17), title: "UPDATE NOTES", joke: "STILL JOKING", color: "#36b856" },
  { at: W("honest"), until: T - 25, title: "BE HONEST", joke: "DID YOU LOOK?", color: "#2f7de0" },
];
const dist = (c: Cam) => Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]);
const pop = (f: number, at: number, k = 0.4, n = 5) => 1 + k * Math.max(0, 1 - (f - at) / n);

export const Herobrine: React.FC = () => {
  const f = useCurrentFrame();
  const shot = shotAt(SHOTS, f), cam = shot.cam(f);
  const legend = f < S(1) || (f >= S(4) && f < S(8)) || f >= T - 25; // the figure on the hill
  const eyesOpen = (f >= EX && f < S(1)) || (f >= W("white") && f < S(8));
  const fogFar = f >= T - 25 ? 60 - 26 * ((f - (T - 25)) / 24) : f >= S(3) && f < S(8) ? 26 : f < S(1) ? 34 : 60; // last 25 frames fade back to the frame-0 fog so the loop matches
  const screen = f >= S(10) && f < S(11) ? "forum" : f >= S(13) && f < S(14) ? "code" : f >= S(16) && f < S(17) ? "notes" : null;
  return (
    <AbsoluteFill>
      <Scene3D cam={cam} hits={HITS} bg={SKY} sun={[-20, 30, -30]} exposure={0.95}>
        <fog attach="fog" args={["#2a3560", 6, fogFar]} />
        <Ink focus={dist(cam)} blur={f < S(1) ? 3 : 5} glow={0.6} />
        <ambientLight intensity={0.45} color="#9ab0ff" />
        <directionalLight position={[-20, 30, -30]} intensity={0.8} color="#bcd0ff" />
        <Terrain />
        <Card k="moon" px={[300, 300]} draw={moon} at={[10, 24, -60]} w={7} face="cam" />
        {!((f >= S(10) && f < S(11)) || (f >= S(13) && f < S(15)) || (f >= S(16) && f < S(17))) && <Campfire at={[0, 0, 1.0]} t={f >= T - 25 ? f - (T - 1) : f} />}
        {/* the legend on the hill: eyes snap open (hook), then "NOT REAL" stamps on him */}
        {legend && <MinerFig L={STEVE} at={HB} eyes={eyesOpen ? "white" : "closed"} ghost={eyesOpen ? 1 : 0.85} />}
        {f >= EX && f < S(1) && <Card k={"hb" + Math.round((f - EX) / 2)} px={[500, 500]} draw={burst(Math.min(1, (f - EX) / 14))} at={add(HB, [0, 1.75, 1.2])} w={1.6} face="cam" opacity={0.8} />}
        {f >= STAMP && f < S(1) && <Card k="notreal" px={[600, 250]} draw={stamp("NOT REAL")} at={add(HB, [0, 1.15, 0.45])} w={0.75 * pop(f, STAMP, 0.6)} face="cam" />}
        {/* players swear they saw him: friends around the fire point up the hill */}
        {f >= S(1) && f < S(2) && <>
          {FRIENDS.map((L, i) => <MinerFig key={i} L={L} at={[-2.4 + i * 1.6, 0, 0.2 + (i % 2) * 0.6]} ry={Math.PI + (i - 1.5) * 0.2} eyes="shock" arm={-2.2} />)}
          <Toon3D look={QUIRK} expr="nervous" pose="stand" at={[2.6, 0, 2.2]} seed={11} /></>}
        {/* it's late: a lone player walks with a torch */}
        {f >= S(2) && f < S(4) && <MinerFig L={FRIENDS[0]} at={[0.5, 0, -1 - (f - S(2)) * 0.03]} ry={Math.PI} walk={f * 0.3} torch />}
        {f >= S(4) && f < S(5) && <MinerFig L={FRIENDS[0]} at={[0.4, 0, -2]} ry={Math.PI} eyes="shock" torch />}
        {/* sound familiar: Quirk by the fire */}
        {f >= S(8) && f < S(9) && <Toon3D look={QUIRK} expr="laugh" pose="point" at={[0, 0, 0.4]} seed={11} />}
        {/* the rumour: a ghostly figure + "brother?" */}
        {f >= S(9) && f < S(10) && <>
          <MinerFig L={STEVE} at={[0.2, 0.4 + Math.sin(f * 0.1) * 0.1, -0.5]} eyes="white" ghost={0.55} />
          <Toon3D look={QUIRK} expr="shock" pose="armsUp" at={[-1.6, 0, 1.4]} seed={11} />
          {f >= W("brother") && <Card k="bro" px={[800, 420]} draw={bubble("NOTCH'S", "BROTHER??")} at={[0.2, 3.0, -0.4]} w={2.2 * pop(f, W("brother"), 0.3)} face="cam" />}</>}
        {/* screens float in the clearing: the forum post, the code, the update notes */}
        {screen === "forum" && <Card k="forum" px={[1024, 640]} draw={forum} at={[0, 1.6, 0]} w={2.0 * pop(f, W("post"), 0.1)} face="cam" />}
        {screen === "code" && <Card k="code" px={[1024, 640]} draw={code} at={[0, 1.6, 0]} w={2.0} face="cam" />}
        {screen === "code" && f >= W("never", 2) && <Card k="nocode" px={[600, 250]} draw={stamp("NOT IN CODE")} at={[0, 1.3, 0.3]} w={1.2 * pop(f, W("never", 2), 0.4)} face={[0, 0, -0.15]} />}
        {screen === "notes" && [0, 1, 2].map((k) => <Card key={k} k={"notes" + k} px={[600, 800]} draw={notes(["1.6.6", "1.8", "1.20"][k], k)} at={[-0.65 + k * 0.65, 1.6 - k * 0.05, -0.3 + k * 0.3]} w={0.72 * (f >= S(16) + k * 5 ? 1 : 0.001)} face={[0, 0, (k - 1) * 0.12]} />)}
        {/* the search: players with torches everywhere, a magnifying glass; the coin hides in the grass */}
        {f >= S(11) && f < S(12) && <>
          {Array.from({ length: 8 }, (_, i) => { const a = i * 0.8 + f * 0.01; return <MinerFig key={i} L={i % 2 ? FRIENDS[i % 4] : STEVE} at={[Math.sin(a) * (3 + i % 3), 0, Math.cos(a) * (3 + i % 3)]} ry={a + Math.PI / 2} walk={f * 0.3 + i} torch eyes="normal" />; })}
          <Card k="lens" px={[300, 300]} draw={lens} at={[0, 2.6, 0]} w={1.2} face="cam" />
          <Card k="coin" px={[200, 200]} draw={coin} at={[0.7, 0.16, 1.9]} w={0.3} face="cam" /></>}
        {f >= S(12) && f < S(13) && <><MinerFig L={FRIENDS[1]} at={[0, 0, 0]} ry={0.3} eyes="shock" /><Card k="q12" px={[300, 300]} draw={qmark} at={[0, 2.6, 0]} w={0.7} face="cam" /></>}
        {/* Notch says it himself */}
        {f >= S(14) && f < S(15) && <>
          <Toon3D look={{ shirt: "#2a2a2a", hair: "#5a3a20", beard: "#5a3a20" }} expr={f >= W("real") ? "smug" : "smile"} pose="point" at={[0, 0, 0]} seed={7} />
          {f >= W("i") && <Card k="nq1" px={[800, 420]} draw={bubble("I DON'T HAVE", "A DEAD BROTHER")} at={[0.75, 1.95, 0.4]} w={1.05} face="cam" />}
          {f >= W("real") && <Card k="nq2" px={[600, 250]} draw={stamp("NOT REAL")} at={[0.3, 1.1, 0.5]} w={1.1 * pop(f, W("real"), 0.4)} face={[0, 0, 0.12]} />}</>}
        {f >= S(15) && f < S(16) && <><Toon3D look={QUIRK} expr="grin" pose="point" at={[0, 0, 0.6]} seed={11} /><Card k="tw" px={[300, 300]} draw={qmark} at={[0.7, 2.4, 0.7]} w={0.5} face="cam" /></>}
        {/* ending: Quirk + a player at the campfire */}
        {f >= S(17) && f < T - 25 && <>
          <Toon3D look={QUIRK} expr={f >= W("look") ? "laugh" : "smug"} pose="shrug" at={[-1.2, 0, 1.8]} seed={11} />
          <MinerFig L={FRIENDS[2]} at={[1.2, 0, 1.6]} ry={-0.5} eyes="normal" /></>}
        {/* double payoff: in the last second before the loop, white eyes blink open in the trees behind them... */}
        {f >= T - 55 && f < T - 25 && ((f - (T - 55)) % 14) > 2 && [0, 1].map((i) => <group key={i} position={[1.6 + i * 1.8, 1.6 + i * 0.3, -4 - i * 1.5]}>{[-0.22, 0.22].map((x) => <mesh key={x} layers={1} position={[x, 0, 0]}><planeGeometry args={[0.3, 0.12]} /><meshBasicMaterial color="#ffffff" toneMapped={false} /></mesh>)}</group>)}
      </Scene3D>
      {!getInputProps().clean && <Overlay words={words} labels={LABELS} hook={["WHAT IF", "HEROBRINE", "WAS NEVER REAL?"]} hookUntil={S(1)} series={14}
        cta={{ at: W("searched"), until: S(14), text: "COMMENT: DID YOU BELIEVE IT? 👀" }} highlight={["HEROBRINE", "MINECRAFT'S", "NOTCH", "MOJANG", "EYES", "WHITE", "BROTHER", "NEVER", "REAL", "REMOVED"]} />}
      {!getInputProps().silent && <Audio src={staticFile("herobrine/mix.wav")} />}
    </AbsoluteFill>
  );
};
export const BOOMS = HITS.map((h) => (h / 30).toFixed(2)).join(",");
