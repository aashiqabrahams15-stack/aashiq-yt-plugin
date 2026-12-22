// Myth #16 "What if Mario never broke bricks with his head?" (draft 22 Dec 2026).
// The hero, blocks and mushroom are our own drawings (not Nintendo art). Fact: Nintendo UK video "Mario Myths with Mr Miyamoto" (10 Sep 2015).
import React from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { Scene3D } from "../../engine/Scene3D";
import { Ink } from "../../engine/Ink";
import { Toon3D } from "../../engine/Toon3D";
import { Card, canvasTex, txt, rect, INK } from "../../engine/Card";
import { Overlay, Word, Label } from "../../engine/Overlay";
import { Cam, Shot, glide, push, shotAt, V3 } from "../../engine/cam";
import { Look } from "../../engine/toon";
import { QUIRK } from "../../engine/mascot";
import { Box } from "../fifa/world";
import raw from "../../../public/fist/voice.json";

const words = raw as Word[];
export const FIST_FRAMES = Math.ceil((words[words.length - 1].e + 0.3) * 30);
const T = FIST_FRAMES;
const W = (w: string, n = 1) => { let k = 0; for (const x of words) if (x.w.replace(/[^\w']/g, "").toLowerCase() === w && ++k === n) return Math.round(x.s * 30); throw new Error("word not in voice: " + w + " #" + n); };
type G = CanvasRenderingContext2D;
const LOOP = T - 20; // last 20 frames run back into frame 0
const HIT = 8;       // first punch

// beat starts (frames)
const B = {
  wrong: W("and"), freeze: W("freeze"), every: W("every"), but: W("but"), so: W("so"),
  in: W("in"), he: W("he"), honest: W("so", 2),
};
const HEADHIT = W("hits");
const YES = W("yes");

// ---- drawings (all our own)
const brick = (g: G) => { g.fillStyle = "#d8642a"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#5a2410"; g.lineWidth = 12;
  for (let r = 0; r < 4; r++) { g.beginPath(); g.moveTo(0, r * 64); g.lineTo(256, r * 64); g.stroke(); for (let c = 0; c < 3; c++) { const x = c * 128 + (r % 2 ? 64 : 0); g.beginPath(); g.moveTo(x, r * 64); g.lineTo(x, r * 64 + 64); g.stroke(); } }
  g.strokeRect(0, 0, 256, 256); };
const gold = (g: G) => { g.fillStyle = "#ffc820"; g.fillRect(0, 0, 256, 256); g.lineWidth = 18; g.strokeStyle = "#8a5a10"; g.strokeRect(8, 8, 240, 240); txt(g, "★", 128, 140, 170, "#ffffff", 14, "#8a5a10"); };
const ring = (g: G) => { g.lineWidth = 42; g.strokeStyle = INK; g.beginPath(); g.arc(256, 256, 215, 0, 7); g.stroke(); g.lineWidth = 24; g.strokeStyle = "#ffe81a"; g.stroke(); };
const arrow = (g: G) => { g.beginPath(); g.moveTo(20, 110); g.lineTo(230, 110); g.lineTo(230, 40); g.lineTo(390, 150); g.lineTo(230, 260); g.lineTo(230, 190); g.lineTo(20, 190); g.closePath(); g.fillStyle = "#ff2a3a"; g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke(); };
const sign = (s: string, c: string) => (g: G) => { rect(g, 10, 10, 580, 300, c, 18); txt(g, s, 300, 165, s.length > 4 ? 130 : 180, "#ffffff", 20); };
const stampC = (s: string, c: string) => (g: G) => { g.fillStyle = "#ffffff"; g.fillRect(8, 8, 584, 234); g.lineWidth = 22; g.strokeStyle = c; g.strokeRect(14, 14, 572, 222); txt(g, s, 300, 132, Math.min(150, 700 / s.length), c, 0); };
const paused = (g: G) => { rect(g, 40, 30, 90, 240, "#ffffff", 12); rect(g, 190, 30, 90, 240, "#ffffff", 12); };
const burstC = (u: number) => (g: G) => { g.translate(250, 250); for (let i = 0; i < 16; i++) { g.rotate(Math.PI / 8); g.fillStyle = i % 2 ? "#ffffff" : "#ffd23a"; g.beginPath(); g.moveTo(60 + u * 90, -14); g.lineTo(130 + u * 120, 0); g.lineTo(60 + u * 90, 14); g.fill(); } };
const year = (g: G) => { rect(g, 10, 10, 380, 380, "#ffffff", 14); g.fillStyle = "#e8423a"; g.fillRect(17, 17, 366, 100); txt(g, "YEAR", 200, 68, 60, "#ffffff", 0); txt(g, "2015", 200, 250, 140, INK, 0); };
const nameCard = (g: G) => { rect(g, 6, 6, 888, 248, "#101a3a", 12); txt(g, "SHIGERU MIYAMOTO", 450, 90, 76, "#ffd23a", 8); txt(g, "MARIO'S CREATOR", 450, 185, 60, "#ffffff", 6); };
const fistC = (g: G) => { g.fillStyle = "#ffffff"; g.strokeStyle = INK; g.lineWidth = 14; g.lineJoin = "round";
  g.beginPath(); g.roundRect(60, 90, 280, 220, 80); g.fill(); g.stroke(); for (let i = 0; i < 4; i++) { g.beginPath(); g.roundRect(72 + i * 66, 50, 62, 110, 30); g.fill(); g.stroke(); }
  g.beginPath(); g.roundRect(40, 190, 190, 70, 35); g.fill(); g.stroke(); rect(g, 110, 300, 180, 80, "#ff8a1e", 14); };
const coinT = (g: G) => { g.beginPath(); g.arc(100, 100, 90, 0, 7); g.fillStyle = "#ffd23a"; g.fill(); g.lineWidth = 12; g.strokeStyle = "#8a5a10"; g.stroke(); txt(g, "TQ", 100, 106, 80, "#ffffff", 10, "#8a5a10"); };
const board = (g: G) => { rect(g, 8, 8, 496, 240, "#8a5228", 14); txt(g, "BRIKS", 256, 132, 130, "#fff4c0", 14); }; // spot the mistake

// ---- world pieces
const Block: React.FC<{ at: V3; s?: number; star?: boolean }> = ({ at, s = 1, star }) => (
  <mesh position={at} castShadow><boxGeometry args={[s, s, s]} /><meshStandardMaterial map={canvasTex(star ? "gold" : "brick", 256, 256, star ? gold : brick)} roughness={0.75} emissive={star ? "#7a5000" : "#000000"} /></mesh>);
const Debris: React.FC<{ f: number; at: V3; n?: number; c?: string }> = ({ f, at, n = 14, c = "#d8642a" }) => f < 0 || f > 40 ? null : <>{Array.from({ length: n }, (_, i) => {
  const a = i * 2.39, v = 0.05 + (i % 4) * 0.022;
  return <mesh key={i} position={[at[0] + Math.cos(a) * v * f * 1.4, at[1] + f * (0.05 + (i % 3) * 0.04) - f * f * 0.006, at[2] + Math.sin(a) * v * f]} rotation={[f * 0.3 + i, f * 0.2, i]} castShadow>
    <boxGeometry args={[0.22, 0.22, 0.22]} /><meshStandardMaterial color={c} /></mesh>; })}</>;
const Coin: React.FC<{ at: V3; spin: number; s?: number }> = ({ at, spin, s = 1 }) => <group position={at} rotation={[0, spin, 0]} scale={s}>
  <mesh rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.3, 0.3, 0.09, 24]} /><meshStandardMaterial color="#ffd23a" metalness={0.5} roughness={0.3} emissive="#a86c00" /></mesh></group>;
const Shroom: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => <group position={at} scale={s}>
  <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.2, 0.24, 0.4, 20]} /><meshStandardMaterial color="#fff0d0" /></mesh>
  <mesh position={[0, 0.42, 0]} castShadow><sphereGeometry args={[0.45, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#8a4ae0" /></mesh>
  {[0, 2.1, 4.2].map((a) => <mesh key={a} position={[Math.sin(a) * 0.3, 0.72, Math.cos(a) * 0.3]}><sphereGeometry args={[0.1, 12, 10]} /><meshStandardMaterial color="#ffe040" /></mesh>)}
  {[-0.08, 0.08].map((x) => <mesh key={x} position={[x, 0.24, 0.23]}><sphereGeometry args={[0.035, 8, 8]} /><meshStandardMaterial color="#101018" /></mesh>)}</group>;

// ---- our own block-world hero. side = false: fist straight up above the head. side = true: head is the top, fist beside it.
const Limb: React.FC<{ a: V3; b: V3; r: number; c: string }> = ({ a, b, r, c }) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
  return <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} rotation={[0, 0, -Math.atan2(dx, dy)]} castShadow><capsuleGeometry args={[r, len, 6, 14]} /><meshStandardMaterial color={c} /></mesh>;
};
const Hero: React.FC<{ at: V3; ry?: number; side?: boolean; shock?: boolean }> = ({ at, ry = 0, side = false, shock = false }) => {
  const SHIRT = "#ff8a1e", PANTS = "#6a3ad8", SKIN = "#f6c294", CAP = "#14b8a6";
  const fist: V3 = side ? [0.82, 2.0, 0.15] : [0.5, 3.0, 0.1];
  return (
    <group position={at} rotation={[0, ry, 0]}>
      <Limb a={[-0.22, 0.75, 0]} b={[-0.48, 0.28, 0.05]} r={0.15} c={PANTS} /><Limb a={[0.22, 0.75, 0]} b={[0.34, 0.3, -0.1]} r={0.15} c={PANTS} />
      {[[-0.54, 0.16], [0.4, 0.18]].map(([x, y], i) => <mesh key={i} position={[x, y, 0.12]} scale={[1, 0.7, 1.35]} castShadow><sphereGeometry args={[0.2, 18, 14]} /><meshStandardMaterial color="#3a2414" /></mesh>)}
      <mesh position={[0, 1.15, 0]} scale={[1, 1.1, 0.85]} castShadow><sphereGeometry args={[0.45, 26, 20]} /><meshStandardMaterial color={SHIRT} /></mesh>
      <mesh position={[0, 0.95, 0.02]} scale={[1.04, 0.72, 0.92]}><sphereGeometry args={[0.45, 26, 20]} /><meshStandardMaterial color={PANTS} /></mesh>
      {[-0.2, 0.2].map((x) => <mesh key={x} position={[x, 1.2, 0.4]}><sphereGeometry args={[0.07, 12, 10]} /><meshStandardMaterial color="#ffe040" emissive="#8a6a00" /></mesh>)}
      <Limb a={[-0.38, 1.4, 0]} b={[-0.82, 0.95, 0.1]} r={0.12} c={SHIRT} /><mesh position={[-0.86, 0.9, 0.1]} castShadow><sphereGeometry args={[0.18, 18, 14]} /><meshStandardMaterial color="#ffffff" /></mesh>
      <Limb a={[0.38, 1.42, 0]} b={fist} r={0.12} c={SHIRT} />
      <mesh position={fist} castShadow><sphereGeometry args={[0.27, 24, 18]} /><meshStandardMaterial color="#ffffff" emissive="#404040" /></mesh>
      {/* head */}
      <mesh position={[-0.05, 1.98, 0]} castShadow><sphereGeometry args={[0.47, 30, 24]} /><meshStandardMaterial color={SKIN} /></mesh>
      <mesh position={[-0.05, 2.1, -0.02]} castShadow><sphereGeometry args={[0.49, 30, 16, 0, Math.PI * 2, 0, Math.PI / 2.1]} /><meshStandardMaterial color={CAP} /></mesh>
      <mesh position={[-0.05, 2.14, 0.4]} scale={[1, 0.16, 0.7]}><sphereGeometry args={[0.36, 20, 12]} /><meshStandardMaterial color={CAP} /></mesh>
      {[-0.2, 0.1].map((x) => <group key={x}><mesh position={[x, 1.99, 0.43]} scale={[1, 1.4, 0.5]}><sphereGeometry args={[shock ? 0.1 : 0.07, 14, 12]} /><meshStandardMaterial color="#ffffff" /></mesh>
        <mesh position={[x, 1.98, 0.48]} scale={[1, 1.4, 0.5]}><sphereGeometry args={[0.045, 12, 10]} /><meshStandardMaterial color="#101018" /></mesh></group>)}
      <mesh position={[-0.05, 1.86, 0.48]}><sphereGeometry args={[0.1, 16, 12]} /><meshStandardMaterial color="#eaa878" /></mesh>
      <mesh position={[-0.05, 1.7, 0.42]} scale={shock ? [1, 1.3, 0.4] : [1.7, 0.6, 0.4]}><sphereGeometry args={[0.09, 14, 10]} /><meshStandardMaterial color="#5a1d26" /></mesh>
    </group>);
};

const World: React.FC<{ f: number }> = ({ f }) => (
  <group>
    <Box p={[0, -0.6, 0]} s={[60, 1, 60]} c="#3fbf4a" />
    {Array.from({ length: 15 }, (_, i) => <Block key={i} at={[(i - 7) * 1.0, -0.42, 3.6]} s={0.98} />)}
    {[[-6, -9, 3.2], [5, -11, 4.2], [-1, -14, 5], [10, -8, 2.8], [-11, -7, 2.6]].map(([x, z, r], i) => <mesh key={i} position={[x, -0.4, z]}><sphereGeometry args={[r, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color={i % 2 ? "#2f9e3a" : "#58d060"} /></mesh>)}
    {[[-7, 6.5, -10], [3, 8, -13], [8, 5.5, -9], [-2, 10, -12], [12, 9, -6], [-12, 8, -5], [0, 7, 14], [-9, 6, 10], [10, 7, 9]].map(([x, y, z], i) => <group key={i} position={[x + Math.sin(f * 0.012 + i) * 0.8, y, z]}>
      {[[-0.8, 0, 0.7], [0, 0.3, 1], [0.9, 0, 0.75]].map(([cx, cy, r], k) => <mesh key={k} position={[cx, cy, 0]}><sphereGeometry args={[r, 18, 14]} /><meshStandardMaterial color="#ffffff" emissive="#8899aa" /></mesh>)}</group>)}
    {[[-4.6, -2.5], [4.8, -3.2], [-5.5, 1.5], [6, 1]].map(([x, z], i) => <group key={i} position={[x, 0, z]}><Box p={[0, 0.5, 0]} s={[0.3, 1.2, 0.3]} c="#8a5a2a" />
      <mesh position={[0, 1.7, 0]} castShadow><sphereGeometry args={[0.9, 20, 16]} /><meshStandardMaterial color={i % 2 ? "#2ab84a" : "#1f9a3c"} /></mesh></group>)}
    {[-6.5, -3.5, 3.5, 6.5].map((x, i) => <Block key={i} at={[x, 3.2 + (i % 2) * 1.1, -5]} star={i % 2 === 0} />)}
    {[-4, -2.4, 2.6, 4.2].map((x, i) => <Coin key={i} at={[x, 1.6 + Math.sin(f * 0.1 + i) * 0.15, -2]} spin={f * 0.1 + i} />)}
    <group><Box p={[2.0, 0.5, -1.6]} s={[0.15, 1.2, 0.15]} c="#8a5a2a" /><Card k="briks" px={[512, 256]} draw={board} at={[2.0, 1.2, -1.5]} w={0.85} face={[0, -0.2, 0]} /></group>
    <Box p={[-7, 2, -3]} s={[0.12, 4, 0.12]} c="#dfe3ea" /><mesh position={[-6.4, 3.6 + Math.sin(f * 0.2) * 0.04, -3]} rotation={[0, Math.sin(f * 0.15) * 0.25, 0]}><planeGeometry args={[1.2, 0.7]} /><meshStandardMaterial color="#e8423a" side={2} /></mesh>
    {[[-3, 0.2], [3.2, 0.8], [-1.8, -3], [2, -2.6]].map(([x, z], i) => <Shroom key={i} at={[x, -0.1, z]} s={0.55} />)}
  </group>);

// ---- cameras. Action spot at the origin; the brick hangs above it.
const BRICK_Y = 3.75; // fist top = 3.27 + jump, brick bottom = BRICK_Y - 0.5
const HOOKCAM = (t: number): Cam => push({ pos: [1.6, 1.6, 7.4], look: [0, 2.55, 0], fov: 46, roll: 0.05 }, t, 0, 0.005);
const PLAN: [number, (t: number, d: number) => Cam][] = [
  [0, (t) => HOOKCAM(t)],
  [W("bricks"), (t) => push({ pos: [-4.2, 3.4, 5.2], look: [0, 2.6, 0], fov: 46, roll: -0.05 }, t, 0, 0.006)],
  [B.wrong, (t) => push({ pos: [0.4, 2.6, 7.0], look: [0, 2.5, 0], fov: 46, roll: 0.03 }, t, 0, 0.004)],
  [W("creator"), (t) => push({ pos: [2.6, 3.2, 4.4], look: [0.45, 3.0, 0], fov: 42, roll: -0.05 }, t, 0, 0.008)],
  [W("wrong"), (t) => push({ pos: [-1.2, 2.2, 7.6], look: [0, 2.1, 0], fov: 46, roll: 0.04 }, t, 0, 0.005)],
  [B.freeze, (t) => push({ pos: [0.2, 3.2, 6.0], look: [0.2, 2.6, 0], fov: 44, roll: -0.03 }, t, 0, 0.006)],
  [W("look"), (t) => push({ pos: [2.0, 3.4, 4.2], look: [0.5, 3.15, 0], fov: 36, roll: 0.05 }, t, 0, 0.006)],
  [W("fist"), (t) => push({ pos: [-1.4, 2.9, 4.6], look: [0.4, 2.9, 0], fov: 38, roll: -0.04 }, t, 0, 0.008)],
  [B.every, (t) => push({ pos: [3.6, 2.6, 6.0], look: [0, 2.8, 0], fov: 46, roll: -0.04 }, t, 0, 0.006)],
  [W("coin"), (t) => push({ pos: [-3.4, 2.2, 6.4], look: [0, 3.2, 0], fov: 48, roll: 0.05 }, t, 0, 0.006)],
  [W("mushroom"), (t) => push({ pos: [0.6, 5.0, 8.4], look: [0, 4.5, 0], fov: 46, roll: -0.03 }, t, 0, 0.005)],
  [B.but, (t) => push({ pos: [-0.3, 2.6, 6.8], look: [0, 2.3, 0], fov: 44, roll: 0.04 }, t, 0, 0.005)],
  [W("head", 2) - 6, (t) => push({ pos: [-2.6, 2.7, 4.6], look: [0, 2.8, 0], fov: 40, roll: -0.05 }, t, 0, 0.007)],
  [HEADHIT, (t) => push({ pos: [1.2, 3.25, 5.0], look: [0, 2.85, 0], fov: 38, roll: 0.05 }, t, 0, 0.008)],
  [B.so, (t) => push({ pos: [0, 2.6, 10.6], look: [0, 2.3, 0], fov: 46, roll: -0.02 }, t, 0, 0.004)],
  [W("head", 3), (t) => push({ pos: [-2.2, 2.2, 9.6], look: [-0.15, 2.3, 0], fov: 46, roll: 0.04 }, t, 0, 0.005)],
  [W("fist", 2), (t) => push({ pos: [2.2, 2.2, 9.6], look: [0.15, 2.3, 0], fov: 46, roll: -0.04 }, t, 0, 0.005)],
  [B.in, (t) => push({ pos: [-30, 2.8, 9.4], look: [-30, 2.2, 0], fov: 46, roll: 0.03 }, t, 0, 0.004)],
  [W("nintendo"), (t) => push({ pos: [-28.2, 2.2, 8.8], look: [-30, 2.1, 0], fov: 46, roll: -0.04 }, t, 0, 0.005)],
  [W("shigeru"), (t) => push({ pos: [-30.3, 2.0, 8.4], look: [-30, 2.1, 0], fov: 46, roll: 0.02 }, t, 0, 0.004)],
  [B.he, (t) => push({ pos: [-31.6, 2.6, 8.0], look: [-29.9, 2.3, 0], fov: 46, roll: -0.05 }, t, 0, 0.006)],
  [W("fist", 3), (t) => push({ pos: [-28.4, 2.8, 7.4], look: [-29.6, 2.4, 0], fov: 42, roll: 0.05 }, t, 0, 0.008)],
  [YES, (t) => push({ pos: [-30, 2.8, 8.4], look: [-30, 2.6, 0], fov: 46, roll: -0.03 }, t, 0, 0.005)],
  [B.honest, (t) => push({ pos: [0.2, 2.2, 8.0], look: [0, 2.0, 0], fov: 46, roll: 0.03 }, t, 0, 0.004)],
  [W("head", 4) - 6, (t) => push({ pos: [-2.8, 2.4, 6.2], look: [0, 2.1, 0], fov: 46, roll: -0.04 }, t, 0, 0.005)],
  [LOOP, (t, d) => glide({ pos: [-2.8, 2.4, 6.2], look: [0, 2.1, 0], fov: 46, roll: -0.04 }, HOOKCAM(0), t, 0, d - 1)],
];
export const SHOTS: Shot[] = PLAN.map(([from, cam], i) => { const to = PLAN[i + 1]?.[0] ?? T; return { from, to, cam: (f: number) => cam(f - from, to - from) }; });
export const HITS = [HIT, W("wrong"), W("fist"), W("brick"), W("coin"), W("mushroom"), HEADHIT, W("fist", 2), W("yes")];

const LABELS: Label[] = [
  { at: B.wrong, until: B.freeze, title: "YOU HAD IT WRONG", joke: "SAYS HIS CREATOR", color: "#e8423a" },
  { at: B.freeze, until: W("fist"), title: "FREEZE!", joke: "LOOK CLOSER", color: "#2f7de0" },
  { at: W("fist"), until: B.every, title: "IT'S A FIST", joke: "STRAIGHT UP", color: "#f2a020" },
  { at: W("brick"), until: W("coin"), title: "EVERY BRICK", color: "#d8642a" },
  { at: W("coin") - 6, until: W("mushroom") - 6, title: "EVERY COIN", color: "#e8a810" },
  { at: W("mushroom") - 6, until: B.but, title: "EVERY MUSHROOM", color: "#8a4ae0" },
  { at: B.but, until: HEADHIT, title: "BUT WAIT...", joke: "WATCH HIS HEAD", color: "#e8423a" },
  { at: HEADHIT, until: B.so, title: "BONK!", joke: "THE HEAD STILL HITS", color: "#e8423a" },
  { at: B.so, until: B.in, title: "WHICH IS IT?", color: "#2f7de0" },
  { at: B.in, until: B.he, title: "NINTENDO ASKED", joke: "IN 2015", color: "#e8423a" },
  { at: B.he, until: YES, title: "HIS ANSWER?", color: "#f2a020" },
  { at: YES, until: B.honest, title: "YES. THE FIST!", joke: "CASE CLOSED?", color: "#2ab84a" },
  { at: B.honest, until: LOOP, title: "BE HONEST", joke: "DID YOU THINK HEAD?", color: "#2f7de0" },
];
const SKY = canvasTex("daySky", 64, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#1878e8"); gr.addColorStop(0.65, "#66c4ff"); gr.addColorStop(1, "#d8f4ff"); g.fillStyle = gr; g.fillRect(0, 0, 64, 512); });
const dist = (c: Cam) => Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]);
const pop = (f: number, at: number, k = 0.4, n = 5) => 1 + k * Math.max(0, 1 - (f - at) / n);
const CREATOR: Look = { shirt: "#2a3450", hair: "#8a8a92", tie: "#e8423a" };

// hero height: a jump that reaches the brick exactly on the hit frame, then lands
const jump = (f: number, hit: number, reach: number) => { const u = (f - hit) / 14; return u < -1 || u > 1 ? 0 : reach * (1 - u * u); };
const REACH = BRICK_Y - 0.5 - 3.27;      // fist meets brick
const HEADREACH = BRICK_Y - 0.5 - 2.55;  // head meets brick
const CONF = ["#e8423a", "#2f7de0", "#ffd23a", "#2ab84a", "#8a4ae0"];

export const Fist: React.FC = () => {
  const f = useCurrentFrame();
  const lf = f >= LOOP ? f - (T - 1) : f; // the loop: time runs back to 0 so the last frame = frame 0
  const cam = shotAt(SHOTS, f).cam(f);
  const stage = f >= B.in && f < B.honest;

  // hero state per beat
  const hook = f < B.wrong || f >= LOOP;
  const frozen = f >= B.wrong && f < B.every;
  let heroY = 0, side = false, shock = false, brickBroken = -1;
  if (hook) { const t = f >= LOOP ? lf : f; heroY = t <= HIT ? REACH - (HIT - t) * 0.06 : Math.max(0, REACH - (t - HIT) * (t - HIT) * 0.004); brickBroken = f < B.wrong ? f - HIT : -1; shock = false; }
  else if (frozen) heroY = REACH - 0.04;
  else if (f >= B.every && f < B.but) { const hit = f < W("coin") - 4 ? W("brick") : f < W("mushroom") - 4 ? W("coin") : W("mushroom"); heroY = jump(f, hit, REACH); }
  else if (f >= B.but && f < B.so) { side = true; heroY = f < HEADHIT ? HEADREACH * Math.min(1, Math.max(0, (f - B.but) / Math.max(1, HEADHIT - B.but))) : HEADREACH - Math.max(0, f - HEADHIT - 26) * 0.04; shock = f >= HEADHIT; }
  const hitBrick = f >= B.every && f < B.but ? W("brick") : -1;
  const showBrick = !(hook && brickBroken >= 0) && !(hitBrick >= 0 && f >= hitBrick && f < W("coin") - 4);

  return (
    <AbsoluteFill>
      <Scene3D cam={cam} hits={HITS} bg={SKY} sun={[14, 30, 24]} exposure={1.05}>
        <Ink focus={dist(cam)} blur={4} glow={0.35} />
        <ambientLight intensity={0.75} />
        {!stage && <World f={lf} />}

        {/* ---- the action spot: hero + the block above him */}
        {!stage && (f < B.so || f >= LOOP) && <>
          <Hero at={[0, Math.max(0, heroY), 0]} side={side} shock={shock} />
          {showBrick && <Block at={[side ? -0.05 : 0.5, BRICK_Y + (f >= HEADHIT && f < HEADHIT + 8 && side ? 0.12 * Math.sin((f - HEADHIT) / 8 * Math.PI) : 0), 0]} star={f >= W("coin") - 4 && f < B.but} />}
          {[-1, 1].map((s) => <Block key={s} at={[(side ? -0.05 : 0.5) + s * 1.02, BRICK_Y, 0]} />)}
        </>}
        {f >= LOOP && <Toon3D look={QUIRK} expr="nervous" pose="stand" at={[-1.2, 0, 1.0]} seed={11} />}
        {(f < B.wrong) && <><Debris f={f - HIT} at={[0.5, BRICK_Y, 0]} n={18} />
          {f >= HIT && f < HIT + 14 && <Card k={"hb" + Math.round((f - HIT) / 2)} px={[500, 500]} draw={burstC((f - HIT) / 14)} at={[0.5, BRICK_Y, 0.6]} w={3.4} face="full" />}
          {f >= HIT && [0, 1, 2].map((i) => <Coin key={i} at={[0.5 + (i - 1) * (f - HIT) * 0.05, BRICK_Y + (f - HIT) * 0.14 - (f - HIT) * (f - HIT) * 0.0022, 0.3]} spin={f * 0.4 + i} />)}
          <Toon3D look={QUIRK} expr={f < HIT ? "nervous" : "shock"} pose={f < HIT ? "stand" : "armsUp"} at={[-1.2, 0, 1.0]} seed={11} /></>}

        {/* ---- you had it wrong: frozen, the fist circled */}
        {frozen && <>
          <Card k="ring" px={[512, 512]} draw={ring} at={[0.5, 3.0 + heroY, 0.45]} w={1.1 * pop(f, B.wrong, 1.2, 7) * (1 + 0.05 * Math.sin(f * 0.5))} face="full" />
          {f >= W("creator") && f < B.freeze && <Card k="arrow" px={[400, 300]} draw={arrow} at={[-0.9 + Math.sin(f * 0.4) * 0.12, 3.1 + heroY, 0.6]} w={1.0} face="full" />}
          {f >= B.freeze && f < W("look") && <Card k="pause" px={[320, 300]} draw={paused} at={[-1.3, 2.4, 0.8]} w={0.8 * pop(f, B.freeze)} face="full" />}
          <Toon3D look={QUIRK} expr="shock" pose="point" at={[-1.25, 0, 1.0]} seed={11} /></>}

        {/* ---- every brick, coin, mushroom */}
        {f >= B.every && f < B.but && <>
          <Debris f={f - W("brick")} at={[0.5, BRICK_Y, 0]} n={18} />
          {f >= W("coin") && f < W("mushroom") - 6 && Array.from({ length: 9 }, (_, i) => { const t = Math.max(0, f - W("coin") - i); return <Coin key={i} at={[0.5 + Math.cos(i * 2.4) * t * 0.07, BRICK_Y + 0.6 + t * 0.13 - t * t * 0.004, Math.sin(i * 2.4) * t * 0.04]} spin={f * 0.4 + i} />; })}
          {f >= W("mushroom") && <Shroom at={[0.5, BRICK_Y + 0.5 + Math.min(1, (f - W("mushroom")) / 8) * 0.25, 0]} s={1.4 * pop(f, W("mushroom"), 0.5)} />}
          <Toon3D look={QUIRK} expr="happy" pose="cheer" at={[-1.3, 0, 1.0]} seed={11} /></>}

        {/* ---- but wait: the head */}
        {f >= B.but && f < B.so && <>
          {f >= HEADHIT && f < HEADHIT + 16 && <Card k={"bk" + Math.round((f - HEADHIT) / 2)} px={[500, 500]} draw={burstC((f - HEADHIT) / 16)} at={[-0.05, BRICK_Y - 0.4, -0.2]} w={1.9} face="full" />}
          {f >= HEADHIT && <Card k="ringH" px={[512, 512]} draw={ring} at={[-0.05, BRICK_Y - 0.62, 0.75]} w={0.95 * pop(f, HEADHIT, 1.2, 7)} face="full" />}
          <Card k="coinTQ" px={[200, 200]} draw={coinT} at={[1.25, 0.75, 0.3]} w={0.3} face="cam" />
          <Toon3D look={QUIRK} expr={f >= HEADHIT ? "shock" : "nervous"} pose={f >= HEADHIT ? "armsUp" : "stand"} at={[-1.25, 0, 1.0]} seed={11} /></>}

        {/* ---- head or fist? */}
        {f >= B.so && f < B.in && <>
          <Card k="sHead" px={[600, 320]} draw={sign("HEAD", "#e8423a")} at={[-0.95, 3.0, 0]} w={1.7 * (f >= W("head", 3) && f < W("fist", 2) ? 1.18 : 1)} face="cam" />
          {f >= W("or") && <Card k="sFist" px={[600, 320]} draw={sign("FIST", "#2f7de0")} at={[0.95, 3.0, 0]} w={1.7 * pop(f, W("or"), 0.5) * (f >= W("fist", 2) ? 1.18 : 1)} face="cam" />}
          <Toon3D look={QUIRK} expr="smug" pose="shrug" at={[0, 0, 0.6]} height={2.6} seed={11} /></>}

        {/* ---- the 2015 stage */}
        {stage && <group>
          <Box p={[-30, -0.55, 0]} s={[30, 1, 24]} c="#7a3ab8" />
          <Box p={[-30, 4, -5]} s={[20, 9, 0.3]} c="#c8283a" />
          {Array.from({ length: 13 }, (_, i) => <mesh key={i} position={[-36 + i, 4, -4.7]}><cylinderGeometry args={[0.28, 0.28, 9, 16]} /><meshStandardMaterial color={i % 2 ? "#e03848" : "#a81c30"} /></mesh>)}
          {Array.from({ length: 15 }, (_, i) => <mesh key={i} position={[-33.5 + i * 0.5, 0.05, 2.4]}><sphereGeometry args={[0.09, 10, 8]} /><meshStandardMaterial color="#fff4a0" emissive="#ffd040" emissiveIntensity={(i + Math.floor(f / 4)) % 2 ? 2 : 0.3} /></mesh>)}
          {[-33.4, -26.6].map((x) => <group key={x}><Box p={[x, 1.6, -1.5]} s={[0.15, 3.2, 0.15]} c="#22222c" /><mesh position={[x, 3.3, -1.5]}><sphereGeometry args={[0.4, 18, 14]} /><meshStandardMaterial color="#ffffff" emissive="#fff0b0" emissiveIntensity={1.2} /></mesh></group>)}
          {[-32.4, -27.6, -33, -27].map((x, i) => <Block key={i} at={[x, 0.45 + (i > 1 ? 1 : 0), -2.6]} star={i % 2 === 0} />)}
          <Toon3D look={CREATOR} expr={f >= YES ? "happy" : "smile"} pose={f >= W("fist", 3) ? "point" : "stand"} at={[-30, 0, 0]} height={2.9} seed={3} />
          <Toon3D look={QUIRK} expr={f >= YES ? "laugh" : "nervous"} pose={f >= YES ? "cheer" : "stand"} at={[-32.1, 0, 0.8]} seed={11} />
          {f >= W("asked") && f < B.he && <><Card k="stH" px={[600, 320]} draw={sign("HEAD?", "#e8423a")} at={[-30.95, 2.0 + Math.sin(f * 0.2) * 0.08, 0.5]} w={0.9 * pop(f, W("asked"), 0.6)} face="cam" />
            {f >= W("creator", 2) && <Card k="stF" px={[600, 320]} draw={sign("FIST?", "#2f7de0")} at={[-29.05, 2.0 - Math.sin(f * 0.2) * 0.08, 0.5]} w={0.9 * pop(f, W("creator", 2), 0.6)} face="cam" />}</>}
          {f < B.he && <Card k="name" px={[900, 260]} draw={nameCard} at={[-30, 3.45, -0.2]} w={2.5} face="cam" />}
          {f < W("shigeru") && <Card k="y2015" px={[400, 400]} draw={year} at={[-29.0, 0.55, 1.2]} w={0.75 * pop(f, B.in, 0.5)} face="cam" />}
          {f >= W("fist", 3) && f < YES && <Card k="bigfist" px={[400, 400]} draw={fistC} at={[-28.85, 2.9, 0.3]} w={1.2 * pop(f, W("fist", 3), 0.6)} face="cam" />}
          {f >= YES && <>
            <Card k="yes" px={[600, 250]} draw={stampC("YES!", "#2ab84a")} at={[-30, 3.5, 0.6]} w={3.0 * pop(f, YES, 0.7)} face="full" />
            <Card k="bigfist2" px={[400, 400]} draw={fistC} at={[-28.9, 1.5, 0.9]} w={1.0 * pop(f, YES, 0.6)} face="cam" />
            {Array.from({ length: 70 }, (_, i) => { const t = f - YES; return <mesh key={i} position={[-33.5 + ((i * 37) % 71) / 10, 6 - ((t * (0.07 + (i % 3) * 0.02) + i * 0.29) % 6), ((i * 53) % 40) / 10 - 2]} rotation={[t * 0.2 + i, t * 0.15, i]}>
              <planeGeometry args={[0.14, 0.22]} /><meshBasicMaterial color={CONF[i % 5]} side={2} toneMapped={false} /></mesh>; })}</>}
        </group>}

        {/* ---- be honest: the hero and Quirk */}
        {f >= B.honest && f < LOOP && <>
          <Hero at={[-0.65, 0, 0]} ry={0.25} />
          <Toon3D look={QUIRK} expr="smug" pose="shrug" at={[0.95, 0, 0.6]} seed={11} />
          </>}
      </Scene3D>
      {!getInputProps().clean && <Overlay words={words} labels={LABELS} hook={["WHAT IF", "MARIO NEVER", "USED HIS HEAD?"]} hookUntil={B.wrong} series={16} captionTop={1330} ctaTop={1500}
        cta={{ at: W("head", 3), until: B.in, text: "COMMENT: HEAD OR FIST? 👊" }} highlight={["MARIO", "HEAD", "FIST", "WRONG", "BRICK", "COIN", "MUSHROOM", "YES", "MIYAMOTO", "2015"]} />}
      {!getInputProps().silent && <Audio src={staticFile("fist/mix.wav")} />}
    </AbsoluteFill>
  );
};
