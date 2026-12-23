// Myth #20 "What if Tetris was impossible to beat, until a kid broke it?" Kit shared with ../cat/Cat.
// Facts: pbs.org, fortune.com, Wikipedia Willis Gibson (NES Tetris 1989, no ending; 21 Dec 2023, 38 minutes, level 157, the game crashed). First HUMAN. The kid is a generic stickman: he is a minor, no name and no likeness.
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
import { rays, star, plate, plain, puff, coinT, sun, city, crowd, C, Back, Ground, Room, Ball, Cone, Dust, pop, rise, Q, You, cam, dist, FANS, D, Beat } from "../cat/Cat";
import raw from "../../../public/tetris/voice.json";

const words = raw as Word[];
export const TETRIS_FRAMES = Math.ceil((words[words.length - 1].e + 0.3) * 30);
const T = TETRIS_FRAMES, LOOP = T - 22, HIT = 8;
const W = (w: string, n = 1) => { let k = 0; for (const x of words) if (x.w.replace(/[^\w']/g, "").toLowerCase() === w && ++k === n) return Math.round(x.s * 30); throw new Error("word not in voice: " + w + " #" + n); };
type E = React.ComponentProps<typeof Toon3D>["expr"]; type Ps = React.ComponentProps<typeof Toon3D>["pose"];
const KID: Look = { shirt: "#e8423a", hair: "#7a4a20" };
const Kid: React.FC<{ at: V3; e?: E; p?: Ps; h?: number; ph?: number }> = ({ at, e = "smile", p = "stand", h = 1.3, ph = 0 }) => <Toon3D look={KID} expr={e} pose={p} at={at} height={h} phase={ph} seed={3} />;

// ---- falling blocks (our own bevelled cubes)
const COL = ["#22c8f0", "#ffd21e", "#b04af0", "#3ad04a", "#ff3a4a", "#3a6aff", "#ff9a1e"];
const SHAPES: number[][][] = [[[0, 0], [1, 0], [2, 0], [3, 0]], [[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [2, 0], [1, 1]], [[1, 1], [2, 1], [0, 0], [1, 0]], [[0, 1], [1, 1], [1, 0], [2, 0]], [[0, 0], [1, 0], [2, 0], [0, 1]], [[0, 0], [1, 0], [2, 0], [2, 1]]];
const Cube: React.FC<{ p: V3; c: string; s?: number }> = ({ p, c, s = 0.4 }) => <group position={p}><mesh castShadow receiveShadow><boxGeometry args={[s * 0.97, s * 0.97, s]} /><meshStandardMaterial color={c} roughness={0.5} /></mesh><mesh position={[-s * 0.2, s * 0.2, s * 0.505]}><planeGeometry args={[s * 0.34, s * 0.34]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.75} /></mesh></group>;
const Piece: React.FC<{ k: number; at: V3; s?: number; r?: number }> = ({ k, at, s = 0.4, r = 0 }) => <group position={at} rotation={[0, 0, r]}>{SHAPES[k % 7].map(([x, y], i) => <Cube key={i} p={[(x - 1) * s, y * s, 0]} c={COL[k % 7]} s={s} />)}</group>;
const Rain: React.FC<{ t: number; v: number; n?: number; z?: number; s?: number }> = ({ t, v, n = 9, z = -0.8, s = 0.3 }) => <>{Array.from({ length: n }, (_, i) => <Piece key={i} k={i * 3 + 1} at={[((i * 53) % 34) / 10 - 1.7, 5 - ((t * v + i * 0.83) % 5.4), z - (i % 3) * 0.9]} s={s} r={(i % 4) * Math.PI / 2} />)}</>;
// the wall: rows of blocks with one gap, like a full game
const Wall: React.FC<{ rows: number; at?: V3; s?: number; cols?: number; grey?: boolean }> = ({ rows, at = [0, 0, 0], s = 0.4, cols = 7, grey }) => <group position={at}>{Array.from({ length: rows * cols }, (_, i) => { const x = i % cols, y = Math.floor(i / cols); if ((y * 5 + 2) % cols === x) return null; return <Cube key={i} p={[(x - (cols - 1) / 2) * s, (y + 0.5) * s, 0]} c={grey ? ["#9ad8f8", "#b8e8ff", "#7ac8f0"][(x + y) % 3] : COL[(Math.floor(x / 2) + y * 3) % 7]} s={s} />; })}</group>;

// ---- drawings
const crack: D = (g) => { g.lineCap = g.lineJoin = "round"; for (const [w, c] of [[26, INK], [12, "#ffffff"]] as [number, string][]) { g.lineWidth = w; g.strokeStyle = c; for (const p of [[[300, 300], [220, 190], [240, 90], [150, 20]], [[300, 300], [400, 240], [420, 130], [540, 60]], [[300, 300], [200, 360], [120, 330], [30, 420]], [[300, 300], [330, 420], [270, 480], [310, 590]], [[300, 300], [430, 340], [480, 440], [590, 450]]]) { g.beginPath(); p.forEach(([x, y]) => g.lineTo(x, y)); g.stroke(); } } };
const tv = (s: string, c: string): D => (g) => { rect(g, 10, 10, 780, 580, "#8a5a3a", 18); rect(g, 60, 60, 560, 480, c, 14); txt(g, s.split("|")[0], 340, 230, 120, "#ffffff", 18); txt(g, s.split("|")[1] ?? "", 340, 380, 120, "#ffffff", 18); for (const y of [150, 270]) { g.beginPath(); g.arc(705, y, 36, 0, 7); g.fillStyle = "#ffd23a"; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke(); } };
const clock = (a: number): D => (g) => { g.beginPath(); g.arc(300, 300, 280, 0, 7); g.fillStyle = "#fff8e4"; g.fill(); g.lineWidth = 26; g.strokeStyle = INK; g.stroke(); for (let i = 0; i < 12; i++) { const u = i * Math.PI / 6; g.beginPath(); g.arc(300 + Math.cos(u) * 225, 300 + Math.sin(u) * 225, 15, 0, 7); g.fillStyle = INK; g.fill(); } g.beginPath(); g.moveTo(300, 300); g.lineTo(300 + Math.sin(a) * 205, 300 - Math.cos(a) * 205); g.lineWidth = 24; g.lineCap = "round"; g.strokeStyle = "#e8423a"; g.stroke(); };
const cake: D = (g) => { rect(g, 60, 260, 480, 220, "#ff9ad0", 16); g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(60, 270); for (let i = 0; i <= 8; i++) g.quadraticCurveTo(60 + i * 60 - 30, 380, 60 + i * 60, 300); g.lineTo(540, 260); g.lineTo(60, 260); g.fill(); txt(g, "13", 300, 160, 210, "#ffd23a", 26); };
const hands = (k: number): D => (g) => { g.lineCap = g.lineJoin = "round"; for (const s of [-1, 1]) { const cx = 400 + s * 200; for (const [w, c] of [[74, INK], [48, "#ff5a4a"]] as [number, string][]) { g.lineWidth = w; g.strokeStyle = c; for (let f = 0; f < 4; f++) { g.beginPath(); const x = cx - 90 + f * 60; g.moveTo(x, 420); g.quadraticCurveTo(x + (k ? 40 : -40), 270, x + (k ? -30 : 30) + (f - 1.5) * 22, 110 + (f % 3) * 24); g.stroke(); } g.beginPath(); g.moveTo(cx + s * -70, 520); g.quadraticCurveTo(cx - s * 170, 460, cx - s * 175, 370); g.stroke(); } g.beginPath(); g.ellipse(cx, 520, 135, 130, 0, 0, 7); g.fillStyle = "#ff5a4a"; g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke(); } };
const penguin: D = (g) => { g.lineWidth = 14; g.strokeStyle = INK; g.beginPath(); g.ellipse(200, 270, 130, 190, 0, 0, 7); g.fillStyle = "#2a3a5a"; g.fill(); g.stroke(); g.beginPath(); g.ellipse(200, 310, 85, 135, 0, 0, 7); g.fillStyle = "#ffffff"; g.fill(); for (const s of [-1, 1]) { g.beginPath(); g.arc(200 + s * 42, 165, 24, 0, 7); g.fillStyle = "#ffffff"; g.fill(); g.stroke(); g.beginPath(); g.arc(200 + s * 42, 168, 9, 0, 7); g.fillStyle = INK; g.fill(); g.beginPath(); g.ellipse(200 + s * 60, 455, 48, 20, 0, 0, 7); g.fillStyle = "#ff9a1e"; g.fill(); g.stroke(); } g.beginPath(); g.moveTo(170, 200); g.lineTo(230, 200); g.lineTo(200, 240); g.closePath(); g.fillStyle = "#ff9a1e"; g.fill(); g.stroke(); };
const flag: D = (g) => { rect(g, 20, 10, 26, 780, "#8a5a3a", 9); g.beginPath(); g.moveTo(46, 30); g.quadraticCurveTo(250, 110, 480, 40); g.lineTo(470, 330); g.quadraticCurveTo(250, 390, 46, 320); g.closePath(); g.fillStyle = "#ffffff"; g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke(); };
const cross: D = (g) => { for (const k of [-1, 1]) { g.beginPath(); g.moveTo(200 - 150 * k, 50); g.lineTo(200 + 150 * k, 350); g.lineCap = "round"; g.lineWidth = 78; g.strokeStyle = INK; g.stroke(); g.lineWidth = 52; g.strokeStyle = "#ff2a3a"; g.stroke(); } };
const eye = (l: number): D => (g) => { for (const s of [-1, 1]) { const x = 400 + s * 190; g.beginPath(); g.ellipse(x, 250, 165, 190, 0, 0, 7); g.fillStyle = "#ffffff"; g.fill(); g.lineWidth = 22; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(x, 250 + l * 85, 48, 0, 7); g.fillStyle = INK; g.fill(); } };
const sadBlock = (c: string): D => (g) => { rect(g, 12, 12, 576, 576, c, 24); g.fillStyle = "rgba(255,255,255,0.4)"; g.fillRect(50, 50, 150, 60); for (const s of [-1, 1]) { g.beginPath(); g.ellipse(300 + s * 110, 260, 60, 74, 0, 0, 7); g.fillStyle = "#ffffff"; g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(300 + s * 110, 285, 26, 0, 7); g.fillStyle = INK; g.fill(); } g.beginPath(); g.moveTo(200, 460); g.quadraticCurveTo(300, 380, 400, 460); g.lineWidth = 20; g.lineCap = "round"; g.stroke(); g.beginPath(); g.ellipse(445, 390, 26, 44, 0, 0, 7); g.fillStyle = "#8ae0ff"; g.fill(); g.lineWidth = 10; g.stroke(); };

// hook: the wall of blocks towers over the kid; he punches it and it cracks
const Hook: React.FC<{ t: number }> = ({ t }) => { const u = t - HIT, sh = u >= 0 && u < 8 ? Math.sin(u * 2.6) * 0.05 : 0; return <><Back k="rh" d={rays("#ffb01e", "#ffd24a")} z={-3.5} /><Ground c="#ff8a3a" /><group position={[sh, 0, 0]}><Wall rows={8} at={[0, 0, -1]} s={0.42} cols={6} /></group>
  {u >= 0 && <><C k="crk" px={[600, 600]} d={crack} at={[0.15, 1.9, -0.65]} w={2.3 * rise(u + 2, 5)} r={0} />{u < 12 && <C k="st" px={[500, 500]} d={star("#ff3a4a", "#ffe81a")} at={[0.2, 1.45, -0.4]} w={0.8 + rise(u, 6) * 1.0} r={u * 0.05} />}{u > 2 && u < 40 && [0, 1, 2, 3, 4].map((i) => <Cube key={i} p={[(i - 2) * 0.45 * (1 + u * 0.03), Math.max(0.2, 2.6 + i % 2 * 0.5 + u * 0.05 - u * u * 0.006), -0.3 + u * 0.03]} c={COL[i]} s={0.3} />)}</>}
  <Kid at={[-0.25, 0, 0.7]} e={u < 0 ? "angry" : "grin"} p={u < 0 ? "stand" : "fistUp"} h={1.45} /></>; };
const HOOKCAM = cam([0.1, 1.45, 5.9], [0, 1.5, 0], 0.03, 0.004);
const BEATS: Beat[] = [
  [0, "#ffb01e", HOOKCAM, (t) => <Hook t={t} />],
  // the locked castle gate
  [W("impossible"), "#7ac8ff", cam([0.4, 1.4, 5.2], [0, 1.45, 0], -0.05), (t) => <><Ground c="#6ad068" /><Wall rows={7} at={[0, 0, -1.2]} s={0.5} cols={7} /><C k="imp" px={[1000, 250]} d={(g) => { rect(g, 10, 10, 980, 230, "#e8233a", 18); txt(g, "IMPOSSIBEL", 500, 130, 146, "#ffffff", 18); }} at={[0, 2.35, -0.6]} w={2.1 * pop(t, 0.3)} r={-0.03} /><Toon3D look={FANS[0]} expr="nervous" pose="armsUp" at={[0.1 + Math.sin(t * 0.5) * 0.04, 0, 0.3]} height={1.4} seed={6} /></>],
  // karate dojo
  [W("until"), "#ffe0a0", cam([-0.4, 1.3, 4.8], [0, 1.2, 0], 0.06, 0.012), (t) => <><Room wall="#ffd88a" floor="#d8925a" /><C k="sn" px={[300, 300]} d={sun} at={[0, 2.5, -2.7]} w={1.7} />{[-0.55, 0.75].map((x) => <Box key={x} p={[x, 0.45, 0.3]} s={[0.3, 0.9, 0.4]} c="#8a8a9a" />)}{t < 12 ? <group position={[0.1, 1.05, 0.3]}><Cube p={[-0.45, 0, 0]} c={COL[0]} s={0.44} /><Cube p={[0, 0, 0]} c={COL[0]} s={0.44} /><Cube p={[0.45, 0, 0]} c={COL[0]} s={0.44} /></group> : [0, 1, 2, 3].map((i) => <Cube key={i} p={[0.1 + (i - 1.5) * 0.25 * (1 + (t - 12) * 0.12), 1.1 + (t - 12) * 0.05 - (t - 12) ** 2 * 0.004, 0.4]} c={COL[0]} s={0.25} />)}
    <Kid at={[0.1, 0.35, -0.3]} e="angry" p={t < 12 ? "armsUp" : "point"} h={1.5} /></>],
  // 34 years: grandpa in front of the old TV
  [W("for"), "#a8d8c0", cam([0.3, 1.4, 5.0], [0, 1.25, 0], -0.04), (t) => <><Room wall="#8ad0b0" floor="#c88a5a" /><C k="tv1" px={[800, 600]} d={tv("34|YEARS", "#3a6aff")} at={[0.45, 1.35, -0.2]} w={1.6} r={0.02} /><Box p={[0.45, 0.35, -0.3]} s={[1.5, 0.7, 0.6]} c="#a86a3a" /><Toon3D look={{ shirt: "#8a7ae0", hair: "#f0f0f4" }} expr="bored" pose="hold" at={[-0.62, 0, 0.5]} height={1.55} seed={9} /></>],
  // block storm in the street
  [W("blocks"), "#ff9ab0", cam([-0.3, 1.4, 5.2], [0, 1.5, 0], 0.05), (t) => <><Back k="city" d={city} px={[1200, 900]} w={13} y={2.8} z={-5} /><Ground c="#a88ae0" /><Rain t={t} v={0.05} /><Toon3D look={FANS[1]} expr="shock" pose="armsUp" at={[0, 0, 0.4]} height={1.5} seed={5} /></>],
  // faster: the race track
  [W("faster"), "#3a9af0", cam([0.4, 1.3, 5.2], [0, 1.25, 0], -0.07, 0.012), (t) => <><Back k="crowd" d={crowd} px={[1200, 500]} w={14} y={3.0} /><Ground c="#ff7a4a" />{[-0.6, 0.6].map((z) => <Box key={z} p={[0, 0.01, z]} s={[20, 0.03, 0.08]} c="#ffffff" />)}<Piece k={2} at={[0.15 + Math.sin(t * 0.8) * 0.05, 0.85, 0]} s={0.6} /><Dust t={t} x={-0.7} dir={-1} /><Dust t={t + 4} x={-0.6} dir={-1} /></>],
  [W("lost"), "#ff6a7a", cam([-0.3, 1.4, 4.8], [0, 1.35, 0], 0.05), (t) => <><Room wall="#ff8a94" floor="#ffe0b0" /><C k="tv2" px={[800, 600]} d={tv("GAME|OVER", "#e8233a")} at={[0.35, 1.75, -0.6]} w={1.7} r={-0.03} /><You at={[-0.55, 0, 0.5]} e="angry" p="armsUp" h={1.6} /></>],
  // everybody
  [W("everybody"), "#5ab0f8", cam([0.3, 1.5, 5.6], [0, 1.25, 0], -0.04), (t) => <><Back k="rb" d={rays("#5ab0f8", "#7ac8ff")} r={t * 0.01} /><Ground c="#3a8ae0" />{[...FANS, { shirt: "#22c8f0", hair: "#141218" }, { shirt: "#ff9a1e", hair: "#5a3a20" }].map((l, i) => <Toon3D key={i} look={l as Look} expr="sad" pose={i % 2 ? "shrug" : "stand"} at={[((i % 3) - 1) * 0.78 + (i > 2 ? 0.39 : 0), i > 2 ? 0.55 : 0, i > 2 ? -0.8 : 0.4]} height={1.35} seed={i + 4} />)}<Piece k={3} at={[0, 2.5 - rise(t, 14) * 0.25, 0]} s={0.34} /></>],
  // you lost: Quirk points at the viewer
  [W("you", 2), "#ffd23a", cam([0, 1.35, 4.2], [0, 1.4, 0], 0.05, 0.014), (t) => <><Back k="ry" d={rays("#ffd23a", "#ffe47a")} r={-t * 0.015} /><Q at={[0, 0, 0]} e="laugh" p="point" h={2.05} /><C k="ytoo" px={[800, 250]} d={plate("YES, YOU", "#e8423a", 140)} at={[0, 0.4, 0.7]} w={1.4 * pop(t, 0.35)} r={-0.04} /></>],
  // the kid walks in
  [W("then"), "#8a6af8", cam([-0.3, 1.2, 5.0], [0, 1.25, 0], -0.03, 0.01), (t) => <><Room wall="#9a7aff" floor="#7a5af0" /><Box p={[0, 1.25, -2.7]} s={[1.5, 2.5, 0.12]} c="#fff4b0" /><mesh position={[0, 0.03, -0.6]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.5, 4]} /><meshStandardMaterial color="#fff4b0" emissive="#a08030" /></mesh><Kid at={[0, Math.abs(Math.sin(t * 0.4)) * 0.05, -0.9 + rise(t, 12) * 1.3]} e="smug" p="walk" h={1.45} ph={t * 0.05} /><pointLight position={[0, 2, -1.8]} intensity={14} distance={6} color="#fff0c0" /></>],
  // birthday
  [W("thirteenyearold"), "#ff9ad0", cam([0.3, 1.4, 4.8], [0, 1.3, 0], 0.04), (t) => <><Room wall="#ffb0d8" floor="#8ad8f8" /><C k="hbd" px={[1000, 220]} d={(g) => { rect(g, 10, 10, 980, 200, "#8a5ae0", 16); txt(g, "HAPPY BRITHDAY", 500, 114, 104, "#ffffff", 14); }} at={[0, 2.35, -0.8]} w={2.2} r={0.02} />{[-1.0, 1.0].map((x, i) => <Ball key={x} p={[x, 1.75 + Math.sin(t * 0.15 + i) * 0.06, -0.6]} r={0.24} c={COL[i * 3 + 1]} />)}<Kid at={[-0.35, 0, 0]} e="happy" p="cheer" h={1.5} /><Box p={[0.5, 0.35, 0.4]} s={[1.0, 0.7, 0.7]} c="#ffffff" /><C k="cake" px={[600, 500]} d={cake} at={[0.5, 1.05, 0.55]} w={0.9} /></>],
  // he does not stop
  [W("and"), "#2ac8b0", cam([-0.4, 1.4, 5.0], [0, 1.25, 0], -0.05), (t) => <><Room wall="#4ad8c0" floor="#ffd08a" /><Box p={[-0.45, 0.4, 0]} s={[1.3, 0.7, 0.9]} c="#ff6f59" /><Box p={[-0.45, 0.95, -0.4]} s={[1.3, 0.9, 0.25]} c="#ff8a78" /><Kid at={[-0.45, 0.42, 0.25]} e="grin" p="hold" h={1.3} /><group position={[0.75, 0, -0.1]}><Box p={[0, 0.95, 0]} s={[0.9, 1.3, 0.3]} c="#1a3a8a" /><group position={[0, 0.4, 0.2]}><Wall rows={3} s={0.17} cols={5} /></group><Piece k={5} at={[0, 1.5 - ((t * 0.04) % 0.5), 0.2]} s={0.17} /></group><C k="coinTQ" px={[200, 200]} d={coinT} at={[-0.95, 0.18, 0.85]} w={0.24} /></>],
  [W("ten"), "#ffd23a", cam([0.2, 1.5, 4.8], [0, 1.5, 0], 0.04), (t) => <><Back k="r10" d={rays("#ffc21e", "#ffd85a")} r={t * 0.02} /><C k={"ck" + (t % 24)} px={[600, 600]} d={clock(t % 24 * Math.PI / 12)} at={[0, 1.8, 0]} w={1.9} r={0} /><C k="p10" px={[800, 250]} d={plate("10 MINUTES", "#2f7de0", 116)} at={[0, 0.5, 0.4]} w={1.5} r={-0.03} /></>],
  [W("twenty"), "#5a78ff", cam([-0.3, 1.5, 4.8], [0, 1.5, 0], -0.05, 0.01), (t) => <><Back k="r20" d={rays("#5a78ff", "#7a94ff")} r={-t * 0.03} />{[0, 1, 2].map((i) => <C key={i} k={"ck" + ((t * 3 + i * 5) % 24)} px={[600, 600]} d={clock(((t * 3 + i * 5) % 24) * Math.PI / 12)} at={[(i - 1) * 0.62, 1.55 + (i % 2) * 0.75, -i * 0.1]} w={0.95} r={(i - 1) * 0.12} />)}<C k="p20" px={[800, 250]} d={plate("20...", "#e8423a", 160)} at={[0, 0.5, 0.4]} w={1.3} r={0.03} /></>],
  // the arena, minute 38
  [W("after"), "#ff5aa0", cam([0.4, 1.4, 5.4], [0, 1.4, 0], 0.05), (t) => <><Back k="crowd" d={crowd} px={[1200, 500]} w={14} y={3.0} /><Ground c="#ffb04a" /><C k="38" px={[1000, 420]} d={(g) => { rect(g, 10, 10, 980, 400, "#1a3a8a", 20); txt(g, "38:00", 500, 150, 210, "#ffe81a", 20); txt(g, "WROLD RECORD?", 500, 325, 96, "#ffffff", 0); }} at={[0, 2.3, -0.5]} w={2.1} r={0} /><Box p={[0, 0.25, 0.1]} s={[1.6, 0.5, 1]} c="#8a5af0" /><Kid at={[0, 0.5, 0.2]} e="nervous" p="hold" h={1.4} />{[-1, 1].map((s) => <C key={s} k="swt" px={[100, 140]} d={(g) => { g.beginPath(); g.moveTo(50, 8); g.quadraticCurveTo(95, 80, 50, 130); g.quadraticCurveTo(5, 80, 50, 8); g.fillStyle = "#5ad0ff"; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); }} at={[s * 0.5, 1.75 - (t % 14) * 0.02, 0.5]} w={0.14} />)}</>],
  // block storm at full speed
  [W("falling"), "#6a4af8", cam([-0.3, 1.0, 5.2], [0, 1.6, 0], -0.08, 0.012), (t) => <><Back k="rv" d={rays("#7a5aff", "#9a7aff")} r={t * 0.03} /><Ground c="#5a3ae0" /><Rain t={t} v={0.42} n={14} s={0.36} z={0} />{Array.from({ length: 9 }, (_, i) => <Box key={i} p={[((i * 37) % 30) / 10 - 1.5, 4 - ((t * 0.6 + i * 0.5) % 5), 0.4]} s={[0.03, 1.0, 0.03]} c="#ffffff" />)}</>],
  [W("barely"), "#ff9a1e", cam([0.2, 1.4, 4.0], [0, 1.4, 0], 0.06, 0.016), (t) => <><Back k="ro" d={rays("#ff9a1e", "#ffb85a")} r={-t * 0.02} /><C k={"eye" + (t % 6 < 3 ? 1 : 0)} px={[800, 500]} d={eye(t % 6 < 3 ? 1 : -1)} at={[0, 1.65, 0]} w={2.1} r={Math.sin(t * 1.5) * 0.02} /><Rain t={t} v={0.5} n={5} s={0.2} z={0.6} /></>],
  // silence... the whole game is frozen
  [W("then", 2), "#c8f0ff", cam([-0.2, 1.4, 5.2], [0, 1.4, 0], 0.03, 0.006), (t) => { const z = t >= W("froze") - W("then", 2) - 2; return <><Back k="ri" d={rays("#a8e0ff", "#c8f0ff")} /><Ground c="#f4fcff" /><Wall rows={6} at={[-0.1, 0, -0.7]} s={0.38} cols={6} grey={z} />{z ? <><mesh position={[-0.1, 1.25, -0.6]}><boxGeometry args={[2.5, 2.6, 0.7]} /><meshStandardMaterial color="#7ad8ff" transparent opacity={0.35} /></mesh><C k="brr" px={[800, 250]} d={plate("FROZEN", "#2f9ae0", 170)} at={[0, 2.35, 0.2]} w={1.7} r={-0.04} /><C k="pen" px={[400, 500]} d={penguin} at={[0.78, 0.5, 0.6]} w={0.6} /></> : <Piece k={6} at={[0, 2.5, -0.7]} s={0.38} />}<Kid at={[-0.7, 0, 0.6]} e={z ? "shock" : "nervous"} p="hold" h={1.2} /></>; }],
  // no game over
  [W("no"), "#ff5a6a", cam([0.3, 1.4, 4.9], [0, 1.4, 0], -0.05), (t) => <><Room wall="#ffa04a" floor="#ffe0a0" /><C k="tv2" px={[800, 600]} d={tv("GAME|OVER", "#e8233a")} at={[0, 1.7, 0]} w={2.0} r={0} />{t > 5 && <C k="x" px={[400, 400]} d={cross} at={[-0.1, 1.7, 0.3]} w={1.5 * pop(t - 5, 0.6)} />}</>],
  // the block gives up
  [W("tetris", 2), "#9ae05a", cam([-0.3, 1.3, 4.8], [0, 1.3, 0], 0.04), (t) => <><Ground c="#6ad04a" /><C k="sun2" px={[300, 300]} d={sun} at={[-1.0, 3.0, -6]} w={1.6} /><C k="sb" px={[600, 600]} d={sadBlock("#b04af0")} at={[-0.2, 0.85, 0]} w={1.6} r={Math.sin(t * 0.3) * 0.03} /><C k="flag" px={[500, 800]} d={flag} at={[0.78, 1.5, 0.3]} w={0.95} r={Math.sin(t * 0.4) * 0.16} /></>],
  // the kid stares at his hands
  [W("and", 3), "#3a9af0", cam([0.3, 1.4, 4.6], [0, 1.4, 0], -0.04), (t) => <><Room wall="#5ab8ff" floor="#ffd08a" /><Kid at={[0, 0, 0]} e="shock" p="hold" h={1.95} /><Piece k={4} at={[-0.8, 0.2, -0.6]} s={0.3} /><Piece k={1} at={[0.8, 0.2, -0.7]} s={0.3} /></>],
  [W("can't"), "#ffe04a", cam([0, 1.4, 4.2], [0, 1.4, 0], 0.05, 0.014), (t) => <><Back k="rl" d={rays("#ffe04a", "#ffee8a")} r={t * 0.02} /><C k={"hn" + (Math.floor(t / 3) % 2)} px={[800, 680]} d={hands(Math.floor(t / 3) % 2)} at={[0, 1.55, 0]} w={2.0} r={Math.sin(t * 1.3) * 0.02} /></>],
  // how long did YOU last?
  [W("so", 2), "#b05af8", cam([-0.3, 1.5, 5.4], [0, 1.4, 0], -0.03), (t) => <><Back k="rp" d={rays("#b05af8", "#c880ff")} r={t * 0.012} /><Ground c="#8a3ae0" /><Box p={[0, 0.45, -0.2]} s={[0.8, 0.9, 0.8]} c="#ffd23a" /><Box p={[-0.75, 0.25, -0.1]} s={[0.7, 0.5, 0.8]} c="#d8dce8" /><Box p={[0.75, 0.18, -0.1]} s={[0.7, 0.36, 0.8]} c="#e8a05a" /><Kid at={[0, 0.9, 0]} e="grin" p="cheer" h={1.2} /><You at={[-0.75, 0.5, 0.1]} e="nervous" p="shrug" h={1.2} /><Q at={[0.75, 0.36, 0.1]} e="laugh" p="cheer" h={1.1} />{t > 10 && <C k="yq" px={[800, 250]} d={plate("YOU: ??:??", "#2f7de0", 130)} at={[0, 2.55, 0.1]} w={1.7 * pop(t - 10, 0.25)} r={0.02} />}</>],
  [LOOP, "#ffb01e", HOOKCAM, () => <Hook t={0} />],
];
export const CUTS = BEATS.map((b) => b[0]).slice(1);
const HITS = [HIT, W("until") + 12, W("lost"), W("you", 2), W("froze"), W("no") + 5];
const L = (at: number, until: number, title: string, color: string): Label => ({ at, until, title, color });
const LABELS: Label[] = [
  L(W("for"), W("blocks"), "SAME GAME", "#2a8a6a"), L(W("blocks"), W("faster"), "HELP!", "#e8423a"), L(W("faster"), W("lost"), "TOO FAST!", "#101a3a"), L(W("lost"), W("everybody"), "RAGE QUIT", "#8a5ae0"), L(W("everybody"), W("you", 2), "ALL OF US", "#2f5ae0"), L(W("you", 2), W("then"), "AND...", "#101828"),
  L(W("then"), W("thirteenyearold"), "WHO IS THAT?", "#e87a10"), L(W("and"), W("ten"), "STILL PLAYING", "#2f7de0"), L(W("falling"), W("barely"), "MAX SPEED", "#e8423a"), L(W("no"), W("tetris", 2), "NOT THIS TIME", "#2f7de0"), L(W("tetris", 2), W("and", 3), "FIRST HUMAN EVER", "#8a5ae0"), L(W("and", 3), W("can't"), "HE WON!", "#e8423a"), L(W("can't"), W("so", 2), "WORTH IT", "#e8423a"),
];
export const Tetris: React.FC = () => {
  const f = useCurrentFrame();
  let i = BEATS.length - 1; while (i > 0 && f < BEATS[i][0]) i--;
  const [from, bg, camOf, draw] = BEATS[i], end = i === BEATS.length - 1, d = (BEATS[i + 1]?.[0] ?? T) - from, t = f - from, c = camOf(end ? t - d : t, d);
  return (
    <AbsoluteFill>
      <Scene3D cam={c} hits={HITS} bg={bg} sun={[14, 30, 24]} exposure={1.05 + (end ? 0 : i) * 0.0001}>
        <Ink focus={dist(c)} blur={2.5} glow={0.15} /><ambientLight intensity={0.8} />
        <React.Fragment key={i}>{draw(t, d)}</React.Fragment>
      </Scene3D>
      {!getInputProps().clean && <Overlay words={words} labels={LABELS} hook={["WHAT IF", "TETRIS WAS", "UNBEATABLE?!"]} hookUntil={W("for")} series={20} captionTop={1180}
        cta={{ at: W("after"), until: W("then", 2), text: "COMMENT YOUR BEST SCORE 🧱" }} highlight={["TETRIS", "IMPOSSIBLE", "KID", "BROKE", "FASTER", "LOST", "THIRTEEN", "MINUTES", "FROZE", "GAVE", "FINGERS", "FAST"]} />}
      {!getInputProps().silent && <Audio src={staticFile("tetris/mix.wav")} />}
    </AbsoluteFill>
  );
};
