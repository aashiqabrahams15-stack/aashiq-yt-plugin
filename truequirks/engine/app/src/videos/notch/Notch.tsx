// Myth #24 "What if the man who made Minecraft got erased from his own game?" Six movie camera moves, no spelling mistakes (test).
// Facts: en.wikipedia.org/wiki/Markus_Persson (2014 sale of Mojang to Microsoft for $2.5bn; mentions of his name removed, except one in the end credits; not invited to the tenth anniversary); Variety 29 Apr 2019 ("comments and opinions"). Generic cartoon, no photos, no logos.
import React from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { Scene3D } from "../../engine/Scene3D";
import { Ink } from "../../engine/Ink";
import { Toon3D } from "../../engine/Toon3D";
import { txt, rect, INK } from "../../engine/Card";
import { Overlay, Word, Label } from "../../engine/Overlay";
import { Look } from "../../engine/toon";
import { V3, tiltUp, follow, pan, slide, pushIn, craneUp } from "../../engine/cam";
import { Box } from "../fifa/world";
import { cash } from "../fifa/cards";
import { Block, BlockHouse, BlockTree, Cat as Kitty, Clouds, Fizzbo, PixelGround } from "../cat/blocky";
import { rays, star, coinT, C, Back, Ground, Room, Bits, pop, rise, Q, cam, dist, D, Beat, FANS } from "../cat/Cat";
import { cal, sign } from "../tix/Tix";
import raw from "../../../public/notch/voice.json";

const words = raw as Word[];
export const NOTCH_FRAMES = Math.ceil((words[words.length - 1].e + 0.3) * 30);
const T = NOTCH_FRAMES, LOOP = T - 22;
const W = (w: string, n = 1) => { let k = 0; for (const x of words) if (x.w.replace(/[^\w']/g, "").toLowerCase() === w && ++k === n) return Math.round(x.s * 30); throw new Error("word not in voice: " + w + " #" + n); };
const HIT = 16;

// ---- who
const N0: Look = { shirt: "#2f8af0", hair: "#5a3420", beard: "#5a3420", fedora: "#2a2a3a" }, BOSS: Look = { shirt: "#5a4ae0", hair: "#2a1a18", tie: "#ffd23a" };
type TP = Partial<React.ComponentProps<typeof Toon3D>> & { at: V3 };
const Man: React.FC<TP> = ({ look = N0, expr = "smile", pose = "stand", height = 1.7, ...p }) => <Toon3D look={look} expr={expr} pose={pose} height={height} seed={3} {...p} />;

// ---- drawings
const eraser: D = (g) => { g.save(); g.translate(400, 250); g.rotate(-0.12); rect(g, -340, -170, 680, 340, "#ff8ab8", 24); rect(g, -340, -170, 440, 340, "#3a6af0", 24); g.fillStyle = "rgba(255,255,255,0.25)"; g.fillRect(-326, -156, 412, 50); txt(g, "ERASE", -120, 14, 118, "#ffffff", 20); g.restore(); };
const check: D = (g) => { rect(g, 14, 14, 1072, 472, "#c8f5c0", 22); g.lineWidth = 8; g.strokeStyle = "#2a8a3a"; g.strokeRect(46, 46, 1008, 408); txt(g, "$2,500,000,000", 550, 270, 122, "#1f7a2e", 0); g.fillStyle = "#8ac88a"; g.fillRect(90, 100, 380, 26); g.fillRect(90, 380, 300, 14); txt(g, "PAY TO: NOTCH", 770, 112, 44, "#1f7a2e", 0); g.lineWidth = 9; g.strokeStyle = "#2f4ad0"; g.beginPath(); g.moveTo(700, 400); g.bezierCurveTo(760, 330, 800, 440, 850, 370); g.bezierCurveTo(890, 340, 930, 420, 1000, 370); g.stroke(); };
const title = (name: number): D => (g) => { const s = g.createLinearGradient(0, 0, 0, 900); s.addColorStop(0, "#5ac8ff"); s.addColorStop(1, "#b8ecff"); g.fillStyle = s; g.fillRect(0, 0, 1200, 900); g.fillStyle = "#5cc03a"; g.fillRect(0, 720, 1200, 60); g.fillStyle = "#8a5a32"; g.fillRect(0, 780, 1200, 120); for (let i = 0; i < 15; i++) { g.fillStyle = i % 2 ? "#6ad046" : "#4fb030"; g.fillRect(i * 80, 720, 80, 44); }
  txt(g, "MINECRAFT", 600, 190, 172, "#e8e8ee", 34, "#2a2a32"); for (const [y, l] of [[430, "PLAY"], [580, "SETTINGS"]] as [number, string][]) { rect(g, 300, y - 58, 600, 116, "#8a8a92", 14); txt(g, l, 600, y + 4, 66, "#ffffff", 10); }
  g.save(); g.beginPath(); g.rect(0, 0, 1200 * (1 - name), 900); g.clip(); g.translate(760, 318); g.rotate(-0.1); txt(g, "Made by Notch!", 0, 0, 92, "#ffe81a", 20, "#5a4a00"); g.restore(); g.lineWidth = 30; g.strokeStyle = INK; g.strokeRect(15, 15, 1170, 870); };
const laptop: D = (g) => { rect(g, 14, 14, 572, 392, "#2a2e4a", 20); g.fillStyle = "#6ad0ff"; g.fillRect(48, 48, 504, 324); g.fillStyle = "#5cc03a"; g.beginPath(); g.moveTo(300, 90); g.lineTo(440, 160); g.lineTo(300, 230); g.lineTo(160, 160); g.closePath(); g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); for (const [c, s] of [["#8a5a32", -1], ["#6e4626", 1]] as [string, number][]) { g.beginPath(); g.moveTo(300, 230); g.lineTo(300 + s * 140, 160); g.lineTo(300 + s * 140, 280); g.lineTo(300, 350); g.closePath(); g.fillStyle = c; g.fill(); g.stroke(); } };
const clock = (h: number): D => (g) => { g.beginPath(); g.arc(250, 250, 225, 0, 7); g.fillStyle = "#ffffff"; g.fill(); g.lineWidth = 30; g.strokeStyle = "#ff5a3a"; g.stroke(); g.lineWidth = 10; g.strokeStyle = INK; g.beginPath(); g.arc(250, 250, 242, 0, 7); g.stroke(); g.lineCap = "round"; for (const [L, a, w] of [[165, h * 0.35, 18], [105, h * 0.03 + 1, 26]]) { g.lineWidth = w; g.beginPath(); g.moveTo(250, 250); g.lineTo(250 + Math.sin(a) * L, 250 - Math.cos(a) * L); g.stroke(); } };
const candle: D = (g) => { rect(g, 60, 130, 80, 260, "#ff5a8a", 14); g.fillStyle = "#ffffff"; g.fillRect(68, 200, 64, 34); g.fillRect(68, 290, 64, 34); g.beginPath(); g.ellipse(100, 72, 38, 60, 0, 0, 7); g.fillStyle = "#ffc81a"; g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke(); };
const big = (s: string, c: string): D => (g) => txt(g, s, 300, 210, 340, c, 40);
const bubble = (c: string, s: string): D => (g) => { g.beginPath(); g.ellipse(300, 190, 280, 165, 0, 0, 7); g.fillStyle = c; g.fill(); g.lineWidth = 18; g.lineJoin = "round"; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.moveTo(190, 320); g.lineTo(150, 430); g.lineTo(290, 345); g.closePath(); g.fill(); g.stroke(); g.fillRect(190, 290, 100, 50); txt(g, s, 300, 200, 150, "#ffffff", 22); };
const lens: D = (g) => { g.lineCap = "round"; for (const [w, c] of [[70, INK], [44, "#ff8a2a"]] as [number, string][]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(290, 290); g.lineTo(440, 440); g.stroke(); } g.beginPath(); g.arc(190, 190, 140, 0, 7); g.fillStyle = "rgba(200,240,255,0.55)"; g.fill(); g.lineWidth = 34; g.strokeStyle = INK; g.stroke(); };
const credits = (y: number): D => (g) => { g.fillStyle = "#2a1a6a"; g.fillRect(0, 0, 900, 1200); g.fillStyle = "#ffffff"; for (let i = 0; i < 40; i++) g.fillRect((i * 211) % 900, (i * 137) % 1200, 5, 5); g.save(); g.beginPath(); g.rect(20, 20, 860, 1160); g.clip(); txt(g, "THE END", 450, y, 130, "#6ae0ff", 18); for (let i = 0; i < 12; i++) if (i !== 5 && i !== 6) { g.fillStyle = "rgba(255,255,255,0.4)"; const w = 260 + (i * 97) % 220; g.fillRect(450 - w / 2, y + 160 + i * 92, w, 34); } txt(g, "NOTCH", 450, y + 670, 190, "#ffe81a", 30, "#7a4a00"); g.restore(); g.lineWidth = 34; g.strokeStyle = INK; g.strokeRect(17, 17, 866, 1166); };
const yn = (s: string, c: string): D => (g) => { rect(g, 14, 14, 872, 472, c, 24); txt(g, s, 450, 262, 300, "#ffffff", 34); };

// ---- set pieces
const Trees: React.FC = () => <>{[[-5, -6], [-2.7, -7], [0.4, -8.4], [3, -6.4], [5.4, -7.4], [-7.6, -7], [8, -6]].map(([x, z], i) => <BlockTree key={i} x={x} z={z} s={1.1} />)}</>;
const World: React.FC<{ t: number }> = ({ t }) => <><PixelGround /><Clouds t={t} /><Trees /></>;
const Cash: React.FC<{ t: number; n?: number; z?: number }> = ({ t, n = 18, z = -0.6 }) => <>{Array.from({ length: n }, (_, i) => { const u = (t * 0.022 + i * 0.137) % 1; return <C key={i} k="cash" px={[300, 150]} d={cash} at={[((i * 37) % 60) / 10 - 3, 5 - u * 5.4, z - (i % 3) * 0.6]} w={0.6} r={Math.sin(t * 0.14 + i) * 0.6} />; })}</>;
const Confetti: React.FC<{ t: number }> = ({ t }) => <>{Array.from({ length: 34 }, (_, i) => { const u = (t * 0.018 + i * 0.113) % 1; return <mesh key={i} position={[((i * 41) % 90) / 10 - 4.5, 5.5 - u * 5.6, 1 - (i % 6) * 0.9]} rotation={[t * 0.2 + i, t * 0.15, i]}><boxGeometry args={[0.13, 0.13, 0.03]} /><meshStandardMaterial color={["#ff3a6a", "#ffd23a", "#3ad0ff", "#8a5af0", "#ffffff"][i % 5]} /></mesh>; })}</>;

// the hook: he stands on his own giant grass block, a giant eraser rubs him out from the feet up
const Hook: React.FC<{ t: number }> = ({ t }) => { const u = Math.max(0, t - HIT), er = Math.min(1, u / (W("own") - HIT)), h = 1.95, y = 1.5 + er * h, near = Math.max(0, 1 - t / HIT); return <><World t={0} /><Block p={[0, 0.72, 0]} s={[1.9, 1.44, 1.9]} />
  {er < 1 && <Man at={[0, 1.44, 0.3]} look={er ? { ...N0, erase: Math.round(er * 40) / 40 } : N0} expr={t < HIT ? "happy" : "shock"} pose={t < HIT ? "stand" : "armsUp"} height={h} />}
  <C k="eraser" px={[800, 500]} d={eraser} at={[u ? Math.sin(u * 0.75) * 0.55 * (er < 1 ? 1 : 0) + (er < 1 ? 0 : 1.2) : 1.25 - (1 - Math.min(1, near)) * 1.2, u ? y : 1.6 + near * 1.9, 0.75]} w={1.5} r={Math.sin(u * 0.75) * 0.2} />
  {u > 0 && er < 1 && Array.from({ length: 12 }, (_, i) => { const v = (u * 0.09 + i * 0.083) % 1, s = i % 2 ? 1 : -1; return <mesh key={i} position={[s * (0.3 + v * 1.0), y + v * 0.5 - v * v * 1.6, 0.8]} rotation={[u * 0.3, i, u * 0.2]}><boxGeometry args={[0.13, 0.08, 0.08]} /><meshStandardMaterial color={["#ff8ab8", "#2f8af0", "#ffffff"][i % 3]} /></mesh>; })}
  <Fizzbo at={[-1.5, 0, 0.9]} expr={u ? "scared" : "sly"} height={1.25} phase={0} /><Kitty at={[1.5, 0, 1.0]} mood={u ? "shock" : "calm"} height={0.75} /></>; };
const HOOKCAM = cam([0.25, 2.1, 7.0], [0, 2.0, 0], 0.03, 0.002, 48);

const SK = "#4ab4ff";
const BEATS: Beat[] = [
  [0, SK, HOOKCAM, (t) => <Hook t={t} />],
  // paid billions for it first: he rides up on a tower of cash
  [W("and"), "#2ac86a", tiltUp([0.2, 1.5, 6.0], [0, 1.1, 0], [0, 3.0, 0], 50), (t) => { const n = Math.min(16, 3 + Math.floor(t / 4)); return <><Back k="r1" d={rays("#2ac86a", "#4ade88")} y={3} /><Ground c="#ff8ac0" flat />{Array.from({ length: n }, (_, i) => <Box key={i} p={[((i * 7) % 5 - 2) * 0.03, 0.11 + i * 0.22, 0]} s={[1.9, 0.2, 1.1]} c={i % 2 ? "#5ad05a" : "#3ab04a"} />)}<Man at={[0, n * 0.22, 0.1]} expr="grin" pose="cheer" phase={t * 0.05} height={1.5} /><Man look={BOSS} at={[-1.35, 0, 0.9]} expr="smug" pose="point" height={1.35} /><Cash t={t} /></>; }],
  // before it was huge: the whole big world
  [W("you"), SK, craneUp([0.3, 1.2, 4.2], [0, 1.0, 0], [1.6, 5.4, 9.8], [0, 0.9, -2.2], 50), (t) => <><World t={t} /><Fizzbo at={[0, 0, 0.6]} expr="sly" height={1.8} phase={t * 0.06} /><BlockHouse at={[-2.6, 0, -2.6]} /><BlockHouse at={[2.9, 0, -3.2]} s={1.1} />{[[-1.8, 0.4], [2.0, 0.2], [0.2, -2.4], [-3.4, 0.8], [3.6, 0.9]].map(([x, z], i) => i % 2 ? <Kitty key={i} at={[x, 0, z]} mood="calm" height={0.9} phase={t * 0.05 + i} /> : <Fizzbo key={i} at={[x, 0, z]} expr="sly" height={1.6} phase={t * 0.06 + i} />)}{FANS.map((l, i) => <Man key={i} look={l} at={[-1 + i * 1.1, 0, -1.2]} expr="happy" pose="cheer" phase={t * 0.06 + i} height={1.4} />)}</>],
  // just one guy at a desk
  [W("it", 2), "#7a4ae8", pushIn([0.4, 1.8, 5.8], [0, 1.25, 0], 0.4, -0.05), (t) => <><Room wall="#7a4ae8" floor="#ff9a4a" /><Man at={[-0.55, 0, -0.5]} expr="happy" height={1.75} /><Box p={[0, 0.78, 0.3]} s={[2.9, 0.12, 0.9]} c="#c87a3a" />{[-1.3, 1.3].map((x) => <Box key={x} p={[x, 0.36, 0.3]} s={[0.14, 0.75, 0.7]} c="#a8602a" />)}<C k="lap" px={[600, 420]} d={laptop} at={[0.62, 1.27, 0.35]} w={1.2 + Math.sin(t * 0.3) * 0.02} r={0} /><C k="nn" px={[900, 300]} d={sign("NOTCH", "#2f8af0", 210)} at={[-0.4, 0.52, 0.8]} w={1.3} r={0} /></>],
  // in his spare time: clock to builder
  [W("making"), "#2ab8c8", pan([0, 1.7, 5.0], [-0.95, 1.85, 0], [0.85, 1.2, 0], 46), (t) => <><Room wall="#2ab8c8" floor="#ffc04a" bare /><C k={"clk" + Math.floor(t / 2)} px={[500, 500]} d={clock(t)} at={[-1.25, 2.1, -0.4]} w={1.5} r={0} />{[0, 1, 2, 3, 4].map((i) => t > i * 6 && <Block key={i} p={[0.55 + (i % 2) * 0.62, 0.31 + Math.floor(i / 2) * 0.62, 0]} s={[0.62, 0.62, 0.62]} t={(["grass", "dirt", "plank", "cob", "grass"] as const)[i]} />)}<Man at={[1.75, 0, 0.3]} expr="grin" pose="hold" height={1.55} phase={t * 0.05} /></>],
  // the giant boss arrives
  [W("then"), "#ff7a3a", tiltUp([0.2, 0.9, 6.4], [0, 0.7, 0], [0, 3.6, 0], 52), (t) => <><PixelGround /><Clouds t={t} /><Trees /><BlockHouse at={[1.75, 0, 0.3]} s={0.55} /><Man look={BOSS} at={[-0.25, 0, -0.8]} expr="smug" pose="walk" phase={t * 0.025} height={4.9} /><Man at={[0.75, 0, 1.6]} expr="shock" height={0.95} /></>],
  // the check slams down
  [W("with"), "#ffb82a", pushIn([0.2, 1.9, 6.6], [0, 1.9, 0], 0.24, 0.05), (t) => <><Back k="r2" d={rays("#ffb01a", "#ffc84a")} /><Ground c="#3a8af0" /><Cash t={t} n={14} z={-1} /><C k="chk" px={[1100, 500]} d={check} at={[0, 2.35 + Math.max(0, 1.8 - t * 0.22), 0.3]} w={3.1} r={-0.04} /><Man at={[0, 0, 0.6]} expr="shock" pose="armsUp" height={1.35} /></>],
  [W("and", 3), "#2f9af0", pushIn([-0.3, 1.7, 5.2], [0, 1.55, 0], 0.4, -0.07), (t) => { const u = t - (W("yes") - W("and", 3)); return <><Back k="r3" d={rays("#2f9af0", "#4aaeff")} /><Ground c="#ff7ab0" /><Man at={[0, 0, 0]} expr={u < 0 ? "neutral" : "grin"} pose={u < 0 ? "shrug" : "fistUp"} height={1.75} />{u >= 0 && <><C k="yst" px={[500, 500]} d={star("#ff3a4a", "#ffe81a")} at={[0, 2.55, -0.5]} w={3.0 * pop(u, 0.4)} r={u * 0.03} /><C k="yes" px={[600, 420]} d={big("YES!", "#ffffff")} at={[0, 2.62, 0.2]} w={1.6 * pop(u, 0.4)} r={-0.08} /></>}</>; }],
  [W("but"), "#ff6a4a", slide([0, 1.9, 0], [-0.7, 1.9, 6.4], [0.7, 1.9, 6.4]), (t) => { const y = Math.min(2019, 2014 + Math.floor(t / 5)); return <><Back k="r4" d={rays("#ff6a4a", "#ff8a6a")} /><Ground c="#5a4ae0" /><C k={"y" + y} px={[700, 600]} d={cal(String(y), y === 2019 ? "#e8323a" : "#2ab84a")} at={[0, 2.0, 0]} w={2.8 * pop(t % 5, 0.08)} r={0.03} /><Box p={[0, 2, 3.4]} s={[0.26, 5, 0.2]} c="#ffd23a" /></>; }],
  // his name is wiped off the title screen
  [W("microsoft", 2), "#4a5af0", pushIn([0.2, 1.9, 6.4], [0, 1.75, 0], 0.2, 0.03), (t) => { const h = W("deleted") - W("microsoft", 2), k = Math.max(0, Math.min(1, (t - h) / 24)), q = Math.round(k * 12) / 12; return <><Room wall="#4a5af0" floor="#ffb03a" bare /><C k={"ttl" + q} px={[1200, 900]} d={title(q)} at={[0, 2.15, -0.6]} w={3.6} r={0} />{t > h - 5 && <C k="eraser" px={[800, 500]} d={eraser} at={[1.35 - k * 1.75, 2.35 + Math.sin(t * 0.9) * 0.14, 0.1]} w={1.05} r={Math.sin(t * 0.9) * 0.2} />}<Man look={BOSS} at={[1.25, 0, 0.6]} expr="smug" pose="point" height={1.3} /></>; }],
  // he sees it
  [W("title"), "#4a5af0", pan([0, 1.6, 5.0], [0.55, 2.0, 0], [-0.7, 1.1, 0], 48), () => <><Room wall="#4a5af0" floor="#ffb03a" bare /><C k="ttl1" px={[1200, 900]} d={title(1)} at={[0.7, 2.2, -0.8]} w={3.0} r={0} /><Man at={[-0.95, 0, 0.5]} expr="sad" pose="shrug" height={1.5} /></>],
  // ten years: the cake
  [W("then", 2), "#ff7ac0", tiltUp([0.2, 1.4, 6.0], [0, 0.8, 0], [0, 2.7, 0], 50), (t) => <><Back k="r5" d={rays("#ff7ac0", "#ff96d0")} y={3} /><Ground c="#3ab8f0" flat /><Block p={[0, 0.7, 0]} s={[3.0, 1.4, 2.0]} /><Block p={[0, 1.9, 0]} s={[2.0, 1.0, 1.5]} />{[-0.7, 0.7].map((x) => <C key={x} k="cnd" px={[200, 400]} d={candle} at={[x, 2.85 + Math.sin(t * 0.5 + x) * 0.02, 0.2]} w={0.42} r={0} />)}<C k="ten" px={[600, 420]} d={big("10", "#ffe81a")} at={[0, 3.2, 0]} w={1.5 * pop(t - (W("ten") - W("then", 2)), 0.6)} r={0} /><Kitty at={[-1.4, 0, 1.5]} mood="calm" height={0.75} phase={t * 0.06} /><Fizzbo at={[1.45, 0, 1.4]} expr="sly" height={1.2} phase={t * 0.06} /><Confetti t={t} /></>],
  // the big party
  [W("threw"), SK, craneUp([0.2, 1.4, 4.4], [0, 1.2, 0], [1.2, 4.6, 8.8], [0, 1.0, -1.2], 50), (t) => <><World t={t} /><Block p={[0, 0.5, -0.4]} s={[1.6, 1, 1]} /><C k="ten" px={[600, 420]} d={big("10", "#ffe81a")} at={[0, 1.45, -0.2]} w={0.95} r={0} /><C k="coin" px={[200, 200]} d={coinT} at={[0.62, 1.12, 0.05]} w={0.2} />{[[-1.4, 0.7], [1.4, 0.6], [-2.6, -0.7], [2.6, -0.8], [0, -2.2], [-1.4, -2.4], [1.5, -2.5]].map(([x, z], i) => { const y = Math.abs(Math.sin(t * 0.28 + i)) * 0.3; return i % 3 === 0 ? <Fizzbo key={i} at={[x, y, z]} expr="sly" height={1.5} phase={t * 0.06 + i} /> : i % 3 === 1 ? <Man key={i} look={FANS[i % 3]} at={[x, y, z]} expr="laugh" pose="cheer" phase={t * 0.06 + i} height={1.5} /> : <Kitty key={i} at={[x, y, z]} mood="calm" height={1.0} phase={t * 0.06 + i} />; })}<C k="ban" px={[900, 300]} d={sign("HAPPY 10 YEARS!", "#8a4af8", 98)} at={[0, 3.2, -1.6]} w={3.2} r={0} /><Confetti t={t} /></>],
  // he walks up with a present
  [W("and", 5), SK, follow([-1.5, 0, 0], [1.1, 0, 0], [0.4, 1.7, 5.0]), (t, d) => { const x = -1.5 + 2.6 * t / d; return <><World t={t} /><BlockHouse at={[-3.4, 0, -3.4]} /><BlockHouse at={[1.8, 0, -3.4]} s={1.15} /><Man at={[x, 0, 0]} expr="happy" pose="walk" phase={t * 0.055} height={1.6} /><Box p={[x + 0.55, 0.85 + Math.abs(Math.sin(t * 0.35)) * 0.06, 0.4]} s={[0.55, 0.5, 0.5]} c="#ff3a6a" /><Box p={[x + 0.55, 0.85 + Math.abs(Math.sin(t * 0.35)) * 0.06, 0.4]} s={[0.12, 0.52, 0.52]} c="#ffe81a" /></>; }],
  // not on the list
  [W("wasn't"), "#e8323a", pushIn([0.2, 1.8, 5.8], [0, 1.6, 0], 0.26, 0.08), (t) => <><Back k="r6" d={rays("#ff4a5a", "#ff6a78")} /><Ground c="#5a4ae0" /><Fizzbo at={[-0.72, 0, 0]} expr="angry" height={1.75} phase={t * 0.05} /><Man at={[0.75, 0, 0.3]} expr="sad" pose="stand" height={1.45} /><C k="nil" px={[900, 300]} d={sign("NOT INVITED", "#101a3a", 122)} at={[0, 2.6, 0.2]} w={2.7 * pop(t - 5, 0.4)} r={-0.05} /></>],
  [W("they"), "#5a7af0", pan([0, 1.6, 5.2], [-0.75, 1.6, 0], [0.75, 1.5, 0], 46), (t) => <><Room wall="#5a7af0" floor="#ff9a4a" /><Box p={[-0.95, 0.5, 0.5]} s={[1.0, 1.0, 0.5]} c="#a8643a" /><Man look={BOSS} at={[-0.95, 0.25, 0]} expr="neutral" pose="shrug" height={1.7} /><Man at={[1.05, 0, 0.2]} expr="nervous" height={1.55} phase={t * 0.04} /></>],
  [W("comments"), "#ffb82a", pushIn([-0.2, 1.8, 5.6], [0, 1.7, 0], 0.24, -0.06), (t) => <><Back k="r7" d={rays("#ffb01a", "#ffc84a")} /><Ground c="#2ab8a0" /><Man at={[0, 0, 0]} expr="nervous" pose="shrug" height={1.6} />{[["#e8323a", "BLAH", -1.0, 2.5], ["#8a4af8", "BLAH", 1.0, 2.7], ["#2f8af0", "HMM", -1.1, 1.45], ["#2ab84a", "WHAT", 1.15, 1.6]].map(([c, s, x, y], i) => t > i * 6 && <C key={i} k={"bb" + i} px={[600, 450]} d={bubble(c as string, s as string)} at={[x as number, (y as number) + Math.sin(t * 0.2 + i) * 0.05, 0.2]} w={1.35 * pop(t - i * 6, 0.4)} r={0} />)}</>],
  // the twist: Quirk searches
  [W("but", 2), "#8a3ae8", slide([0, 1.2, 0], [0.75, 1.5, 5.4], [-0.75, 1.5, 5.4]), (t) => <><Room wall="#8a3ae8" floor="#ff9a3a" bare /><Q at={[0, 0, 0]} e="smug" p="point" h={1.7} /><C k="lens" px={[480, 480]} d={lens} at={[0.62, 1.1 + Math.sin(t * 0.25) * 0.05, 0.3]} w={0.8} r={0} /><Box p={[0, 2, 3.0]} s={[0.3, 5, 0.2]} c="#ff3a6a" /></>],
  [W("his", 5), SK, follow([-1.6, 0, 0], [1.6, 0, 0], [0.3, 1.5, 4.8]), (t, d) => { const x = -1.6 + 3.2 * t / d; return <><World t={t} /><BlockHouse at={[-2.8, 0, -3]} /><BlockHouse at={[2.6, 0, -3.1]} /><Q at={[x, Math.abs(Math.sin(t * 0.3)) * 0.06, 0]} e="nervous" p="walk" h={1.5} /><C k="lens" px={[480, 480]} d={lens} at={[x + 0.62, 0.75 + Math.sin(t * 0.3) * 0.12, 0.4]} w={0.85} r={0} /><Fizzbo at={[0.4, 0, -1.5]} expr="sly" height={1.6} phase={t * 0.05} /></>; }],
  // the end credits: his name rolls up, glowing
  [W("place"), "#ff9a3a", tiltUp([0.2, 1.4, 6.2], [0, 1.3, 0], [0, 2.45, 0], 50), (t, d) => { const y = Math.round(620 - Math.min(1, t / (d * 0.75)) * 700); return <><Room wall="#ff9a3a" floor="#5a4ae0" bare /><C k={"cr" + y} px={[900, 1200]} d={credits(y)} at={[0, 2.65, -0.8]} w={3.0} r={0} /><Q at={[-1.05, 0, 0.9]} e={t > d * 0.6 ? "shock" : "neutral"} p={t > d * 0.6 ? "point" : "stand"} h={1.1} /><Man at={[1.0, 0, 0.9]} expr={t > d * 0.6 ? "happy" : "neutral"} pose={t > d * 0.6 ? "cheer" : "stand"} height={1.2} phase={t * 0.05} /></>; }],
  // pick a side
  [W("so"), "#2f9af0", cam([0, 1.8, 7.2], [0, 1.5, 0], -0.03, 0.002), (t) => <><Back k="r3" d={rays("#2f9af0", "#4aaeff")} /><Ground c="#ffb03a" /><Man at={[0, 0, 0.4]} expr="nervous" pose="shrug" height={1.35} /><Fizzbo at={[-1.1, 0, 0]} expr="sly" height={1.45} phase={t * 0.06} /><Man look={BOSS} at={[1.1, 0, 0]} expr="smug" height={1.5} /><C k="yy" px={[900, 500]} d={yn("YES", "#2ab84a")} at={[-0.98, 2.5, 0.2]} w={1.6} r={-0.06 + Math.sin(t * 0.2) * 0.03} /><C k="nn2" px={[900, 500]} d={yn("NO", "#e8323a")} at={[0.98, 2.5, 0.2]} w={1.6} r={0.06 + Math.sin(t * 0.2 + 1) * 0.03} /></>],
  [LOOP, SK, HOOKCAM, (t, d) => <Hook t={t - d} />],
];
export const CUTS = BEATS.map((b) => b[0]);
const HITS = [HIT, W("with") + 8, W("yes"), W("wasn't") + 5];
const L = (at: number, until: number, title: string, color: string): Label => ({ at, until, title, color });
const LABELS: Label[] = [
  L(W("and"), W("you"), "BILLIONS!", "#2a9a3a"), L(W("you"), W("it", 2), "SO HUGE", "#8a4af8"), L(W("making"), W("then"), "AFTER WORK", "#e8832a"), L(W("with"), W("and", 3), "THAT'S A LOT", "#101a3a"), L(W("but"), W("microsoft", 2), "5 YEARS LATER", "#2f6fe0"),
  L(W("title"), W("then", 2), "WHERE'S MY NAME?", "#e8323a"), L(W("and", 5), W("wasn't"), "PARTY TIME!", "#8a4af8"), L(W("they"), W("comments"), "THE REASON", "#101a3a"), L(W("but", 2), W("his", 5), "WAIT...", "#2a9a3a"), L(W("his", 5), W("place"), "WHERE IS IT?", "#e8832a"),
];
export const Notch: React.FC = () => {
  const f = useCurrentFrame();
  let i = BEATS.length - 1; while (i > 0 && f < BEATS[i][0]) i--;
  const [from, bg, camOf, draw] = BEATS[i], end = i === BEATS.length - 1, d = (BEATS[i + 1]?.[0] ?? T) - from, t = f - from, c = camOf(end ? 0 : t, d);
  return (
    <AbsoluteFill>
      <Scene3D cam={c} hits={HITS} bg={bg} sun={[14, 30, 24]} exposure={1.05 + (end ? 0 : i) * 0.0001}>
        <Ink focus={dist(c)} blur={2.5} glow={0.15} /><ambientLight intensity={0.8} />
        <React.Fragment key={i}>{draw(t, d)}</React.Fragment>
      </Scene3D>
      {!getInputProps().clean && <Overlay words={words} labels={LABELS} hook={["WHAT IF", "MINECRAFT ERASED", "THE MAN WHO MADE IT?!"]} hookUntil={W("and")} series={24} captionTop={1180} ctaTop={1345}
        cta={{ at: W("so"), until: LOOP, text: "COMMENT YES OR NO 👇" }} highlight={["MINECRAFT", "ERASED", "BILLION", "NOTCH", "MICROSOFT", "YES", "DELETED", "INVITED", "TWIST", "HIDING", "CREDITS"]} />}
      {!getInputProps().silent && <Audio src={staticFile("notch/mix.wav")} />}
    </AbsoluteFill>
  );
};
