// Myth #13 "What if Roblox started as a school science program?" (Tue 15 Dec 2026). Built on Roblox.tsx (myth #11).
// Sets: a 1989 classroom (C, our own), the PC room (OFF) and the obby (origin) from ../roblox/world. Shots timed to public/roblox2/voice.json.
import React from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { Scene3D } from "../../engine/Scene3D";
import { Ink } from "../../engine/Ink";
import { Toon3D } from "../../engine/Toon3D";
import { Card, canvasTex, txt, rect, INK } from "../../engine/Card";
import { Overlay, Word, Label } from "../../engine/Overlay";
import { Cam, Shot, glide, push, shotAt, smooth, V3 } from "../../engine/cam";
import { Look } from "../../engine/toon";
import { QUIRK } from "../../engine/mascot";
import { Obby, Blocky, BlockLook, PcRoom, OFF } from "../roblox/world";
import { Box } from "../fifa/world";
import { stamp, calendar, burst, coin } from "../fifa/cards";
import raw from "../../../public/roblox2/voice.json";

const words = raw as Word[];
export const ROBLOX2_FRAMES = Math.ceil((words[words.length - 1].e + 0.35) * 30);
const T = ROBLOX2_FRAMES;
const W = (w: string, n = 1) => { let k = 0; for (const x of words) if (x.w.replace(/[^\w']/g, "").toLowerCase() === w && ++k === n) return Math.round(x.s * 30); throw new Error("word not in voice: " + w + " #" + n); };
const OF = (x: number, y: number, z: number): V3 => [OFF[0] + x, y, OFF[2] + z];
const C = (x: number, y: number, z: number): V3 => [-200 + x, y, z]; // the classroom
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
type G = CanvasRenderingContext2D;
const HERO: BlockLook = { skin: "#f5cd30", shirt: "#2f7de0", pants: "#36b856", hair: "#3a2a1a" };
const KIDS: BlockLook[] = [
  { skin: "#f5cd30", shirt: "#e8423a", pants: "#2a2e3a" }, { skin: "#c88a5a", shirt: "#a05ad8", pants: "#2f7de0", hair: "#141218" },
  { skin: "#f6d2b0", shirt: "#36b856", pants: "#5a3a22", hair: "#f2c230" }, { skin: "#8a5a3a", shirt: "#f08a2c", pants: "#2a2e3a", hair: "#141218" },
  { skin: "#f5cd30", shirt: "#ffffff", pants: "#e8423a" }, { skin: "#f6d2b0", shirt: "#2f7de0", pants: "#a8743a", hair: "#7a4a20" }];
const MAKER: Look = { shirt: "#3a5a8a", hair: "#2a1a10", glasses: true };
const PARTNER: Look = { shirt: "#36b856", hair: "#7a4a20" };

// ---- drawings (our own)
const board = (full: boolean) => (g: G) => { g.fillStyle = "#24503a"; g.fillRect(0, 0, 1024, 460); g.fillStyle = "rgba(255,255,255,0.06)"; for (let i = 0; i < 9; i++) g.fillRect(i * 120, 0, 50, 460);
  if (!full) { g.fillStyle = "rgba(255,255,255,0.12)"; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(150 + i * 150, 200 + (i % 2) * 80, 90, 30, 0.3, 0, 7); g.fill(); } return; }
  const c = "#f4f2e8"; txt(g, "F = ma", 170, 70, 62, c, 0); txt(g, "E = mc²", 510, 70, 62, c, 0); txt(g, "v = d / t", 850, 70, 58, c, 0);
  txt(g, "p = mv", 150, 170, 54, c, 0); txt(g, "g = 9.8 m/s²", 520, 170, 54, c, 0); txt(g, "a = Δv / Δt", 860, 170, 52, c, 0);
  g.strokeStyle = c; g.lineWidth = 7; g.lineCap = "round"; g.beginPath(); g.moveTo(60, 420); g.lineTo(380, 420); g.lineTo(60, 250); g.closePath(); g.stroke(); // ramp
  g.beginPath(); g.arc(120, 262, 26, 0, 7); g.stroke(); g.beginPath(); g.moveTo(170, 300); g.lineTo(260, 350); g.moveTo(240, 330); g.lineTo(262, 352); g.lineTo(232, 356); g.stroke();
  g.beginPath(); g.moveTo(460, 430); g.quadraticCurveTo(620, 160, 780, 430); g.stroke(); g.beginPath(); g.arc(620, 296, 14, 0, 7); g.stroke(); // throw
  txt(g, "Δx = ½at²", 900, 330, 46, c, 0); txt(g, "1989", 900, 410, 44, "#ffd23a", 0); };
const ipScreen = (k: number, u = 0) => (g: G) => { g.fillStyle = "#eef2f8"; g.fillRect(0, 0, 640, 480); g.fillStyle = "#2a3a8a"; g.fillRect(0, 0, 640, 54); txt(g, "INTERACTIVE PHYSICS", 320, 28, 36, "#ffffff", 0);
  if (k === 0) { txt(g, "INTERACTIVE", 320, 200, 70, "#2a3a8a", 0); txt(g, "PHYSICS", 320, 290, 96, "#e8423a", 10); txt(g, "FOR SCHOOLS · 1989", 320, 400, 34, "#101828", 0); return; }
  g.strokeStyle = "#101828"; g.lineWidth = 6; g.beginPath(); g.moveTo(40, 430); g.lineTo(600, 430); g.stroke();
  if (k === 1) { g.fillStyle = "#9aa4b4"; g.beginPath(); g.moveTo(40, 430); g.lineTo(380, 430); g.lineTo(40, 160); g.closePath(); g.fill(); g.stroke();
    const x = 70 + u * 330, y = 160 + u * 270 - 30; g.fillStyle = "#e8423a"; g.beginPath(); g.arc(Math.min(x, 560), Math.min(y, 400), 28, 0, 7); g.fill(); g.stroke(); return; }
  // k === 2: what kids made instead: a block car and a tower
  const cols = ["#e8423a", "#2f7de0", "#f2c230", "#36b856", "#a05ad8"];
  for (let i = 0; i < 6; i++) rect(g, 440, 370 - i * 52, 110, 52, cols[i % 5], 5);
  const x = 60 + (u * 260) % 260; rect(g, x, 330, 200, 70, "#e8423a", 6); rect(g, x + 40, 280, 110, 52, "#2f7de0", 6);
  for (const d of [40, 160]) { g.fillStyle = "#101828"; g.beginPath(); g.arc(x + d, 405, 26, 0, 7); g.fill(); } };
const poster = (a: string, b: string, bg: string) => (g: G) => { rect(g, 6, 6, 288, 408, bg, 8); txt(g, a, 150, 140, a.length > 6 ? 54 : 74, "#ffd23a", 10); txt(g, b, 150, 280, 56, "#ffffff", 8); };
const bulb = (g: G) => { g.fillStyle = "#ffe14a"; g.beginPath(); g.arc(150, 120, 95, 0, 7); g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke(); rect(g, 105, 205, 90, 70, "#9aa4b4", 8);
  g.strokeStyle = "#ffb020"; g.lineWidth = 12; g.lineCap = "round"; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; g.beginPath(); g.moveTo(150 + Math.cos(a) * 112, 120 + Math.sin(a) * 112); g.lineTo(150 + Math.cos(a) * 140, 120 + Math.sin(a) * 140); g.stroke(); } };
const nameSign = (s: string, c: string) => (g: G) => { rect(g, 14, 14, 772, 232, c, 14); txt(g, s, 400, 134, s.length > 7 ? 92 : 150, "#ffffff", 16); };
const qmark = (g: G) => { txt(g, "?!", 150, 150, 220, "#ffd23a", 22); };
const clock = (h: number) => (g: G) => { g.fillStyle = "#ffffff"; g.beginPath(); g.arc(100, 100, 90, 0, 7); g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  g.lineWidth = 8; g.beginPath(); g.moveTo(100, 100); g.lineTo(100 + Math.cos(h) * 70, 100 + Math.sin(h) * 70); g.moveTo(100, 100); g.lineTo(100 + Math.cos(h / 12) * 45, 100 + Math.sin(h / 12) * 45); g.stroke(); };

// ---- the 1989 classroom at C(): blackboard on the back wall, desks with beige PCs, posters, clock, windows, plants, globe, shelf
const Classroom: React.FC<{ t: number; full: boolean; scr: number; u: number }> = ({ t, full, scr, u }) => {
  const pc = canvasTex("ip" + scr + "_" + Math.round(u * 20), 640, 480, ipScreen(scr, u));
  return (
    <group>
      <Box p={C(0, -0.05, 0)} s={[16, 0.1, 18]} c="#b8946a" />
      <Box p={C(0, 2.2, -6)} s={[16, 4.6, 0.2]} c="#f0d890" /><Box p={C(-7, 2.2, 0)} s={[0.2, 4.6, 18]} c="#8ac0e0" /><Box p={C(7, 2.2, 0)} s={[0.2, 4.6, 18]} c="#f2a8a0" />
      <Box p={C(0, 2.2, -5.95)} s={[5.4, 2.5, 0.1]} c="#7a5230" />
      <mesh position={C(0, 2.2, -5.88)}><planeGeometry args={[5.1, 2.29]} /><meshStandardMaterial map={canvasTex("board" + full, 1024, 460, board(full))} roughness={0.95} /></mesh>
      <Box p={C(0, 0.92, -5.8)} s={[5.2, 0.06, 0.2]} c="#7a5230" />
      <mesh position={C(3.6, 3.6, -5.88)} rotation={[0, 0, 0]}><planeGeometry args={[0.7, 0.7]} /><meshBasicMaterial map={canvasTex("clk" + Math.floor(t / 3), 200, 200, clock(t * 0.12))} transparent toneMapped={false} /></mesh>
      {[["SCEINCE", "CLUB", "#2f7de0"], ["PHYSICS", "IS FUN", "#e8423a"], ["1989", "SCHOOL", "#36b856"]].map(([a, b, c], k) => // spot the mistake: SCIENCE spelt wrong
        <mesh key={k} position={C(6.88, 2.4, -3.6 + k * 2.2)} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[1.1, 1.54]} /><meshStandardMaterial map={canvasTex("cp" + k, 300, 420, poster(a, b, c))} roughness={0.9} /></mesh>)}
      {[-3, 0.5].map((z, k) => <group key={k}><mesh position={C(-6.88, 2.4, z)} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[2.2, 1.6]} /><meshBasicMaterial color="#9ad4ff" toneMapped={false} /></mesh>
        <mesh position={C(-6.86, 2.6 + Math.sin(t * 0.05 + k) * 0.1, z - 0.8 + ((t * 0.01 + k * 0.5) % 1.6))} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.6, 0.26]} /><meshBasicMaterial color="#ffffff" toneMapped={false} /></mesh>
        <Box p={C(-6.92, 2.4, z)} s={[0.08, 1.7, 2.3]} c="#ffffff" /></group>)}
      {[-3, 0, 3].flatMap((x) => [-1.5, 1.2].map((z) => <group key={x + "_" + z}>
        <Box p={C(x, 0.74, z)} s={[1.7, 0.08, 0.9]} c="#c89a5a" />{[-0.75, 0.75].map((d) => <Box key={d} p={C(x + d, 0.36, z)} s={[0.08, 0.72, 0.8]} c="#8a6a4a" />)}
        <Box p={C(x, 1.05, z - 0.15)} s={[0.62, 0.52, 0.5]} c="#d8d2c0" />
        <mesh position={C(x, 1.07, z + 0.106)}><planeGeometry args={[0.48, 0.36]} /><meshBasicMaterial map={pc} toneMapped={false} /></mesh>
        <Box p={C(x, 0.8, z + 0.3)} s={[0.5, 0.03, 0.16]} c="#cfc8b4" />
        <Box p={C(x, 0.45, z + 0.8)} s={[0.5, 0.06, 0.5]} c="#2f7de0" /></group>))}
      <Box p={C(-4, 0.5, -4.6)} s={[2, 1, 0.9]} c="#8a5a3a" /><Box p={C(-4.5, 1.12, -4.5)} s={[0.35, 0.24, 0.3]} c="#e8423a" />{/* teacher desk + apple box */}
      <mesh position={C(-3.4, 1.3, -4.5)} rotation={[0.4, t * 0.04, 0]} castShadow><sphereGeometry args={[0.28, 24, 16]} /><meshStandardMaterial color="#2f8ae0" roughness={0.6} /></mesh>
      <Box p={C(5.6, 1.2, -5.5)} s={[2, 2.4, 0.6]} c="#9a7448" />{[0.5, 1.2, 1.9].map((y, i) => <Box key={y} p={C(5.6, y, -5.25)} s={[1.8, 0.4, 0.1]} c={["#e8423a", "#36b856", "#f2c230"][i]} />)}
      {[[-6, 5], [6, 5], [-6, -5]].map(([x, z], i) => <group key={i}><Box p={C(x, 0.3, z)} s={[0.5, 0.6, 0.5]} c="#c86a3a" /><mesh position={C(x, 0.95, z)} castShadow><sphereGeometry args={[0.45, 16, 12]} /><meshStandardMaterial color="#3aa84a" roughness={0.9} /></mesh></group>)}
      <pointLight position={C(0, 4, 0)} intensity={8} distance={16} color="#fff1dc" />
    </group>);
};

// ---- hook: the formulas burst off the board as bright blocks flying at the camera
const EX = 9;
const BCOL = ["#e8423a", "#2f7de0", "#f2c230", "#36b856", "#a05ad8", "#f08a2c"];
const Blocks: React.FC<{ f: number }> = ({ f }) => <>{Array.from({ length: 64 }, (_, i) => { const d = f - EX, sx = ((i * 37) % 16) / 15 - 0.5, sy = ((i * 11) % 8) / 7 - 0.5;
  const at = C(sx * 4.8 + sx * d * 0.05, 2.2 + sy * 2 + d * 0.04 * (1 + (i % 3)) - d * d * 0.0012, -5.8 + d * (0.12 + (i % 5) * 0.04));
  return <mesh key={i} position={at} rotation={[d * 0.1 + i, d * 0.13, i]} castShadow><boxGeometry args={[0.32, 0.32, 0.32]} /><meshStandardMaterial color={BCOL[i % 6]} roughness={0.5} /></mesh>; })}</>;
const HOOKCAM = (t: number): Cam => { if (t < EX) return push({ pos: C(0, 2.0, -0.7), look: C(0, 2.05, -6), fov: 52 }, t, 0, 0.006);
  return glide({ pos: C(0, 2.0, -0.76), look: C(0, 2.05, -6), fov: 52 }, { pos: C(1.4, 1.7, 4.6), look: C(0, 1.9, -5), fov: 54, roll: 0.06 }, t, EX, EX + 40); };

// a tower of blocks that grows, and a block car that drives (the "fun stuff")
const Tower: React.FC<{ at: V3; n: number }> = ({ at, n }) => <>{Array.from({ length: Math.max(0, Math.min(12, Math.floor(n))) }, (_, i) =>
  <mesh key={i} position={add(at, [Math.sin(i) * 0.08, 0.2 + i * 0.4, 0])} rotation={[0, i * 0.4, 0]} castShadow><boxGeometry args={[0.7, 0.4, 0.7]} /><meshStandardMaterial color={BCOL[i % 6]} roughness={0.5} /></mesh>)}</>;
const Car: React.FC<{ at: V3 }> = ({ at }) => <group position={at}><Box p={[0, 0.4, 0]} s={[1.4, 0.4, 0.7]} c="#e8423a" /><Box p={[0, 0.8, 0]} s={[0.8, 0.4, 0.6]} c="#2f7de0" />
  {[[-0.45, 0.4], [0.45, 0.4], [-0.45, -0.4], [0.45, -0.4]].map(([x, z], i) => <mesh key={i} position={[x, 0.2, z]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.2, 0.2, 0.12, 16]} /><meshStandardMaterial color="#1a1a22" /></mesh>)}</group>;
const Confetti: React.FC<{ f: number; at: V3; n?: number }> = ({ f, at, n = 40 }) => <>{Array.from({ length: n }, (_, i) => { const a = i * 2.39;
  return <mesh key={i} layers={1} position={[at[0] + Math.cos(a) * (0.6 + f * 0.08), at[1] + 2.4 + Math.sin(i) * 1.5 - f * 0.035 * (1 + i % 3), at[2] + Math.sin(a) * (0.6 + f * 0.08)]} rotation={[f * 0.2 + i, f * 0.1, 0]}>
    <planeGeometry args={[0.12, 0.2]} /><meshBasicMaterial color={BCOL[i % 6]} side={2} toneMapped={false} /></mesh>; })}</>;

const PLAN: [number, (t: number, d: number) => Cam, ((t: number, d: number) => Cam)?][] = [
  [0, (t) => HOOKCAM(t)],
  [W("and"), (t) => push({ pos: C(0.4, 1.9, 7.0), look: C(-0.4, 1.9, 2.4), fov: 48, roll: 0.04 }, t, 0, 0.006),
    (t) => push({ pos: C(-1.8, 1.8, 5.0), look: C(-1.0, 1.9, 2.4), fov: 44, roll: -0.04 }, t, 0, 0.006)],
  [W("you"), (t, d) => glide({ pos: C(-0.6, 2.4, -1.0), look: C(0, 2.3, -5.9), fov: 46 }, { pos: C(0.3, 2.4, -2.4), look: C(0, 2.35, -5.9), fov: 42, roll: 0.03 }, t, 0, d)],
  [W("david"), (t) => push({ pos: OF(-2.4, 1.7, 0.6), look: OF(-0.7, 1.7, -2.6), fov: 46, roll: -0.03 }, t, 0, 0.005),
    (t) => push({ pos: OF(0.15, 1.35, -2.45), look: OF(0, 1.27, -3.3), fov: 44, roll: 0.02 }, t, 0, 0.006)],
  [W("built"), (t, d) => glide({ pos: C(5, 3.4, 7), look: C(0, 1.0, -1.5), fov: 50 }, { pos: C(3.6, 3.0, 6.2), look: C(0, 1.1, -1.5), fov: 48, roll: 0.03 }, t, 0, d)],
  [W("physics", 2), (t, d) => glide({ pos: C(-1.6, 2.3, -2.6), look: C(-1.4, 2.2, -5.9), fov: 44, roll: -0.03 }, { pos: C(1.4, 2.3, -2.6), look: C(1.4, 2.2, -5.9), fov: 44, roll: 0.03 }, t, 0, d)],
  [W("experiments"), (t) => push({ pos: OF(0.5, 1.5, -1.7), look: OF(0, 1.27, -3.3), fov: 42, roll: -0.02 }, t, 0, 0.008)],
  [W("but"), (t) => push({ pos: C(-2.2, 1.3, 4.4), look: C(0, 1.5, -0.6), fov: 46, roll: 0.04 }, t, 0, 0.005),
    (t) => push({ pos: C(2.6, 1.9, 4.0), look: C(0, 1.5, -0.6), fov: 44, roll: -0.04 }, t, 0, 0.005)],
  [W("they"), (t) => push({ pos: C(3.4, 2.2, 8.4), look: C(1.2, 1.6, 3.4), fov: 48, roll: 0.03 }, t, 0, 0.005),
    (t) => { const a = 0.6 - t * 0.012; return { pos: add(C(1.2, 2.4, 3.4), [Math.sin(a) * 4.4, 0, Math.cos(a) * 4.4]), look: C(1.2, 1.8, 3.4), fov: 50, roll: -0.03 }; }],
  [W("baszucki", 2), (t) => push({ pos: OF(-2.8, 1.8, -0.2), look: OF(-1.0, 1.75, -2.3), fov: 44, roll: 0.04 }, t, 0, 0.006)],
  [W("and", 2), (t) => push({ pos: OF(0.6, 1.9, 0.6), look: OF(-1.0, 2.0, -2.3), fov: 44, roll: -0.03 }, t, 0, 0.006)],
  [W("a", 3), (t) => { const a = -0.5 + t * 0.008; return { pos: [Math.sin(a) * 6.4, 2.0, 1 + Math.cos(a) * 6.4], look: [0, 1.6, 1.0], fov: 48, roll: 0.03 }; },
    (t, d) => glide({ pos: [0, 5.5, -26], look: [0, 1.2, -38], fov: 50 }, { pos: [2.5, 3.2, -30], look: [0, 1.3, -38], fov: 46, roll: 0.03 }, t, 0, d)],
  [W("years"), (t) => push({ pos: [0, 2.1, 6.6], look: [0, 2.0, 1.0], fov: 46, roll: -0.03 }, t, 0, 0.006),
    (t) => push({ pos: [-2.4, 1.8, 5.6], look: [0, 1.6, 1.0], fov: 46, roll: 0.03 }, t, 0, 0.005)],
  [W("but", 2), (t) => push({ pos: [0.2, 1.8, 4.8], look: [0, 1.85, 1.0], fov: 42, roll: 0.04 }, t, 0, 0.007)],
  [W("its"), (t) => push({ pos: [0, 2.2, 6.4], look: [0, 2.3, 1.0], fov: 46, roll: -0.03 }, t, 0, 0.006),
    (t) => push({ pos: [1.8, 2.0, 5.4], look: [0, 2.2, 1.0], fov: 46, roll: 0.03 }, t, 0, 0.006)],
  [W("it", 5), (t) => { const a = 0.3 - t * 0.01; return { pos: [Math.sin(a) * 5.2, 2.3, 1 + Math.cos(a) * 5.2], look: [0, 2.2, 1.0], fov: 50, roll: 0.04 }; }],
  [W("so"), (t) => push({ pos: C(0.2, 2.2, 6.4), look: C(0, 2.3, 1.6), fov: 50, roll: -0.03 }, t, 0, 0.004),
    (t) => push({ pos: C(-1.6, 2.2, 5.8), look: C(-0.2, 2.3, 1.6), fov: 50, roll: 0.03 }, t, 0, 0.004)],
  [T - 25, (t, d) => glide({ pos: C(1.4, 1.8, 3.4), look: C(0, 1.9, -5), fov: 52 }, HOOKCAM(0), t, 0, d - 1)],
];
const S = (i: number) => PLAN[i][0];
const alt = (c: Cam, k: number): Cam => { const [lx, ly, lz] = c.look, dx = c.pos[0] - lx, dz = c.pos[2] - lz, r = (k % 2 ? 1 : -1) * 0.6;
  return { ...c, pos: [lx + (dx * Math.cos(r) - dz * Math.sin(r)) * 0.8, ly + (c.pos[1] - ly) * 0.9, lz + (dx * Math.sin(r) + dz * Math.cos(r)) * 0.8], roll: -(c.roll ?? 0), fov: (c.fov ?? 45) - 3 }; };
// a new picture about every second: shots longer than 42 frames get a second angle halfway
export const SHOTS: Shot[] = PLAN.flatMap(([from, cam, second], i) => { const to = PLAN[i + 1]?.[0] ?? T, d = to - from;
  if (i === 0 || i === PLAN.length - 1 || d <= 42) return [{ from, to, cam: (f: number) => cam(f - from, d) }];
  const mid = from + Math.round(d / 2);
  return [{ from, to: mid, cam: (f: number) => cam(f - from, d) }, { from: mid, to, cam: (f: number) => second ? second(f - mid, to - mid) : alt(cam(f - from, d), i) }]; });
const HITS = [EX, W("nobody"), W("1989"), W("interactive"), W("experiments"), W("didn't"), W("fun"), W("noticed"), W("idea"), W("cassel"), W("wasn't"), W("dynablocks")];
const LABELS: Label[] = [
  { at: W("nobody"), until: S(2), title: "THE KIDS:", joke: "HAD OTHER PLANS", color: "#e8423a" },
  { at: W("1989"), until: S(3), title: "THE YEAR 1989", joke: "NO ROBLOX YET", color: "#a05ad8" },
  { at: W("interactive"), until: S(4), title: "INTERACTIVE PHYSICS", joke: "VERY SERIOUS.", color: "#2f7de0" },
  { at: W("built"), until: S(5), title: "BUILT FOR SCHOOL", joke: "HOMEWORK MODE", color: "#36b856" },
  { at: W("physics", 2), until: S(6), title: "PHYSICS LESSONS", joke: "ZZZ...", color: "#5a5650" },
  { at: W("experiments"), until: S(7), title: "EXPERIMENTS", joke: "BALL. RAMP. DONE.", color: "#f08a2c" },
  { at: W("didn't"), until: S(8), title: "THE KIDS:", joke: "NAH.", color: "#e8423a" },
  { at: W("fun"), until: S(9), title: "FUN STUFF", joke: "NOT ON THE TEST", color: "#f2a020" },
  { at: W("noticed"), until: S(10), title: "BASZUCKI:", joke: "WAIT A MINUTE...", color: "#2f7de0" },
  { at: W("idea"), until: S(11), title: "THE IDEA", joke: "KIDS MAKE THE GAMES", color: "#36b856" },
  { at: W("world"), until: S(12), title: "BUILD FOR EACH OTHER", color: "#a05ad8" },
  { at: W("years"), until: S(13), title: "YEARS LATER", joke: "BASZUCKI + CASSEL", color: "#2f7de0" },
  { at: W("twist") - 4, until: S(14), title: "BUT HERE'S THE TWIST", color: "#f2a020" },
  { at: W("wasn't"), until: S(15), title: "FIRST NAME:", joke: "NOT ROBLOX", color: "#e8423a" },
  { at: W("dynablocks"), until: S(16), title: "DYNABLOCKS!", joke: "SAY IT 3 TIMES FAST", color: "#36b856" },
  { at: W("honest"), until: T - 25, title: "BE HONEST", joke: "SCHOOL OR ROBLOX?", color: "#2f7de0" },
];
const SKY = canvasTex("robloxSky", 64, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#2f7ff0"); gr.addColorStop(0.55, "#7fc4ff"); gr.addColorStop(1, "#ffe2a8"); g.fillStyle = gr; g.fillRect(0, 0, 64, 512); });
const dist = (c: Cam) => Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]);

export const Roblox2: React.FC = () => {
  const f = useCurrentFrame();
  const shot = shotAt(SHOTS, f), cam = shot.cam(f);
  const inClass = f < S(3) || (f >= S(4) && f < S(6)) || (f >= S(7) && f < S(9)) || f >= S(16);
  const inPc = (f >= S(3) && f < S(4)) || (f >= S(6) && f < S(7)) || (f >= S(9) && f < S(11));
  const exploded = f >= EX && f < S(2);
  const scr = f < S(4) ? 0 : f < S(7) ? 1 : 2, u = ((f - S(6)) / 40) % 1;
  const screen = canvasTex("ipbig" + scr + "_" + Math.round(Math.max(0, u) * 20), 640, 480, ipScreen(scr, Math.max(0, u)));
  const tower = (f - S(8)) / 3;
  return (
    <AbsoluteFill>
      <Scene3D cam={cam} hits={HITS} bg={SKY} sun={[20, 40, 30]} exposure={1.1}>
        <Ink focus={dist(cam)} blur={f < S(1) ? 3 : 5} />
        <ambientLight intensity={0.6} />
        <Obby t={f} sign="SPAWN" />
        {inClass && <Classroom t={f} full={!exploded} scr={f >= S(7) ? 2 : f >= S(4) ? 1 : 0} u={(f % 40) / 40} />}
        {inPc && <PcRoom screen={screen} t={f} words={[["PHYSICS", "SCIENCE", "1989"], ["F = MA", "LAB", "FAIR"]]} />}
        {/* hook + loop end: a student at the board, then the formulas burst into blocks */}
        {(f < S(1) || f >= T - 25) && <Blocky L={HERO} at={C(0.6, 0, -4.9)} ry={-0.25} pose={exploded ? "ears" : "stand"} mood={exploded ? "shock" : "smile"} ph={f * 0.4} />}
        {f >= EX && f < S(1) && <><Blocks f={f} /><Card k={"hb" + Math.round((f - EX) / 2)} px={[500, 500]} draw={burst(Math.min(1, (f - EX) / 18))} at={C(0, 2.3, -5.6)} w={5} face="full" /></>}
        {/* snapback: Quirk shocked, kids cheer at a block tower */}
        {f >= S(1) && f < S(2) && <>
          <Toon3D look={QUIRK} expr={f >= W("nobody") ? "shock" : "nervous"} pose={f >= W("nobody") ? "armsUp" : "stand"} at={C(-1.0, 0, 2.6)} seed={11} />
          <Tower at={C(1.0, 0, 2.6)} n={12} />
          {[0, 1].map((i) => <Blocky key={i} L={KIDS[i]} at={C(2.2 - i * 4.6, 0, 2.2)} ry={i ? 0.4 : -0.4} pose="cheer" ph={f * 0.4 + i} mood="smile" />)}</>}
        {f >= W("1989") && f < S(3) && <Card k="cal1989" px={[400, 400]} draw={calendar("YEAR", "1989")} at={C(0, 2.3, -5.6)} w={1.4 * (1 + 0.3 * Math.max(0, 1 - (f - W("1989")) / 4))} face={[0, 0, 0.04]} />}
        {/* the maker and his program */}
        {((f >= S(3) && f < S(4)) || (f >= S(9) && f < S(11))) && <>
          <Toon3D look={MAKER} expr={f >= S(10) ? "happy" : f >= S(9) ? "shock" : "smile"} pose={f >= S(10) ? "point" : f >= S(9) ? "armsUp" : "stand"} at={OF(-1.0, 0, -2.3)} seed={8} />
          {f >= S(9) && f < S(10) && <Card k="q9" px={[300, 300]} draw={qmark} at={OF(-1.0, 2.45, -2.2)} w={0.6} face="cam" />}
          {f >= W("idea") && <Card k="bulb" px={[300, 300]} draw={bulb} at={OF(-1.0, 2.5 + Math.sin(f * 0.2) * 0.04, -2.2)} w={0.7 * Math.min(1, (f - W("idea") + 2) / 5)} face="cam" />}</>}
        {/* the classroom kids: at their desks, then building fun stuff */}
        {((f >= S(4) && f < S(6)) || (f >= S(7) && f < S(9))) && [-3, 0, 3].map((x, i) => <Blocky key={i} L={KIDS[i + 1]} at={C(x + 0.3, 0, -2.4)} ry={0} pose={f >= W("fun") ? "cheer" : "stand"} ph={f * 0.4 + i} mood={f >= W("didn't") && f < S(8) ? "shock" : "smile"} />)}
        {((f >= S(4) && f < S(5)) || (f >= S(7) && f < S(7) + 30)) && <Card k="coin" px={[200, 200]} draw={coin} at={C(3.55, 0.9, 1.35)} w={0.2} face="cam" />}
        {f >= S(8) && f < S(9) && <><Tower at={C(1.2, 0, 3.4)} n={tower} /><Car at={C(-2.5 + ((f - S(8)) * 0.07) % 5, 0, 4.4)} />
          {f >= W("fun") && <Confetti f={f - W("fun")} at={C(1.2, 1.5, 3.4)} />}</>}
        {/* a world where kids build for each other */}
        {f >= S(11) && f < S(12) && <>
          {Array.from({ length: 6 }, (_, i) => <Blocky key={i} L={KIDS[i]} at={[-3.2 + i * 1.3, 0, 1.0 + (i % 2) * 0.8]} ry={Math.sin(i * 3) * 0.3} pose={i % 2 ? "cheer" : "walk"} ph={f * 0.4 + i} mood="smile" />)}
          <Tower at={[0, 0, -1.6]} n={(f - S(11)) / 3} />
          {Array.from({ length: 12 }, (_, i) => <Blocky key={"o" + i} L={KIDS[i % 6]} at={[-4.6 + (i % 4) * 2.6 + (Math.floor(i / 4) % 2) * 0.9, -0.4, -36 - Math.floor(i / 4) * 1.6]} pose="cheer" ph={f * 0.4 + i} mood="smile" />)}</>}
        {/* years later: Baszucki and Cassel build it */}
        {f >= S(12) && f < S(13) && <>
          <Toon3D look={MAKER} expr="happy" pose="point" at={[-1.3, 0, 1.0]} seed={8} />
          <Toon3D look={PARTNER} expr="grin" pose="hold" at={[1.3, 0, 1.0]} seed={5} />
          <Tower at={[0, 0, -0.6]} n={(f - S(12)) / 2.5} />
          {f < W("he") + 6 && <Card k="calyrs" px={[400, 400]} draw={calendar("YEARS", "LATER")} at={[0, 2.6, 1.3]} w={1.2} face="cam" />}
          {f >= W("cassel") && <Confetti f={f - W("cassel")} at={[0, 1, 0.6]} n={30} />}</>}
        {f >= S(13) && f < S(14) && <><Toon3D look={QUIRK} expr="grin" pose="point" at={[0, 0, 1.0]} seed={11} /><Card k="tw" px={[300, 300]} draw={qmark} at={[0.7, 2.4, 1.1]} w={0.5} face="cam" /></>}
        {/* the first name */}
        {f >= S(14) && f < S(15) && <>
          <Card k="rbx" px={[800, 260]} draw={nameSign("ROBLOX", "#e8423a")} at={[0, 2.4, 1.0]} w={2.6} face="cam" />
          {f >= W("wasn't") && <Card k="nope" px={[600, 250]} draw={stamp("NOPE")} at={[0.2, 2.3, 1.3]} w={2.2 * (1 + 0.5 * Math.max(0, 1 - (f - W("wasn't")) / 4))} face={[0, 0, -0.15]} />}
          <Toon3D look={QUIRK} expr="smug" pose="shrug" at={[-1.6, 0, 1.6]} seed={11} /></>}
        {f >= S(15) && f < S(16) && <>
          <Card k="dyna" px={[800, 260]} draw={nameSign("DYNABLOCKS", "#2f7de0")} at={[0, 2.5, 1.0]} w={2.5 * (1 + 0.3 * Math.max(0, 1 - (f - W("dynablocks")) / 5))} face="cam" />
          {[-2.2, -0.8, 0.8, 2.2].map((x, i) => <Blocky key={i} L={KIDS[i]} at={[x, 0, 1.8]} pose="cheer" ph={f * 0.4 + i} mood="smile" />)}
          {f >= W("dynablocks") && <Confetti f={f - W("dynablocks")} at={[0, 1, 1]} n={50} />}</>}
        {/* ending: Quirk + the student, be honest */}
        {f >= S(16) && f < T - 25 && <>
          <Toon3D look={QUIRK} expr={f >= W("know") ? "laugh" : "smug"} pose="shrug" at={C(-1.0, 0, 1.6)} seed={11} />
          <Blocky L={HERO} at={C(1.1, 0, 1.6)} ry={-0.3} pose="stand" mood="smile" /></>}
      </Scene3D>
      {!getInputProps().clean && <Overlay words={words} labels={LABELS} hook={["WHAT IF", "ROBLOX", "WAS A SCHOOL PROGRAM?"]} hookUntil={S(1)} series={13}
        cta={{ at: W("world"), until: S(13), text: "COMMENT: SCHOOL OR ROBLOX?" }} highlight={["ROBLOX", "SCHOOL", "1989", "PHYSICS", "KIDS", "FUN", "DYNABLOCKS", "BASZUCKI", "CASSEL"]} />}
      {!getInputProps().silent && <Audio src={staticFile("roblox2/mix.wav")} />}
    </AbsoluteFill>
  );
};
export const BOOMS = HITS.map((h) => (h / 30).toFixed(2)).join(",");
