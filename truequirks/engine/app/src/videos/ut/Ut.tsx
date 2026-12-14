// Myth #15 "What if Ultimate Team started as a cheap ten-dollar extra?" (Thu 17 Dec 2026). Built on Roblox2.tsx.
// Sets: a gamer's living room (P, our own) and the night stadium from ../fifa/world. All flags/clubs/cards are invented (no real badges or players).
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
import { Stadium, Box, GameBox, Ball } from "../fifa/world";
import { stamp, calendar, burst, coin, cash, banner, goldCard, pad, screen as moneyScreen } from "../fifa/cards";
import raw from "../../../public/ut/voice.json";

const words = raw as Word[];
export const UT_FRAMES = Math.ceil((words[words.length - 1].e + 0.35) * 30);
const T = UT_FRAMES;
const W = (w: string, n = 1) => { let k = 0; for (const x of words) if (x.w.replace(/[^\w']/g, "").toLowerCase() === w && ++k === n) return Math.round(x.s * 30); throw new Error("word not in voice: " + w + " #" + n); };
const P = (x: number, y: number, z: number): V3 => [-200 + x, y, z]; // the living room
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
type G = CanvasRenderingContext2D;
// real player + club NAMES only (owner ok 14 Dec): cartoon faces, no badges, no EA card design
const STARS: [string, string, string][] = [["SALAH", "LIVERPOOL", "#d8262e"], ["YAMAL", "BARCELONA", "#a50044"], ["MBAPPÉ", "REAL MADRID", "#f4f4f4"],
  ["BELLINGHAM", "REAL MADRID", "#f4f4f4"], ["KANE", "BAYERN", "#dc052d"], ["HAALAND", "MAN CITY", "#6cabdd"]];
const starCard = (k: number) => (g: G) => { const [name, club, shirt] = STARS[k % 6];
  g.beginPath(); g.moveTo(20, 40); g.lineTo(150, 10); g.lineTo(280, 40); g.lineTo(280, 330); g.lineTo(150, 410); g.lineTo(20, 330); g.closePath();
  g.fillStyle = ["#f2c230", "#e8b020", "#ffd84a"][k % 3]; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
  txt(g, String(99 - (k % 6)), 82, 100, 64, "#4a3410", 0); g.fillStyle = "#f6c294"; g.beginPath(); g.arc(165, 175, 52, 0, Math.PI * 2); g.fill(); g.lineWidth = 6; g.stroke();
  g.fillStyle = shirt; g.beginPath(); g.ellipse(165, 290, 82, 52, 0, Math.PI, 0); g.fill(); g.stroke();
  txt(g, club, 165, 268, Math.min(20, 118 / (0.72 * club.length)), shirt === "#f4f4f4" ? "#2a2a2a" : "#ffffff", 0);
  txt(g, name, 150, 352, Math.min(36, 150 / (0.74 * name.length)), "#4a3410", 0); };
const liverpool = (g: G) => { rect(g, 10, 10, 380, 240, "#d8262e", 10); g.fillStyle = "#ffffff"; g.fillRect(14, 96, 372, 70); txt(g, "LIVERPOOL", 200, 132, 58, "#d8262e", 10, "#ffffff"); };
const GAMER: Look = { shirt: "#1f6ae0", hair: "#2a1a10", number: "10" };
const MATES: Look[] = [{ shirt: "#e8423a", hair: "#141218" }, { shirt: "#36b856", hair: "#7a4a20", glasses: true }];
const CASH_COL = ["#e8423a", "#2f7de0", "#f2c230", "#36b856", "#a05ad8", "#f08a2c"];

// ---- drawings (our own)
const packFace = (g: G) => { const gr = g.createLinearGradient(0, 0, 0, 700); gr.addColorStop(0, "#fff2a0"); gr.addColorStop(0.5, "#f2c230"); gr.addColorStop(1, "#c88a10");
  g.fillStyle = gr; g.fillRect(0, 0, 500, 700); g.lineWidth = 14; g.strokeStyle = INK; g.strokeRect(7, 7, 486, 686);
  g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.moveTo(0, 220); g.lineTo(500, 80); g.lineTo(500, 150); g.lineTo(0, 290); g.fill();
  txt(g, "PACK", 250, 330, 140, "#ffffff", 16); txt(g, "GOLD", 250, 470, 90, "#fff4c0", 12, "#8a5a10"); txt(g, "★ ★ ★", 250, 590, 60, "#ffffff", 8, "#8a5a10"); };
const flag = (g: G) => { rect(g, 10, 10, 580, 380, "#7a4ab8", 12); g.fillStyle = "#f2c230"; g.beginPath(); g.moveTo(14, 390); g.lineTo(586, 14); g.lineTo(586, 120); g.lineTo(120, 390); g.fill();
  g.fillStyle = "#ffffff"; g.beginPath(); g.arc(300, 200, 70, 0, 7); g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  g.fillStyle = INK; for (const [x, y] of [[300, 200], [262, 168], [338, 168], [270, 238], [330, 238]]) { g.beginPath(); g.arc(x, y, 14, 0, 7); g.fill(); } };
const bronze = (g: G) => { g.beginPath(); g.moveTo(20, 40); g.lineTo(150, 10); g.lineTo(280, 40); g.lineTo(280, 330); g.lineTo(150, 410); g.lineTo(20, 330); g.closePath();
  const gr = g.createLinearGradient(0, 0, 300, 410); gr.addColorStop(0, "#d8945a"); gr.addColorStop(1, "#8a5228"); g.fillStyle = gr; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
  txt(g, "51", 82, 100, 64, "#3a1e08", 0); g.fillStyle = "#f6c294"; g.beginPath(); g.arc(165, 175, 52, 0, 7); g.fill(); g.lineWidth = 6; g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(148, 168, 7, 0, 7); g.arc(182, 168, 7, 0, 7); g.fill(); g.lineWidth = 6; g.beginPath(); g.arc(165, 212, 18, 3.6, 5.8); g.stroke(); // sad face
  g.fillStyle = "#6a4a2a"; g.beginPath(); g.ellipse(165, 290, 82, 52, 0, Math.PI, 0); g.fill(); g.stroke(); txt(g, "SUB KEEPER", 150, 350, 30, "#3a1e08", 0); };
const priceTag = (s: string, c: string) => (g: G) => { g.beginPath(); g.moveTo(60, 20); g.lineTo(480, 20); g.lineTo(480, 260); g.lineTo(60, 260); g.lineTo(10, 140); g.closePath();
  g.fillStyle = c; g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke(); g.fillStyle = "#ffffff"; g.beginPath(); g.arc(60, 140, 18, 0, 7); g.fill(); g.stroke();
  txt(g, s, 270, 146, s.length > 4 ? 100 : 140, "#ffffff", 14); };
const download = (u: number) => (g: G) => { g.fillStyle = "#0c1428"; g.fillRect(0, 0, 1024, 576); txt(g, "ULTIMATE TEAM", 512, 110, 70, "#ffffff", 0);
  rect(g, 212, 250, 600, 90, "#1a2440", 8); g.fillStyle = "#3aff6a"; g.fillRect(222, 260, 580 * Math.min(1, u), 70);
  txt(g, Math.round(Math.min(1, u) * 100) + "%", 512, 300, 54, "#ffffff", 10); txt(g, u >= 1 ? "DOWNLOADED!" : "DOWNLOADING...", 512, 450, 56, u >= 1 ? "#ffd23a" : "#9ab0d8", 0); };
const tvMenu = (g: G) => { g.fillStyle = "#101a3a"; g.fillRect(0, 0, 1024, 576); txt(g, "OPEN PAKC?", 512, 160, 96, "#ffd23a", 12); // spot the mistake: PACK spelt wrong
  for (let i = 0; i < 3; i++) { rect(g, 160 + i * 250, 260, 200, 240, ["#f2c230", "#d8945a", "#cfd4dc"][i], 8); txt(g, ["GOLD", "BRONZE", "SILVER"][i], 260 + i * 250, 380, 40, INK, 0); } };
const poster = (a: string, b: string, bg: string) => (g: G) => { rect(g, 6, 6, 288, 408, bg, 8); txt(g, a, 150, 150, a.length > 6 ? 50 : 70, "#ffd23a", 10); txt(g, b, 150, 290, 60, "#ffffff", 8); };
const quirkCard = (g: G) => { goldCard(3)(g); g.fillStyle = "#f2c230"; g.fillRect(100, 120, 130, 120); txt(g, "TQ", 165, 185, 80, "#ffffff", 10, "#8a5a10"); txt(g, "QUIRK", 150, 350, 40, "#4a3410", 0); };
const qmark = (g: G) => { txt(g, "?!", 150, 150, 220, "#ffd23a", 22); };

// ---- a 3D pack: gold slab with a painted face; glow when lit
const Pack: React.FC<{ at: V3; ry?: number; s?: number; glow?: number; rx?: number }> = ({ at, ry = 0, s = 1, glow = 0.6, rx = 0 }) => (
  <group position={at} rotation={[rx, ry, 0]} scale={s}>
    <mesh castShadow><boxGeometry args={[0.5, 0.7, 0.06]} /><meshStandardMaterial color="#f2c230" metalness={0.6} roughness={0.25} emissive="#ffb020" emissiveIntensity={glow} /></mesh>
    <mesh position={[0, 0, 0.032]}><planeGeometry args={[0.5, 0.7]} /><meshBasicMaterial map={canvasTex("packface", 500, 700, packFace)} toneMapped={false} /></mesh>
    <mesh position={[0, 0, -0.032]} rotation={[0, Math.PI, 0]}><planeGeometry args={[0.5, 0.7]} /><meshBasicMaterial map={canvasTex("packface", 500, 700, packFace)} toneMapped={false} /></mesh>
  </group>);
// light rays bursting out of an opened pack (NOINK layer)
const Rays: React.FC<{ at: V3; f: number; n?: number }> = ({ at, f, n = 14 }) => <group position={at} rotation={[0, 0, f * 0.02]}>{Array.from({ length: n }, (_, i) =>
  <mesh key={i} layers={1} rotation={[0, 0, (i / n) * Math.PI * 2]} position={[0, 0, -0.05]}><planeGeometry args={[0.16, 4.5 * Math.min(1, f / 10)]} />
    <meshBasicMaterial color={i % 2 ? "#fff4b0" : "#ffcf40"} transparent opacity={0.55} toneMapped={false} depthWrite={false} /></mesh>)}</group>;
const Beam: React.FC<{ at: V3; h?: number }> = ({ at, h = 14 }) => <mesh layers={1} position={add(at, [0, h / 2, 0])}><coneGeometry args={[3.2, h, 32, 1, true]} />
  <meshBasicMaterial color="#fff2c0" transparent opacity={0.13} toneMapped={false} depthWrite={false} side={2} /></mesh>;
// cards flying out of something (packs, the money machine): seeded paths
const Spray: React.FC<{ f: number; at: V3; draw: (k: number) => (g: G) => void; n?: number; w?: number; up?: number }> = ({ f, at, draw, n = 14, w = 0.35, up = 0.09 }) => <>{Array.from({ length: n }, (_, i) => {
  const a = i * 2.39, d = Math.max(0, f - (i % 5) * 2), r = d * (0.035 + (i % 3) * 0.012);
  return <Card key={i} k={"sp" + i % 6 + draw.name} px={[300, 420]} draw={draw(i % 6)} at={[at[0] + Math.cos(a) * r, at[1] + d * up - d * d * 0.0016 * (1 + i % 2), at[2] + Math.sin(a) * r]} w={w} face="cam" />; })}</>;
const CashRain: React.FC<{ f: number; at: V3; n?: number; spread?: number }> = ({ f, at, n = 36, spread = 7 }) => <>{Array.from({ length: n }, (_, i) =>
  <Card key={i} k="cash" px={[300, 150]} draw={cash} at={[at[0] + (((i * 37) % 29) / 28 - 0.5) * spread, at[1] + 6 - ((f * 0.06 + i * 0.37) % 7), at[2] + (((i * 53) % 23) / 22 - 0.5) * spread]} w={0.6} face="cam" />)}</>;
// the money machine: packs go in, cash comes out
const Machine: React.FC<{ at: V3; f: number }> = ({ at, f }) => <group position={at}>
  <Box p={[0, 1.2, 0]} s={[2.4, 2.4, 1.6]} c="#2f7de0" /><Box p={[0, 2.6, 0]} s={[1.4, 0.4, 1.0]} c="#f2c230" /><Box p={[1.3, 0.8, 0]} s={[0.3, 0.5, 0.9]} c="#36b856" />
  <Box p={[0, 1.4, 0.82]} s={[1.6, 0.9, 0.05]} c="#0c1428" />
  <mesh position={[0, 1.4, 0.85]}><planeGeometry args={[1.5, 0.8]} /><meshBasicMaterial map={canvasTex("mach" + Math.floor(f / 6) % 2, 512, 256, (g) => { g.fillStyle = "#0c1428"; g.fillRect(0, 0, 512, 256); txt(g, Math.floor(f / 6) % 2 ? "$$$$" : "$$$", 256, 128, 120, "#3aff6a", 0); })} toneMapped={false} /></mesh>
  {[-0.7, 0.7].map((x) => <mesh key={x} position={[x, 0.15, 0.9]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.2, 0.2, 0.15, 20]} /><meshStandardMaterial color="#1a1a22" /></mesh>)}
  <mesh position={[0, 2.9, 0]} rotation={[0, f * 0.15, 0]}><cylinderGeometry args={[0.25, 0.25, 0.3, 20]} /><meshStandardMaterial color="#e8423a" emissive="#e8423a" emissiveIntensity={f % 10 < 5 ? 1.5 : 0.2} /></mesh>
</group>;

// ---- the living room at P(): big TV on the back wall, sofa, coffee table with the pack, console, posters, plant, lamp
const Room: React.FC<{ t: number; tv: THREE_TEX; dark: boolean }> = ({ t, tv, dark }) => (
  <group>
    <Box p={P(0, -0.05, 0)} s={[14, 0.1, 14]} c="#6a4a8a" />
    <Box p={P(0, -0.0, 1.2)} s={[6, 0.02, 4]} c="#e8423a" />{/* rug */}
    <Box p={P(0, 2.2, -6)} s={[14, 4.6, 0.2]} c="#2f9ad8" /><Box p={P(-7, 2.2, 0)} s={[0.2, 4.6, 14]} c="#f2a020" /><Box p={P(7, 2.2, 0)} s={[0.2, 4.6, 14]} c="#36b856" />
    <Box p={P(0, 2.1, -5.85)} s={[4.4, 2.6, 0.12]} c="#15151d" />
    <mesh position={P(0, 2.1, -5.78)}><planeGeometry args={[4.1, 2.3]} /><meshBasicMaterial map={tv} toneMapped={false} /></mesh>
    <Box p={P(0, 0.4, -5.5)} s={[4.8, 0.8, 0.6]} c="#3a2a22" /><Box p={P(1.4, 0.92, -5.5)} s={[0.9, 0.2, 0.5]} c="#f4f4f4" />
        {[["ULTIMATE", "TEAM", "#e8423a", -4.4], ["GOAL", "!!!", "#7a4ab8", 4.4]].map(([a, b, c, x], k) =>
      <mesh key={k} position={P(x as number, 2.5, -5.88)}><planeGeometry args={[1.3, 1.8]} /><meshStandardMaterial map={canvasTex("up" + k, 300, 420, poster(a as string, b as string, c as string))} roughness={0.9} /></mesh>)}
    <mesh position={P(-6.88, 2.4, -1.5)} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[1.8, 1.2]} /><meshStandardMaterial map={canvasTex("upflag", 600, 400, flag)} roughness={0.9} /></mesh>
    {/* sofa facing the TV */}
    <Box p={P(0, 0.35, 2.6)} s={[4.4, 0.7, 1.4]} c="#2a3a8a" /><Box p={P(0, 1.0, 3.2)} s={[4.4, 1.0, 0.4]} c="#2a3a8a" />
    {[-2.3, 2.3].map((x) => <Box key={x} p={P(x, 0.6, 2.6)} s={[0.3, 1.0, 1.4]} c="#24306e" />)}
    {[-1.4, 0, 1.4].map((x, i) => <Box key={i} p={P(x, 0.78, 2.7)} s={[1.2, 0.18, 1.0]} c={["#3a4aa0", "#34449a", "#3a4aa0"][i]} />)}
    {/* coffee table */}
    <Box p={P(0, 0.42, -0.4)} s={[2.2, 0.1, 1.1]} c="#c89a5a" />{[[-0.95, -0.85], [0.95, -0.85], [-0.95, 0.05], [0.95, 0.05]].map(([x, z], i) => <Box key={i} p={P(x, 0.2, z)} s={[0.1, 0.4, 0.1]} c="#8a6a4a" />)}
    <Card k="pad" px={[360, 220]} draw={pad} at={P(-0.6, 0.48, -0.2)} w={0.5} face={[-Math.PI / 2, 0, 0.3]} />
    <Ball at={P(5.4, 0.25, 4.6)} spin={t * 0.02} />
    <Box p={P(-5.6, 0.3, -4.6)} s={[0.6, 0.6, 0.6]} c="#c86a3a" /><mesh position={P(-5.6, 1.0, -4.6)} castShadow><sphereGeometry args={[0.55, 16, 12]} /><meshStandardMaterial color="#3aa84a" roughness={0.9} /></mesh>
    <Box p={P(5.6, 0.9, -4.8)} s={[0.12, 1.8, 0.12]} c="#3a3a44" /><mesh position={P(5.6, 1.9, -4.8)}><coneGeometry args={[0.4, 0.5, 20, 1, true]} /><meshStandardMaterial color="#ffe0a0" emissive="#ffd080" emissiveIntensity={dark ? 0 : 0.8} side={2} /></mesh>
    {!dark && <pointLight position={P(0, 4, 1)} intensity={8} distance={16} color="#fff1dc" />}
  </group>);
type THREE_TEX = ReturnType<typeof canvasTex>;

// ---- hook: the pack glows on the table, bursts open at EX, gold cards fly at the lens
const EX = 9;
const PACK0 = P(0, 1.0, -0.4);
const HOOKCAM = (t: number): Cam => t < EX ? push({ pos: P(0.3, 1.25, 1.6), look: PACK0, fov: 46 }, t, 0, 0.01)
  : glide({ pos: P(0.25, 1.2, 1.4), look: PACK0, fov: 46 }, { pos: P(-1.2, 1.6, 2.6), look: add(PACK0, [0, 0.3, 0]), fov: 50, roll: 0.06 }, t, EX, EX + 45);
const OPEN = (f: number) => f >= EX && f < W("and");
// walkout spot in the dark stadium
const SPOT: V3 = [0, 0, 0];

const PLAN: [number, (t: number, d: number) => Cam, ((t: number, d: number) => Cam)?][] = [
  [0, (t) => HOOKCAM(t)],
  [W("and"), (t) => push({ pos: [5.2, 2.2, 7.4], look: [0, 1.6, 0], fov: 50, roll: 0.04 }, t, 0, 0.006),
    (t) => push({ pos: [-3.0, 1.6, 4.0], look: [0, 1.4, 0.4], fov: 46, roll: -0.04 }, t, 0, 0.006)],
  [W("you"), (t, d) => glide({ pos: P(1.4, 1.5, 0.2), look: P(0, 1.1, 2.5), fov: 48 }, { pos: P(0.6, 1.4, 0.8), look: P(0, 1.1, 2.5), fov: 44, roll: 0.03 }, t, 0, d)],
  [W("lights"), (t) => push({ pos: P(-0.3, 1.3, 1.0), look: P(0.1, 1.2, 2.3), fov: 44, roll: -0.03 }, t, 0, 0.008)],
  [W("flag"), (t) => push({ pos: [0, 1.8, 7.2], look: [0, 2.4, 0], fov: 46, roll: 0.03 }, t, 0, 0.007)],
  [W("club"), (t) => push({ pos: [2.4, 1.6, 6.4], look: [0, 2.3, 0], fov: 46, roll: -0.04 }, t, 0, 0.007)],
  [W("and", 2), (t) => push({ pos: [0, 1.9, 4.6], look: [0, 2.2, 0], fov: 42, roll: 0.02 }, t, 0, 0.009)],
  [W("sound"), (t) => push({ pos: P(-1.4, 1.5, 0.4), look: P(-0.4, 1.2, 2.6), fov: 46, roll: 0.04 }, t, 0, 0.006)],
  [W("but"), (t) => push({ pos: P(1.2, 1.35, -3.3), look: P(1.4, 1.25, -5.3), fov: 46, roll: -0.03 }, t, 0, 0.006),
    (t) => push({ pos: P(0.1, 1.5, -3.1), look: P(1.4, 1.25, -5.3), fov: 46, roll: 0.03 }, t, 0, 0.006)],
  [W("then"), (t) => push({ pos: P(0, 1.9, 1.6), look: P(0, 2.0, -5.8), fov: 48, roll: 0.02 }, t, 0, 0.004),
    (t) => push({ pos: P(-1.8, 1.7, 1.2), look: P(-0.3, 1.9, -5.8), fov: 48, roll: -0.03 }, t, 0, 0.004)],
  [W("ten"), (t) => push({ pos: P(0.2, 1.3, 1.8), look: P(0, 1.3, -0.4), fov: 44, roll: 0.04 }, t, 0, 0.008),
    (t) => push({ pos: P(-1.4, 1.5, 1.4), look: P(0, 1.3, -0.4), fov: 44, roll: -0.03 }, t, 0, 0.008)],
  [W("players"), (t) => push({ pos: P(0.4, 1.6, -1.6), look: P(0, 1.1, 2.6), fov: 50, roll: 0.03 }, t, 0, 0.005),
    (t) => { const a = -0.5 + t * 0.012; return { pos: add(P(0, 1.6, 2.6), [Math.sin(a) * 4.2, 0.2, -Math.cos(a) * 4.2]), look: P(0, 1.2, 2.6), fov: 50, roll: -0.03 }; }],
  [W("by"), (t) => push({ pos: [-14, 4, 12], look: [-20, 6, 0], fov: 50, roll: 0.03 }, t, 0, 0.005)],
  [W("ea's"), (t) => push({ pos: [8, 3, 10], look: [-34, 14, 0], fov: 46, roll: -0.03 }, t, 0, 0.004),
    (t) => push({ pos: [2.0, 1.8, 7.0], look: [0, 1.8, 0], fov: 48, roll: 0.04 }, t, 0, 0.005)],
  [W("in"), (t) => { const a = 0.4 - t * 0.012; return { pos: [Math.sin(a) * 6.5, 2.4, Math.cos(a) * 6.5], look: [0, 1.4, 0], fov: 50, roll: 0.03 }; }],
  [W("but", 2), (t) => push({ pos: P(0.2, 1.6, 1.0), look: P(0, 1.4, -1.6), fov: 44, roll: 0.04 }, t, 0, 0.007)],
  [W("now"), (t) => push({ pos: P(0.4, 1.9, 1.4), look: P(0.3, 1.9, -5.8), fov: 48, roll: -0.03 }, t, 0, 0.005)],
  [W("packs"), (t) => push({ pos: P(0.3, 1.3, 1.4), look: P(0, 1.2, -0.4), fov: 44, roll: 0.04 }, t, 0, 0.008)],
  [W("so"), (t) => push({ pos: P(0.2, 1.6, -1.2), look: P(0, 1.2, 2.6), fov: 50, roll: -0.03 }, t, 0, 0.004),
    (t) => push({ pos: P(-1.6, 1.5, -0.6), look: P(-0.2, 1.2, 2.6), fov: 50, roll: 0.03 }, t, 0, 0.004)],
  [T - 25, (t, d) => glide({ pos: P(-1.2, 1.6, 2.6), look: add(PACK0, [0, 0.3, 0]), fov: 50, roll: 0.06 }, HOOKCAM(0), t, 0, d - 1)],
];
const S = (i: number) => PLAN[i][0];
const alt = (c: Cam, k: number): Cam => { const [lx, ly, lz] = c.look, dx = c.pos[0] - lx, dz = c.pos[2] - lz, r = (k % 2 ? 1 : -1) * 0.6;
  return { ...c, pos: [lx + (dx * Math.cos(r) - dz * Math.sin(r)) * 0.8, ly + (c.pos[1] - ly) * 0.9, lz + (dx * Math.sin(r) + dz * Math.cos(r)) * 0.8], roll: -(c.roll ?? 0), fov: (c.fov ?? 45) - 3 }; };
// a new picture about every second: shots longer than 42 frames get a second angle halfway
export const SHOTS: Shot[] = PLAN.flatMap(([from, cam, second], i) => { const to = PLAN[i + 1]?.[0] ?? T, d = to - from;
  if (i === 0 || i === PLAN.length - 1 || d <= 42) return [{ from, to, cam: (f: number) => cam(f - from, d) }];
  const mid = from + Math.round(d / 2);
  return [{ from, to: mid, cam: (f: number) => cam(f - from, d) }, { from: mid, to, cam: (f: number) => second ? second(f - mid, to - mid) : alt(cam(f - from, d), i) }]; });
const HITS = [EX, W("machine"), W("pack"), W("dark"), W("flag"), W("club"), W("bronze"), W("none"), W("download"), W("ten"), W("extra", 2), W("2016"), W("800"), W("year"), W("free"), W("aren't")];
const LABELS: Label[] = [
  { at: W("machine"), until: S(2), title: "MONEY MACHINE", joke: "PACKS IN, CASH OUT", color: "#36b856" },
  { at: W("open"), until: S(3), title: "OPEN A PACK", joke: "PLEASE BE GOOD...", color: "#f2a020" },
  { at: W("dark"), until: S(4), title: "LIGHTS OUT", joke: "HEART RATE: 200", color: "#5a5650" },
  { at: W("flag"), until: S(5), title: "THE FLAG", joke: "WHICH COUNTRY?!", color: "#7a4ab8" },
  { at: W("club"), until: S(6), title: "THE CLUB", joke: "COME ON...", color: "#2f7de0" },
  { at: W("bronze"), until: S(7), title: "BRONZE", joke: "NOOOO", color: "#a8642e" },
  { at: W("familiar"), until: S(8), title: "SOUND FAMILIAR?", color: "#e8423a" },
  { at: W("09"), until: S(9), title: "FIFA 09", joke: "NO PACKS. NO CARDS.", color: "#2f7de0" },
  { at: W("download"), until: S(10), title: "ULTIMATE TEAM", joke: "A DOWNLOAD!", color: "#36b856" },
  { at: W("ten"), until: S(11), title: "$10 EXTRA", joke: "CHEAP... RIGHT?", color: "#f2a020" },
  { at: W("another"), until: S(12), title: "ONE MORE PACK", joke: "...AND ANOTHER", color: "#e8423a" },
  { at: W("2016"), until: S(13), title: "THE YEAR 2016", color: "#a05ad8" },
  { at: W("800"), until: S(14), title: "$800 MILLION", joke: "EA'S UT MODES", color: "#36b856" },
  { at: W("year"), until: S(15), title: "IN ONE YEAR", joke: "!!!", color: "#e8423a" },
  { at: W("twist") - 4, until: S(16), title: "BUT HERE'S THE TWIST", color: "#f2a020" },
  { at: W("free"), until: S(17), title: "THE MODE: FREE", color: "#36b856" },
  { at: W("aren't"), until: S(18), title: "THE PACKS:", joke: "NOT FREE", color: "#e8423a" },
  { at: W("honest"), until: T - 25, title: "BE HONEST", joke: "HOW MUCH?", color: "#2f7de0" },
];
const SKY = canvasTex("nightSky", 64, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#0a1440"); gr.addColorStop(0.6, "#2a3a8a"); gr.addColorStop(1, "#ff9a5a"); g.fillStyle = gr; g.fillRect(0, 0, 64, 512); });
const dist = (c: Cam) => Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]);
const pop = (f: number, at: number, k = 0.4, n = 5) => 1 + k * Math.max(0, 1 - (f - at) / n);
const drop = (f: number, at: number, y: number) => y + Math.max(0, 6 - (f - at) * 1.2); // falls from the sky, lands in 5 frames

export const Ut: React.FC = () => {
  const f = useCurrentFrame();
  const lf = f >= T - 25 ? f - (T - 1) : f; // loop end: animation time runs back to 0 so the last frame = frame 0
  const shot = shotAt(SHOTS, f), cam = shot.cam(f);
  const inStadium = (f >= S(1) && f < S(2)) || (f >= S(4) && f < S(7)) || (f >= S(12) && f < S(15));
  const walkout = f >= S(4) && f < S(7);
  const dark = (f >= S(3) && f < S(4)) || walkout;
  const tvTex = f >= S(9) && f < S(10) ? canvasTex("dl" + Math.round(Math.min(1, (f - S(9)) / 60) * 20), 1024, 576, download((f - S(9)) / 60))
    : f >= S(15) && f < S(17) ? canvasTex("free", 1024, 576, (g) => { g.fillStyle = "#0c2a18"; g.fillRect(0, 0, 1024, 576); txt(g, "THE MODE:", 512, 170, 80, "#ffffff", 0); txt(g, "FREE!", 512, 360, 170, "#3aff6a", 16); })
    : canvasTex("menu", 1024, 576, tvMenu);
  const big = canvasTex("money" + Math.min(8, Math.floor(Math.max(0, f - W("800")) / 3)), 1400, 760, moneyScreen(Math.round(800000000 * Math.min(1, Math.max(0.05, (f - W("800")) / 24)) / 1e6) * 1e6));
  return (
    <AbsoluteFill>
      <Scene3D cam={cam} hits={HITS} bg={SKY} sun={[20, 40, 30]} exposure={dark ? 0.45 : inStadium ? 0.95 : 1.1}>
        <Ink focus={dist(cam)} blur={f < S(1) ? 3 : 5} glow={0.5} />
        <ambientLight intensity={dark ? 0.15 : 0.6} />
        {inStadium ? <Stadium screen={big} /> : <Room t={f} tv={tvTex} dark={dark} />}
        {/* hook + loop end: the glowing pack on the table, bursting open */}
        {(f < S(1) || f >= T - 25) && <>
          <Pack at={add(PACK0, [0, OPEN(f) ? 0.15 + Math.sin(f * 0.6) * 0.02 : Math.sin(lf * 0.25) * 0.03, 0])} ry={lf * 0.03} glow={OPEN(f) ? 2.5 : 0.8} rx={OPEN(f) ? -0.4 : 0} />
          <Toon3D look={GAMER} expr={OPEN(f) ? "shock" : "nervous"} pose={OPEN(f) ? "armsUp" : "sit"} at={P(0, 0.25, 2.5)} seed={4} /></>}
        {OPEN(f) && <><Rays at={add(PACK0, [0, 0.2, 0])} f={f - EX} /><Spray f={f - EX} at={add(PACK0, [0, 0.3, 0])} draw={starCard} n={16} w={0.32} up={0.05} />
          <Card k={"hb" + Math.round((f - EX) / 2)} px={[500, 500]} draw={burst(Math.min(1, (f - EX) / 18))} at={add(PACK0, [0, 0.2, 0.3])} w={3} face="full" /></>}
        {/* money machine in the stadium */}
        {f >= S(1) && f < S(2) && <>
          <Machine at={[0, 0, 0]} f={f} /><Spray f={(f - S(1)) % 30} at={[1.5, 1.0, 0]} draw={() => cash} n={8} w={0.5} up={0.05} />
          {[0, 1, 2].map((i) => <Pack key={i} at={[-1.8 + ((f * 0.03 + i * 0.6) % 1.8), 3.3 - ((f * 0.03 + i * 0.6) % 1.8) * 0.3, 0]} s={0.6} ry={f * 0.1} />)}
          <Toon3D look={QUIRK} expr={f >= W("machine") ? "shock" : "smile"} pose={f >= W("machine") ? "armsUp" : "stand"} at={[-2.6, 0, 1.6]} seed={11} />
          <CashRain f={f} at={[0, 0, 0]} n={24} /></>}
        {/* you open a pack: the gamer on the sofa, pack in hand */}
        {f >= S(2) && f < S(4) && <>
          <Toon3D look={GAMER} expr={f >= S(3) ? "nervous" : "happy"} pose="hold" at={P(0, 0.25, 2.5)} seed={4} />
          <Pack at={P(0.15, 0.9, 1.9)} ry={-0.3} s={0.55} glow={f >= S(3) ? 3 : 1.2} />
          {MATES.map((L, i) => <Toon3D key={i} look={L} expr="nervous" pose="sit" at={P(i ? 1.5 : -1.5, 0.25, 2.6)} seed={i + 2} />)}</>}
        {/* the walkout in the dark stadium: flag, club, then... bronze */}
        {walkout && <>
          <Beam at={SPOT} /><spotLight position={[0, 14, 2]} target-position={[0, 0, 0]} angle={0.3} penumbra={0.6} intensity={600} color="#fff2c0" />
          <Card k="wflag" px={[600, 400]} draw={flag} at={[0, drop(f, W("flag"), 2.4), 0]} w={2.6 * (f >= S(5) ? 0.8 : 1)} face="cam" />
          {f >= W("club") && <Card k="wclub" px={[400, 260]} draw={liverpool} at={[f >= S(6) ? -2.2 : 0, drop(f, W("club"), f >= S(6) ? 3.4 : 2.4), f >= S(6) ? -0.6 : 0.4]} w={2.2} face="cam" />}
          {f >= W("bronze") && <><Card k="bronzec" px={[300, 420]} draw={bronze} at={[0, 2.2, 0.8]} w={1.6 * pop(f, W("bronze"))} face="cam" />
            <Card k="sadburst" px={[500, 500]} draw={burst(Math.min(1, (f - W("bronze")) / 14))} at={[0, 2.2, 0.6]} w={4} face="cam" /></>}
          {f >= S(6) && f < W("bronze") && <Card k="q6" px={[300, 300]} draw={qmark} at={[0, 2.4, 0.6]} w={1.0} face="cam" />}</>}
        {/* sound familiar? Quirk on the sofa laughing, the coin on the sofa cushion */}
        {f >= S(7) && f < S(8) && <>
          <Toon3D look={QUIRK} expr="laugh" pose="point" at={P(-0.5, 0.25, 2.5)} seed={11} />
          <Toon3D look={GAMER} expr="sad" pose="sit" at={P(0.9, 0.25, 2.6)} seed={4} />
          <Card k="coin" px={[200, 200]} draw={coin} at={P(-1.1, 1.0, 1.8)} w={0.2} face="cam" /></>}
        {/* FIFA 09: the box on the TV stand, no packs */}
        {f >= S(8) && f < S(9) && <>
          <GameBox at={P(1.4, 0.82, -5.3)} fc={false} crack={0} scale={0.17} />
          {f >= W("none") && <Card k="nopacks" px={[600, 250]} draw={stamp("NO PACKS")} at={P(1.4, 1.3, -4.95)} w={0.95 * pop(f, W("none"), 0.5)} face={[0, 0, -0.15]} />}</>}
        {/* the download on the TV, then the $10 tag on a pack */}
        {f >= S(9) && f < S(10) && <Toon3D look={GAMER} expr={f >= W("download") ? "happy" : "neutral"} pose="hold" at={P(-1.6, 0, -2.4)} seed={4} />}
        {f >= S(10) && f < S(11) && <>
          <Pack at={PACK0} ry={0.3 + f * 0.01} glow={1} />
          <Card k="tag10" px={[500, 280]} draw={priceTag("$10", "#e8423a")} at={add(PACK0, [0.45, 0.35, 0.2])} w={0.8 * pop(f, W("ten"))} face="cam" />
          {f >= W("extra", 2) && <Card k="extra" px={[600, 250]} draw={stamp("EXTRA")} at={add(PACK0, [-0.1, -0.1, 0.4])} w={1.0 * pop(f, W("extra", 2), 0.5)} face={[0, 0, 0.12]} />}</>}
        {/* players open pack after pack: the pile grows */}
        {f >= S(11) && f < S(12) && <>
          {[GAMER, ...MATES].map((L, i) => <Toon3D key={i} look={L} expr={i === 0 ? "grin" : "happy"} pose={(f + i * 9) % 30 < 15 ? "armsUp" : "hold"} at={P(-1.5 + i * 1.5, 0.25, 2.6)} seed={i + 4} />)}
          {Array.from({ length: Math.min(14, Math.floor((f - S(11)) / 5)) }, (_, i) => <Pack key={i} at={P(-0.9 + (i % 5) * 0.45, 0.52 + Math.floor(i / 5) * 0.08, -0.6 + (i % 2) * 0.3)} rx={-Math.PI / 2} ry={i * 0.7} s={0.7} glow={0.3} />)}
          <Spray f={(f - S(11)) % 24} at={P(0, 1.9, 2.8)} draw={starCard} n={5} w={0.22} /></>}
        {/* 2016 */}
        {f >= S(12) && f < S(13) && <Card k="cal2016" px={[400, 400]} draw={calendar("YEAR", "2016")} at={[-20, 6, 0]} w={4 * pop(f, W("2016"), 0.3)} face="cam" />}
        {/* $800 million: the big screen counts up, cash rains, Quirk shocked */}
        {f >= S(13) && f < S(15) && <>
          <CashRain f={f} at={[0, 0, 0]} n={40} spread={9} />
          <Toon3D look={QUIRK} expr="shock" pose="armsUp" at={[0, 0, 0]} seed={11} />
          {Array.from({ length: 16 }, (_, i) => <Box key={i} p={[1.6 + (i % 4) * 0.42, 0.1 + Math.floor(i / 4) * 0.2, -0.8 + (i % 2) * 0.3]} s={[0.4, 0.18, 0.2]} c="#5ac85a" />)}
          {f >= S(14) && <Card k="cal1y" px={[400, 400]} draw={calendar("IN", "1 YEAR")} at={[-1.4, 2.6, 0]} w={1.3 * pop(f, W("year"), 0.3)} face="cam" />}</>}
        {/* the twist */}
        {f >= S(15) && f < S(16) && <><Toon3D look={QUIRK} expr="grin" pose="point" at={P(0, 0, -1.6)} seed={11} /><Card k="tw" px={[300, 300]} draw={qmark} at={P(0.7, 2.4, -1.5)} w={0.5} face="cam" /></>}
        {f >= S(16) && f < S(17) && f >= W("free") && <Card k="freetag" px={[500, 280]} draw={priceTag("FREE", "#36b856")} at={P(0.9, 0.95, -4.6)} w={1.0 * pop(f, W("free"))} face={[0, 0, 0.1]} />}
        {f >= S(17) && f < S(18) && <>
          <Pack at={PACK0} ry={-0.3 + f * 0.01} glow={1} />
          <Card k="tagbig" px={[500, 280]} draw={priceTag("$$$", "#e8423a")} at={add(PACK0, [0.45, 0.35, 0.2])} w={0.8 * pop(f, W("aren't"))} face="cam" />
          {f >= W("aren't") && <Spray f={f - W("aren't")} at={add(PACK0, [0, 0.2, 0])} draw={() => cash} n={10} w={0.35} up={0.06} />}</>}
        {/* ending: Quirk + the gamer on the sofa, be honest */}
        {f >= S(18) && f < T - 25 && <>
          <Toon3D look={QUIRK} expr={f >= W("spent") ? "laugh" : "smug"} pose="shrug" at={P(-0.8, 0.25, 2.5)} seed={11} />
          <Toon3D look={GAMER} expr="nervous" pose="hold" at={P(0.8, 0.25, 2.6)} seed={4} />
          <Pack at={P(0.0, 0.62, -0.4)} rx={-Math.PI / 2} s={0.8} glow={0.4} /></>}
        {/* double payoff: Quirk finally packs a gold card... of himself */}
        {f >= T - 55 && f < T - 25 && <><Card k={"qb" + Math.round((f - (T - 55)) / 2)} px={[500, 500]} draw={burst(Math.min(1, (f - (T - 55)) / 14))} at={P(-0.55, 1.5, 1.4)} w={0.9} face="cam" />
          <Card k="quirk99" px={[300, 420]} draw={quirkCard} at={P(-0.55, 1.5, 1.2)} w={0.42 * pop(f, T - 55, 0.5)} face="cam" /></>}
      </Scene3D>
      {!getInputProps().clean && <Overlay words={words} labels={LABELS} hook={["WHAT IF", "ULTIMATE TEAM", "WAS A $10 EXTRA?"]} hookUntil={S(1)} series={15}
        cta={{ at: W("then", 2), until: S(13), text: "COMMENT: YOUR BEST PACK? 💸" }} highlight={["ULTIMATE", "TEAM", "PACK", "BRONZE", "FIFA", "EA", "DOLLARS", "MILLION", "FREE", "EXTRA", "TEN-DOLLAR", "2016", "800"]} />}
      {!getInputProps().silent && <Audio src={staticFile("ut/mix.wav")} />}
    </AbsoluteFill>
  );
};
export const BOOMS = HITS.map((h) => (h / 30).toFixed(2)).join(",");
