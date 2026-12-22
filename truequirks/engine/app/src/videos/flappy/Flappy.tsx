// Myth #18 "What if Flappy Bird was deleted by its own creator?" Every line has its own place and action. Kit shared with ../cat/Cat.
// Facts: en.wikipedia.org/wiki/Flappy_Bird, gizmodo.com (Forbes quotes). Our own bird drawing, a generic stickman as the creator.
import React from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { Scene3D } from "../../engine/Scene3D";
import { Ink } from "../../engine/Ink";
import { Toon3D } from "../../engine/Toon3D";
import { canvasTex, txt, rect, INK } from "../../engine/Card";
import { Overlay, Word, Label } from "../../engine/Overlay";
import { Look } from "../../engine/toon";
import { V3 } from "../../engine/cam";
import { Box } from "../fifa/world";
import { rays, star, plate, plain, puff, coinT, sun, city, crowd, C, Back, Ground, Room, Ball, Cone, Dust, Bits, pop, rise, Q, cam, dist, FANS, D, Beat } from "../cat/Cat";
import raw from "../../../public/flappy/voice.json";

const words = raw as Word[];
export const FLAPPY_FRAMES = Math.ceil((words[words.length - 1].e + 0.3) * 30);
const T = FLAPPY_FRAMES, LOOP = T - 22, HIT = 8;
const W = (w: string, n = 1) => { let k = 0; for (const x of words) if (x.w.replace(/[^\w']/g, "").toLowerCase() === w && ++k === n) return Math.round(x.s * 30); throw new Error("word not in voice: " + w + " #" + n); };
const DEV: Look = { shirt: "#5a6a8a", hair: "#141218" };
const Dev: React.FC<{ at: V3; e?: React.ComponentProps<typeof Toon3D>["expr"]; p?: React.ComponentProps<typeof Toon3D>["pose"]; h?: number }> = ({ at, e = "neutral", p = "stand", h = 1.6 }) => <Toon3D look={DEV} expr={e} pose={p} at={at} height={h} seed={7} />;

// ---- drawings
const bird = (up: number, dead: boolean): D => (g) => { g.lineWidth = 16; g.strokeStyle = INK; g.lineJoin = "round";
  g.beginPath(); g.moveTo(70, 220); g.lineTo(10, 170); g.lineTo(22, 270); g.closePath(); g.fillStyle = "#f0a020"; g.fill(); g.stroke();
  g.beginPath(); g.ellipse(230, 220, 175, 150, 0, 0, 7); g.fillStyle = "#ffd93a"; g.fill(); g.stroke(); g.beginPath(); g.ellipse(210, 295, 105, 56, 0, 0, 7); g.fillStyle = "#fff3c0"; g.fill();
  g.beginPath(); g.ellipse(150, 230 - up * 60, 86, 50, -up * 0.7, 0, 7); g.fillStyle = "#ffffff"; g.fill(); g.stroke();
  g.beginPath(); g.arc(305, 150, 60, 0, 7); g.fillStyle = "#ffffff"; g.fill(); g.stroke(); if (dead) { for (const k of [-1, 1]) { g.beginPath(); g.moveTo(280, 150 - 26 * k); g.lineTo(332, 150 + 26 * k); g.stroke(); } } else { g.beginPath(); g.arc(325, 155, 20, 0, 7); g.fillStyle = INK; g.fill(); }
  g.beginPath(); g.moveTo(355, 215); g.lineTo(480, 235); g.lineTo(470, 262); g.lineTo(480, 290); g.lineTo(345, 295); g.closePath(); g.fillStyle = "#ff6a3a"; g.fill(); g.stroke(); g.beginPath(); g.moveTo(350, 256); g.lineTo(470, 262); g.stroke(); };
const Bird: React.FC<{ at: V3; w: number; t: number; dead?: boolean; r?: number }> = ({ at, w, t, dead = false, r = 0 }) => { const u = [0, 1, 0, -1][Math.floor(Math.abs(t) / 3) % 4]; return <C k={`fb${u}${dead}`} px={[500, 420]} d={bird(u, dead)} at={at} w={w} r={r} />; };
const icon: D = (g) => { g.beginPath(); g.roundRect(14, 14, 372, 372, 80); g.fillStyle = "#5cc8f0"; g.fill(); g.lineWidth = 16; g.strokeStyle = INK; g.stroke(); g.fillStyle = "#5cc03a"; g.fillRect(40, 300, 320, 60); g.save(); g.translate(60, 70); g.scale(0.55, 0.55); bird(0, false)(g); g.restore(); };
const phone = (inner: D): D => (g) => { g.beginPath(); g.roundRect(12, 12, 576, 1076, 70); g.fillStyle = "#1a2030"; g.fill(); g.lineWidth = 16; g.strokeStyle = INK; g.stroke(); g.save(); g.beginPath(); g.roundRect(46, 80, 508, 920, 24); g.clip(); inner(g); g.restore(); };
const gameScr: D = (g) => { g.fillStyle = "#5cc8f0"; g.fillRect(0, 0, 600, 1100); g.fillStyle = "#4fb030"; for (const [x, y, h] of [[380, 80, 280], [380, 620, 300], [90, 760, 200]]) { g.fillRect(x, y, 120, h); g.lineWidth = 12; g.strokeStyle = INK; g.strokeRect(x, y, 120, h); } g.fillStyle = "#e8d890"; g.fillRect(0, 900, 600, 200); g.save(); g.translate(120, 430); g.scale(0.42, 0.42); bird(1, false)(g); g.restore(); txt(g, "7", 300, 200, 130, "#ffffff", 20); };
const postScr: D = (g) => { g.fillStyle = "#f4f7fb"; g.fillRect(0, 0, 600, 1100); g.beginPath(); g.arc(130, 180, 46, 0, 7); g.fillStyle = "#5a6a8a"; g.fill(); g.fillStyle = "#c8d0dc"; g.fillRect(200, 150, 220, 26); g.fillRect(200, 192, 140, 20); ["I CANNOT", "TAKE THIS", "ANYMORE"].forEach((s, i) => txt(g, s, 300, 370 + i * 130, 88, "#101828", 0)); g.fillStyle = "#c8d0dc"; g.fillRect(80, 780, 440, 14); };
const cal: D = (g) => { rect(g, 10, 10, 780, 680, "#ffffff", 16); g.fillStyle = "#e8423a"; g.fillRect(18, 18, 764, 120); txt(g, "EVERY DAY", 400, 82, 84, "#ffffff", 0); for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) { rect(g, 40 + x * 248, 165 + y * 170, 224, 148, "#d8f8d0", 8); txt(g, "$50K", 152 + x * 248, 242 + y * 170, 74, "#1f8a3a", 0); } };
const cross: D = (g) => { for (const k of [-1, 1]) { g.beginPath(); g.moveTo(200 - 150 * k, 50); g.lineTo(200 + 150 * k, 350); g.lineCap = "round"; g.lineWidth = 78; g.strokeStyle = INK; g.stroke(); g.lineWidth = 52; g.strokeStyle = "#ff2a3a"; g.stroke(); } };
const paper: D = (g) => { rect(g, 10, 10, 480, 620, "#fff8e4", 14); txt(g, "LAWSIUT", 250, 100, 92, "#8a2a2a", 0); g.fillStyle = "#c8b890"; for (let i = 0; i < 6; i++) g.fillRect(60, 190 + i * 64, i % 2 ? 300 : 380, 18); };
const clock = (a: number): D => (g) => { g.beginPath(); g.arc(300, 300, 280, 0, 7); g.fillStyle = "#fff8e4"; g.fill(); g.lineWidth = 26; g.strokeStyle = INK; g.stroke(); for (let i = 0; i < 12; i++) { const u = i * Math.PI / 6; g.beginPath(); g.arc(300 + Math.cos(u) * 225, 300 + Math.sin(u) * 225, 15, 0, 7); g.fillStyle = INK; g.fill(); } for (const [u, l, w] of [[a, 205, 20], [a / 12, 130, 30]]) { g.beginPath(); g.moveTo(300, 300); g.lineTo(300 + Math.sin(u) * l, 300 - Math.cos(u) * l); g.lineWidth = w; g.lineCap = "round"; g.strokeStyle = "#e8423a"; g.stroke(); } };
const board: D = (g) => { rect(g, 10, 10, 980, 680, "#b8864a", 22); [[90, 80, "#fff4c0"], [660, 70, "#c8f0ff"], [100, 440, "#ffd0e0"], [670, 430, "#d8ffc8"]].forEach(([x, y, c]) => rect(g, x as number, y as number, 230, 180, c as string, 8)); g.strokeStyle = "#ff2a3a"; g.lineWidth = 9; for (const [x, y] of [[205, 170], [775, 160], [215, 530], [785, 520]]) { g.beginPath(); g.moveTo(500, 345); g.lineTo(x, y); g.stroke(); } txt(g, "WHY?", 500, 345, 180, "#ffffff", 26); txt(g, "$", 205, 170, 110, "#1f8a3a", 0); txt(g, "?", 775, 160, 120, "#2f7de0", 0); txt(g, "ZZZ", 215, 530, 84, "#8a5ae0", 0); txt(g, "!", 785, 520, 120, "#e8423a", 0); };
const tag: D = (g) => { rect(g, 10, 10, 680, 280, "#2ab84a", 18); txt(g, "$1,499", 350, 158, 170, "#ffffff", 20); };
const arcade: D = (g) => { rect(g, 10, 10, 780, 180, "#101a3a", 16); txt(g, "HIGH SCROE: 7", 400, 104, 88, "#ffe81a", 0); }; // spot the mistake
const web: D = (g) => { g.strokeStyle = "#ffffff"; g.lineWidth = 7; for (let i = 0; i <= 5; i++) { const a = i / 5 * Math.PI / 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 390, Math.sin(a) * 390); g.stroke(); } for (let r = 90; r < 390; r += 90) { g.beginPath(); for (let i = 0; i <= 5; i++) { const a = i / 5 * Math.PI / 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.stroke(); } };
const bill: D = (g) => { rect(g, 6, 6, 288, 148, "#7ae07a", 10); g.beginPath(); g.arc(150, 80, 46, 0, 7); g.fillStyle = "#d8ffd0"; g.fill(); txt(g, "$", 150, 84, 78, "#1f8a3a", 0); };
const rain: D = (g) => { g.strokeStyle = "#a8d8ff"; g.lineWidth = 9; g.lineCap = "round"; for (let i = 0; i < 26; i++) { const x = (i * 137) % 600, y = (i * 211) % 560; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 14, y + 44); g.stroke(); } };

// ---- set pieces
const Pipe: React.FC<{ x: number; y: number; h: number; z?: number; top?: boolean }> = ({ x, y, h, z = 0, top }) => <group position={[x, y + (top ? h / 2 : h / 2), z]}><mesh castShadow><cylinderGeometry args={[0.42, 0.42, h, 26]} /><meshStandardMaterial color="#4fc030" roughness={0.5} /></mesh><mesh position={[0, top ? -h / 2 + 0.16 : h / 2 - 0.16, 0]} castShadow><cylinderGeometry args={[0.54, 0.54, 0.34, 26]} /><meshStandardMaterial color="#6ad846" roughness={0.5} /></mesh></group>;
const Money: React.FC<{ t: number; n?: number; z?: number }> = ({ t, n = 14, z = 0 }) => <>{Array.from({ length: n }, (_, i) => <C key={i} k="bill" px={[300, 160]} d={bill} at={[((i * 53) % 40) / 10 - 2, 4.2 - ((t * 0.075 + i * 0.41) % 4.4), z - (i % 3) * 0.7]} w={0.55} r={Math.sin(t * 0.1 + i) * 0.5} />)}</>;
const Stack: React.FC<{ p: V3; n: number }> = ({ p, n }) => <>{Array.from({ length: n }, (_, i) => <Box key={i} p={[p[0] + (i % 2) * 0.03, p[1] + 0.09 + i * 0.17, p[2]]} s={[0.62, 0.15, 0.34]} c={i % 2 ? "#5cc85c" : "#7ae07a"} />)}</>;
const Big: React.FC<{ t: number }> = ({ t }) => <group position={[0.52, 0, -0.15]} scale={0.92}><Box p={[0, 0.55, 0]} s={[1.5, 1.1, 1]} c="#ffd23a" /><mesh position={[0, 1.22 - (t >= HIT ? 0.12 : 0), 0]} castShadow><cylinderGeometry args={[0.58, 0.58, 0.36, 32]} /><meshStandardMaterial color="#ff2a3a" emissive="#7a0a10" /></mesh><C k="del" px={[800, 250]} d={plate("DELETE", "#e8233a", 170)} at={[0, 0.58, 0.55]} w={1.35} r={0} /></group>;
// hook: the bird dives onto the DELETE button
const Hook: React.FC<{ t: number }> = ({ t }) => { const u = Math.min(1, Math.max(0, t / HIT)), after = Math.max(0, t - HIT), hop = after ? 0.5 * Math.max(0, 1 - ((after - 7) / 7) ** 2) : 0; return <><Ground c="#6ad846" /><Box p={[0, 0.02, 0.8]} s={[30, 0.06, 0.5]} c="#e8d890" />
  {[[-2.9, 3.2, -4], [2.2, 3.8, -5], [0, 4.4, -6]].map(([x, y, z], i) => <C key={i} k="puff" px={[320, 220]} d={puff} at={[x + t * 0.006, y, z]} w={1.9} />)}<Pipe x={-1.25} y={0} h={1.15} z={-1.2} /><Pipe x={-1.25} y={2.7} h={3} z={-1.2} top /><Pipe x={2.3} y={0} h={2} z={-2.4} /><Pipe x={2.3} y={3.6} h={3} z={-2.4} top />
  <Big t={t} /><Bird at={[-0.42 + u * 0.9, 2.2 - u * u * 0.4 + hop, 0.35]} w={1.6} t={t} dead={t >= HIT} r={t < HIT ? -0.35 * u : 0.25 + after * 0.02} />{after > 0 && after < 14 && <C k="fst" px={[500, 500]} d={star("#ff8a1e", "#ffe81a")} at={[0.52, 1.45, 0.1]} w={1.2 + rise(after, 6) * 1.4} r={after * 0.05} />}</>; };
const HOOKCAM = cam([-0.1, 1.5, 6.1], [0, 1.5, 0], 0.03, 0.004);
const NIGHT = "#1a1a4a";
const BEATS: Beat[] = [
  [0, "#4ab8f0", HOOKCAM, (t) => <Hook t={t} />],
  // the creator at his desk
  [W("deleted"), "#3a4a8a", cam([0.4, 1.5, 5.0], [0, 1.3, 0], -0.04), (t) => <><Room wall="#7a9af8" floor="#ffc87a" /><Box p={[0.3, 0.75, 0.5]} s={[2.6, 0.12, 0.9]} c="#a86a3a" /><Dev at={[-0.55, 0.2, 0]} e="nervous" p="point" h={1.7} /><Box p={[0.55, 1.15, 0.35]} s={[0.95, 0.65, 0.08]} c="#1a2030" /><C k="ico" px={[400, 400]} d={icon} at={[0.55, 1.16, 0.42]} w={0.55 * pop(t, 0.4)} r={0} /><Box p={[1.2, 0.95, 0.5]} s={[0.22, 0.28, 0.22]} c="#ff6f59" />{[-1.5, 1.6].map((x) => <Box key={x} p={[x, 2.4, -2.7]} s={[0.8, 1, 0.1]} c="#ffd23a" />)}</>],
  [W("creator"), "#ffb01e", cam([-0.2, 1.45, 4.4], [0, 1.45, 0], 0.05, 0.012), (t) => <><Back k="ry" d={rays("#ffb01e", "#ffd24a")} r={t * 0.015} /><Dev at={[-0.25, 0, 0]} e="shock" p="shrug" h={2.05} /><Bird at={[0.6, 2.35 + Math.sin(t * 0.4) * 0.08, 0.2]} w={0.8} t={t} /><C k="cr" px={[800, 250]} d={plate("HIS OWN GAME", "#e8423a", 84)} at={[0, 0.5, 0.6]} w={1.35 * pop(t, 0.3)} r={-0.04} /></>],
  // money
  [W("while"), "#0f6a3a", cam([0.4, 1.3, 5.2], [0, 1.5, 0], -0.05), (t) => <><Back k="rg" d={rays("#1f9a4a", "#3ac86a")} r={-t * 0.012} /><Ground c="#0f7a3a" /><Dev at={[0, 0, 0]} e="grin" p="cheer" h={1.75} /><Stack p={[-1.0, 0, 0.3]} n={6} /><Stack p={[1.0, 0, 0.2]} n={9} /><Money t={t} /></>],
  [W("fifty"), "#8a6a2a", cam([-0.4, 1.4, 5.0], [0, 1.4, 0], 0.04, 0.01), (t) => <><Room wall="#ffd87a" floor="#e8a84a" /><mesh position={[0, 1.7, -2.7]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[1.35, 1.35, 0.3, 40]} /><meshStandardMaterial color="#b8c0cc" metalness={0.4} /></mesh><C k="5k" px={[800, 250]} d={plate("$50,000", "#1f8a3a", 160)} at={[0, 2.1, 0.2]} w={1.85 * pop(t, 0.35)} r={-0.03} />{[-1.1, -0.35, 0.4, 1.1].map((x, i) => <Stack key={x} p={[x, 0, 0.1 + (i % 2) * 0.3]} n={4 + (i * 3) % 5} />)}</>],
  [W("a"), "#ff7ab8", cam([0.3, 1.5, 4.8], [0, 1.5, 0], -0.04), (t) => <><Room wall="#ff8ac0" floor="#fff0d8" /><C k="cal" px={[800, 700]} d={cal} at={[0.05, 1.75, -0.4]} w={2.0 * pop(t, 0.15)} r={0.02} /><Bird at={[-0.5, 0.42 + Math.sin(t * 0.4) * 0.05, 0.8]} w={0.85} t={t} /></>],
  // court: no ban
  [W("no"), "#5a2a1a", cam([-0.3, 1.4, 5.0], [0, 1.4, 0], 0.05), (t) => <><Room wall="#f0a060" floor="#d88a50" /><Box p={[0, 0.7, 0.2]} s={[2.4, 1.4, 0.7]} c="#7a4424" /><Toon3D look={{ shirt: "#1a1a22", hair: "#e8e8f0" }} expr="angry" pose="point" at={[0.42, 0.75, -0.4]} height={1.6} seed={5} /><Bird at={[-0.52, 1.9 + Math.sin(t * 0.4) * 0.05, 0.3]} w={0.95} t={t} /><C k="ban" px={[800, 250]} d={plate("BANNED", "#101828", 170)} at={[0, 0.75, 0.6]} w={1.6} r={0} />{t > 5 && <C k="x" px={[400, 400]} d={cross} at={[0, 0.8, 0.75]} w={1.1 * pop(t - 5, 0.6)} />}</>],
  // office: no lawsuit
  [W("no", 2), "#2a7a8a", cam([0.4, 1.4, 5.0], [0, 1.35, 0], -0.05), (t) => <><Room wall="#4aa8b8" floor="#e8f4f8" /><Box p={[0, 0.5, 0.2]} s={[2.4, 1, 0.8]} c="#e8a04a" /><C k="law" px={[500, 640]} d={paper} at={[0.4, 1.85, 0.3]} w={1.0} r={0.08} /><Dev at={[-0.62, 0, 0.9]} e="smile" p="shrug" h={1.45} />{t > 5 && <C k="x" px={[400, 400]} d={cross} at={[0.4, 1.85, 0.5]} w={1.0 * pop(t - 5, 0.6)} />}</>],
  // night, on the bed with the phone
  [W("he"), NIGHT, cam([-0.4, 1.5, 4.9], [0, 1.25, 0], 0.04), (t) => <><Room wall="#6a7af0" floor="#8a98ff" /><C k="moon" px={[300, 300]} d={sun} at={[1.2, 2.9, -2.7]} w={0.9} /><Box p={[0, 0.4, 0.2]} s={[2.8, 0.6, 1.2]} c="#ff7ab8" /><Box p={[-1.1, 0.8, 0]} s={[0.6, 0.25, 0.8]} c="#ffffff" /><Dev at={[-0.2, 0.55, 0.2]} e="sad" p="hold" h={1.5} /><C k="ph" px={[600, 1100]} d={phone(gameScr)} at={[0.62, 1.4, 0.6]} w={0.48} r={-0.1} /><pointLight position={[0.5, 1.4, 1.2]} intensity={6} distance={4} color="#8ad0ff" /></>],
  // the post
  [W("i"), "#2f7de0", cam([0.15, 1.5, 4.5], [0, 1.5, 0], -0.05, 0.014), (t) => <><Back k="rb" d={rays("#2f7de0", "#4a9af0")} r={t * 0.01} /><C k="post" px={[600, 1100]} d={phone(postScr)} at={[0, 1.6, 0.2]} w={1.55 * pop(t, 0.15)} r={0.03} /></>],
  [W("this", 2), "#4a5a7a", cam([-0.3, 1.4, 5.0], [0, 1.4, 0], 0.04), (t) => <><Ground c="#8aa8d8" /><Back k="city" d={city} px={[1200, 900]} w={13} y={2.8} z={-6} /><C k="puff" px={[320, 220]} d={puff} at={[0, 2.75, 0.1]} w={1.9} /><C k="rn" px={[600, 600]} d={rain} at={[0, 1.55 - (t % 6) * 0.06, 0.4]} w={1.5} r={0} /><Dev at={[0, 0, 0]} e="sad" p="shrug" h={1.75} /></>],
  // 22 hours
  [W("twentytwo"), "#ff8a1e", cam([0.3, 1.4, 5.0], [0, 1.6, 0], -0.04), (t) => <><Back k="ro" d={rays("#ff8a1e", "#ffb04a")} r={-t * 0.02} /><Box p={[0, 0.3, -0.4]} s={[1.5, 1.4, 1]} c="#a87af8" /><C k={"clk" + (t % 24)} px={[600, 600]} d={clock(t % 24 * Math.PI / 6)} at={[0, 1.95, 0.2]} w={2.1} r={0} /><C k="22" px={[800, 250]} d={plate("22 HUORS", "#101a3a", 128)} at={[0, 0.28, 0.5]} w={1.5} r={0.03} /></>],
  // gone
  [W("gone"), "#10101c", cam([0, 1.5, 4.8], [0, 1.5, 0], 0.03, 0.01), (t) => <><Back k="rgone" d={rays("#7a2ac0", "#9a4ae0")} r={t * 0.03} /><Ground c="#8a4ae0" />{t < 5 ? <C k="ico" px={[400, 400]} d={icon} at={[0, 1.6, 0]} w={1.5 * (1 - t * 0.16)} r={t * 0.2} /> : <>{Array.from({ length: 7 }, (_, i) => { const a = i * 0.9, u = rise(t - 5, 9); return <C key={i} k="puff" px={[320, 220]} d={puff} at={[Math.cos(a) * u * 1.1, 1.6 + Math.sin(a) * u * 0.9, 0.1]} w={0.95 * (1 - u * 0.5)} />; })}</>}<pointLight position={[0, 3, 2]} intensity={16} distance={8} /></>],
  // people lose their minds
  [W("then"), "#ff5a8a", cam([0.4, 1.4, 5.6], [0, 1.25, 0], 0.07, 0.008), (t) => <><Back k="city" d={city} px={[1200, 900]} w={13} y={2.9} /><Ground c="#a88ae0" />{FANS.map((l, i) => <Toon3D key={i} look={l} expr="shock" pose="armsUp" at={[(i - 1) * 0.78, Math.abs(Math.sin(t * 0.5 + i)) * 0.25, i === 1 ? 0.5 : 0]} height={1.5} seed={i + 4} />)}{[-1.8, 1.8].map((x) => <Dust key={x} t={t} x={x * 0.6} dir={x > 0 ? 1 : -1} />)}</>],
  [W("their"), "#6a2ac0", cam([-0.4, 1.4, 5.0], [0, 1.4, 0], -0.05), (t) => <><Room wall="#a86af8" floor="#ffb04a" /><Box p={[0.55, 0.95, -0.3]} s={[1.1, 1.9, 0.8]} c="#ff6f59" /><Box p={[0.55, 1.35, 0.13]} s={[0.85, 0.6, 0.05]} c="#101a3a" /><C k="scr" px={[800, 200]} d={arcade} at={[0.02, 2.35, 0.2]} w={1.75} r={-0.02} /><Toon3D look={FANS[2]} expr="shock" pose="armsUp" at={[-0.65, Math.abs(Math.sin(t * 0.6)) * 0.12, 0.4]} height={1.55} seed={9} /></>],
  // auction
  [W("phones"), "#8a1a3a", cam([0.4, 1.4, 5.1], [0, 1.35, 0], 0.04), (t) => <><Room wall="#ff5a72" floor="#ffd08a" />{[-1.7, 1.7].map((x) => <Box key={x} p={[x, 2, -2.4]} s={[0.7, 4.4, 0.3]} c="#ffd23a" />)}<mesh position={[0, 0.45, 0]} castShadow><cylinderGeometry args={[0.5, 0.6, 0.9, 30]} /><meshStandardMaterial color="#fff0d8" /></mesh><C k="ph" px={[600, 1100]} d={phone(gameScr)} at={[0, 1.65, 0.1]} w={0.8} r={Math.sin(t * 0.12) * 0.06} /><C k="coinTQ" px={[200, 200]} d={coinT} at={[-0.8, 0.2, 0.3]} w={0.26} /><Q at={[0.82, 0, 0.5]} e="shock" p="cheer" h={1.1} /></>],
  [W("ebay"), "#ffd23a", cam([-0.4, 1.4, 5.3], [0, 1.4, 0], -0.05, 0.01), (t) => <><Back k="crowd" d={crowd} px={[1200, 500]} w={14} y={3.0} /><Ground c="#e8a020" /><C k="tag" px={[700, 300]} d={tag} at={[0, 2.05, -0.3]} w={1.95 * pop(t, 0.4)} r={-0.05} />{FANS.map((l, i) => <Toon3D key={i} look={l} expr="grin" pose="cheer" at={[(i - 1) * 0.72, Math.abs(Math.sin(t * 0.4 + i * 2)) * 0.2, 0.2]} height={1.4} seed={i + 4} />)}</>],
  // detective Quirk
  [W("so"), "#3a2a1a", cam([0.3, 1.5, 4.9], [0, 1.5, 0], 0.04), (t) => <><Room wall="#ffc27a" floor="#d8925a" /><C k="brd" px={[1000, 700]} d={board} at={[0.1, 1.95, -0.6]} w={2.2} r={0} /><Q at={[-0.75, 0, 0.5]} e="neutral" p="point" h={1.5} /><pointLight position={[0.3, 2.8, 1.5]} intensity={8} distance={6} color="#ffe0a0" /></>],
  // addicted
  [W("he", 3), "#2ab8a0", cam([-0.4, 1.35, 5.0], [0, 1.2, 0], -0.05), (t) => <><Room wall="#3ad0b8" floor="#ffffff" />{[-1, 0, 1].map((x, i) => <React.Fragment key={x}><Box p={[x * 0.74, 0.4, -0.2]} s={[0.8, 0.8, 0.6]} c="#ff8a1e" /><Toon3D look={FANS[i]} expr={i === 1 ? "shock" : "neutral"} pose="hold" at={[x * 0.74, 0.35, 0.3]} height={1.35} seed={i + 4} /><C k="ph" px={[600, 1100]} d={phone(gameScr)} at={[x * 0.74 + 0.28, 1.0 + Math.sin(t * 0.6 + i) * 0.02, 0.7]} w={0.26} r={0.1} /></React.Fragment>)}</>],
  [W("addicted"), "#8a3ad0", cam([0.2, 1.4, 4.4], [0, 1.4, 0], 0.06, 0.014), (t) => <><Back k="rp" d={rays("#a85af0", "#c88aff")} r={t * 0.02} /><Toon3D look={FANS[1]} expr="shock" pose="hold" at={[-0.1, 0, 0]} height={2.0} seed={8} /><C k="ph" px={[600, 1100]} d={phone(gameScr)} at={[0.5, 1.1, 0.5]} w={0.5} r={-0.08} /><C k="web" px={[400, 400]} d={web} at={[-0.55, 2.15, 0.4]} w={1.3} r={0} /><C k="1m" px={[800, 250]} d={plate("1 MORE TRY", "#e8423a", 104)} at={[0, 0.35, 0.8]} w={1.2} r={-0.04} /></>],
  // awake at night
  [W("and"), "#101038", cam([-0.2, 1.7, 4.8], [0, 1.25, 0], 0.03), (t) => <><Room wall="#5a78f8" floor="#7a94ff" /><Box p={[0, 0.4, 0]} s={[2.4, 0.6, 1.3]} c="#5a6ac0" /><Box p={[0, 1.05, -0.62]} s={[2.4, 1.5, 0.12]} c="#8a5a3a" /><Dev at={[0, 0.42, 0]} e="shock" p="stand" h={1.35} /><Box p={[0, 0.75, 0.45]} s={[2.1, 0.55, 0.5]} c="#ff7ab8" />{[0, 1, 2].map((i) => { const a = t * 0.13 + i * 2.1; return <Bird key={i} at={[Math.cos(a) * 0.72, 2.2 + Math.sin(a) * 0.35, 0.4]} w={0.55} t={t + i * 2} />; })}<pointLight position={[0, 2.4, 1.8]} intensity={9} distance={6} color="#c0c8ff" /></>],
  // the choice
  [W("so", 2), "#2f9ae0", cam([0.3, 1.5, 5.0], [0, 1.45, 0], -0.04), (t) => <><Back k="rb2" d={rays("#2f9ae0", "#5ab8f0")} r={t * 0.01} /><Ground c="#1f7ab8" /><Stack p={[-0.6, 0.7, 0.2]} n={8} /><Box p={[-0.6, 0.35, 0.2]} s={[1.0, 0.7, 0.8]} c="#2ab84a" /><Money t={t} n={7} z={-1} /><Box p={[0.62, 0.35, 0.2]} s={[1.0, 0.7, 0.8]} c="#8a5ae0" /><Box p={[0.62, 0.85, 0.2]} s={[0.95, 0.24, 0.6]} c="#ffffff" /><C k="zz" px={[400, 400]} d={plain("Z", "#ffffff", 200)} at={[0.62, 1.6 + (t % 24) * 0.015, 0.4]} w={0.9} /><C k="or" px={[400, 400]} d={plain("OR", "#ffe81a", 170)} at={[0, 2.35, 0.4]} w={0.9} /></>],
  [W("or"), "#8ab0ff", cam([-0.3, 1.5, 4.8], [0, 1.35, 0], 0.04), (t) => <><Back k="rc" d={rays("#8ab0ff", "#a8c8ff")} r={t * 0.008} />{[[-1, 0.5, -0.4, 2], [1, 0.45, -0.3, 2], [0, 0.5, 0.2, 2.6]].map(([x, y, z, w], i) => <C key={i} k="puff" px={[320, 220]} d={puff} at={[x, y, z]} w={w} />)}<Dev at={[-0.1, 0.65 + Math.sin(t * 0.1) * 0.04, 0]} e="happy" p="stand" h={1.5} /><Bird at={[0.6, 1.3, 0.35]} w={0.7} t={0} /></>],
  [LOOP, "#4ab8f0", HOOKCAM, (t, d) => <Hook t={t - d < -9 ? -1 : 0} />],
];
export const CUTS = BEATS.map((b) => b[0]).slice(1);
const HITS = [HIT, W("no") + 5, W("no", 2) + 5, W("i"), W("gone") + 5, W("ebay")];
const L = (at: number, until: number, title: string, color: string): Label => ({ at, until, title, color });
const LABELS: Label[] = [
  L(W("while"), W("fifty"), "MONEY MACHINE", "#1f8a3a"), L(W("a"), W("no"), "PER DAY?!", "#e8423a"), L(W("no"), W("no", 2), "NOT BANNED", "#101828"), L(W("no", 2), W("he"), "NOT SUED", "#2f7de0"),
  L(W("he"), W("i"), "8 FEBRUARY 2014", "#8a5ae0"), L(W("twentytwo"), W("gone"), "TICK TOCK", "#e8423a"), L(W("gone"), W("then"), "GONE", "#e8423a"), L(W("then"), W("their"), "PANIC!", "#e8423a"), L(W("phones"), W("ebay"), "GAME INSIDE!", "#2f7de0"), L(W("ebay"), W("so"), "FOR A PHONE?!", "#e8423a"),
  L(W("so"), W("he", 3), "THE REAL REASON", "#a84a2a"), L(W("he", 3), W("addicted"), "HE MEANT YOU", "#101a3a"), L(W("and"), W("so", 2), "3:00 AM", "#5a5ae0"), L(W("or"), LOOP, "WORTH IT?", "#e8423a"),
];
const SKY = canvasTex("flSky", 64, 512, (g) => { const s = g.createLinearGradient(0, 0, 0, 512); s.addColorStop(0, "#2a9af0"); s.addColorStop(0.65, "#7ad8ff"); s.addColorStop(1, "#e0f8ff"); g.fillStyle = s; g.fillRect(0, 0, 64, 512); });
export const Flappy: React.FC = () => {
  const f = useCurrentFrame();
  let i = BEATS.length - 1; while (i > 0 && f < BEATS[i][0]) i--;
  const [from, bg, camOf, draw] = BEATS[i], end = i === BEATS.length - 1, d = (BEATS[i + 1]?.[0] ?? T) - from, t = f - from, day = i === 0 || end, c = camOf(end ? t - d : t, d);
  return (
    <AbsoluteFill>
      <Scene3D cam={c} hits={HITS} bg={day ? SKY : bg} sun={[14, 30, 24]} exposure={1.05 + (day ? 0 : i) * 0.0001}>
        <Ink focus={dist(c)} blur={2.5} glow={0.15} /><ambientLight intensity={0.8} />
        <React.Fragment key={i}>{draw(t, d)}</React.Fragment>
      </Scene3D>
      {!getInputProps().clean && <Overlay words={words} labels={LABELS} hook={["WHAT IF", "FLAPPY BIRD", "WAS DELETED?!"]} hookUntil={W("while")} series={18} captionTop={1180}
        cta={{ at: W("ebay"), until: W("he", 3), text: "COMMENT YOUR HIGH SCORE 🐤" }} highlight={["FLAPPY", "BIRD", "DELETED", "FIFTY", "THOUSAND", "GONE", "EBAY", "KILL", "ADDICTED", "SLEEP", "CANNOT", "DAY"]} />}
      {!getInputProps().silent && <Audio src={staticFile("flappy/mix.wav")} />}
    </AbsoluteFill>
  );
};
