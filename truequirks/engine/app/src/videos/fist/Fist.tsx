// Myth #16 "What if Mario never broke bricks with his head?" - stickman version: every beat is its own place with its own action.
// Fact: Nintendo UK video "Mario Myths with Mr Miyamoto" (10 Sep 2015).
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { Scene3D } from "../../engine/Scene3D";
import { Ink } from "../../engine/Ink";
import { Toon3D } from "../../engine/Toon3D";
import { Card, canvasTex, txt, rect, INK } from "../../engine/Card";
import { Overlay, Word, Label } from "../../engine/Overlay";
import { Cam, glide, push, V3 } from "../../engine/cam";
import { Look } from "../../engine/toon";
import { QUIRK } from "../../engine/mascot";
import { Box } from "../fifa/world";
import { pad } from "../fifa/cards";
import { Hero, drawHero, MPose, MExpr } from "./hero";
import raw from "../../../public/fist/voice.json";

const words = raw as Word[];
export const FIST_FRAMES = Math.ceil((words[words.length - 1].e + 0.3) * 30);
const T = FIST_FRAMES;
const W = (w: string, n = 1) => { let k = 0; for (const x of words) if (x.w.replace(/[^\w']/g, "").toLowerCase() === w && ++k === n) return Math.round(x.s * 30); throw new Error("word not in voice: " + w + " #" + n); };
type G = CanvasRenderingContext2D;
const LOOP = T - 22, HIT = 8;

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
const fistC = (g: G) => { g.fillStyle = "#8a4ae0"; g.strokeStyle = INK; g.lineWidth = 14; g.lineJoin = "round";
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
  {[0, 2.1, 4.2].map((a) => <mesh key={a} position={[Math.sin(a) * 0.3, 0.72, Math.cos(a) * 0.3]}><sphereGeometry args={[0.1, 12, 10]} /><meshStandardMaterial color="#ffe040" /></mesh>)}</group>;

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

const SKY = canvasTex("daySky", 64, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#1878e8"); gr.addColorStop(0.65, "#66c4ff"); gr.addColorStop(1, "#d8f4ff"); g.fillStyle = gr; g.fillRect(0, 0, 64, 512); });

const wrongX = (g: G) => { g.lineCap = "round"; for (const [w, c] of [[110, INK], [78, "#ff2a3a"]] as [number, string][]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(90, 90); g.lineTo(410, 410); g.moveTo(410, 90); g.lineTo(90, 410); g.stroke(); } };
const rays = (a: string, b: string) => (g: G) => { g.fillStyle = a; g.fillRect(0, 0, 1024, 1024); g.fillStyle = b; for (let i = 0; i < 16; i++) { const u = i / 16 * Math.PI * 2; g.beginPath(); g.moveTo(512, 512); g.lineTo(512 + Math.cos(u) * 900, 512 + Math.sin(u) * 900); g.lineTo(512 + Math.cos(u + 0.2) * 900, 512 + Math.sin(u + 0.2) * 900); g.fill(); } };
const mini = (g: G, x: number, y: number, k: number, p: MPose, e: MExpr) => { g.save(); g.translate(x, y); g.scale(k, k); drawHero(g, p, e); g.restore(); };
const miniBrick = (g: G, x: number, y: number, s: number) => { g.save(); g.translate(x, y); g.scale(s / 256, s / 256); brick(g); g.restore(); };
const tv = (g: G) => { g.fillStyle = "#6aa8ff"; g.fillRect(0, 0, 640, 520); g.fillStyle = "#3fbf4a"; g.fillRect(0, 470, 640, 50); for (let i = 0; i < 3; i++) miniBrick(g, 185 + i * 90, 40, 90); mini(g, 190, -30, 0.36, "bonk", "smile"); g.fillStyle = "rgba(0,0,0,.10)"; for (let y = 0; y < 520; y += 8) g.fillRect(0, y, 640, 3); };
const sketch = (g: G) => { rect(g, 8, 8, 584, 784, "#fffbe8", 16); g.strokeStyle = "#c8d8f0"; g.lineWidth = 3; for (let i = 1; i < 12; i++) { g.beginPath(); g.moveTo(16, i * 65); g.lineTo(584, i * 65); g.stroke(); } miniBrick(g, 370, 40, 150); mini(g, 90, 80, 0.5, "punch", "smile"); };
const pencil = (g: G) => { rect(g, 20, 40, 380, 60, "#ffc820", 10); rect(g, 20, 40, 60, 60, "#ff7a90", 10); g.beginPath(); g.moveTo(400, 40); g.lineTo(490, 70); g.lineTo(400, 100); g.closePath(); g.fillStyle = "#f6d8b0"; g.fill(); g.stroke(); };
const podium = (g: G) => { rect(g, 10, 10, 480, 580, "#7a2ae0", 18); rect(g, 60, 60, 380, 170, "#101a3a", 12); txt(g, "0 PTS", 250, 148, 100, "#ff4a4a", 0); g.fillStyle = "#ffd23a"; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(90 + i * 80, 330, 20, 0, 7); g.fill(); } };
const ice = (g: G) => { g.fillStyle = "rgba(110,200,255,.20)"; g.beginPath(); g.roundRect(16, 16, 668, 1068, 60); g.fill(); g.lineWidth = 18; g.strokeStyle = "#e8fbff"; g.stroke(); g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 26; g.lineCap = "round"; for (const [x, y, l] of [[90, 260, 170], [150, 300, 90], [520, 900, 130]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + l * 0.6, y - l); g.stroke(); } };
const flake = (g: G) => { g.translate(50, 50); g.strokeStyle = "#ffffff"; g.lineWidth = 9; g.lineCap = "round"; for (let i = 0; i < 3; i++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(-40, 0); g.lineTo(40, 0); g.stroke(); } };
const lens = (g: G) => { g.lineCap = "round"; g.lineWidth = 86; g.strokeStyle = INK; g.beginPath(); g.moveTo(600, 640); g.lineTo(790, 850); g.stroke(); g.lineWidth = 58; g.strokeStyle = "#8a5228"; g.stroke();
  g.save(); g.beginPath(); g.arc(380, 390, 320, 0, 7); g.clip(); g.fillStyle = "#8ad4ff"; g.fillRect(0, 0, 800, 800); for (let i = 0; i < 3; i++) miniBrick(g, -10 + i * 260, -70, 260); mini(g, -335, 60, 1.25, "punch", "smile"); g.restore();
  g.lineWidth = 62; g.strokeStyle = INK; g.beginPath(); g.arc(380, 390, 330, 0, 7); g.stroke(); g.lineWidth = 38; g.strokeStyle = "#ffd23a"; g.stroke(); };
const grid = (g: G) => { g.fillStyle = "#1a56b8"; g.fillRect(0, 0, 1024, 1024); g.strokeStyle = "rgba(255,255,255,.28)"; for (let i = 0; i <= 32; i++) { g.lineWidth = i % 4 ? 2 : 5; g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, 1024); g.moveTo(0, i * 32); g.lineTo(1024, i * 32); g.stroke(); } };
const ruler = (g: G) => { rect(g, 8, 8, 124, 984, "#ffe9a0", 10); g.fillStyle = INK; for (let i = 1; i < 20; i++) g.fillRect(12, i * 49, i % 2 ? 40 : 72, 7); };
const upArrow = (g: G) => { g.beginPath(); for (const [x, y] of [[150, 15], [285, 170], [205, 170], [205, 485], [95, 485], [95, 170], [15, 170]]) g.lineTo(x, y); g.closePath(); g.fillStyle = "#ffd23a"; g.fill(); g.lineWidth = 18; g.lineJoin = "round"; g.strokeStyle = INK; g.stroke(); };
const stopSign = (g: G) => { rect(g, 236, 380, 30, 420, "#cfd4dc", 10); g.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; g.lineTo(250 + Math.cos(a) * 230, 240 + Math.sin(a) * 230); } g.closePath(); g.fillStyle = "#e52521"; g.fill(); g.lineWidth = 18; g.strokeStyle = "#ffffff"; g.stroke(); txt(g, "WAIT", 250, 248, 138, "#ffffff", 0); };
const dots = (g: G) => { g.fillStyle = "#ffd23a"; g.fillRect(0, 0, 1024, 1024); g.fillStyle = "#ffa01e"; for (let y = 0; y < 26; y++) for (let x = 0; x < 26; x++) { g.beginPath(); g.arc(x * 42 + (y % 2 ? 21 : 0), y * 42, 5 + y * 0.6, 0, 7); g.fill(); } };
const star5 = (g: G) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 40 : 90; g.lineTo(100 + Math.cos(a) * r, 100 + Math.sin(a) * r); } g.closePath(); g.fillStyle = "#ffe81a"; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); };
const gavel = (g: G) => { rect(g, 200, 120, 300, 44, "#a86a34", 12); rect(g, 60, 40, 150, 210, "#8a4a1e", 14); };
const plain = (s: string, c: string, px: number, w = 900) => (g: G) => txt(g, s, w / 2, 150, px, c, 26);
const mic = (g: G) => { rect(g, 80, 150, 40, 240, "#2a2e3a", 10); g.beginPath(); g.arc(100, 95, 72, 0, 7); g.fillStyle = "#8a90a0"; g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke(); };
const camera = (g: G) => { rect(g, 60, 80, 330, 200, "#2a2e3a", 14); rect(g, 390, 120, 90, 120, "#4a5066", 14); for (const x of [140, 290]) { g.beginPath(); g.arc(x, 60, 52, 0, 7); g.fillStyle = "#4a5066"; g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke(); } g.fillStyle = "#ff2a3a"; g.beginPath(); g.arc(110, 130, 20, 0, 7); g.fill(); g.lineCap = "round"; g.lineWidth = 16; for (const x of [110, 225, 340]) { g.beginPath(); g.moveTo(225, 290); g.lineTo(x, 580); g.stroke(); } };
const question = (g: G) => { rect(g, 8, 8, 884, 384, "#ffffff", 16); txt(g, "HEAD", 205, 200, 120, "#e8423a", 0); txt(g, "OR", 435, 200, 64, INK, 0); txt(g, "FIST?", 680, 200, 120, "#2f7de0", 0); };
const frame = (d: (g: G) => void, bg: string) => (g: G) => { rect(g, 8, 8, 484, 584, "#d89a20", 14); g.fillStyle = bg; g.fillRect(50, 50, 400, 500); d(g); };
const cinema = (g: G) => { g.fillStyle = "#fff8e0"; g.fillRect(0, 0, 900, 700); g.save(); g.translate(250, 130); fistC(g); g.restore(); };
const city = (g: G) => { g.fillStyle = "#ff9a5a"; g.fillRect(0, 0, 1200, 900); g.fillStyle = "#ffd88a"; g.beginPath(); g.arc(850, 260, 120, 0, 7); g.fill(); const C = ["#5a3a8a", "#7a4aa8", "#4a2a7a", "#6a3a98"]; for (let i = 0; i < 9; i++) { const h = 380 + (i * 97) % 340; rect(g, i * 140 - 20, 900 - h, 150, h, C[i % 4], 8); g.fillStyle = "#ffe88a"; for (let y = 0; y < h / 60 - 1; y++) for (let x = 0; x < 3; x++) if ((x + y * 3 + i) % 4) g.fillRect(i * 140 + 2 + x * 42, 924 - h + y * 60, 24, 32); } };
const chalk = (g: G) => { rect(g, 8, 8, 1084, 584, "#1f6a4a", 26); txt(g, "HOW DOES MARIO", 550, 120, 84, "#ffffff", 0); txt(g, "BREAK BRICKS?", 550, 220, 84, "#ffffff", 0); txt(g, "HEAD?", 300, 430, 140, "#ff9a8a", 0); txt(g, "FIST?", 800, 430, 140, "#8accff", 0); };
const splat = (g: G) => { g.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, r = i % 2 ? 165 : 245; g.lineTo(250 + Math.cos(a) * r, 250 + Math.sin(a) * r); } g.closePath(); g.fillStyle = "#ffffff"; g.fill(); g.lineWidth = 16; g.strokeStyle = "#ff2a3a"; g.lineJoin = "round"; g.stroke(); };
const ringT = (c: string) => (g: G) => { g.lineWidth = 26; g.strokeStyle = c; g.beginPath(); g.arc(256, 256, 236, 0, 7); g.stroke(); };
const hills = (g: G) => { const s = g.createLinearGradient(0, 0, 0, 900); s.addColorStop(0, "#ff7ab8"); s.addColorStop(1, "#ffe0a8"); g.fillStyle = s; g.fillRect(0, 0, 1200, 900); [[150, 420, "#8a4ae0"], [520, 300, "#14b8a6"], [960, 380, "#5a3ab8"]].forEach(([x, y, c]) => { rect(g, (x as number) - 40, y as number, 80, 700, "#fff0d0", 10); g.beginPath(); g.ellipse(x as number, y as number, 230, 170, 0, Math.PI, 0); g.closePath(); g.fillStyle = c as string; g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke(); g.fillStyle = "#ffe040"; for (const d of [-120, 0, 110]) { g.beginPath(); g.arc((x as number) + d, (y as number) - 70, 32, 0, 7); g.fill(); } }); };

// ---- little set builders
type D = (g: G) => void;
const C: React.FC<{ k: string; px: [number, number]; d: D; at: V3; w: number; r?: number; face?: "cam" | "full" }> = ({ k, px, d, at, w, r, face = "cam" }) => <Card k={k} px={px} draw={d} at={at} w={w} face={r !== undefined ? [0, 0, r] : face} />;
const Back: React.FC<{ k: string; d: D; w?: number; px?: [number, number]; y?: number; z?: number; r?: number }> = ({ k, d, w = 20, px = [1024, 1024], y = 1.4, z = -4, r = 0 }) => <Card k={k} px={px} draw={d} at={[0, y, z]} w={w} face={[0, 0, r]} />;
const Room: React.FC<{ wall: string; floor: string; z?: number }> = ({ wall, floor, z = -3 }) => <><Box p={[0, -0.5, 0]} s={[30, 1, 24]} c={floor} /><Box p={[0, 4.5, z]} s={[30, 11, 0.3]} c={wall} /><Box p={[0, 0.12, z + 0.2]} s={[30, 0.24, 0.1]} c="#fff4e0" /></>;
const pop = (t: number, k = 0.5, n = 6) => t < 0 ? 0 : 1 + k * Math.max(0, 1 - t / n);
const rise = (t: number, n = 6) => { const u = Math.max(0, Math.min(1, t / n)); return 1 - (1 - u) * (1 - u); };
const YOU: Look = { shirt: "#f08a2c", hair: "#141218" };
const CREATOR: Look = { shirt: "#23252e", hair: "#2a2024", tie: "#ffffff" };
const FANS: Look[] = [{ shirt: "#2ab84a", hair: "#7a4a20" }, YOU, { shirt: "#a05ad8", hair: "#3a2a20" }, { shirt: "#f2c230", hair: "#141218" }, { shirt: "#e8423a", hair: "#c8862a" }];
const CONF = ["#e8423a", "#2f7de0", "#ffd23a", "#2ab84a", "#8a4ae0"];
const Confetti: React.FC<{ t: number }> = ({ t }) => <>{Array.from({ length: 80 }, (_, i) => <mesh key={i} layers={1} position={[((i * 37) % 71) / 14 - 2.5, 5 - ((t * (0.07 + (i % 3) * 0.02) + i * 0.29) % 5.5), ((i * 53) % 40) / 20 - 1]} rotation={[t * 0.2 + i, t * 0.15, i]}><planeGeometry args={[0.1, 0.17]} /><meshBasicMaterial color={CONF[i % 5]} side={2} toneMapped={false} /></mesh>)}</>;
const Q: React.FC<{ at: V3; e?: "neutral" | "shock" | "happy" | "laugh" | "smug" | "nervous" | "angry"; p?: "stand" | "point" | "armsUp" | "shrug" | "cheer" | "hold"; h?: number }> = ({ at, e = "neutral", p = "stand", h = 1.3 }) => <Toon3D look={QUIRK} expr={e} pose={p} at={at} height={h} seed={11} />;

// ---- the beats: [start, sky colour, camera, picture(t = frames into the beat, d = its length)]
const MH0 = 1.9, FISTTOP = MH0 * 1.155, HEADTOP = MH0 * 1.017, BY = 3.15; // brick centre height in the hook
const HOOKCAM = (t: number): Cam => push({ pos: [1.0, 1.5, 6.3], look: [0.1, 1.95, 0], fov: 46, roll: 0.05 }, t, 0, 0.005);
const cam = (pos: V3, look: V3, roll = 0, rate = 0.006, fov = 46) => (t: number): Cam => push({ pos, look, fov, roll }, t, 0, rate);
const hookY = (t: number) => Math.max(0, BY - 0.5 - FISTTOP - (t <= HIT ? (HIT - t) * 0.045 : (t - HIT) * (t - HIT) * 0.004));
const Hook: React.FC<{ t: number }> = ({ t }) => { const X = MH0 * 232 / 990; return <>
  <World f={t} />
  <Hero at={[0, hookY(t), 0]} pose="punch" expr={t > HIT ? "smile" : "angry"} height={MH0} />
  {t < HIT && <Block at={[X, BY, 0]} />}{[-1, 1].map((s) => <Block key={s} at={[X + s * 1.02, BY, 0]} />)}
  <Debris f={t - HIT} at={[X, BY, 0.4]} n={18} />
  {t >= HIT && t < HIT + 12 && <C k={"hb" + Math.round((t - HIT) / 2)} px={[500, 500]} d={burstC((t - HIT) / 14)} at={[X, BY, 0.6]} w={2.8} face="full" />}
  {t >= HIT && [0, 1, 2].map((i) => <Coin key={i} at={[X + (i - 1) * (t - HIT) * 0.05, BY + (t - HIT) * 0.12 - (t - HIT) * (t - HIT) * 0.002, 0.3]} spin={t * 0.4 + i} />)}
  <Q at={[-0.92, 0, 0.6]} e={t < HIT ? "nervous" : "shock"} p={t < HIT ? "stand" : "armsUp"} /></>; };
type Beat = [number, string, (t: number, d: number) => Cam, (t: number, d: number) => React.ReactNode];
const SKYC = "#58b4ff";
const BEATS: Beat[] = [
  // 1. the punch
  [0, SKYC, HOOKCAM, (t) => <Hook t={t} />],
  // 2. living room: what everyone thinks
  [W("bricks"), "#c8643a", cam([-0.8, 1.7, 5.6], [0, 1.35, 0], -0.04), (t) => <><Room wall="#ef8a4a" floor="#7a4a2a" />
    <Box p={[0.55, 0.35, -1]} s={[2.0, 0.7, 0.9]} c="#6a3a1e" /><Box p={[0.55, 1.5, -1]} s={[1.9, 1.6, 0.8]} c="#3a3440" /><C k="tv" px={[640, 520]} d={tv} at={[0.55, 1.52, -0.57]} w={1.6} r={0} />
    <Toon3D look={YOU} expr="happy" pose="hold" at={[-0.8, 0, 0.6]} height={1.6} seed={2} /><C k="pad" px={[360, 220]} d={pad} at={[-0.8, 0.86, 0.8]} w={0.5} />
    <Box p={[-1.9, 1.2, -1.6]} s={[0.1, 2.4, 0.1]} c="#333" /><mesh position={[-1.9, 2.5, -1.6]}><coneGeometry args={[0.4, 0.5, 18, 1, true]} /><meshStandardMaterial color="#ffd23a" emissive="#ffb020" side={2} /></mesh><Box p={[-0.9, 0.02, 0.6]} s={[2.4, 0.05, 1.8]} c="#2f7de0" /></>],
  // 3. his creator at the drawing board
  [W("and"), "#2f5a90", cam([0.9, 1.6, 5.2], [0, 1.35, 0], 0.04), (t) => <><Room wall="#3f86c8" floor="#b8834a" />
    <C k="sketch" px={[600, 800]} d={sketch} at={[0.65, 1.6, -0.9]} w={1.45} r={-0.04} /><Box p={[0.1, 0.6, -1.1]} s={[0.1, 1.6, 0.1]} c="#7a4a26" /><Box p={[1.25, 0.6, -1.1]} s={[0.1, 1.6, 0.1]} c="#7a4a26" />
    <Toon3D look={CREATOR} expr="smile" pose="point" at={[-0.65, 0, 0.2]} height={1.8} seed={3} /><C k="pencil" px={[500, 140]} d={pencil} at={[0.02, 1.12 + Math.sin(t * 0.7) * 0.06, 0.4]} w={0.75} r={0.5 + Math.sin(t * 0.7) * 0.1} />
    {[0, 1, 2, 3].map((i) => <Box key={i} p={[-1.7 + i * 0.28, 2.9, -2.7]} s={[0.22, 0.5 + (i % 2) * 0.15, 0.3]} c={CONF[i]} />)}<Box p={[-1.3, 2.6, -2.7]} s={[1.6, 0.08, 0.5]} c="#7a4a26" /></>],
  // 4. quiz show: wrong answer
  [W("says"), "#4a1a8a", cam([-0.4, 1.5, 5.2], [0, 1.45, 0], -0.05), (t) => { const x = t - (W("wrong") - W("says")); return <><Back k="rp" d={rays("#6a2ac8", "#a04af0")} r={t * 0.012} /><Box p={[0, -0.5, 0]} s={[20, 1, 12]} c="#3a1a7a" />
    <Toon3D look={YOU} expr={x >= 0 ? "shock" : "nervous"} pose={x >= 0 ? "armsUp" : "stand"} at={[0, 0.25, 0]} height={1.9} seed={2} /><C k="podium" px={[500, 600]} d={podium} at={[0, 0.5, 0.5]} w={1.15} />
    {[-1.0, 1.0].map((s) => <Hero key={s} at={[s, 0, -1.2]} pose="shrug" expr="angry" height={1.5} />)}{x >= 0 && <C k="X" px={[500, 500]} d={wrongX} at={[0, 1.75, 0.9]} w={1.9 * pop(x, 0.9)} />}
    {Array.from({ length: 11 }, (_, i) => <mesh key={i} position={[-1.7 + i * 0.34, 3.1, -0.5]}><sphereGeometry args={[0.09, 10, 8]} /><meshStandardMaterial color="#fff4a0" emissive="#ffd040" emissiveIntensity={(i + Math.floor(t / 3)) % 2 ? 2 : 0.2} /></mesh>)}</>; }],
  // 5. frozen in ice
  [W("freeze"), "#4aa8e8", cam([0.6, 1.4, 5.2], [0.05, 1.55, 0], 0.05), (t) => <><Box p={[0, -0.5, 0]} s={[40, 1, 40]} c="#eefaff" />{[[-3, -6, 2.6], [2.6, -7, 3.4], [0, -9, 4.5]].map(([x, z, r], i) => <mesh key={i} position={[x, r * 0.5 - 0.4, z]}><coneGeometry args={[r, r * 1.7, 5]} /><meshStandardMaterial color={i % 2 ? "#6ac0f0" : "#8ad8ff"} /></mesh>)}
    <Hero at={[-0.05, 0.45, 0]} pose="punch" expr="shock" height={1.65} /><C k="ice" px={[700, 1100]} d={ice} at={[0.05, 1.42, 0.35]} w={1.65 * pop(t, 0.35)} />
    <Q at={[-0.95, 0, 0.7]} e="shock" p="armsUp" h={1.0} />{Array.from({ length: 26 }, (_, i) => <C key={i} k="flake" px={[100, 100]} d={flake} at={[((i * 37) % 50) / 12 - 2, 4 - ((t * 0.05 + i * 0.37) % 4.2), (i % 5) * 0.5 - 0.8]} w={0.12 + (i % 3) * 0.05} />)}</>],
  // 6. detective with a magnifying glass
  [W("look"), "#1c1440", cam([-0.3, 1.5, 4.9], [0, 1.45, 0], -0.05, 0.01), (t) => <><Room wall="#2e2068" floor="#1c1440" /><Q at={[-0.75, 0, -0.2]} e="shock" p="point" h={1.6} />
    <C k="lens" px={[860, 900]} d={lens} at={[0.4, 1.75, 0.4]} w={1.75 * pop(t, 0.5)} />{[[-1.3, 2.5], [1.3, 0.7], [-1.35, 1.2]].map(([x, y], i) => <C key={i} k="qm" px={[300, 300]} d={plain("?", "#ffd23a", 230, 300)} at={[x, y + Math.sin(t * 0.3 + i) * 0.08, -1]} w={0.7} />)}</>],
  // 7. the giant fist
  [W("fist"), "#e52521", cam([0.7, 1.0, 5.0], [0.3, 1.8, 0], 0.07, 0.012), (t) => <><Back k="rr" d={rays("#ff3a2a", "#ffb01e")} r={t * 0.02} /><Hero at={[-0.2, -1.55 + rise(t, 7) * 0.65, 0]} pose="punch" expr="angry" height={2.75} />
    {t > 4 && <C k={"fb" + Math.min(6, Math.round((t - 4) / 2))} px={[500, 500]} d={burstC(Math.min(1, (t - 4) / 12))} at={[0.45, 2.15, -0.3]} w={2.7} face="full" />}</>],
  // 8. blueprint: straight up
  [W("straight"), "#1a56b8", cam([0, 1.55, 5.7], [0, 1.6, 0], -0.02), (t) => <><Back k="grid" d={grid} w={12} z={-2} /><Hero at={[-0.35, 0.15, 0]} pose="punch" height={1.95} /><C k="ruler" px={[140, 1000]} d={ruler} at={[-1.2, 1.35, -0.3]} w={0.34} />
    <C k="up" px={[300, 500]} d={upArrow} at={[0.9, 0.85 + rise(t, 14) * 0.8, 0.2]} w={0.6} /><C k="ang" px={[900, 300]} d={plain("90°", "#ffffff", 190)} at={[0.75, 2.45, 0]} w={1.1 * pop(t - 5)} /><Q at={[0.85, -0.1, 0.5]} e="smug" p="stand" h={0.9} /></>],
  // 9. underground: every brick
  [W("every"), "#0a1440", cam([-0.8, 1.5, 6.0], [0.1, 1.75, 0], 0.05), (t) => { const h = W("brick") - W("every"), y = 0.55 * Math.max(0, 1 - ((t - h) / 14) ** 2); return <><Box p={[0, -0.5, 0]} s={[30, 1, 20]} c="#1a6a9a" /><Box p={[0, 4, -3.4]} s={[30, 12, 0.3]} c="#101c58" />
    {Array.from({ length: 16 }, (_, i) => <Block key={i} at={[(i % 8) * 1.02 - 3.5, 0.5 + Math.floor(i / 8) * 1.02, -2.7]} />)}<Hero at={[-0.35, y, 0]} pose="punch" expr="angry" height={1.7} />
    {[0, 1, 2].map((i) => t < h + i * 3 && <Block key={i} at={[0.05 + (i - 1) * 1.02, 3.0, 0]} />)}{[0, 1, 2].map((i) => <Debris key={i} f={t - h - i * 3} at={[0.05 + (i - 1) * 1.02, 3.0, 0.3]} n={12} />)}
    {[-1.5, 1.5].map((x) => <pointLight key={x} position={[x, 2, 1]} intensity={8} distance={6} color="#6ac0ff" />)}</>; }],
  // 10. treasure vault: every coin
  [W("every", 2), "#4a2a08", cam([0.8, 1.7, 5.8], [0, 1.6, 0], -0.05), (t) => { const h = W("coin") - W("every", 2); return <><Room wall="#8a5a18" floor="#5a3a10" />{[[-1.5, -1.6, 1], [1.5, -1.5, 1.1], [0, -2, 0.8]].map(([x, z, r], i) => <mesh key={i} position={[x, 0, z]}><sphereGeometry args={[r, 20, 12, 0, 7, 0, 1.57]} /><meshStandardMaterial color="#ffc820" emissive="#8a5a00" /></mesh>)}
    <Block at={[0.45, 2.75, 0]} star /><Hero at={[0.05, 0.3 * Math.max(0, 1 - ((t - h) / 10) ** 2), 0]} pose="punch" height={1.7} />
    {Array.from({ length: 24 }, (_, i) => { const u = t - h - i * 0.5; return u < 0 ? null : <Coin key={i} at={[0.45 + Math.cos(i * 2.4) * u * 0.09, 3.3 + u * 0.11 - u * u * 0.012, 0.4 + Math.sin(i * 2.4) * u * 0.05]} spin={t * 0.4 + i} s={0.75} />; })}<Q at={[-0.85, 0, 0.6]} e="happy" p="cheer" h={1.0} /></>; }],
  // 11. mushroom forest
  [W("every", 3), "#ff9ac0", cam([-0.5, 1.5, 6.0], [0, 1.7, 0], 0.04), (t) => { const h = W("mushroom") - W("every", 3); return <><Back k="hills" d={hills} px={[1200, 900]} w={13} y={3.0} /><Box p={[0, -0.5, 0]} s={[30, 1, 14]} c="#58c84a" />
    <Block at={[-0.33, 1.65, -0.2]} s={0.8} star />{t >= h - 3 && <Shroom at={[-0.33, 1.95 + rise(t - h + 3, 8) * 0.1, 0]} s={0.95 * pop(t - h + 3, 0.4)} />}<Hero at={[-0.6, 0, 0.5]} pose="punch" height={0.95} /><Q at={[0.8, 0, 0.6]} e="shock" p="armsUp" h={1.2} />
    {[[-1.6, 0.2], [1.7, -1], [-1.5, -1.6]].map(([x, z], i) => <Shroom key={i} at={[x, -0.02, z]} s={0.7} />)}</>; }],
  // 12. Quirk stops the video
  [W("but"), "#ff3a4a", cam([0.3, 1.3, 4.9], [0.05, 1.3, 0], -0.06, 0.003), (t) => <><Back k="rw" d={rays("#ff4a5a", "#ff8a7a")} r={-t * 0.02} /><Q at={[-0.5, 0, 0]} e="shock" p="stand" h={1.6} /><C k="stop" px={[500, 800]} d={stopSign} at={[0.5, 1.15, 0.3]} w={0.95 * pop(t, 0.5)} /></>],
  // 13. lava castle: his head goes up
  [W("his", 3), "#2a0a10", cam([-0.9, 1.5, 5.4], [0, 1.8, 0], 0.05), (t, d) => <><Box p={[0, 4, -3]} s={[20, 12, 0.3]} c="#5a5a6a" />{Array.from({ length: 12 }, (_, i) => <Box key={i} p={[(i % 4) * 1.3 - 2 + (i > 3 && i < 8 ? 0.6 : 0), 0.9 + Math.floor(i / 4) * 0.8, -2.8]} s={[1.2, 0.7, 0.2]} c={i % 3 ? "#6e6e80" : "#4e4e5e"} />)}
    <mesh position={[0, -0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[30, 14]} /><meshBasicMaterial color="#ff6a1a" toneMapped={false} /></mesh>{[0, 1, 2, 3].map((i) => <mesh key={i} position={[i * 1.1 - 1.6, 0.1 + Math.abs(Math.sin(t * 0.15 + i)) * 0.5, 0.9 - (i % 2)]}><sphereGeometry args={[0.13, 12, 10]} /><meshBasicMaterial color="#ffd23a" /></mesh>)}
    <Box p={[0, 0.15, 0]} s={[1.7, 0.4, 1.2]} c="#8a8a9a" /><Hero at={[0, 0.36 + rise(t, d) * 0.62, 0]} pose="bonk" expr="angry" height={1.7} />{[-1, 0, 1].map((i) => <Block key={i} at={[i * 1.02, 3.25, 0]} />)}
    <Card k="coinTQ" px={[200, 200]} draw={coinT} at={[0.8, 0.85, 0.5]} w={0.32} face="cam" /></>],
  // 14. BONK close-up
  [W("hits"), "#ffd23a", cam([0.5, 1.7, 4.4], [0, 1.6, 0], -0.05, 0.012), (t) => { const sq = Math.max(0, 1 - t / 6) * 0.06; return <><Back k="dots" d={dots} w={14} /><C k="splat" px={[500, 500]} d={splat} at={[0, 2.12, -0.7]} w={2.9 * pop(t, 0.3)} r={t * 0.02} />
    <Hero at={[0, -0.75 - sq, 0]} pose="bonk" expr="ouch" height={2.6} />{[-1, 0, 1].map((i) => <Block key={i} at={[i * 1.12, 2.44 + (i ? 0 : sq * 2), -0.1]} s={1.1} />)}
    {Array.from({ length: 5 }, (_, i) => { const a = t * 0.18 + i * 1.257; return <C key={i} k="star5" px={[200, 200]} d={star5} at={[Math.cos(a) * 1.05, 1.55 + Math.sin(a * 2) * 0.08, Math.sin(a) * 0.5 + 0.5]} w={0.4} />; })}</>; }],
  // 15. courtroom
  [W("so"), "#4a2410", cam([-0.6, 1.8, 6.0], [0, 1.65, 0], 0.03), (t) => <><Room wall="#a8622e" floor="#7a2a2a" />{[-1.7, 1.7].map((x) => <Box key={x} p={[x, 2, -2.5]} s={[0.4, 5, 0.4]} c="#fff0d8" />)}<Q at={[0, 1.0, -0.9]} e="angry" p="hold" h={1.55} /><Box p={[0, 0.75, -0.4]} s={[2.0, 1.5, 0.5]} c="#6a3216" /><Box p={[0, 1.52, -0.4]} s={[2.2, 0.1, 0.7]} c="#c88a4a" />
    <C k="gavel" px={[520, 280]} d={gavel} at={[0.55, 1.85 + Math.abs(Math.sin(t * 0.35)) * 0.25, 0.05]} w={0.75} r={Math.abs(Math.sin(t * 0.35)) * 0.6} /><Hero at={[-0.75, 0, 0.9]} pose="shrug" expr="shock" height={1.15} /><Toon3D look={CREATOR} expr="smug" pose="stand" at={[0.75, 0, 0.9]} height={1.15} seed={3} /></>],
  // 16-17. fight posters
  [W("head", 3), "#c81a28", cam([0.4, 1.4, 4.8], [0, 1.6, 0], -0.05, 0.01), (t) => <><Back k="rh" d={rays("#d81a2a", "#8a0a18")} r={t * 0.02} /><Hero at={[0, -0.75, 0]} pose="bonk" expr="angry" height={2.5} /><C k="sHead" px={[600, 320]} d={sign("HEAD", "#101a3a")} at={[0, 2.75, 0.3]} w={1.3 * pop(t, 0.5)} r={-0.06} /></>],
  [W("or"), "#1a5ae0", cam([-0.4, 1.4, 4.8], [0, 1.6, 0], 0.05, 0.01), (t) => <><Back k="rf" d={rays("#2a7aff", "#1040b0")} r={-t * 0.02} /><C k="giantfist" px={[400, 400]} d={fistC} at={[0, 0.2 + rise(t, 8) * 0.95, 0]} w={2.3} r={Math.sin(t * 0.3) * 0.05} /><C k="sFist" px={[600, 320]} d={sign("FIST?", "#101a3a")} at={[0, 2.55, 0.3]} w={1.7 * pop(t - 4, 0.5)} r={0.06} /></>],
  // 18. time tunnel to 2015
  [W("in"), "#0c0828", cam([0, 1.5, 5.4], [0, 1.5, 0], 0.03, 0.004), (t) => { const h = W("fifteen") - W("in") - 3; return <>{Array.from({ length: 9 }, (_, i) => { const z = -14 + ((i * 2 + t * 0.35) % 18); return z > 3 ? null : <C key={i} k={"tr" + i % 5} px={[512, 512]} d={ringT(CONF[i % 5])} at={[0, 1.5, z]} w={4.6} r={t * 0.05 + i} />; })}
    {["1985", "1996", "2007"].map((y, i) => { const z = -8 + (t - i * 4) * 1.1; return z > 3.4 || z < -8 || t > h + 2 ? null : <C key={y} k={"y" + y} px={[900, 300]} d={plain(y, "#ffffff", 260)} at={[(i - 1) * 0.6, 1.4 + i * 0.4, z]} w={1.8} />; })}
    {t >= h && <C k="y2015" px={[400, 400]} d={year} at={[0, 1.75, 0]} w={1.9 * pop(t - h, 0.7)} r={-0.05} />}<Q at={[0.75, 0.05 + Math.sin(t * 0.2) * 0.1, 0.8]} e="shock" p="armsUp" h={1.0} /></>; }],
  // 19. the interview
  [W("nintendo"), "#ffc81e", cam([0.6, 1.5, 5.4], [0, 1.4, 0], -0.04), (t) => <><Room wall="#ffd23a" floor="#e8a81a" /><C k="ques" px={[900, 400]} d={question} at={[0, 2.35, -1.2]} w={2.4 * pop(t - 4, 0.3)} /><Toon3D look={FANS[2]} expr="happy" pose="point" at={[-0.8, 0, 0.3]} height={1.45} seed={5} /><C k="mic" px={[200, 400]} d={mic} at={[-0.33, 0.96, 0.5]} w={0.26} />
    <Toon3D look={CREATOR} expr="smile" pose="stand" at={[0.35, 0, 0]} height={1.6} seed={3} /><C k="cam" px={[500, 600]} d={camera} at={[1.02, 0.5, 0.9]} w={0.7} /></>],
  // 20. red curtain: his name
  [W("creator", 2), "#5a0a18", cam([-0.4, 1.4, 5.1], [0, 1.5, 0], 0.05, 0.003), (t) => <><Box p={[0, -0.5, 0]} s={[20, 1, 12]} c="#7a3ab8" />{Array.from({ length: 15 }, (_, i) => <mesh key={i} position={[i * 0.55 - 3.8, 4, -1.8]}><cylinderGeometry args={[0.32, 0.32, 9, 16]} /><meshStandardMaterial color={i % 2 ? "#e03848" : "#a81c30"} /></mesh>)}
    <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1.1, 32]} /><meshBasicMaterial color="#ffe8a0" /></mesh><Toon3D look={CREATOR} expr="smile" pose="shrug" at={[0, 0, 0]} height={2.0} seed={3} /><C k="name" px={[900, 260]} d={nameCard} at={[0, 2.5, 0.2]} w={1.85 * pop(t, 0.25)} /></>],
  // 21. hall of fame: what he made
  [W("miyamoto"), "#1a3a30", cam([0.7, 1.6, 5.6], [0, 1.55, 0], -0.04), (t) => <><Room wall="#2a7a5a" floor="#c89a50" />{([["fm", (g: G) => mini(g, 110, 60, 0.35, "punch", "smile"), "#6ac0ff"], ["fb", (g: G) => miniBrick(g, 125, 175, 250), "#ffe0a0"], ["fs", (g: G) => { g.save(); g.translate(125, 175); gold(g); g.restore(); }, "#a8e0a0"]] as [string, D, string][]).map(([k, d, bg], i) => <C key={k} k={k} px={[500, 600]} d={frame(d, bg)} at={[(i - 1) * 1.0, 2.35 + (i === 1 ? 0.1 : 0), -1.8]} w={0.88 * pop(t - i * 3, 0.4)} r={0} />)}
    <Box p={[0, 0.2, 0]} s={[1.3, 0.4, 0.9]} c="#ffd23a" /><Toon3D look={CREATOR} expr="happy" pose="cheer" phase={t / 16} at={[0, 0.4, 0]} height={1.6} seed={3} /><Hero at={[-0.85, 0, 0.6]} pose="cheer" phase={t / 14} height={1.05} /><Q at={[0.85, 0, 0.6]} e="happy" p="cheer" h={1.0} /></>],
  // 22. white studio: the arm goes up
  [W("he"), "#e8f0ff", cam([-0.3, 1.5, 4.3], [0, 1.4, 0], 0.03, 0.012), (t) => <><Box p={[0, -0.5, 0]} s={[30, 1, 20]} c="#f4f8ff" /><Back k="wh" d={rays("#f4f8ff", "#cfe0ff")} r={t * 0.01} /><Toon3D look={CREATOR} expr="neutral" pose={t >= W("raised") - W("he") + 3 ? "fistUp" : "stand"} at={[-0.05, 0, 0]} height={2.0} seed={3} />{t > 7 && <C k="up" px={[300, 500]} d={upArrow} at={[-0.78, 1.7 + Math.sin(t * 0.5) * 0.12, 0]} w={0.36} />}</>],
  // 23. everyone waits in the cinema
  [W("fist", 3), "#100c20", cam([0.5, 1.6, 6.0], [0, 1.6, 0], -0.03), (t) => <><Room wall="#241a40" floor="#1a1230" /><C k="cinema" px={[900, 700]} d={cinema} at={[0, 2.25, -2]} w={2.7} r={0} />{FANS.slice(0, 4).map((L, i) => <Toon3D key={i} look={L} expr={t > 10 ? "nervous" : "shock"} pose="sit" at={[(i - 1.5) * 0.62, 0.25, 0.4 + (i % 2) * 0.1]} height={1.05} seed={i + 4} />)}{[-1.5, -0.5, 0.5, 1.5].map((x) => <Box key={x} p={[x * 0.62, 0.2, 0.8]} s={[0.54, 0.65, 0.15]} c="#c8283a" />)}<pointLight position={[0, 2.4, 0]} intensity={10} distance={7} color="#fff0c0" /></>],
  // 24. YES
  [W("yes"), "#1a9a4a", cam([0, 1.4, 5.6], [0, 1.65, 0], 0.03, 0.008), (t) => <><Back k="ry" d={rays("#2ac85a", "#9af06a")} r={t * 0.03} /><Box p={[0, -0.5, 0]} s={[20, 1, 12]} c="#1a7a3a" /><C k="yes" px={[600, 250]} d={stampC("YES!", "#1a9a4a")} at={[0, 2.35, -0.2]} w={2.0 * pop(t, 0.5)} r={-0.04} /><Toon3D look={CREATOR} expr="laugh" pose="fistUp" at={[0, 0, 0.2]} height={1.7} seed={3} />
    <Hero at={[-0.85, Math.abs(Math.sin(t * 0.3)) * 0.35, 0.4]} pose="punch" height={1.15} /><Q at={[0.85, Math.abs(Math.cos(t * 0.3)) * 0.3, 0.4]} e="laugh" p="cheer" h={1.2} /><Confetti t={t} /></>],
  // 25. street interview with you
  [W("so", 2), "#ff9a5a", cam([-0.4, 1.3, 4.5], [0, 1.35, 0], -0.05, 0.01), (t) => <><Back k="city" d={city} px={[1200, 900]} w={12} y={3.4} /><Box p={[0, -0.5, 0]} s={[30, 1, 12]} c="#5a5468" /><Box p={[0, 0.02, -1.2]} s={[30, 0.12, 1.2]} c="#c8c0d0" /><Q at={[-0.2, 0, 0]} e="smug" p="point" h={1.75} /><C k="mic" px={[200, 400]} d={mic} at={[0.42, 1.1 + Math.sin(t * 0.3) * 0.04, 0.4]} w={0.42} /></>],
  // 26. classroom: hands up if you thought head
  [W("did"), "#1a5a40", cam([0.5, 1.7, 5.8], [0, 1.6, 0], 0.04), (t) => <><Room wall="#f2d8a0" floor="#b87a42" /><C k="chalk" px={[1100, 600]} d={chalk} at={[0, 2.4, -2]} w={2.9} r={0} />{FANS.slice(0, 3).map((L, i) => <Toon3D key={i} look={L} expr={i === 1 ? "nervous" : "smile"} pose={t > 5 + i * 4 ? "armsUp" : "stand"} at={[(i - 1) * 0.8, 0, 0.3]} height={1.25} seed={i + 4} />)}{[-1, 0, 1].map((x) => <Box key={x} p={[x * 0.8, 0.25, 0.75]} s={[0.66, 0.6, 0.35]} c="#d89a50" />)}</>],
  // 27. back into the punch: last frame = frame 0
  [LOOP, SKYC, (t, d) => glide({ pos: [-1.6, 1.3, 5.6], look: [0, 1.5, 0], fov: 46, roll: -0.05 }, HOOKCAM(0), t, 0, d - 1), (t, d) => <Hook t={t - (d - 1)} />],
];
const HITS = [HIT, W("wrong"), W("freeze"), W("fist") + 5, W("brick"), W("coin"), W("mushroom"), W("but"), W("hits"), W("head", 3), W("or"), W("fifteen") - 3, W("yes")];
const LABELS: Label[] = [
  { at: W("and"), until: W("says"), title: "HIS CREATOR", color: "#2f7de0" },
  { at: W("says"), until: W("freeze"), title: "YOU HAD IT WRONG", color: "#e8423a" },
  { at: W("freeze"), until: W("look"), title: "FREEZE!", color: "#2f9ae0" },
  { at: W("look"), until: W("fist"), title: "LOOK CLOSER", color: "#8a4ae0" },
  { at: W("fist"), until: W("straight"), title: "IT'S A FIST", color: "#101a3a" },
  { at: W("straight"), until: W("every"), title: "STRAIGHT UP", color: "#f2a020" },
  { at: W("every"), until: W("every", 2), title: "EVERY BRICK", color: "#d8642a" },
  { at: W("every", 2), until: W("every", 3), title: "EVERY COIN", color: "#e8a810" },
  { at: W("every", 3), until: W("but"), title: "EVERY MUSHROOM", color: "#e52521" },
  { at: W("his", 3), until: W("hits"), title: "WATCH HIS HEAD", color: "#e8423a" },
  { at: W("hits"), until: W("so"), title: "BONK!", color: "#e8423a" },
  { at: W("so"), until: W("head", 3), title: "WHICH IS IT?", color: "#2f7de0" },
  { at: W("in"), until: W("nintendo"), title: "BACK TO 2015", color: "#8a4ae0" },
  { at: W("nintendo"), until: W("creator", 2), title: "NINTENDO ASKED", color: "#e8423a" },
  { at: W("miyamoto"), until: W("he"), title: "HE MADE MARIO", color: "#2ab84a" },
  { at: W("he"), until: W("fist", 3), title: "HIS ANSWER?", color: "#f2a020" },
  { at: W("fist", 3), until: W("yes"), title: "WAIT FOR IT...", color: "#101a3a" },
  { at: W("yes"), until: W("so", 2), title: "IT'S THE FIST!", color: "#2ab84a" },
  { at: W("so", 2), until: W("did"), title: "BE HONEST", color: "#2f7de0" },
  { at: W("did"), until: LOOP, title: "WHO SAID HEAD?", color: "#e8423a" },
];
const dist = (c: Cam) => Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]);
export const Fist: React.FC = () => {
  const f = useCurrentFrame();
  let i = BEATS.length - 1; while (i > 0 && f < BEATS[i][0]) i--;
  const [from, bg, camOf, draw] = BEATS[i], d = (BEATS[i + 1]?.[0] ?? T) - from, t = f - from, c = camOf(t, d);
  const day = i === 0 || i === BEATS.length - 1; // exposure differs a hair per beat so the shadows are redrawn for each new place
  return (
    <AbsoluteFill>
      <Scene3D cam={c} hits={HITS} bg={day ? SKY : bg} sun={[14, 30, 24]} exposure={1.05 + (day ? 0 : i) * 0.0001}>
        <Ink focus={dist(c)} blur={2.5} glow={0.15} />
        <ambientLight intensity={0.8} />
        <React.Fragment key={i}>{draw(t, d)}</React.Fragment>
      </Scene3D>
      {!getInputProps().clean && <Overlay words={words} labels={LABELS} hook={["WHAT IF", "MARIO NEVER", "USED HIS HEAD?"]} hookUntil={W("and")} series={16} captionTop={1180}
        cta={{ at: W("head", 3), until: W("in"), text: "COMMENT: HEAD OR FIST? 👊" }} highlight={["MARIO", "HEAD", "FIST", "WRONG", "BRICK", "COIN", "MUSHROOM", "YES", "MIYAMOTO", "2015"]} />}
      {!getInputProps().silent && <Audio src={staticFile("fist/mix.wav")} />}
    </AbsoluteFill>
  );
};
