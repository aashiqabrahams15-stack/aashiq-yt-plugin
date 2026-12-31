// Myth #17 "What if the Creeper's biggest fear never even touches it?" - stickmen, every beat its own place and action.
// Fact: minecraft.wiki/w/Creeper (flees cats and ocelots within 6 blocks, faster than when chasing; cats do not attack it; no fleeing once detonation has begun unless you leave the blast radius).
// Look = our 22k Creeper hit: blocky Creeper, blocky cat, pixel world (blocky.tsx); people stay stickmen.
import React from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { Scene3D } from "../../engine/Scene3D";
import { Ink } from "../../engine/Ink";
import { Toon3D } from "../../engine/Toon3D";
import { Card, canvasTex, txt, rect, INK } from "../../engine/Card";
import { Overlay, Word, Label } from "../../engine/Overlay";
import { Cam, push, V3 } from "../../engine/cam";
import { Look } from "../../engine/toon";
import { QUIRK } from "../../engine/mascot";
import { Box } from "../fifa/world";
import { Fizzbo, Cat as Kitty, PixelGround, BlockTree, BlockHouse, Block, Clouds } from "./blocky";
import raw from "../../../public/cat/voice.json";

const words = raw as Word[];
export const CAT_FRAMES = Math.ceil((words[words.length - 1].e + 0.3) * 30);
const T = CAT_FRAMES, LOOP = T - 22, HIT = 9;
const W = (w: string, n = 1) => { let k = 0; for (const x of words) if (x.w.replace(/[^\w']/g, "").toLowerCase() === w && ++k === n) return Math.round(x.s * 30); throw new Error("word not in voice: " + w + " #" + n); };
type G = CanvasRenderingContext2D;
export type D = (g: G) => void;

// ---- drawings
export const rays = (a: string, b: string): D => (g) => { g.fillStyle = a; g.fillRect(0, 0, 1024, 1024); g.fillStyle = b; for (let i = 0; i < 16; i++) { const u = i / 8 * Math.PI; g.beginPath(); g.moveTo(512, 512); g.lineTo(512 + Math.cos(u) * 900, 512 + Math.sin(u) * 900); g.lineTo(512 + Math.cos(u + 0.2) * 900, 512 + Math.sin(u + 0.2) * 900); g.fill(); } };
export const star = (a: string, b: string, n = 14): D => (g) => { for (const [k, c] of [[1, a], [0.62, b], [0.3, "#ffffff"]] as [number, string][]) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const u = i / n * Math.PI, r = (i % 2 ? 150 : 240) * k; g.lineTo(250 + Math.cos(u) * r, 250 + Math.sin(u) * r); } g.closePath(); g.fillStyle = c; g.fill(); if (k === 1) { g.lineWidth = 10; g.lineJoin = "round"; g.strokeStyle = INK; g.stroke(); } } };
export const plate = (s: string, c: string, px: number, ink = "#ffffff"): D => (g) => { rect(g, 10, 10, 780, 230, c, 18); txt(g, s, 400, 130, px, ink, ink === "#ffffff" ? 16 : 0); };
export const plain = (s: string, c: string, px: number): D => (g) => txt(g, s, 200, 200, px, c, 26);
export const puff: D = (g) => { for (const [x, y, r] of [[90, 120, 70], [180, 90, 80], [250, 130, 62]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = "#fff4e0"; g.fill(); } };
export const coinT: D = (g) => { g.beginPath(); g.arc(100, 100, 90, 0, 7); g.fillStyle = "#ffd23a"; g.fill(); g.lineWidth = 12; g.strokeStyle = "#8a5a10"; g.stroke(); txt(g, "TQ", 100, 106, 80, "#ffffff", 10, "#8a5a10"); };
const stop: D = (g) => { rect(g, 236, 380, 30, 420, "#cfd4dc", 10); g.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; g.lineTo(250 + Math.cos(a) * 230, 240 + Math.sin(a) * 230); } g.closePath(); g.fillStyle = "#e52521"; g.fill(); g.lineWidth = 18; g.strokeStyle = "#ffffff"; g.stroke(); txt(g, "STOP", 250, 248, 138, "#ffffff", 0); };
const catShadow: D = (g) => { g.fillStyle = "#140a38"; g.beginPath(); g.ellipse(400, 420, 270, 230, 0, 0, 7); g.fill(); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(400 + s * 70, 230); g.lineTo(400 + s * 230, 40); g.lineTo(400 + s * 262, 380); g.fill(); } g.beginPath(); g.ellipse(400, 820, 330, 300, 0, 0, 7); g.fill(); g.fillStyle = "#ffe81a"; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(400 + s * 105, 410, 52, 34, s * 0.25, 0, 7); g.fill(); } };
export const city: D = (g) => { const s = g.createLinearGradient(0, 0, 0, 900); s.addColorStop(0, "#ff5a8a"); s.addColorStop(1, "#ffd88a"); g.fillStyle = s; g.fillRect(0, 0, 1200, 900); const C = ["#5a3a8a", "#7a4aa8", "#4a2a7a"]; for (let i = 0; i < 9; i++) { const h = 330 + (i * 97) % 340; rect(g, i * 140 - 20, 900 - h, 150, h, C[i % 3], 8); g.fillStyle = "#ffe88a"; for (let y = 0; y < h / 60 - 1; y++) for (let x = 0; x < 3; x++) if ((x + y * 3 + i) % 4) g.fillRect(i * 140 + 2 + x * 42, 924 - h + y * 60, 24, 32); } };
const gauge: D = (g) => { g.beginPath(); g.arc(300, 300, 270, Math.PI, 0); g.closePath(); g.fillStyle = "#101a3a"; g.fill(); g.lineWidth = 20; g.strokeStyle = "#ffffff"; g.stroke(); ["#2ab84a", "#ffd23a", "#ff8a1e", "#ff2a3a"].forEach((c, i) => { g.beginPath(); g.arc(300, 300, 205, Math.PI + i * Math.PI / 4, Math.PI + (i + 1) * Math.PI / 4); g.lineWidth = 62; g.strokeStyle = c; g.stroke(); }); };
const needle: D = (g) => { g.beginPath(); g.moveTo(200, 8); g.lineTo(216, 200); g.lineTo(184, 200); g.closePath(); g.fillStyle = "#ffffff"; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); };
const score: D = (g) => { rect(g, 10, 10, 1080, 580, "#101a3a", 22); txt(g, "CATS ATTACKING IT", 550, 110, 88, "#ffffff", 0); g.fillStyle = "#000000"; g.fillRect(330, 190, 440, 360); txt(g, "0", 550, 385, 330, "#ff3a3a", 0); };
export const crowd: D = (g) => { g.fillStyle = "#3a2a7a"; g.fillRect(0, 0, 1200, 500); const C = ["#ff6f59", "#ffd23a", "#2fc4b2", "#ffffff", "#ff7ab8"]; for (let y = 0; y < 9; y++) for (let x = 0; x < 26; x++) { g.beginPath(); g.arc(x * 48 + (y % 2) * 24, 30 + y * 56, 19, 0, 7); g.fillStyle = C[(x * 7 + y * 3) % 5]; g.fill(); } };
const mat: D = (g) => { rect(g, 10, 10, 580, 230, "#c8743a", 18); txt(g, "WELCOEM", 300, 130, 104, "#fff4c0", 12); }; // spot the mistake
const badge: D = (g) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 45 : 92; g.lineTo(100 + Math.cos(a) * r, 100 + Math.sin(a) * r); } g.closePath(); g.fillStyle = "#ffd23a"; g.fill(); g.lineWidth = 11; g.lineJoin = "round"; g.strokeStyle = INK; g.stroke(); };
const blade: D = (g) => { g.beginPath(); g.moveTo(100, 10); g.quadraticCurveTo(170, 120, 140, 560); g.lineTo(60, 560); g.quadraticCurveTo(30, 120, 100, 10); g.closePath(); g.fillStyle = "#dff0ff"; g.fill(); g.lineWidth = 12; g.lineJoin = "round"; g.strokeStyle = INK; g.stroke(); rect(g, 12, 560, 176, 46, "#ffd23a", 11); rect(g, 74, 606, 52, 130, "#8a5ae0", 11); g.beginPath(); g.arc(100, 755, 32, 0, 7); g.fillStyle = "#ff6f59"; g.fill(); g.stroke(); };
export const sun: D = (g) => { g.beginPath(); g.arc(150, 150, 130, 0, 7); g.fillStyle = "#ffe81a"; g.fill(); };

export const arrow: D = (g) => { g.beginPath(); for (const [x, y] of [[70, 12], [130, 12], [130, 130], [186, 130], [100, 246], [14, 130], [70, 130]]) g.lineTo(x, y); g.closePath(); g.fillStyle = "#ffe81a"; g.fill(); g.lineWidth = 14; g.lineJoin = "round"; g.strokeStyle = INK; g.stroke(); };

// ---- set pieces
export const C: React.FC<{ k: string; px: [number, number]; d: D; at: V3; w: number; r?: number; full?: boolean }> = ({ k, px, d, at, w, r, full }) => <Card k={k} px={px} draw={d} at={at} w={w} face={r !== undefined ? [0, 0, r] : full ? "full" : "cam"} />;
export const Back: React.FC<{ k: string; d: D; w?: number; px?: [number, number]; y?: number; z?: number; r?: number }> = ({ k, d, w = 20, px = [1024, 1024], y = 1.4, z = -4, r = 0 }) => <Card k={k} px={px} draw={d} at={[0, y, z]} w={w} face={[0, 0, r]} />;
// bigger, wider worlds (owner rule 23 Dec 2026): distant hills outside, a window + picture + wallpaper inside. flat / bare = leave them out
const hills = (c: string): D => (g) => { for (const [k, y] of [[0, 90], [1, 150]] as [number, number][]) { g.beginPath(); g.moveTo(0, 300); for (let x = 0; x <= 2400; x += 40) g.lineTo(x, y - Math.sin(x / (k ? 190 : 260) + k * 2) * 55 - Math.sin(x / 97 + k) * 18); g.lineTo(2400, 300); g.closePath(); g.fillStyle = c; g.fill(); g.fillStyle = k ? "rgba(255,255,255,0.14)" : "rgba(30,20,90,0.2)"; g.fill(); }
  for (let i = 0; i < 15; i++) { const x = 60 + i * 163 + (i % 3) * 40, y = 175 + (i % 4) * 14, r = 26 + (i % 3) * 7; g.fillStyle = "#7a4a30"; g.fillRect(x - 5, y, 10, 40); g.beginPath(); g.arc(x, y - 12, r, 0, 7); g.fillStyle = c; g.fill(); g.fillStyle = "rgba(20,30,60,0.32)"; g.fill(); } };
const windowD: D = (g) => { rect(g, 14, 14, 472, 572, "#8ad8ff", 26); g.save(); g.beginPath(); g.rect(27, 27, 446, 546); g.clip(); g.fillStyle = "#ffffff"; for (const [x, y, r] of [[130, 170, 44], [185, 150, 56], [240, 172, 42]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.beginPath(); g.arc(150, 700, 280, 0, 7); g.fillStyle = "#6ad05a"; g.fill(); g.beginPath(); g.arc(420, 720, 250, 0, 7); g.fillStyle = "#4ab84a"; g.fill(); g.restore(); g.fillStyle = "#fff4e0"; g.fillRect(238, 20, 24, 560); g.fillRect(20, 288, 460, 24); g.lineWidth = 26; g.strokeStyle = "#fff4e0"; g.strokeRect(24, 24, 452, 552); g.lineWidth = 9; g.strokeStyle = INK; g.strokeRect(8, 8, 484, 584); };
const picture: D = (g) => { rect(g, 14, 14, 372, 372, "#8a5ae0", 22); g.fillStyle = "#fff0b8"; g.fillRect(50, 50, 300, 300); g.beginPath(); g.moveTo(60, 340); g.lineTo(160, 170); g.lineTo(225, 270); g.lineTo(270, 215); g.lineTo(340, 340); g.closePath(); g.fillStyle = "#2fc4b2"; g.fill(); g.beginPath(); g.arc(275, 125, 34, 0, 7); g.fillStyle = "#ff8a3a"; g.fill(); };
const paper: D = (g) => { g.fillStyle = "rgba(255,255,255,0.13)"; for (let x = 0; x < 2400; x += 160) g.fillRect(x, 0, 80, 1100); };
export const Ground: React.FC<{ c: string; flat?: boolean }> = ({ c, flat }) => <><Box p={[0, -0.5, 0]} s={[60, 1, 40]} c={c} />{!flat && <Card k={"hills" + c} px={[2400, 300]} draw={hills(c)} at={[0, 0.86, -3.6]} w={15} face={[0, 0, 0]} />}</>;
export const Room: React.FC<{ wall: string; floor: string; z?: number; bare?: boolean }> = ({ wall, floor, z = -3, bare }) => <><Box p={[0, -0.5, 0]} s={[30, 1, 24]} c={floor} /><Box p={[0, 4.5, z]} s={[30, 11, 0.3]} c={wall} /><Box p={[0, 0.12, z + 0.2]} s={[30, 0.24, 0.1]} c="#fff4e0" />
  <Card k="paper" px={[2400, 1100]} draw={paper} at={[0, 5, z + 0.16]} w={22} face={[0, 0, 0]} />{!bare && <><Card k="window" px={[500, 600]} draw={windowD} at={[-1.5, 2.95, z + 0.22]} w={1.35} face={[0, 0, 0]} /><Card k="picture" px={[400, 400]} draw={picture} at={[1.75, 3.0, z + 0.22]} w={0.95} face={[0, 0, 0.04]} /></>}</>;
export const Ball: React.FC<{ p: V3; r: number; c: string; glow?: string }> = ({ p, r, c, glow }) => <mesh position={p} castShadow><sphereGeometry args={[r, 22, 16]} /><meshStandardMaterial color={c} emissive={glow ?? "#000000"} /></mesh>;
export const Cone: React.FC<{ p: V3; r: number; h: number; c: string; n?: number; ry?: number }> = ({ p, r, h, c, n = 20, ry = 0 }) => <mesh position={p} rotation={[0, ry, 0]} castShadow><coneGeometry args={[r, h, n]} /><meshStandardMaterial color={c} /></mesh>;
const Tree: React.FC<{ x: number; z: number; c?: string; s?: number }> = ({ x, z, s = 1 }) => <BlockTree x={x} z={z} s={s} />;
const House: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => <BlockHouse at={at} s={s} />;
export const Bits: React.FC<{ f: number; at: V3; n?: number; cs?: string[] }> = ({ f, at, n = 24, cs = ["#c89a5a", "#6a4a2a", "#8a8a92", "#5cc03a"] }) => f < 0 || f > 45 ? null : <>{Array.from({ length: n }, (_, i) => { const a = i * 2.39, v = 0.05 + (i % 4) * 0.022; return <mesh key={i} position={[at[0] + Math.cos(a) * v * f, Math.max(0.1, at[1] + f * (0.07 + (i % 3) * 0.05) - f * f * 0.006), at[2] + Math.sin(a) * v * f]} rotation={[f * 0.3 + i, f * 0.2, i]}><boxGeometry args={[0.24, 0.16, 0.2]} /><meshStandardMaterial color={cs[i % cs.length]} /></mesh>; })}</>;
export const Dust: React.FC<{ t: number; x: number; dir: number }> = ({ t, x, dir }) => <>{[0, 1, 2, 3].map((i) => { const u = ((t * 0.09 + i * 0.25) % 1); return <C key={i} k="puff" px={[320, 220]} d={puff} at={[x + dir * u * 1.4, 0.15 + u * 0.35, -0.1]} w={0.3 + u * 0.55} />; })}</>;
export const pop = (t: number, k = 0.5, n = 6) => t < 0 ? 0 : 1 + k * Math.max(0, 1 - t / n);
export const rise = (t: number, n = 6) => { const u = Math.max(0, Math.min(1, t / n)); return 1 - (1 - u) * (1 - u); };
export const YOU: Look = { shirt: "#f08a2c", hair: "#141218" };
export const FANS: Look[] = [{ shirt: "#2ab84a", hair: "#7a4a20" }, { shirt: "#a05ad8", hair: "#3a2a20" }, { shirt: "#f2c230", hair: "#c8862a" }];
export const You: React.FC<{ at: V3; e?: React.ComponentProps<typeof Toon3D>["expr"]; p?: React.ComponentProps<typeof Toon3D>["pose"]; h?: number; ph?: number }> = ({ at, e = "smile", p = "stand", h = 1.6, ph = 0 }) => <Toon3D look={YOU} expr={e} pose={p} at={at} height={h} phase={ph} seed={2} />;
export const Q: React.FC<{ at: V3; e?: React.ComponentProps<typeof Toon3D>["expr"]; p?: React.ComponentProps<typeof Toon3D>["pose"]; h?: number }> = ({ at, e = "neutral", p = "stand", h = 1.2 }) => <Toon3D look={QUIRK} expr={e} pose={p} at={at} height={h} seed={11} />;

export const cam = (pos: V3, look: V3, roll = 0, rate = 0.006, fov = 46) => (t: number): Cam => push({ pos, look, fov, roll }, t, 0, rate);
export const Meadow: React.FC<{ t: number }> = ({ t }) => <><PixelGround /><Clouds t={t} />{Array.from({ length: 22 }, (_, i) => { const x = (i % 11) * 1.6 - 8, h = 1 + ((i * 7) % 3) + (i > 10 ? 1 : 0); return <Block key={i} p={[x, h / 2, -9 - Math.floor(i / 11) * 1.6]} s={[1.6, h, 1.6]} />; })}
  <House at={[-1.5, 0, -3.4]} s={0.95} /><Tree x={2.2} z={-3.6} /><Tree x={-4} z={-5} /><Tree x={4.2} z={-6} />{Array.from({ length: 9 }, (_, i) => <Block key={"f" + i} p={[((i * 37) % 60) / 10 - 3, 0.12, -((i * 23) % 30) / 12 - 0.4]} s={[0.1, 0.24, 0.1]} t="leaf" />)}</>;
// the hook: the monster stomps in, sees the cat at HIT and shoots into the air
const Hook: React.FC<{ t: number }> = ({ t }) => { const u = t - HIT, up = u < 0 ? 0 : 0.55 * Math.max(0, 1 - ((u - 9) / 9) ** 2); return <><Meadow t={t} />
  <Fizzbo at={[0.32 + Math.max(0, u) * 0.008, up, 0]} pose={u < 0 ? "stand" : "scared"} expr={u < 0 ? "angry" : "scared"} height={2.1} phase={t * 0.06} />
  {u >= 0 && u < 16 && <C k="bang" px={[400, 400]} d={plain("!", "#ff2a3a", 330)} at={[-0.72, 2.45, 0.3]} w={1.1 * pop(u, 0.7)} />}<Kitty at={[-0.72, 0, 0.9]} mood="smug" height={0.72} phase={t * 0.03} /></>; };
const HOOKCAM = cam([0.1, 1.25, 5.9], [0, 1.45, 0], 0.03, 0.004);

export type Beat = [number, string, (t: number, d: number) => Cam, (t: number, d: number) => React.ReactNode];
const SKYC = "#5cc0ff";
const BEATS: Beat[] = [
  [0, SKYC, HOOKCAM, (t) => <Hook t={t} />],
  // bedroom, a cat shadow on the wall
  [W("biggest"), "#241a5a", cam([-0.5, 1.5, 5.3], [0, 1.45, 0], -0.04), (t) => <><Room wall="#5a48b8" floor="#3a2a7a" /><C k="shad" px={[800, 1100]} d={catShadow} at={[0.35, 1.95 + rise(t, 12) * 0.35, -2.7]} w={2.7} r={0} />
    <Fizzbo at={[-0.35, 0.45, 0]} pose="scared" expr="scared" height={1.25} tilt={Math.sin(t * 1.6) * 0.03} /><Box p={[-0.3, 0.45, 0.5]} s={[2.3, 0.6, 0.6]} c="#ff7ab8" /><Box p={[-0.3, 0.78, 0.5]} s={[2.32, 0.1, 0.62]} c="#ffffff" /><Box p={[-1.5, 0.8, 0]} s={[0.14, 1.6, 1.3]} c="#8a5a3a" /><Box p={[0.9, 0.55, 0]} s={[0.14, 1.1, 1.3]} c="#8a5a3a" /></>],
  // boxing ring: the cat just sleeps
  [W("never"), "#c8203a", cam([0.5, 1.3, 5.4], [0, 0.45, 0], 0.05), (t) => <><Back k="crowd" d={crowd} px={[1200, 500]} w={14} y={2.6} /><Box p={[0, -0.1, 0]} s={[5, 0.5, 3.4]} c="#f4f0ff" />{[0.75, 1.15, 1.55].map((y, i) => <Box key={y} p={[0, y, -1.5]} s={[5, 0.06, 0.06]} c={["#ff2a3a", "#ffffff", "#2f7de0"][i]} />)}{[-1.75, 1.75].map((x) => <Box key={x} p={[x, 0.95, -1.5]} s={[0.16, 1.8, 0.16]} c="#ffd23a" />)}
    <Kitty at={[-0.85, 0.15, 0.4]} mood="sleep" height={0.75} phase={t * 0.02} /><Fizzbo at={[0.7, 0.15, -0.3]} pose="scared" expr="scared" height={1.6} tilt={Math.sin(t * 1.5) * 0.03} /><C k="zz" px={[400, 400]} d={plain("Z", "#7fd4ff", 200)} at={[-0.55, 1.15 + (t % 24) * 0.02, 0.5]} w={0.65} /></>],
  // night woods: sneaking up
  [W("it", 2), "#141a4a", cam([-0.7, 1.4, 5.6], [0, 1.25, 0], 0.03), (t, d) => <><PixelGround kind="night" /><C k="moon" px={[300, 300]} d={sun} at={[1.3, 3.4, -6]} w={1.5} />{[[-2, -1.5], [2, -1.8], [-0.6, -3], [1, -3.4], [-3, -3]].map(([x, z], i) => <Tree key={i} x={x} z={z} c="#2a7a8a" s={1.2} />)}
    <You at={[0.75, 0, 0.3]} e="happy" p="hold" h={1.6} /><Box p={[0.75, 0.14, 0.75]} s={[0.6, 0.12, 0.12]} c="#8a5a3a" /><Ball p={[0.75, 0.3, 0.75]} r={0.14} c="#ff8a1e" glow="#ff6a10" /><pointLight position={[0.75, 0.7, 1.2]} intensity={7} distance={5} color="#ffb060" /><Fizzbo at={[-0.95 + t / d * 0.55, 0, -0.2]} pose="sneak" expr="sly" height={1.45} phase={t * 0.06} flip /></>],
  // the hiss close-up
  [W("hiss"), "#e8303a", cam([0.2, 1.3, 4.3], [0, 1.35, 0], -0.07, 0.016), (t) => <><Back k="rh" d={rays("#ff3a3a", "#ff8a3a")} r={t * 0.03} /><Fizzbo at={[Math.sin(t * 2.4) * 0.04, -0.35, 0]} pose="stand" expr="angry" height={2.45 + t * 0.012} lit={Math.floor(t / 3) % 2 === 0} phase={t * 0.1} /></>],
  // boom
  [W("boom"), "#ffb01e", cam([0, 1.5, 5.6], [0, 1.5, 0], 0.06, 0.012), (t) => <><PixelGround /><House at={[0, 0, -2.2]} s={t < 3 ? 1.2 : 0.001} /><C k="st1" px={[500, 500]} d={star("#ff8a1e", "#ffe81a")} at={[0, 1.6, -0.6]} w={2 + rise(t, 9) * 3.2} r={t * 0.03} /><Bits f={t} at={[0, 1.2, 0.4]} n={36} /><You at={[0.65, 0.4 + t * 0.09, 0.9]} e="shock" p="armsUp" h={1.15} /></>],
  // the ruin
  [W("there"), "#8ab0c8", cam([0.8, 1.5, 5.4], [0, 1.15, 0], -0.03), (t) => <><PixelGround /><mesh position={[0, 0.02, -0.6]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1.9, 32]} /><meshStandardMaterial color="#3a3040" /></mesh><Box p={[-0.7, 0.75, -0.8]} s={[0.75, 1.5, 0.12]} c="#2f7de0" /><Ball p={[-0.45, 0.75, -0.7]} r={0.06} c="#ffd23a" />{Array.from({ length: 16 }, (_, i) => <Box key={i} p={[((i * 37) % 34) / 10 - 1.7, 0.1, -((i * 17) % 20) / 10]} s={[0.35, 0.2, 0.28]} c={["#c89a5a", "#6a4a2a", "#8a8a92"][i % 3]} />)}
    <You at={[0.45, 0, 0.2]} e="sad" p="shrug" h={1.65} />{[-1.1, 0.1, 1.2].map((x, i) => <C key={i} k="puff" px={[320, 220]} d={puff} at={[x, 1.6 + ((t * 0.03 + i * 0.4) % 1.4), -1.5]} w={0.9} />)}</>],
  // armoury: you don't need a sword
  [W("but"), "#5a2a1a", cam([0.5, 1.5, 5.2], [0, 1.35, 0], -0.05), (t) => <><Room wall="#a85a3a" floor="#6a3a2a" />{[-1.4, -0.9, 1.3].map((x, i) => <C key={x} k="blade" px={[200, 800]} d={blade} at={[x, 1.9, -2.6]} w={0.32} r={0.2 - i * 0.2} />)}<C k="blade" px={[200, 800]} d={blade} at={[0.55, 1.5, 0.3]} w={0.62} r={-0.35 + Math.sin(t * 0.5) * 0.12} /><You at={[-0.25, 0, 0]} e="nervous" p="hold" h={1.6} /><Ball p={[1.5, 0.45, -1]} r={0.45} c="#ff8a1e" glow="#c04a00" /></>],
  // pet shop: one tiny cat
  [W("one"), "#ff9ac0", cam([-0.4, 1.5, 5.0], [0, 1.4, 0], 0.05), (t) => <><Room wall="#ff8ab8" floor="#fff0d8" /><C k="shop" px={[800, 250]} d={plate("PET SHOP", "#8a5ae0", 140)} at={[0, 2.35, -2.5]} w={2.2} />{[-1.4, 1.4].map((x) => <group key={x}><Box p={[x, 1.6, -2.4]} s={[1.0, 0.1, 0.5]} c="#8a5a3a" />{[0, 1, 2].map((i) => <Ball key={i} p={[x - 0.3 + i * 0.3, 1.82, -2.3]} r={0.14} c={["#ffd23a", "#2fc4b2", "#ff6f59"][i]} />)}</group>)}
    <Q at={[-0.65, 0, 0]} e="happy" p="point" h={1.65} /><Box p={[0.6, 0.45, 0.2]} s={[0.8, 0.9, 0.7]} c="#2fc4b2" /><Kitty at={[0.6, 0.9, 0.4]} height={0.75 * pop(t, 0.5)} phase={t * 0.05} /><C k="arrow" px={[200, 260]} d={arrow} at={[0.6, 2.0 + Math.sin(t * 0.5) * 0.06, 0.6]} w={0.36} r={0} /></>],
  // picnic: the cat next to you
  [W("within"), "#ffd23a", cam([0.5, 1.5, 5.4], [0, 1.25, 0], -0.04), (t) => <><Back k="rn" d={rays("#ffd84a", "#ffe98a")} r={t * 0.01} /><Ground c="#ff9a4a" /><Box p={[0, 0.03, 0.2]} s={[2.6, 0.06, 1.8]} c="#e8423a" /><Box p={[0, 0.05, 0.2]} s={[1.8, 0.06, 1.2]} c="#ffffff" /><You at={[-0.4, 0.05, 0]} e="grin" p="stand" h={1.7} /><Block p={[0.6, 0.4, 0.4]} s={[0.75, 0.7, 0.6]} t="plank" /><Kitty at={[0.6, 0.75, 0.4]} mood="smug" height={0.85} phase={t * 0.05} /><C k="tape" px={[800, 250]} d={plate("6 BLOCKS", "#2ab84a", 140)} at={[0.15, 2.2, -0.4]} w={1.5 * pop(t, 0.3)} /><Cone p={[-1.4, 1.1, -1]} r={1.1} h={0.6} c="#2f7de0" n={12} /><Box p={[-1.4, 0.5, -1]} s={[0.08, 1.4, 0.08]} c="#ffffff" /></>],
  // desert: it runs away
  [W("runs"), "#ff9a4a", cam([-0.3, 1.2, 5.5], [0, 1.25, 0], 0.06), (t, d) => <><PixelGround kind="sand" />{[[-4, -8, 3], [3, -9, 4], [7, -7, 2.6]].map(([x, z, r], i) => <Cone key={i} p={[x - t * 0.05, r * 0.4, z]} r={r} h={r * 1.1} c="#e88a4a" n={7} />)}{[0, 1, 2, 3].map((i) => <group key={i} position={[((i * 1.7 - t * 0.16) % 6.8 + 6.8) % 6.8 - 3.4, 0, -1.8]}><Box p={[0, 0.7, 0]} s={[0.25, 1.4, 0.25]} c="#2aa87a" /><Box p={[0.3, 0.8, 0]} s={[0.4, 0.18, 0.2]} c="#2aa87a" /></group>)}<Fizzbo at={[-0.5 + t / d * 0.8, Math.abs(Math.sin(t * 0.7)) * 0.16, 0]} pose="run" expr="scared" height={1.85} phase={t * 0.13} tilt={-0.1} flip /><Dust t={t} x={-0.8} dir={-1} /></>],
  // race track with a speed dial
  [W("faster"), "#2f7de0", cam([0.4, 1.6, 5.6], [0, 1.55, 0], -0.05), (t) => <><Back k="crowd" d={crowd} px={[1200, 500]} w={14} y={3.2} /><Ground c="#d8523a" />{[-1.1, 0, 1.1].map((z) => <Box key={z} p={[0, 0.01, z]} s={[20, 0.03, 0.07]} c="#ffffff" />)}<C k="gauge" px={[600, 320]} d={gauge} at={[0, 2.55, -0.8]} w={2.3} r={0} /><C k="needle" px={[400, 400]} d={needle} at={[0, 2.03, -0.7]} w={1.5} r={1.3 - rise(t, 14) * 2.5 + Math.sin(t * 2) * 0.04} /><Fizzbo at={[0, Math.abs(Math.sin(t * 0.8)) * 0.14, 0.4]} pose="run" expr="scared" height={1.45} phase={t * 0.16} flip /><Dust t={t} x={-0.4} dir={-1} /></>],
  // flashback: how it chased you
  [W("ever"), "#8a6a4a", cam([-0.5, 1.1, 5.8], [0, 0.85, 0], 0.03), (t) => <><Room wall="#c8a06a" floor="#8a6038" /><C k="before" px={[800, 250]} d={plate("BEFORE", "#6a4422", 150)} at={[0, 2.15, -2.6]} w={1.8} /><You at={[0.75, 0, 0]} e="shock" p="walk" h={1.55} ph={t * 0.06} /><Fizzbo at={[-0.75, 0, 0]} pose="sneak" expr="angry" height={1.45} phase={t * 0.05} flip />{[-1.7, 1.7].map((x) => <Box key={x} p={[x, 1.6, -2.7]} s={[0.7, 1, 0.1]} c="#fff0d8" />)}</>],
  // interrogation room
  [W("so"), "#10202a", cam([0.5, 1.5, 5.0], [0, 1.3, 0], -0.04, 0.003), (t) => <><Room wall="#2a5a6a" floor="#1a3a48" /><Box p={[0, 0.55, 0.3]} s={[1.9, 0.12, 0.9]} c="#a86a3a" /><Box p={[-0.8, 0.25, 0.3]} s={[0.1, 0.5, 0.1]} c="#6a4022" /><Box p={[0.8, 0.25, 0.3]} s={[0.1, 0.5, 0.1]} c="#6a4022" /><Kitty at={[0.35, 0.62, 0.4]} height={0.85} phase={t * 0.03} /><Q at={[-0.75, 0, -0.4]} e="angry" p="point" h={1.75} /><Cone p={[0.35 + Math.sin(t * 0.1) * 0.12, 2.65, 0.2]} r={0.4} h={0.35} c="#ffd23a" /><pointLight position={[0.35, 2.3, 0.7]} intensity={14} distance={6} color="#ffe0a0" /><C k="coinTQ" px={[200, 200]} d={coinT} at={[0.45, 0.2, 0.6]} w={0.3} /></>],
  // up in the clouds: nothing at all
  [W("nothing"), "#7a8aff", cam([-0.3, 1.5, 4.9], [0, 1.4, 0], 0.04), (t) => <><Back k="rc" d={rays("#8a9aff", "#a8b4ff")} r={t * 0.008} />{[[-1.3, 0.5, -0.8, 2], [1.3, 0.4, -0.6, 2], [0, 0.55, 0.1, 2.6], [-1.2, 2.8, -2, 1.6]].map(([x, y, z, w], i) => <C key={i} k="puff" px={[320, 220]} d={puff} at={[x, y + Math.sin(t * 0.08 + i) * 0.05, z]} w={w} />)}<Kitty at={[0, 1.0 + Math.sin(t * 0.08) * 0.05, 0.3]} mood="sleep" height={1.15} phase={t * 0.02} /><C k="zz" px={[400, 400]} d={plain("Z", "#ffffff", 200)} at={[0.75, 2.35 + (t % 24) * 0.02, 0.4]} w={0.8} /></>],
  // stadium scoreboard: zero attacks
  [W("cats"), "#1a7a4a", cam([0.4, 1.1, 5.8], [0, 1.0, 0], -0.03, 0.002), (t) => <><Box p={[0, 0.2, 0.3]} s={[2.4, 0.5, 0.9]} c="#8a5ae0" /><Back k="crowd" d={crowd} px={[1200, 500]} w={14} y={3.2} /><Ground c="#3fc45a" /><C k="score" px={[1100, 600]} d={score} at={[0, 1.95, -1]} w={2.0} r={0} />{[-1.1, 1.1].map((x) => <Box key={x} p={[x, 0.8, -1.1]} s={[0.12, 1.7, 0.12]} c="#cfd4dc" />)}<Kitty at={[-0.65, 0.45, 0.5]} mood="smug" height={0.75} phase={t * 0.04} /><Fizzbo at={[0.65, 0.45, 0.2]} pose="scared" expr="scared" height={1.15} tilt={Math.sin(t * 1.5) * 0.03} /></>],
  // road works: stop
  [W("but", 2), "#ff3a4a", cam([0.3, 1.3, 4.9], [0.05, 1.3, 0], -0.06, 0.004), (t) => <><Back k="rw" d={rays("#ff4a5a", "#ff8a7a")} r={-t * 0.02} /><Ground c="#4a4a5a" /><Q at={[-0.5, 0, 0]} e="shock" p="stand" h={1.6} /><C k="stop" px={[500, 800]} d={stop} at={[0.5, 1.15, 0.3]} w={0.95 * pop(t, 0.5)} />{[-1.3, 1.4].map((x) => <group key={x}><Cone p={[x, 0.35, 0.6]} r={0.22} h={0.7} c="#ff8a1e" /><Box p={[x, 0.03, 0.6]} s={[0.5, 0.06, 0.5]} c="#ff8a1e" /></group>)}</>],
  // kitchen: already hissing
  [W("if", 2), "#2fc4b2", cam([-0.5, 1.5, 5.3], [0, 1.3, 0], 0.05, 0.01), (t) => <><Room wall="#4ad0c0" floor="#ffffff" /><Box p={[-1.3, 0.55, -2.2]} s={[1.5, 1.1, 0.8]} c="#ffd23a" /><Box p={[1.4, 1.1, -2.2]} s={[0.95, 2.2, 0.8]} c="#ff7a6a" /><Box p={[1.05, 1.3, -1.75]} s={[0.07, 0.5, 0.07]} c="#ffffff" /><Fizzbo at={[0.35 + Math.sin(t * 2.4) * 0.03, 0, 0]} pose="stand" expr="angry" height={1.85 + t * 0.006} lit={Math.floor(t / 3) % 2 === 0} phase={t * 0.1} /><You at={[-0.85, 0, 0.3]} e="shock" p="armsUp" h={1.35} /></>],
  // beach: the cat does not care
  [W("your", 2), "#4ac8f0", cam([0.4, 1.4, 5.2], [0, 1.25, 0], -0.04), (t) => <><PixelGround kind="sand" /><Box p={[0, 0, -7]} s={[40, 0.1, 9]} c="#2f9ae0" /><C k="sun" px={[300, 300]} d={sun} at={[1.2, 3.3, -6]} w={1.6} /><Cone p={[-0.5, 2.1, -0.6]} r={1.1} h={0.55} c="#ff5a7a" n={12} /><Box p={[-0.5, 1, -0.6]} s={[0.07, 2, 0.07]} c="#ffffff" /><Box p={[-0.5, 0.12, 0.2]} s={[1.2, 0.2, 0.8]} c="#8a5ae0" /><Kitty at={[-0.5, 0.22, 0.4]} mood="sleep" height={0.95} phase={t * 0.02} /><You at={[0.85, 0, 0]} e="nervous" p="shrug" h={1.5} /></>],
  // city: run!
  [W("run"), "#ff5a8a", cam([-0.4, 1.1, 5.0], [0, 1.3, 0], 0.08, 0.012), (t) => <><Back k="city" d={city} px={[1200, 900]} w={13} y={2.9} /><Ground c="#4a3a6a" />{[0, 1, 2, 3].map((i) => <Box key={i} p={[((i * 1.8 - t * 0.2) % 7.2 + 7.2) % 7.2 - 3.6, 0.01, 0.9]} s={[0.9, 0.03, 0.12]} c="#ffe81a" />)}<You at={[0.1, Math.abs(Math.sin(t * 0.7)) * 0.14, 0]} e="shock" p="walk" h={2.0} ph={t * 0.12} /><Dust t={t} x={-0.4} dir={-1} /></>],
  // town square: would you?
  [W("so", 2), "#8a5ae0", cam([0.5, 1.6, 5.8], [0, 1.4, 0], -0.03), (t) => <><Back k="rv" d={rays("#9a6af0", "#b48aff")} r={t * 0.012} /><Ground c="#5a3ab8" />{([["YES", "#2ab84a", -0.68], ["NO", "#e8423a", 0.68]] as [string, string, number][]).map(([s, c, x]) => <C key={s} k={"v" + s} px={[800, 250]} d={plate(s, c, 170)} at={[x, 2.45, -0.5]} w={1.2 * pop(t, 0.2)} />)}{FANS.map((l, i) => <Toon3D key={i} look={l} expr={i % 2 ? "smile" : "neutral"} pose={i === 1 ? "shrug" : "cheer"} phase={t * 0.04 + i * 0.3} at={[(i - 1) * 0.95, 0, i === 1 ? 0.4 : 0]} height={1.45} seed={i + 4} />)}</>],
  // cat on guard at the front door
  [W("trust"), "#ffb04a", cam([-0.4, 1.3, 5.6], [0, 0.95, 0], 0.04), (t) => <><PixelGround /><House at={[0, 0, -2]} s={1.35} /><Kitty at={[0, 0.08, 0.7]} mood="smug" height={1.15} phase={t * 0.04} /><C k="badge" px={[200, 200]} d={badge} at={[0, 0.42, 0.85]} w={0.3} /><C k="mat" px={[600, 250]} d={mat} at={[0, 1.95, -0.3]} w={1.25} /><Q at={[0.95, 0, -0.2]} e="laugh" p="cheer" h={1.3} /><Tree x={-1.9} z={-1} c="#ff9ac0" /></>],
  [LOOP, SKYC, HOOKCAM, (t, d) => <Hook t={t - d} />],
];
const HITS = [HIT, W("hiss"), W("boom"), W("boom") + 6, W("nothing"), W("run")];
const L = (at: number, until: number, title: string, color: string): Label => ({ at, until, title, color });
const LABELS: Label[] = [
  L(W("it", 2), W("hiss"), "BEHIND YOU!", "#8a5ae0"), L(W("hiss"), W("boom"), "HISSSS...", "#e8423a"), L(W("boom"), W("there"), "BOOM!", "#ff8a1e"), L(W("there"), W("but"), "BYE BYE HOUSE", "#2f7de0"),
  L(W("but"), W("one"), "NO SWORD NEEDED", "#a84a2a"), L(W("one"), W("within"), "ONE TINY CAT", "#2ab8a0"), L(W("within"), W("runs"), "YOUR BODYGUARD", "#f2a020"), L(W("runs"), W("faster"), "NOPE NOPE NOPE", "#e8423a"), L(W("faster"), W("ever"), "TOP SPEED", "#101a3a"), L(W("ever"), W("so"), "MUCH SLOWER", "#8a5a2a"),
  L(W("so"), W("nothing"), "WHAT DID YOU DO?", "#2f7de0"), L(W("nothing"), W("cats"), "NOTHING", "#5a5ae0"), L(W("cats"), W("but", 2), "ZERO ATTACKS", "#2ab84a"),
  L(W("if", 2), W("your", 2), "TOO LATE!", "#e8423a"), L(W("your", 2), W("run"), "NOT MY PROBLEM", "#2f9ae0"), L(W("run"), W("so", 2), "RUUUN!", "#e8423a"), L(W("trust"), LOOP, "CAT SECURITY", "#8a5ae0"),
];
export const dist = (c: Cam) => Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]);
const SKY = canvasTex("catSky", 64, 512, (g) => { const s = g.createLinearGradient(0, 0, 0, 512); s.addColorStop(0, "#2a8af0"); s.addColorStop(0.65, "#7ad0ff"); s.addColorStop(1, "#e0f6ff"); g.fillStyle = s; g.fillRect(0, 0, 64, 512); });
export const CatVideo: React.FC = () => {
  const f = useCurrentFrame();
  let i = BEATS.length - 1; while (i > 0 && f < BEATS[i][0]) i--;
  const [from, bg, camOf, draw] = BEATS[i], d = (BEATS[i + 1]?.[0] ?? T) - from, t = f - from, day = i === 0 || i === BEATS.length - 1, c = camOf(i === BEATS.length - 1 ? t - d : t, d);
  return (
    <AbsoluteFill>
      <Scene3D cam={c} hits={HITS} bg={day ? SKY : bg} sun={[14, 30, 24]} exposure={1.05 + (day ? 0 : i) * 0.0001}>
        <Ink focus={dist(c)} blur={2.5} glow={0.15} /><ambientLight intensity={0.8} />
        <React.Fragment key={i}>{draw(t, d)}</React.Fragment>
      </Scene3D>
      {!getInputProps().clean && <Overlay words={words} labels={LABELS} hook={["WHAT IF", "CREEPERS FEAR", "THIS?!"]} hookUntil={W("it", 2)} series={17} captionTop={1180}
        cta={{ at: W("nothing"), until: W("but", 2), text: "COMMENT YOUR CAT'S NAME 🐱" }} highlight={["CREEPER'S", "CREEPERS", "FEAR", "BOOM", "CAT", "CATS", "RUNS", "FASTER", "NOTHING", "NEVER", "RUN"]} />}
      {!getInputProps().silent && <Audio src={staticFile("cat/mix.wav")} />}
    </AbsoluteFill>
  );
};
