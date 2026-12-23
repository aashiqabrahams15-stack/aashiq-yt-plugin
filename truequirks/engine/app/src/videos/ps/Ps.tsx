// Myth #21 "What if PlayStation only exists because Nintendo stabbed Sony in the back?" Kit shared with ../cat/Cat.
// Facts: Wikipedia PlayStation (console), Super NES CD-ROM (June 1991 CES; prototype ran Nintendo cartridges; next morning Nintendo named Sony's rival Philips; first console to ship 100 million). Bosses are generic: no logos, no likeness.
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
import { rays, star, plate, coinT, sun, city, crowd, puff, C, Back, Ground, Room, Ball, Bits, pop, rise, Q, You, cam, dist, FANS, D, Beat } from "../cat/Cat";
import raw from "../../../public/ps/voice.json";

const words = raw as Word[];
export const PS_FRAMES = Math.ceil((words[words.length - 1].e + 0.3) * 30);
const T = PS_FRAMES, LOOP = T - 22, HIT = 8;
const W = (w: string, n = 1) => { let k = 0; for (const x of words) if (x.w.replace(/[^\w']/g, "").toLowerCase() === w && ++k === n) return Math.round(x.s * 30); throw new Error("word not in voice: " + w + " #" + n); };
type E = React.ComponentProps<typeof Toon3D>["expr"]; type Ps_ = React.ComponentProps<typeof Toon3D>["pose"];
const NIN: Look = { shirt: "#e8323a", hair: "#4a2a18", tie: "#ffffff" }, SON: Look = { shirt: "#2f6fe0", hair: "#141218", tie: "#ffd23a", glasses: true }, RIV: Look = { shirt: "#2ab84a", hair: "#d8a040", tie: "#ffffff" };
const Man: React.FC<{ l: Look; at: V3; e?: E; p?: Ps_; h?: number; ph?: number; s?: number }> = ({ l, at, e = "smile", p = "stand", h = 1.5, ph = 0, s = 3 }) => <Toon3D look={l} expr={e} pose={p} at={at} height={h} phase={ph} seed={s} />;

// ---- the grey console: slab, round lid, two buttons, two ports
const GREY = "#c4c6d2", DARK = "#8a8c9c";
const face: D = (g) => { txt(g, "PLAYSTATION", 400, 62, 84, "#ffffff", 14); for (const x of [230, 570]) rect(g, x - 85, 118, 170, 56, "#4a4c5c", 12); };
const Con: React.FC<{ at: V3; s?: number; lid?: number; r?: V3; split?: number; old?: boolean }> = ({ at, s = 1, lid = 0, r = [0, 0, 0], split = 0, old }) => <group position={at} rotation={r} scale={s}>
  {(split ? [-1, 1] : [0]).map((k) => <group key={k} position={[k * (0.45 + split * 0.32), split * 0.05, 0]} rotation={[0, 0, -k * split * 0.32]}><Box p={[0, 0.2, 0]} s={[split ? 0.85 : 1.7, 0.4, 1.25]} c={old ? "#e8e4d4" : GREY} />
    {split > 0 && <mesh position={[-k * 0.08, 0.43, 0]} castShadow><cylinderGeometry args={[0.36, 0.36, 0.08, 24, 1, false, k > 0 ? 0 : Math.PI, Math.PI]} /><meshStandardMaterial color={DARK} /></mesh>}{split > 0 && <C k={"half" + k} px={[500, 220]} d={(g) => { txt(g, k < 0 ? "PLAY" : "STATION", 250, 115, k < 0 ? 150 : 112, "#ffffff", 20); }} at={[0, 0.2, 0.66]} w={0.8} r={0} />}</group>)}
  {!split && <><group position={[0, 0.42, -0.42]} rotation={[-lid, 0, 0]}><mesh position={[0, 0.03, 0.42]} castShadow><cylinderGeometry args={[0.44, 0.44, 0.08, 28]} /><meshStandardMaterial color={old ? "#b8b4a4" : DARK} /></mesh></group>
    {lid > 0.2 && <mesh position={[0, 0.43, 0]}><cylinderGeometry args={[0.38, 0.38, 0.03, 28]} /><meshStandardMaterial color="#5ae0ff" emissive="#2090c0" /></mesh>}
    {[-0.66, 0.66].map((x) => <mesh key={x} position={[x, 0.43, 0.3]}><cylinderGeometry args={[0.1, 0.1, 0.06, 18]} /><meshStandardMaterial color={x < 0 ? "#3ad04a" : "#ff5a5a"} /></mesh>)}
    <C k="pface" px={[800, 190]} d={face} at={[0, 0.2, 0.66]} w={1.6} r={0} /></>}</group>;

// ---- drawings
const plunger: D = (g) => { rect(g, 185, 20, 30, 290, "#c8803a", 9); g.beginPath(); g.moveTo(90, 400); g.quadraticCurveTo(95, 290, 200, 290); g.quadraticCurveTo(305, 290, 310, 400); g.closePath(); g.fillStyle = "#ff4a5a"; g.fill(); g.lineWidth = 15; g.strokeStyle = INK; g.stroke(); };
const tvGame = (k: number): D => (g) => { rect(g, 10, 10, 780, 580, "#5a3a8a", 18); g.save(); g.beginPath(); g.rect(55, 55, 690, 490); g.clip(); g.fillStyle = "#5ac8ff"; g.fillRect(55, 55, 690, 490); g.fillStyle = "#5ad04a"; g.fillRect(55, 420, 690, 125); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? "#ffd23a" : "#ff8a3a"; g.fillRect(((i * 150 - k * 12) % 900 + 900) % 900 + 15, 300 - (i % 3) * 60, 90, 90); } g.beginPath(); g.arc(230, 370 - Math.abs(Math.sin(k * 0.5)) * 90, 46, 0, 7); g.fillStyle = "#ff4a5a"; g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke(); g.restore(); };
const cart: D = (g) => { rect(g, 20, 20, 360, 360, "#9a8ae0", 16); rect(g, 60, 60, 280, 190, "#ffffff", 8); txt(g, "NINTENDO", 200, 125, 41, "#e8323a", 0); txt(g, "GAME", 200, 195, 66, "#e8323a", 0); for (let i = 0; i < 6; i++) { g.fillStyle = INK; g.fillRect(70 + i * 46, 290, 20, 60); } };
const curtain: D = (g) => { g.fillStyle = "#ff4a7a"; g.fillRect(0, 0, 1200, 900); for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? "#ff6a94" : "#e8386a"; g.fillRect(i * 100, 0, 56, 900); } g.fillStyle = "#ffd23a"; for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(75 + i * 150, 0, 78, 0, 7); g.fill(); } };
const globe = (k: number): D => (g) => { g.save(); g.beginPath(); g.arc(300, 300, 280, 0, 7); g.clip(); g.fillStyle = "#3aa8ff"; g.fillRect(0, 0, 600, 600); g.fillStyle = "#4ad05a"; for (const [x, y, a, b] of [[80, 180, 120, 90], [190, 400, 80, 130], [420, 200, 130, 110], [500, 420, 90, 70], [680, 180, 120, 90], [790, 400, 80, 130]]) { g.beginPath(); g.ellipse(x - k * 9, y, a, b, 0.3, 0, 7); g.fill(); } g.restore(); g.lineWidth = 22; g.strokeStyle = INK; g.beginPath(); g.arc(300, 300, 280, 0, 7); g.stroke(); for (const s of [-1, 1]) { g.beginPath(); g.ellipse(300 + s * 85, 260, 52, 70, 0, 0, 7); g.fillStyle = "#ffffff"; g.fill(); g.lineWidth = 13; g.stroke(); g.beginPath(); g.arc(300 + s * 80, 270, 22, 0, 7); g.fillStyle = INK; g.fill(); } g.beginPath(); g.ellipse(300, 410, 46, 58, 0, 0, 7); g.fillStyle = "#8a2030"; g.fill(); g.stroke(); };
const alarm: D = (g) => { for (const s of [-1, 1]) { g.beginPath(); g.arc(300 + s * 150, 110, 80, 0, 7); g.fillStyle = "#ffd23a"; g.fill(); g.lineWidth = 18; g.strokeStyle = INK; g.stroke(); } g.beginPath(); g.arc(300, 330, 235, 0, 7); g.fillStyle = "#ff5a6a"; g.fill(); g.stroke(); g.beginPath(); g.arc(300, 330, 180, 0, 7); g.fillStyle = "#ffffff"; g.fill(); g.stroke(); txt(g, "9:00", 300, 335, 130, INK, 0); };
const mic: D = (g) => { rect(g, 85, 170, 30, 620, "#5a5c6c", 9); g.beginPath(); g.arc(100, 105, 88, 0, 7); g.fillStyle = "#8a8c9c"; g.fill(); g.lineWidth = 15; g.strokeStyle = INK; g.stroke(); };
const shake: D = (g) => { g.lineCap = "round"; for (const [x0, c] of [[20, "#e8323a"], [780, "#2ab84a"]] as [number, string][]) { g.beginPath(); g.moveTo(x0, 250); g.lineTo(400 + (x0 < 400 ? -110 : 110), 205); g.lineWidth = 178; g.strokeStyle = INK; g.stroke(); g.lineWidth = 148; g.strokeStyle = c; g.stroke(); } for (const s of [-1, 1]) { g.beginPath(); g.ellipse(400 + s * 48, 195, 118, 84, s * -0.15, 0, 7); g.fillStyle = "#ffd8a8"; g.fill(); g.lineWidth = 15; g.strokeStyle = INK; g.stroke(); } for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(355 + i * 34, 150); g.lineTo(340 + i * 34, 225); g.lineWidth = 12; g.stroke(); } };
const mad: D = (g) => { g.lineWidth = 20; g.strokeStyle = INK; g.beginPath(); g.ellipse(400, 420, 330, 350, 0, 0, 7); g.fillStyle = "#ff4a3a"; g.fill(); g.stroke(); g.beginPath(); g.ellipse(400, 175, 300, 150, 0, Math.PI, 0); g.fillStyle = "#141218"; g.fill(); for (const s of [-1, 1]) { g.beginPath(); g.arc(400 + s * 135, 380, 98, 0, 7); g.fillStyle = "#ffffff"; g.fill(); g.lineWidth = 20; g.stroke(); g.beginPath(); g.arc(400 + s * 115, 395, 30, 0, 7); g.fillStyle = INK; g.fill(); g.beginPath(); g.moveTo(400 + s * 250, 215); g.lineTo(400 + s * 50, 300); g.lineWidth = 36; g.lineCap = "round"; g.stroke(); } rect(g, 230, 545, 340, 135, "#ffffff", 16); g.lineWidth = 10; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(230 + i * 57, 545); g.lineTo(230 + i * 57, 680); g.stroke(); } };
const volcano: D = (g) => { g.beginPath(); g.moveTo(30, 590); g.lineTo(300, 120); g.lineTo(500, 120); g.lineTo(770, 590); g.closePath(); g.fillStyle = "#9a5ae0"; g.fill(); g.lineWidth = 18; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.moveTo(292, 135); g.lineTo(508, 135); g.lineTo(540, 330); g.lineTo(460, 250); g.lineTo(400, 400); g.lineTo(350, 250); g.lineTo(255, 310); g.closePath(); g.fillStyle = "#ff7a1a"; g.fill(); g.stroke(); };
const hammer: D = (g) => { rect(g, 180, 130, 40, 460, "#c8803a", 11); rect(g, 60, 30, 280, 140, "#8a8c9c", 14); };
const eyes: D = (g) => { for (const s of [-1, 1]) { g.beginPath(); g.moveTo(400 + s * 330, 40); g.lineTo(400 + s * 70, 170); g.lineTo(400 + s * 110, 290); g.lineTo(400 + s * 310, 270); g.closePath(); g.fillStyle = "#ffe81a"; g.fill(); g.lineWidth = 20; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(400 + s * 190, 210, 34, 0, 7); g.fillStyle = "#e8233a"; g.fill(); } };
const bolt: D = (g) => { g.beginPath(); for (const [x, y] of [[180, 10], [60, 320], [170, 310], [90, 590], [330, 230], [210, 240], [300, 10]]) g.lineTo(x, y); g.closePath(); g.fillStyle = "#ffe81a"; g.fill(); g.lineWidth = 18; g.lineJoin = "round"; g.strokeStyle = INK; g.stroke(); };
const team = (s: string, c: string, px: number): D => (g) => { rect(g, 10, 10, 480, 200, c, 16); txt(g, s, 250, 115, px, "#ffffff", 0); };

// hook: the console is already split in two between the two bosses
const Hook: React.FC<{ t: number }> = ({ t }) => { const u = t - HIT, sp = 0.62 + rise(u, 5) * 0.5; return <><Back k="rh" d={rays("#8a4af8", "#a86aff")} z={-3.5} /><Ground c="#ff9a3a" /><Box p={[0, 0.3, -0.3]} s={[2.0, 0.6, 1.0]} c="#ffd23a" />
  <Con at={[0, 1.55, 0.3]} s={0.78} split={sp} /><C k="bolt" px={[400, 600]} d={bolt} at={[0, 1.9, 0.5]} w={0.6 + (u >= 0 && u < 10 ? 0.25 : 0)} r={0.05} />{u >= 0 && u < 9 && <C k="st" px={[500, 500]} d={star("#ff3a4a", "#ffe81a")} at={[0, 1.7, 0.4]} w={0.7 + rise(u, 6) * 1.1} r={u * 0.05} />}
  <Man l={SON} at={[-0.66, 0, 0.75]} e="shock" p="armsUp" h={1.45} /><Man l={NIN} at={[0.68 + Math.max(0, u) * 0.004, 0, 0.75]} e="smug" p="walk" h={1.4} ph={t * 0.04} s={5} /></>; };
const HOOKCAM = cam([0.1, 1.5, 5.6], [0, 1.3, 0], 0.03, 0.004);
const BEATS: Beat[] = [
  [0, "#8a4af8", HOOKCAM, (t) => <Hook t={t} />],
  // the treasure in the museum
  [W("only"), "#3ac8b0", cam([-0.3, 1.5, 4.8], [0, 1.2, 0], -0.04, 0.01), (t) => <><Back k="rm" d={rays("#2ac0a8", "#4ad8c0")} r={t * 0.02} /><Ground c="#ffe0a0" /><Box p={[0, 0.4, 0]} s={[1.3, 0.8, 1.1]} c="#ff5a8a" /><Con at={[0, 0.85 + Math.sin(t * 0.2) * 0.04, 0]} s={1.05} lid={rise(t, 12) * 0.9} r={[0.12, 0, 0]} /><C k="sn" px={[300, 300]} d={sun} at={[0, 2.35, -1.8]} w={1.5} /></>],
  // the stab: a plunger
  [W("nintendo"), "#ffd24a", cam([0.3, 1.35, 4.6], [0, 1.1, 0], 0.05), (t) => <><Room wall="#ffc83a" floor="#5ab8f8" /><Man l={SON} at={[-0.5, 0, 0]} e={t > 12 ? "shock" : "happy"} p={t > 12 ? "armsUp" : "hold"} h={1.7} /><Man l={NIN} at={[0.62, 0, 0.15]} e="grin" p="point" h={1.6} s={5} /><C k="plg" px={[400, 420]} d={plunger} at={[0.5 - rise(t - 8, 5) * 0.48, 0.85, 0.35]} w={0.55} r={-1.45} /></>],
  [W("back"), "#ff5a6a", cam([0, 1.4, 4.0], [0, 1.35, 0], -0.06, 0.016), (t) => <><Back k="rb" d={rays("#ff5a6a", "#ff7a88")} r={t * 0.03} /><Man l={SON} at={[0, -0.2, 0]} e="shock" p="armsUp" h={2.1} /><C k="plg" px={[400, 420]} d={plunger} at={[0.62, 0.95, 0.3]} w={0.75} r={-1.3 + Math.sin(t * 1.4) * 0.12} /></>],
  // the one you played
  [W("long"), "#ff9ad0", cam([-0.3, 1.4, 4.8], [0, 1.2, 0], 0.04), (t) => <><Room wall="#ffa8d8" floor="#ffd88a" /><C k={"tg" + (t % 30)} px={[800, 600]} d={tvGame(t % 30)} at={[0.42, 1.55, -0.7]} w={1.5} r={0.02} /><Box p={[0.42, 0.4, -0.7]} s={[1.5, 0.8, 0.6]} c="#8a5af0" /><Con at={[0.42, 0.1, 0.25]} s={0.6} /><You at={[-0.62, 0, 0.5]} e="grin" p="hold" h={1.5} /></>],
  // the first PlayStation, in the lab
  [W("there"), "#7ae0a0", cam([0.3, 1.5, 4.8], [0, 1.15, 0], -0.05), (t) => <><Room wall="#6ad89a" floor="#c8f0a0" /><Box p={[0, 0.35, 0]} s={[2.0, 0.7, 1.1]} c="#ff9a3a" /><Con at={[0, 0.72, 0]} s={1.0} old /><C k="yr" px={[800, 250]} d={plate("YEAR: 1991", "#e8323a", 124)} at={[0, 2.25, -0.4]} w={1.6 * pop(t, 0.3)} r={-0.03} />{[-1, 1].map((s) => <Ball key={s} p={[s * 0.95, 1.6 + Math.sin(t * 0.2 + s) * 0.1, -0.8]} r={0.16} c={s < 0 ? "#ffd23a" : "#ff5a8a"} />)}</>],
  // it ate Nintendo cartridges
  [W("nintendo", 2), "#4a9aff", cam([-0.2, 1.7, 4.4], [0, 1.2, 0], 0.05, 0.012), (t) => <><Back k="rc" d={rays("#3a8af0", "#5aa8ff")} r={-t * 0.02} /><Con at={[0, 0.45, 0]} s={1.02} old /><C k="cart" px={[400, 400]} d={cart} at={[0, 2.25 - rise(t, 16) * 0.85, -0.15]} w={0.95} r={0} />{t > 14 && t < 26 && <C k="st" px={[500, 500]} d={star("#ffd23a", "#ff8a3a")} at={[0, 1.05, -0.25]} w={1.9} r={t * 0.05} />}</>],
  // walking on stage
  [W("sony", 2), "#ff4a7a", cam([0.3, 1.3, 5.0], [0, 1.25, 0], -0.04), (t) => <><Back k="cur" d={curtain} px={[1200, 900]} w={11} y={2.6} z={-2} /><Box p={[0, -0.1, 3]} s={[30, 0.4, 11]} c="#ffb04a" /><Man l={SON} at={[-0.55 + rise(t, 26) * 0.55, 0.1, 0]} e="happy" p="walk" h={1.65} ph={t * 0.05} /><C k="mic" px={[200, 800]} d={mic} at={[0.72, 0.75, 0.3]} w={0.34} r={0} /></>],
  // ta-da
  [W("showed"), "#5a4af0", cam([-0.3, 1.5, 5.4], [0, 1.4, 0], 0.05, 0.01), (t) => <><Back k="crowd" d={crowd} px={[1200, 500]} w={14} y={3.0} /><Ground c="#ff8a4a" flat /><Man l={SON} at={[0, 0, 0]} e="grin" p="armsUp" h={1.5} /><Con at={[0, 1.65 + rise(t, 6) * 0.1, 0.1]} s={0.85} /><C k="wp" px={[1000, 200]} d={(g) => { rect(g, 10, 10, 980, 180, "#ffd23a", 14); txt(g, "WORLD PREMEIRE", 500, 105, 86, INK, 0); }} at={[0, 2.75, -0.6]} w={2.0} r={0.02} /></>],
  [W("whole"), "#1ab0e8", cam([0.2, 1.5, 4.8], [0, 1.4, 0], -0.05, 0.012), (t) => <><Back k="rw" d={rays("#ffc21e", "#ffd85a")} r={t * 0.02} /><C k={"gl" + (t % 40)} px={[600, 600]} d={globe(t % 40)} at={[0, 1.45, 0]} w={1.95 * pop(t, 0.15)} r={Math.sin(t * 0.2) * 0.06} /></>],
  // next morning
  [W("very"), "#ffb04a", cam([-0.2, 1.4, 4.8], [0, 1.35, 0], 0.03), (t) => <><Ground c="#5ad06a" /><C k="sun2" px={[300, 300]} d={sun} at={[-0.8, 1.0 + rise(t, 24) * 1.7, -5]} w={2.2} /><C k="alm" px={[600, 600]} d={alarm} at={[0.1 + Math.sin(t * 2.4) * 0.04, 1.6, 0]} w={1.55} r={Math.sin(t * 2.1) * 0.08} /></>],
  // Nintendo walks out
  [W("nintendo", 3), "#ff7ab0", cam([0.3, 1.2, 5.0], [0, 1.25, 0], -0.05), (t) => <><Back k="cur" d={curtain} px={[1200, 900]} w={11} y={2.6} z={-2} /><Box p={[0, -0.1, 3]} s={[30, 0.4, 11]} c="#ffe08a" /><Man l={NIN} at={[0.55 - rise(t, 26) * 0.55, 0.1, 0]} e="smug" p="walk" h={1.65} ph={t * 0.05} s={5} /><C k="mic" px={[200, 800]} d={mic} at={[-0.72, 0.75, 0.3]} w={0.34} r={0} /></>],
  // Sony waits in the front row
  [W("show"), "#8ad8ff", cam([-0.2, 1.4, 4.6], [0, 1.2, 0], 0.04, 0.012), (t) => <><Back k="crowd" d={crowd} px={[1200, 500]} w={14} y={2.6} /><Man l={FANS[0]} at={[-0.72, 0.1, -0.5]} e="smile" h={1.4} s={7} /><Man l={FANS[2]} at={[0.74, 0.1, -0.5]} e="smile" h={1.4} s={8} /><Man l={SON} at={[0, 0, 0.2]} e={t > 9 ? "nervous" : "happy"} p="hold" h={1.75} /><Box p={[0, 0.1, 0.9]} s={[4, 0.6, 0.3]} c="#e8323a" /></>],
  // the handshake
  [W("and", 2), "#ffe04a", cam([0.2, 1.4, 4.4], [0, 1.4, 0], -0.05, 0.014), (t) => <><Back k="rs" d={rays("#ffd21e", "#ffe66a")} r={t * 0.03} /><C k="shk" px={[800, 400]} d={shake} at={[0, 1.35 + Math.sin(t * 0.8) * 0.07, 0]} w={2.2} r={0} /><C k="np" px={[800, 250]} d={plate("NEW PRATNER!", "#8a4af8", 84)} at={[0, 2.25, 0.1]} w={1.4 * pop(t - 4, 0.3)} r={-0.04} /></>],
  [W("instead"), "#2ad0c0", cam([-0.3, 1.4, 4.9], [0, 1.25, 0], 0.05), (t) => <><Back k="cur" d={curtain} px={[1200, 900]} w={11} y={2.6} z={-2} /><Box p={[0, -0.1, 3]} s={[30, 0.4, 11]} c="#3ad0c0" /><Man l={NIN} at={[-0.45, 0.1, 0]} e="laugh" p="cheer" h={1.6} s={5} /><Man l={RIV} at={[0.45, 0.1, 0]} e="grin" p="cheer" h={1.6} s={6} /><Bits f={t} at={[0, 1.8, 0.2]} n={22} cs={["#ffd23a", "#ff5a8a", "#5ae0ff"]} /></>],
  // everybody stares
  [W("in", 2), "#ff8a4a", cam([0.3, 1.6, 5.4], [0, 1.2, 0], -0.04), (t) => <><Back k="ro" d={rays("#ff8a3a", "#ffa85a")} r={-t * 0.015} /><Ground c="#ffd23a" />{[...FANS, FANS[1], FANS[0], FANS[2]].map((l, i) => <Man key={i} l={l} at={[((i % 3) - 1) * 0.85 + (i > 2 ? 0.3 : 0), i > 2 ? 0.6 : 0.3, i > 2 ? -1.3 : -0.6]} e={i % 2 ? "laugh" : "shock"} p="point" h={1.3} s={i + 4} />)}<Man l={SON} at={[0, 0, 0.9]} e="sad" p="stand" h={1.25} /></>],
  // the boss
  [W("sony's", 2), "#3aa0ff", cam([-0.2, 1.4, 4.4], [0, 1.35, 0], 0.05, 0.016), (t) => <><Room wall="#5ab8ff" floor="#ff9a6a" /><Man l={SON} at={[Math.sin(t * 1.6) * 0.03, 0, 0]} e="angry" p="fistUp" h={2.0} />{[-1, 1].map((s) => <C key={s} k="puff" px={[320, 220]} d={puff} at={[s * (0.5 + (t % 12) * 0.03), 1.75 + (t % 12) * 0.02, 0.2]} w={0.35} r={0} />)}</>],
  [W("furious"), "#ffa01e", cam([0.1, 1.5, 4.8], [0, 1.45, 0], -0.05, 0.014), (t) => <><Back k="rf" d={rays("#ffb01e", "#ffcc4a")} r={t * 0.03} /><C k="vol" px={[800, 600]} d={volcano} at={[0, 0.75, 0]} w={2.3} r={0} /><C k="mad" px={[800, 800]} d={mad} at={[Math.sin(t * 2.2) * 0.04, 1.2 + rise(t, 7) * 0.95, -0.2]} w={1.35} r={Math.sin(t * 1.9) * 0.05} />{[0, 1, 2, 3, 4, 5].map((i) => <Ball key={i} p={[(i - 2.5) * 0.1 * Math.min(t, 11), 1.6 + t * 0.12 - t * t * 0.0045, 0.3]} r={0.09} c={i % 2 ? "#ff5a1a" : "#ffe81a"} glow="#c04000" />)}</>],
  // building it
  [W("so"), "#4ad0b8", cam([0.3, 1.4, 4.8], [0, 1.1, 0], 0.04), (t) => { const s = Math.abs(Math.sin(t * 0.45)); return <><Room wall="#5ae0c8" floor="#e8a05a" /><Box p={[0.2, 0.35, 0]} s={[1.9, 0.7, 1]} c="#c8803a" /><Con at={[0.3, 0.72, 0]} s={0.85} /><Man l={SON} at={[-0.58, 0, 0.5]} e="angry" p="point" h={1.6} /><C k="ham" px={[400, 600]} d={hammer} at={[0.15, 1.45 + s * 0.35, 0.4]} w={0.55} r={0.5 + s * 0.6} />{s < 0.3 && <C k="st" px={[500, 500]} d={star("#ffd23a", "#ff8a3a")} at={[0.3, 1.15, 0.5]} w={0.7} r={0} />}<C k="coinTQ" px={[200, 200]} d={coinT} at={[-0.25, 0.16, 0.95]} w={0.24} /></>; }],
  [W("own"), "#6a5aff", cam([-0.2, 1.4, 4.4], [0, 1.25, 0], -0.05, 0.016), (t) => <><Back k="rz" d={rays("#5a5aff", "#7a80ff")} r={t * 0.03} /><Con at={[0, 0.75, 0]} s={1.0 * pop(t, 0.2)} r={[0.15, Math.sin(t * 0.2) * 0.2, 0]} /><C k="bolt" px={[400, 600]} d={bolt} at={[-0.8, 2.0, -0.2]} w={0.6} r={0.2} /><C k="bolt" px={[400, 600]} d={bolt} at={[0.8, 2.0, -0.2]} w={0.6} r={-0.25} /></>],
  // sold out
  [W("and", 3), "#ff8ab8", cam([0.3, 1.5, 5.2], [0, 1.3, 0], 0.04), (t) => <><Back k="city" d={city} px={[1200, 900]} w={13} y={2.8} z={-5} /><Ground c="#8ad0f8" /><Box p={[0, 1.2, -0.8]} s={[2.3, 2.4, 0.8]} c="#ffd23a" /><C k="so" px={[800, 250]} d={plate("SOLD OTU", "#e8323a", 122)} at={[0, 2.2, -0.3]} w={1.8} r={0.02} />{[0, 1, 2].map((i) => <Man key={i} l={FANS[i]} at={[(i - 1) * 0.72, Math.abs(Math.sin(t * 0.4 + i)) * 0.12, 0.4]} e="shock" p="armsUp" h={1.3} s={i + 4} />)}</>],
  // a mountain of consoles
  [W("hundred"), "#3ac0ff", cam([-0.3, 1.5, 5.6], [0, 1.5, 0], -0.05, 0.01), (t) => <><Back k="rv" d={rays("#2ab0f8", "#5ac8ff")} r={-t * 0.02} /><Ground c="#5ad06a" />{[4, 3, 2, 1].flatMap((n, y) => Array.from({ length: n }, (_, i) => <Con key={y + "_" + i} at={[(i - (n - 1) / 2) * 0.72, y * 0.34 + (1 - rise(t - y * 2, 5)) * 3, -0.2]} s={0.4} />))}<Man l={SON} at={[0, 1.4, -0.1]} e="laugh" p="cheer" h={0.95} /><C k="100" px={[800, 250]} d={plate("100,000,000+", "#e8323a", 100)} at={[0, 2.75, 0]} w={2.0 * pop(t - 6, 0.25)} r={-0.02} /></>],
  // the monster
  [W("nintendo", 4), "#ff6a4a", cam([0.3, 1.2, 5.2], [0, 1.5, 0], 0.05), (t) => <><Back k="rx" d={rays("#ff7a3a", "#ff9a5a")} r={t * 0.015} /><Ground c="#ffd24a" /><Con at={[0, 1.0 + rise(t, 12) * 0.3, -0.8]} s={1.55} r={[0.25, 0, 0]} /><C k="eyes" px={[800, 330]} d={eyes} at={[0, 2.45 + rise(t, 12) * 0.05, 0.2]} w={1.7} r={0} /><Man l={NIN} at={[0, 0, 0.8]} e="nervous" p="hold" h={1.05} s={5} /></>],
  [W("worst"), "#b05af8", cam([-0.3, 1.2, 5.0], [0, 1.25, 0], -0.08, 0.012), (t) => <><Back k="city" d={city} px={[1200, 900]} w={13} y={2.8} z={-5} /><Ground c="#ff9a5a" /><Con at={[0.3, 0.45 + Math.abs(Math.sin(t * 0.6)) * 0.3, -0.2]} s={0.78} r={[0, 0, Math.sin(t * 0.6) * 0.12]} /><C k="eyes" px={[800, 330]} d={eyes} at={[0.3, 1.25 + Math.abs(Math.sin(t * 0.6)) * 0.3, 0.3]} w={1.1} r={0} /><Man l={NIN} at={[-0.52, 0, 0.4]} e="shock" p="armsUp" h={1.3} ph={t * 0.08} s={5} /></>],
  // pick a side
  [W("so", 2), "#ffc83a", cam([0.2, 1.5, 5.2], [0, 1.3, 0], 0.03), (t) => <><Back k="ry" d={rays("#ffc21e", "#ffd85a")} r={t * 0.012} /><Ground c="#5ab8f8" /><Man l={NIN} at={[-0.68 + Math.sin(t * 0.4) * 0.05, 0, 0.2]} e="angry" p="fistUp" h={1.45} s={5} /><Man l={SON} at={[0.68 + Math.sin(t * 0.4) * 0.05, 0, 0.2]} e="angry" p="fistUp" h={1.45} /><Q at={[0, 0, 0.5]} e="grin" p="shrug" h={1.35} /><C k="tn" px={[500, 220]} d={team("NINTENDO", "#e8323a", 78)} at={[-0.47, 2.15, 0]} w={0.86} r={-0.05} /><C k="ts" px={[500, 220]} d={team("SONY", "#2f6fe0", 110)} at={[0.47, 2.15, 0]} w={0.86} r={0.05} /></>],
  [LOOP, "#8a4af8", HOOKCAM, () => <Hook t={0} />],
];
export const CUTS = BEATS.map((b) => b[0]).slice(1);
const HITS = [HIT, W("nintendo") + 13, W("back"), W("furious"), W("hundred"), W("nintendo", 4)];
const L = (at: number, until: number, title: string, color: string): Label => ({ at, until, title, color });
const LABELS: Label[] = [
  L(W("long"), W("there"), "REMEMBER THIS?", "#8a4af8"), L(W("nintendo", 2), W("sony", 2), "WAIT, WHAT?!", "#e8323a"), L(W("sony", 2), W("showed"), "SONY'S BIG DAY", "#2f6fe0"), L(W("whole"), W("very"), "EVERYONE SAW IT", "#e8323a"), L(W("very"), W("nintendo", 3), "NEXT MORNING", "#2f6fe0"),
  L(W("nintendo", 3), W("show"), "UH OH", "#101a3a"), L(W("show"), W("and", 2), "SONY IS WATCHING", "#e8323a"), L(W("instead"), W("in", 2), "SONY'S RIVAL", "#2a8a3a"), L(W("in", 2), W("sony's", 2), "SO EMBARRASSING", "#8a4af8"), L(W("so"), W("own"), "REVENGE TIME", "#e8323a"), L(W("own"), W("and", 3), "MADE BY SONY", "#2f6fe0"),
  L(W("nintendo", 4), W("worst"), "OOPS", "#101a3a"), L(W("worst"), W("so", 2), "RUN!", "#e8323a"),
];
export const Ps: React.FC = () => {
  const f = useCurrentFrame();
  let i = BEATS.length - 1; while (i > 0 && f < BEATS[i][0]) i--;
  const [from, bg, camOf, draw] = BEATS[i], end = i === BEATS.length - 1, d = (BEATS[i + 1]?.[0] ?? T) - from, t = f - from, c = camOf(end ? t - d : t, d);
  return (
    <AbsoluteFill>
      <Scene3D cam={c} hits={HITS} bg={bg} sun={[14, 30, 24]} exposure={1.05 + (end ? 0 : i) * 0.0001}>
        <Ink focus={dist(c)} blur={2.5} glow={0.15} /><ambientLight intensity={0.8} />
        <React.Fragment key={i}>{draw(t, d)}</React.Fragment>
      </Scene3D>
      {!getInputProps().clean && <Overlay words={words} labels={LABELS} hook={["WHAT IF", "NINTENDO MADE", "PLAYSTATION?!"]} hookUntil={W("long")} series={21} captionTop={1180}
        cta={{ at: W("nintendo", 4), until: W("so", 2), text: "TEAM NINTENDO OR TEAM SONY? 👇" }} highlight={["PLAYSTATION", "NINTENDO", "SONY", "STABBED", "BACK", "RIVAL", "FURIOUS", "MILLION", "WORST", "ENEMY", "MORNING", "SIDE"]} />}
      {!getInputProps().silent && <Audio src={staticFile("ps/mix.wav")} />}
    </AbsoluteFill>
  );
};
