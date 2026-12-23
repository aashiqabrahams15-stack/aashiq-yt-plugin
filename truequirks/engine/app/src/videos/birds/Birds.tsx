// Myth #22 "What if Angry Birds was the last game its makers could ever afford?" Kit shared with ../cat/Cat.
// Facts: Wikipedia Angry Birds (video game) + Rovio (51 earlier games, made for other publishers; by 2009 only money for one game; the birds needed an enemy; 52nd game; No. 1 on the App Store after six months). Do not say "bankrupt".
import React from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { Scene3D } from "../../engine/Scene3D";
import { Ink } from "../../engine/Ink";
import { Toon3D } from "../../engine/Toon3D";
import { txt, rect, INK } from "../../engine/Card";
import { Overlay, Word, Label } from "../../engine/Overlay";
import { Look } from "../../engine/toon";
import { V3 } from "../../engine/cam";
import { Box } from "../fifa/world";
import { rays, star, plate, coinT, sun, crowd, puff, C, Back, Ground, Room, Ball, Bits, pop, rise, Q, You, cam, dist, FANS, D, Beat } from "../cat/Cat";
import raw from "../../../public/birds/voice.json";

const words = raw as Word[];
export const BIRDS_FRAMES = Math.ceil((words[words.length - 1].e + 0.3) * 30);
const T = BIRDS_FRAMES, LOOP = T - 22, HIT = 8;
const W = (w: string, n = 1) => { let k = 0; for (const x of words) if (x.w.replace(/[^\w']/g, "").toLowerCase() === w && ++k === n) return Math.round(x.s * 30); throw new Error("word not in voice: " + w + " #" + n); };
type E = React.ComponentProps<typeof Toon3D>["expr"]; type P = React.ComponentProps<typeof Toon3D>["pose"];
const DEVS: Look[] = [{ shirt: "#ff8a3a", hair: "#d8b060", glasses: true }, { shirt: "#4ab0ff", hair: "#3a2a20", beard: "#3a2a20" }, { shirt: "#8a5af0", hair: "#c8602a" }];
const Dev: React.FC<{ i: number; at: V3; e?: E; p?: P; h?: number; ph?: number }> = ({ i, at, e = "smile", p = "stand", h = 1.45, ph = 0 }) => <Toon3D look={DEVS[i]} expr={e} pose={p} at={at} height={h} phase={ph} seed={i + 3} />;

// ---- the red bird and the green pig, drawn on 600 x 600
type BM = "mad" | "sad" | "sketch";
const bird = (m: BM): D => (g) => { const sk = m === "sketch", o = (w = 16) => { g.lineWidth = w; g.strokeStyle = INK; g.stroke(); }; g.lineJoin = g.lineCap = "round";
  for (const [x, y, a] of [[262, 78, -0.5], [312, 62, 0.15]]) { g.beginPath(); g.ellipse(x, y, 30, 62, a, 0, 7); g.fillStyle = sk ? "#ffffff" : "#e8202e"; g.fill(); o(); }
  g.beginPath(); g.moveTo(75, 330); g.lineTo(5, 290); g.lineTo(30, 345); g.lineTo(0, 385); g.lineTo(85, 390); g.closePath(); g.fillStyle = sk ? "#ffffff" : INK; g.fill(); o();
  g.beginPath(); g.ellipse(305, 335, 245, 235, 0, 0, 7); g.fillStyle = sk ? "#ffffff" : "#e8202e"; g.fill(); g.save(); g.clip(); g.beginPath(); g.ellipse(325, 575, 190, 130, 0, 0, 7); g.fillStyle = sk ? "#f0f0f4" : "#f4dcb4"; g.fill(); g.restore(); g.beginPath(); g.ellipse(305, 335, 245, 235, 0, 0, 7); o(18);
  for (const s of [-1, 1]) { g.beginPath(); g.arc(345 + s * 72, 285, 66, 0, 7); g.fillStyle = "#ffffff"; g.fill(); o(12); g.beginPath(); g.arc(352 + s * 52, 292, 21, 0, 7); g.fillStyle = INK; g.fill(); }
  g.beginPath(); g.moveTo(290, 360); g.quadraticCurveTo(400, 315, 520, 400); g.quadraticCurveTo(420, 425, 290, 405); g.closePath(); g.fillStyle = sk ? "#ffffff" : "#ffb81e"; g.fill(); o(13); g.beginPath(); g.moveTo(300, 408); g.quadraticCurveTo(400, 425, 470, 418); g.quadraticCurveTo(400, 480, 310, 445); g.closePath(); g.fill(); o(13);
  g.lineWidth = 40; g.strokeStyle = INK; const d = m === "sad" ? -1 : 1; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(345 + s * 150, 225 - d * 32); g.lineTo(345 + s * 14, 225 + d * 24); g.stroke(); }
  if (m === "sad") { g.beginPath(); g.ellipse(258, 385, 20, 34, 0, 0, 7); g.fillStyle = "#6ad8ff"; g.fill(); o(8); } };
const pig = (egg = false): D => (g) => { g.lineWidth = 18; g.strokeStyle = INK; const f = (c: string) => { g.fillStyle = c; g.fill(); g.stroke(); }; for (const s of [-1, 1]) { g.beginPath(); g.arc(300 + s * 130, 90, 52, 0, 7); f("#6ad83a"); g.beginPath(); g.arc(300 + s * 130, 95, 20, 0, 7); g.fillStyle = "#3a8a1a"; g.fill(); } g.beginPath(); g.ellipse(300, 320, 270, 245, 0, 0, 7); f("#7ae84a"); for (const s of [-1, 1]) { g.beginPath(); g.arc(300 + s * 165, 265, 62, 0, 7); f("#ffffff"); g.beginPath(); g.arc(300 + s * 150, 268, 21, 0, 7); g.fillStyle = INK; g.fill(); } g.beginPath(); g.ellipse(300, 320, 105, 78, 0, 0, 7); f("#b0ff7a"); for (const s of [-1, 1]) { g.beginPath(); g.ellipse(300 + s * 38, 320, 20, 32, 0, 0, 7); g.fillStyle = "#2a5a1a"; g.fill(); } g.beginPath(); g.moveTo(190, 445); g.quadraticCurveTo(300, 530, 410, 445); g.closePath(); f(egg ? "#ffffff" : "#8a2030"); };
const eggD: D = (g) => { g.beginPath(); g.ellipse(100, 135, 84, 112, 0, 0, 7); g.fillStyle = "#fffaf0"; g.fill(); g.lineWidth = 13; g.strokeStyle = INK; g.stroke(); g.fillStyle = "#ffd8a0"; for (const [x, y] of [[70, 110], [125, 160], [110, 75]]) { g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill(); } };
const Bird: React.FC<{ at: V3; w: number; m?: BM; r?: number }> = ({ at, w, m = "mad", r = 0 }) => <C k={"bird" + m} px={[600, 600]} d={bird(m)} at={at} w={w} r={r} />;
const Pig: React.FC<{ at: V3; w: number; r?: number }> = ({ at, w, r = 0 }) => <C k="pig" px={[600, 600]} d={pig()} at={at} w={w} r={r} />;
const Egg: React.FC<{ at: V3; w?: number; r?: number }> = ({ at, w = 0.32, r = 0 }) => <C k="egg" px={[200, 270]} d={eggD} at={at} w={w} r={r} />;

// ---- drawings
const euro: D = (g) => { g.beginPath(); g.arc(150, 150, 136, 0, 7); g.fillStyle = "#ffc81e"; g.fill(); g.lineWidth = 16; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(150, 150, 98, 0, 7); g.lineWidth = 9; g.strokeStyle = "#c88a10"; g.stroke(); txt(g, "1", 150, 158, 150, "#ffffff", 16); };
const jar = (n: number): D => (g) => { g.lineWidth = 16; g.strokeStyle = INK; rect(g, 95, 20, 310, 70, "#e8323a", 14); g.beginPath(); g.moveTo(110, 95); g.quadraticCurveTo(30, 150, 40, 260); g.lineTo(40, 520); g.quadraticCurveTo(40, 580, 100, 580); g.lineTo(400, 580); g.quadraticCurveTo(460, 580, 460, 520); g.lineTo(460, 260); g.quadraticCurveTo(470, 150, 390, 95); g.closePath(); g.fillStyle = "rgba(200,240,255,0.92)"; g.fill(); g.stroke(); for (let i = 0; i < n; i++) { g.beginPath(); g.ellipse(250, 535 - i * 40, 62, 28, 0, 0, 7); g.fillStyle = "#ffc81e"; g.fill(); g.lineWidth = 11; g.stroke(); } g.beginPath(); g.moveTo(95, 210); g.lineTo(95, 440); g.lineWidth = 22; g.lineCap = "round"; g.strokeStyle = "#ffffff"; g.stroke(); rect(g, 125, 250, 250, 120, "#ffffff", 9); txt(g, "MONEY", 250, 314, 56, INK, 0); };
const paper = (s: string, c: string): D => (g) => { rect(g, 15, 15, 370, 470, "#ffffff", 13); txt(g, s, 200, 90, 64, c, 0); g.fillStyle = "#b8bccc"; for (let i = 0; i < 5; i++) g.fillRect(60, 170 + i * 55, 280 - (i % 3) * 60, 22); };
const wallet: D = (g) => { g.beginPath(); g.moveTo(40, 330); g.lineTo(110, 130); g.lineTo(690, 130); g.lineTo(760, 330); g.closePath(); g.fillStyle = "#7a4a20"; g.fill(); g.lineWidth = 18; g.strokeStyle = INK; g.stroke(); rect(g, 40, 300, 720, 270, "#c8803a", 18); rect(g, 600, 380, 130, 100, "#ffd23a", 14); };
const moth = (k: number): D => (g) => { g.lineWidth = 11; g.strokeStyle = INK; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(150 + s * 66, 120 - k * 26, 60, 72, s * 0.5, 0, 7); g.fillStyle = "#e8d0ff"; g.fill(); g.stroke(); } g.beginPath(); g.ellipse(150, 140, 24, 68, 0, 0, 7); g.fillStyle = "#8a6ab0"; g.fill(); g.stroke(); };
const sling: D = (g) => { for (const [w, c] of [[70, INK], [44, "#b0682a"]] as [number, string][]) { g.lineWidth = w; g.lineCap = "round"; g.strokeStyle = c; g.beginPath(); g.moveTo(200, 760); g.lineTo(200, 400); g.moveTo(200, 420); g.quadraticCurveTo(80, 330, 75, 110); g.moveTo(200, 420); g.quadraticCurveTo(320, 330, 325, 110); g.stroke(); } };
const hills: D = (g) => { g.fillStyle = "#7adcff"; g.fillRect(0, 0, 1200, 900); g.fillStyle = "#ffffff"; for (const [x, y] of [[200, 200], [620, 120], [980, 260]]) for (const [a, b, r] of [[-60, 10, 48], [0, -10, 66], [65, 12, 46]]) { g.beginPath(); g.arc(x + a, y + b, r, 0, 7); g.fill(); } for (const [x, r, c] of [[150, 330, "#5ad06a"], [600, 400, "#7ae07a"], [1050, 340, "#4ac05a"]] as [number, number, string][]) { g.beginPath(); g.arc(x, 900, r, 0, 7); g.fillStyle = c; g.fill(); } };
const GB = ["#ff5a6a", "#4ab0ff", "#ffc83a", "#8a5af0", "#3ad08a", "#ff8a3a", "#ff7ad0"];
const pencil: D = (g) => { g.save(); g.translate(100, 0); rect(g, -34, 60, 68, 400, "#ffc81e", 13); rect(g, -34, 10, 68, 60, "#ff7a9a", 13); g.beginPath(); g.moveTo(-34, 460); g.lineTo(34, 460); g.lineTo(0, 570); g.closePath(); g.fillStyle = "#ffe0b0"; g.fill(); g.lineWidth = 13; g.strokeStyle = INK; g.stroke(); g.restore(); };
const cal = (s: string): D => (g) => { rect(g, 20, 20, 560, 560, "#ffffff", 18); rect(g, 20, 20, 560, 150, "#e8323a", 18); txt(g, "MONTH", 300, 98, 84, "#ffffff", 0); txt(g, s, 300, 390, 320, INK, 0); };
const phone: D = (g) => { rect(g, 20, 20, 560, 1000, "#2a2c3c", 20); g.fillStyle = "#5ac8ff"; g.fillRect(60, 90, 480, 850); txt(g, "TOP GAMES", 300, 160, 72, "#ffffff", 14); rect(g, 85, 225, 430, 200, "#ffd23a", 13); rect(g, 85, 470, 430, 120, "#ffffff", 10); rect(g, 85, 625, 430, 120, "#ffffff", 10); txt(g, "1", 145, 330, 130, "#ffffff", 16); txt(g, "2", 145, 533, 84, INK, 0); txt(g, "3", 145, 688, 84, INK, 0); g.fillStyle = "#c0c4d4"; g.fillRect(210, 515, 260, 30); g.fillRect(210, 670, 210, 30); };
const nest: D = (g) => { g.lineWidth = 17; g.strokeStyle = INK; g.beginPath(); g.moveTo(40, 120); g.quadraticCurveTo(120, 380, 400, 380); g.quadraticCurveTo(680, 380, 760, 120); g.quadraticCurveTo(400, 230, 40, 120); g.fillStyle = "#c8803a"; g.fill(); g.stroke(); g.lineWidth = 10; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(110 + i * 68, 200 + (i % 3) * 22); g.lineTo(170 + i * 62, 270 + (i % 2) * 40); g.stroke(); } };
const quest: D = (g) => txt(g, "?", 150, 165, 280, "#ffffff", 34);

// ---- pieces
const Jar: React.FC<{ n: number; at: V3; w: number; r?: number }> = ({ n, at, w, r = 0 }) => <C k={"jar" + n} px={[500, 600]} d={jar(n)} at={at} w={w} r={r} />;
const Plank: React.FC<{ p: V3; s: V3; r?: number; c?: string }> = ({ p, s, r = 0, c = "#d8924a" }) => <mesh position={p} rotation={[0, 0, r]} castShadow receiveShadow><boxGeometry args={s} /><meshStandardMaterial color={c} roughness={0.6} /></mesh>;
const Games: React.FC<{ n: number; t?: number; at?: V3 }> = ({ n, t = 99, at = [0, 0, 0] }) => <group position={at}>{Array.from({ length: n }, (_, i) => { const row = Math.floor(i / 6), x = (i % 6) - 2.5; return <Box key={i} p={[x * 0.37 + (row % 2) * 0.05, 0.13 + row * 0.24 + (1 - rise(t - row * 1.2, 4)) * 3, (i % 3) * 0.06]} s={[0.34, 0.22, 0.4]} c={GB[(i * 3 + row) % 7]} ry={((i * 7) % 5 - 2) * 0.05} />; })}</group>;

// hook: the bird is already inside the tower; one coin is left in the jar
const Hook: React.FC<{ t: number }> = ({ t }) => { const u = t - HIT, k = 1 + Math.max(0, rise(u, 10)) * 0.35; return <><Back k="hills" d={hills} px={[1200, 900]} w={12} y={2.4} z={-4} /><Ground c="#6ad05a" />
  <Plank p={[-0.55 * k, 0.55, -0.2]} s={[0.22, 1.1, 0.4]} r={0.22 * k} /><Plank p={[0.72 * k, 0.55, -0.2]} s={[0.22, 1.1, 0.4]} r={-0.35 * k} c="#a8d8f0" /><Plank p={[0.15, 2.35 + (k - 1) * 0.6, -0.3]} s={[1.3, 0.2, 0.4]} r={0.45 * k} /><Plank p={[-0.8 * k, 1.75, -0.4]} s={[0.24, 0.7, 0.35]} r={-0.8 * k} c="#a8d8f0" /><Plank p={[0.9 * k, 1.75, -0.35]} s={[0.22, 0.7, 0.35]} r={0.9 * k} />
  <C k="stb" px={[500, 500]} d={star("#ffb01e", "#ffe81a")} at={[0.12, 1.42, -0.1]} w={1.75 + (u >= 0 && u < 8 ? 0.45 : 0)} r={0.1} /><Bird at={[0.05, 1.38 + (u >= 0 && u < 6 ? 0.06 : 0), 0.25]} w={1.35} r={0.12} /><Jar n={1} at={[-0.62, 0.36, 0.95]} w={0.58} /></>; };
const HOOKCAM = cam([0.1, 1.4, 5.4], [0, 1.35, 0], 0.03, 0.004);
const BEATS: Beat[] = [
  [0, "#7adcff", HOOKCAM, (t) => <Hook t={t} />],
  // one coin rattles in the jar
  [W("last"), "#ff7ab0", cam([-0.2, 1.4, 4.4], [0, 1.25, 0], -0.05, 0.014), (t) => <><Back k="rj" d={rays("#ff6aa8", "#ff8ac0")} r={t * 0.02} /><Jar n={0} at={[Math.sin(t * 1.6) * 0.05, 1.2, 0]} w={1.65} r={Math.sin(t * 1.6) * 0.1} /><C k="euro" px={[300, 300]} d={euro} at={[Math.sin(t * 1.6) * 0.3, 0.62 + Math.abs(Math.cos(t * 0.8)) * 0.3, 0.12]} w={0.42} r={t * 0.2} /></>],
  // the makers and their bills
  [W("makers"), "#ffd24a", cam([0.3, 1.5, 5.2], [0, 1.2, 0], 0.04), (t) => <><Room wall="#ffcc4a" floor="#5ab8f8" />{[0, 1, 2].map((i) => <Dev key={i} i={i} at={[(i - 1) * 0.72, 0, -0.1]} e="nervous" p={i === 1 ? "shrug" : "armsUp"} />)}<Box p={[0, 0.3, 0.6]} s={[2.2, 0.6, 0.6]} c="#e8703a" />{[0, 1, 2, 3].map((i) => <C key={i} k="bill" px={[400, 500]} d={paper("UNPIAD", "#e8323a")} at={[(i - 1.5) * 0.5, 0.62 + (i % 2) * 0.08 + Math.max(0, 1 - t * 0.09) * 1.4, 0.95]} w={0.4} r={(i - 1.5) * 0.12} />)}</>],
  // empty wallet, one moth
  [W("afford"), "#5ad0b0", cam([-0.2, 1.4, 4.4], [0, 1.35, 0], -0.04, 0.012), (t) => <><Back k="rw" d={rays("#3ac8a4", "#62dcbc")} r={-t * 0.02} /><C k="wal" px={[800, 600]} d={wallet} at={[0, 0.7, 0]} w={2.0} r={Math.sin(t * 0.8) * 0.05} /><C k={"moth" + (Math.floor(t / 2) % 2)} px={[300, 240]} d={moth(Math.floor(t / 2) % 2)} at={[Math.sin(t * 0.3) * 0.35, 1.5 + t * 0.012, 0.2]} w={0.65} r={Math.sin(t * 0.5) * 0.2} /></>],
  // you and the slingshot
  [W("you've"), "#7adcff", cam([0.3, 1.3, 5.0], [0, 1.2, 0], 0.05), (t) => { const go = W("launched") - W("you've") + 4, u = t - go; return <><Back k="hills" d={hills} px={[1200, 900]} w={12} y={2.4} z={-4} /><Ground c="#ffe08a" /><C k="slg" px={[400, 800]} d={sling} at={[0.3, 0.75, 0]} w={0.72} r={0} /><You at={[-0.62, 0, 0.3]} e="grin" p="point" h={1.45} /><Bird at={u < 0 ? [0.05 - t * 0.012, 1.15, 0.2] : [0.05 + u * 0.13, 1.15 + u * 0.13, 0.2 - u * 0.03]} w={0.7} r={u < 0 ? 0 : u * 0.1} /></>; }],
  // hundreds of birds
  [W("hundreds"), "#3ab8ff", cam([-0.3, 1.5, 5.0], [0, 1.5, 0], -0.07, 0.012), (t) => <><Back k="rs" d={rays("#3ab0ff", "#6accff")} r={t * 0.02} />{Array.from({ length: 13 }, (_, i) => <Bird key={i} at={[((i * 0.83 + t * 0.09) % 4.2) - 2.1, 0.15 + ((i * 0.77) % 2.9), -1.2 + (i % 4) * 0.45]} w={0.55 + (i % 3) * 0.14} r={t * 0.08 + i} />)}</>],
  // 51 other games
  [W("but"), "#b07aff", cam([0.3, 1.5, 5.6], [0, 1.3, 0], 0.04, 0.01), (t) => <><Back k="rg" d={rays("#a86aff", "#bf8aff")} r={-t * 0.015} /><Ground c="#ffb04a" /><Games n={51} t={t} at={[0, 0, -0.3]} />{t > 14 && <C k="51" px={[800, 250]} d={plate("51 GAEMS", "#e8323a", 140)} at={[0, 2.65, 0.1]} w={1.75 * pop(t - 14, 0.3)} r={-0.03} />}</>],
  // all of them forgotten, into the bin
  [W("games"), "#3ad0b0", cam([-0.2, 1.4, 4.8], [0, 1.2, 0], 0.05, 0.012), (t) => <><Room wall="#4adcbc" floor="#ffb878" />{[0, 1, 2, 3].map((i) => { const u = (t + i * 5) % 20; return <Box key={i} p={[-1.1 + u * 0.075, 1.5 + u * 0.13 - u * u * 0.0085, 0]} s={[0.42, 0.5, 0.2]} c={GB[i * 2]} ry={u * 0.2} />; })}<mesh position={[0.4, 0.55, 0.3]} castShadow><cylinderGeometry args={[0.6, 0.46, 1.1, 24]} /><meshStandardMaterial color="#5a6a9a" /></mesh><C k="bin" px={[800, 250]} d={plate("FORGOTTEN", "#e8323a", 120)} at={[0.4, 0.55, 0.95]} w={0.95} r={0} /></>],
  // never heard of one
  [W("you've", 2), "#ffa04a", cam([-0.2, 1.4, 4.8], [0, 1.3, 0], -0.04, 0.012), (t) => <><Room wall="#ffb45a" floor="#8ae0c8" /><Box p={[0, 1.4, -1.6]} s={[2.6, 0.08, 0.5]} c="#a8682a" /><Box p={[0, 2.1, -1.6]} s={[2.6, 0.08, 0.5]} c="#a8682a" />{Array.from({ length: 12 }, (_, i) => <Box key={i} p={[((i % 6) - 2.5) * 0.42, (i < 6 ? 1.62 : 2.32), -1.5]} s={[0.3, 0.38, 0.3]} c={GB[(i * 2) % 7]} />)}<You at={[0, 0, 0.3]} e="bored" p="shrug" h={1.6} />{[-1, 1].map((s) => <C key={s} k="qs" px={[300, 330]} d={quest} at={[s * 0.72, 1.35 + Math.sin(t * 0.2 + s) * 0.08, 0.5]} w={0.5} r={s * 0.2} />)}</>],
  // the empty vault
  [W("now"), "#7ab8ff", cam([0.3, 1.4, 5.0], [0, 1.2, 0], 0.05), (t) => <><Room wall="#8ac4ff" floor="#ffd88a" />{[-1, 0, 1].map((x) => <Box key={x} p={[x * 0.85, 1.7, -1.4]} s={[0.7, 0.55, 0.4]} c="#5a86d8" />)}<Dev i={1} at={[-0.45, 0, 0.2]} e="shock" p="armsUp" h={1.5} /><Dev i={0} at={[0.5, 0, 0.1]} e="sad" p="hold" h={1.45} /><C k="puff" px={[320, 220]} d={puff} at={[0.05 + t * 0.012, 0.25, 0.8]} w={0.5} r={0} /></>],
  // the last coin
  [W("money"), "#8a5af8", cam([-0.2, 1.4, 4.4], [0, 1.3, 0], -0.05, 0.014), (t) => <><Back k="rp" d={rays("#8a4af8", "#a87aff")} r={t * 0.02} /><Box p={[0, 0.3, 0]} s={[1.2, 0.7, 1.0]} c="#ff5a8a" /><C k="euro" px={[300, 300]} d={euro} at={[0, 1.42 + Math.sin(t * 0.2) * 0.06, 0]} w={1.4} r={Math.sin(t * 0.15) * 0.12} /></>],
  [W("one", 3), "#ff4a5a", cam([0, 1.4, 4.2], [0, 1.4, 0], 0.08, 0.018), (t) => <><Back k="r1" d={rays("#ff4a5a", "#ff7080")} r={-t * 0.03} /><C k="big1" px={[500, 600]} d={(g) => txt(g, "1", 250, 320, 560, "#ffe81a", 44)} at={[0, 1.4, 0]} w={2.0 * pop(t, 0.5)} r={0} /></>],
  // the designer draws
  [W("then"), "#5ad89a", cam([0.3, 1.5, 4.8], [0, 1.2, 0], -0.04), (t) => <><Room wall="#6ae0a8" floor="#ff9a7a" /><Box p={[0.1, 0.35, 0.2]} s={[2.0, 0.7, 0.8]} c="#c8803a" /><Dev i={2} at={[-0.35, 0.25, -0.35]} e="happy" p="point" h={1.5} /><C k="pap" px={[400, 500]} d={(g) => rect(g, 15, 15, 370, 470, "#ffffff", 13)} at={[0.48, 1.25, 0.3]} w={0.95} r={0.05} /><C k="pen" px={[200, 580]} d={pencil} at={[0.45 + Math.sin(t * 0.9) * 0.18, 1.55 + Math.cos(t * 0.7) * 0.12, 0.5]} w={0.28} r={0.45} /></>],
  [W("furious"), "#ffe04a", cam([-0.2, 1.4, 4.4], [0, 1.4, 0], 0.05, 0.012), (t) => { const c = t > 12; return <><Back k="ry" d={rays("#ffd21e", "#ffe66a")} r={t * 0.02} /><C k="pap2" px={[600, 700]} d={(g) => rect(g, 15, 15, 570, 670, "#ffffff", 16)} at={[0, 1.4, 0]} w={2.1} r={-0.03} /><Bird m={c ? "mad" : "sketch"} at={[0, 1.4, 0.1]} w={c ? 1.6 * pop(t - 12, 0.25) : 1.5} r={-0.03} />{!c && <C k="pen" px={[200, 580]} d={pencil} at={[0.4 + Math.sin(t * 1.1) * 0.3, 1.5, 0.4]} w={0.3} r={0.45} />}</>; }],
  // THE eyebrows
  [W("giant"), "#ff8a3a", cam([0, 1.45, 3.6], [0, 1.45, 0], -0.06, 0.02), (t) => <><Back k="ro" d={rays("#ff9a3a", "#ffb464")} r={-t * 0.03} /><Bird at={[-0.25, 1.15 + Math.sin(t * 1.4) * 0.02, 0]} w={2.7} /></>],
  // therapy with Quirk
  [W("but", 2), "#8ad8ff", cam([0.3, 1.4, 4.8], [0, 1.15, 0], 0.04), (t) => <><Room wall="#9ae0ff" floor="#ffb8a0" /><Box p={[0.42, 0.35, 0]} s={[1.3, 0.5, 0.8]} c="#8a5af0" /><Box p={[0.98, 0.75, 0]} s={[0.2, 0.6, 0.8]} c="#a07aff" /><Bird at={[0.4, 0.98, 0.35]} w={0.95} r={Math.sin(t * 0.5) * 0.04} /><Q at={[-0.62, 0, 0.4]} e="smug" p="hold" h={1.45} /><C k="dr" px={[800, 250]} d={plate("BIRD DOCTOR", "#2a8a5a", 90)} at={[-0.1, 2.25, -0.8]} w={1.7} r={-0.02} /></>],
  [W("angry", 2), "#ff5a3a", cam([-0.2, 1.4, 4.2], [0, 1.35, 0], -0.07, 0.018), (t) => <><Back k="rr" d={rays("#ff6a3a", "#ff8a5a")} r={t * 0.04} /><Bird at={[Math.sin(t * 2.4) * 0.05, 1.3, 0]} w={1.75} r={Math.sin(t * 2.1) * 0.06} />{[-1, 1].map((s) => <C key={s} k="puff" px={[320, 220]} d={puff} at={[s * (0.75 + (t % 10) * 0.03), 2.1 + (t % 10) * 0.04, 0.2]} w={0.5} r={0} />)}</>],
  // nobody knew
  [W("nobody"), "#c8a0ff", cam([0.2, 1.5, 5.2], [0, 1.3, 0], 0.03), (t) => <><Room wall="#d0a8ff" floor="#8ae0a0" />{[0, 1, 2].map((i) => <Dev key={i} i={i} at={[(i - 1) * 0.76, 0, 0.1]} e={i === 1 ? "nervous" : "bored"} p="shrug" h={1.45} />)}{[0, 1, 2].map((i) => <C key={i} k="qs" px={[300, 330]} d={quest} at={[(i - 1) * 0.76, 2.0 + Math.sin(t * 0.3 + i) * 0.1, 0.1]} w={0.45 * pop(t - i * 3, 0.4)} r={(i - 1) * -0.2} />)}</>],
  // the boxing ring: against who?
  [W("so", 2), "#ff9a4a", cam([-0.3, 1.5, 5.2], [0, 1.3, 0], -0.05), (t) => <><Back k="crowd" d={crowd} px={[1200, 500]} w={14} y={3.0} /><Box p={[0, 0.15, 0]} s={[3.4, 0.5, 2]} c="#4ab8ff" />{[0.75, 1.05].map((y) => <Box key={y} p={[0, y, -0.8]} s={[3.4, 0.06, 0.06]} c="#ffffff" />)}<Bird at={[-0.55, 1.0 + Math.abs(Math.sin(t * 0.4)) * 0.12, 0.3]} w={0.95} /><C k="mys" px={[600, 600]} d={(g) => { g.beginPath(); g.ellipse(300, 320, 260, 245, 0, 0, 7); g.fillStyle = "#4a3a9a"; g.fill(); g.lineWidth = 18; g.strokeStyle = INK; g.stroke(); txt(g, "?", 300, 340, 330, "#ffffff", 0); }} at={[0.6, 1.0, 0.2]} w={0.95} r={0} /><C k="vs" px={[400, 300]} d={(g) => txt(g, "VS", 200, 160, 220, "#ffe81a", 34)} at={[0, 2.15, 0.2]} w={0.95 * pop(t - 5, 0.4)} r={0} /></>],
  // PIGS
  [W("pigs"), "#ffc83a", cam([0, 1.4, 4.3], [0, 1.35, 0], 0.06, 0.016), (t) => <><Back k="rpg" d={rays("#ffbe2a", "#ffd766")} r={t * 0.03} /><Pig at={[0, 1.3, 0]} w={1.8 * pop(t, 0.35)} r={Math.sin(t * 0.7) * 0.05} /><Pig at={[-0.85, 0.5, 0.35]} w={0.7} r={-0.1} /><Pig at={[0.85, 0.5, 0.35]} w={0.7} r={0.1} /></>],
  // the theft on the beach
  [W("who"), "#7adcff", cam([0.3, 1.2, 5.0], [0, 1.0, 0], -0.05), (t) => <><Back k="hills" d={hills} px={[1200, 900]} w={12} y={2.4} z={-4} /><Ground c="#ffe08a" />{[0, 1].map((i) => <group key={i} position={[-0.75 + i * 0.95 + t * 0.022, Math.abs(Math.sin(t * 0.7 + i)) * 0.14, i * 0.2]}><Pig at={[0, 0.5, 0]} w={0.85} r={0.12} /><Egg at={[-0.12, 1.1, 0.05]} /><Egg at={[0.16, 1.12, 0.02]} r={0.25} /></group>)}<C k="coinTQ" px={[200, 200]} d={coinT} at={[-0.72, 0.13, 0.95]} w={0.24} /></>],
  [W("eggs"), "#ff8ac0", cam([-0.2, 1.3, 4.6], [0, 1.2, 0], 0.05, 0.012), (t) => <><Back k="rpk" d={rays("#ff7ab8", "#ff9ccc")} r={-t * 0.02} /><Bird m={t < 10 ? "sad" : "mad"} at={[0, 1.65, 0]} w={1.35 * (t < 10 ? 1 : pop(t - 10, 0.25))} /><C k="nest" px={[800, 420]} d={nest} at={[0, 0.72, 0.2]} w={2.0} r={0} /></>],
  // six months
  [W("six") + 6, "#4ac8f0", cam([0.2, 1.5, 4.6], [0, 1.4, 0], -0.04), (t) => { const m = Math.min(6, 1 + Math.floor(t / 4)); return <><Back k="rcal" d={rays("#3ac0ec", "#66d4f8")} r={t * 0.02} /><C k={"cal" + m} px={[600, 600]} d={cal(String(m))} at={[0, 1.35, 0]} w={1.8} r={((m % 3) - 1) * 0.05} />{m > 1 && t < 26 && <C k="pg" px={[600, 600]} d={cal("")} at={[0.5 + (t % 4) * 0.35, 1.9 + (t % 4) * 0.3, 0.3]} w={1.6} r={(t % 4) * 0.2} />}</>; }],
  // number one
  [W("it", 3), "#5ae08a", cam([-0.3, 1.5, 4.8], [0, 1.45, 0], 0.05, 0.012), (t) => <><Back k="rgn" d={rays("#4ad87a", "#74e69c")} r={-t * 0.02} /><C k="ph" px={[600, 1040]} d={phone} at={[0, 1.4, 0]} w={1.5} r={0.03} /><Bird at={[0.12, 1.8, 0.1]} w={0.52 * pop(t - 8, 0.6)} r={0.03} /><C k="no1" px={[800, 250]} d={plate("NUMBER OEN!", "#e8323a", 92)} at={[0, 0.35, 0.4]} w={1.4 * pop(t - 10, 0.3)} r={-0.04} /><Bits f={t - 10} at={[0, 2.2, 0.3]} n={22} cs={["#ffd23a", "#ff5a8a", "#5ae0ff"]} /></>],
  // would you have quit?
  [W("so", 3), "#ffb84a", cam([0.3, 1.5, 5.2], [0, 1.3, 0], -0.03), (t) => <><Back k="hills" d={hills} px={[1200, 900]} w={12} y={2.4} z={-4} /><Ground c="#8ae06a" /><Box p={[0, 1.15, -0.6]} s={[0.12, 2.3, 0.12]} c="#a8682a" /><C k="qt" px={[800, 250]} d={plate("QUIT", "#e8323a", 170)} at={[-0.5, 2.3, -0.4]} w={1.05} r={0.05} /><C k="kg" px={[800, 250]} d={plate("ONE MORE", "#2a9a4a", 130)} at={[0.5, 1.95, -0.35]} w={1.05} r={-0.05} /><You at={[0, 0, 0.3]} e="nervous" p="shrug" h={1.55} /></>],
  [W("fiftyone", 2), "#ff7ab8", cam([-0.2, 1.5, 5.4], [0, 1.3, 0], 0.04, 0.01), (t) => <><Back k="rj" d={rays("#ff6aa8", "#ff8ac0")} r={t * 0.015} /><Ground c="#ffd24a" /><Games n={24} at={[-0.0, 0, -0.5]} /><You at={[-0.45, 0, 0.6]} e="shock" p="point" h={1.35} /><Bird at={[0.45, 1.6 + Math.sin(t * 0.3) * 0.08, 0.1]} w={1.05} /></>],
  [LOOP, "#7adcff", HOOKCAM, () => <Hook t={0} />],
];
export const CUTS = BEATS.map((b) => b[0]).slice(1);
const HITS = [HIT, W("one", 3), W("giant"), W("angry", 2), W("pigs"), W("number")];
const L = (at: number, until: number, title: string, color: string): Label => ({ at, until, title, color });
const LABELS: Label[] = [
  L(W("you've"), W("hundreds"), "THIS IS YOU", "#e8323a"), L(W("hundreds"), W("but"), "ADMIT IT", "#101a3a"), L(W("you've", 2), W("now"), "WHO? WHAT?", "#8a4af8"), L(W("now"), W("money"), "SO EMPTY", "#e8323a"), L(W("money"), W("one", 3), "THE LAST COIN", "#e8323a"),
  L(W("then"), W("furious"), "LAST CHANCE", "#8a4af8"), L(W("giant"), W("but", 2), "THOSE EYEBROWS", "#101a3a"), L(W("angry", 2), W("nobody"), "CALM DOWN", "#2f6fe0"), L(W("pigs"), W("who"), "THE BAD GUYS", "#2a8a3a"), L(W("who"), W("eggs"), "HEY! COME BACK!", "#e8323a"), L(W("eggs"), W("six") + 6, "NOW IT'S PERSONAL", "#8a4af8"),
  L(W("fiftyone", 2), LOOP, "GAME 52 SAVED THEM", "#2f6fe0"),
];
export const Birds: React.FC = () => {
  const f = useCurrentFrame();
  let i = BEATS.length - 1; while (i > 0 && f < BEATS[i][0]) i--;
  const [from, bg, camOf, draw] = BEATS[i], end = i === BEATS.length - 1, d = (BEATS[i + 1]?.[0] ?? T) - from, t = f - from, c = camOf(end ? t - d : t, d);
  return (
    <AbsoluteFill>
      <Scene3D cam={c} hits={HITS} bg={bg} sun={[14, 30, 24]} exposure={1.05 + (end ? 0 : i) * 0.0001}>
        <Ink focus={dist(c)} blur={2.5} glow={0.15} /><ambientLight intensity={0.8} />
        <React.Fragment key={i}>{draw(t, d)}</React.Fragment>
      </Scene3D>
      {!getInputProps().clean && <Overlay words={words} labels={LABELS} hook={["WHAT IF", "ANGRY BIRDS", "WAS THE LAST TRY?!"]} hookUntil={W("you've")} series={22} captionTop={1180}
        cta={{ at: W("pigs"), until: W("six"), text: "COMMENT YOUR FAVOURITE BIRD 🐦" }} highlight={["ANGRY", "BIRDS", "LAST", "FIFTY", "MONEY", "ONE", "FURIOUS", "EYEBROWS", "ENEMY", "PIGS", "EGGS", "NUMBER", "QUIT"]} />}
      {!getInputProps().silent && <Audio src={staticFile("birds/mix.wav")} />}
    </AbsoluteFill>
  );
};
