// Myth #23 "What if Roblox deleted the free money it used to give you?" Blocky avatars from the oof hit, six movie camera moves, no spelling mistakes (test).
// Facts: 10 Tix login bonus, announced 15 Mar 2016, gone 14 Apr 2016 (progameguides, Wikipedia Roblox); Tix Wings back 6 Dec 2026 for 17,500 Robux (devforum 5020661). Tix the currency is NOT back. All drawings our own.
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
import { Obby, Blocky, BlockLook } from "../roblox/world";
import { rays, star, coinT, C, Back, Ground, Room, Bits, pop, rise, Q, cam, dist, D, Beat } from "../cat/Cat";
import raw from "../../../public/tix/voice.json";

const words = raw as Word[];
export const TIX_FRAMES = Math.ceil((words[words.length - 1].e + 0.3) * 30);
const T = TIX_FRAMES, LOOP = T - 22;
const W = (w: string, n = 1) => { let k = 0; for (const x of words) if (x.w.replace(/[^\w']/g, "").toLowerCase() === w && ++k === n) return Math.round(x.s * 30); throw new Error("word not in voice: " + w + " #" + n); };
const HIT = W("deleted");

// ---- who
const HERO: BlockLook = { skin: "#f5cd30", shirt: "#2f7de0", pants: "#36b856", hair: "#3a2a1a" };
const CROWD: BlockLook[] = [{ skin: "#f5cd30", shirt: "#e8423a", pants: "#2a2e3a" }, { skin: "#c88a5a", shirt: "#a05ad8", pants: "#2f7de0", hair: "#141218" }, { skin: "#f6d2b0", shirt: "#36b856", pants: "#5a3a22", hair: "#f2c230" }, { skin: "#8a5a3a", shirt: "#f08a2c", pants: "#2a2e3a", hair: "#141218" }, { skin: "#f5cd30", shirt: "#ffffff", pants: "#e8423a" }];
const BOSS: Look = { shirt: "#e8323a", hair: "#2a1a18", tie: "#ffffff" }, MOM: Look = { shirt: "#c84ab0", hair: "#5a2a18" }, KID: Look = { shirt: "#f08a2c", hair: "#141218" };
type AvP = Omit<React.ComponentProps<typeof Blocky>, "L"> & { L?: BlockLook };
const Av: React.FC<AvP> = ({ L = HERO, ...p }) => <Blocky L={L} {...p} />;

// ---- drawings
const ticket: D = (g) => { g.beginPath(); g.moveTo(20, 20); g.lineTo(780, 20); g.lineTo(780, 150); g.arc(780, 220, 70, -Math.PI / 2, Math.PI / 2, true); g.lineTo(780, 420); g.lineTo(20, 420); g.lineTo(20, 290); g.arc(20, 220, 70, Math.PI / 2, -Math.PI / 2, true); g.closePath(); g.fillStyle = "#ffc81a"; g.fill(); g.lineWidth = 22; g.lineJoin = "round"; g.strokeStyle = INK; g.stroke();
  g.setLineDash([26, 18]); g.lineWidth = 10; g.strokeStyle = "#c8820a"; g.strokeRect(118, 62, 564, 316); g.setLineDash([]); g.fillStyle = "#ffe88a"; g.fillRect(126, 70, 548, 60); txt(g, "TIX", 400, 236, 230, "#ffffff", 30, "#a85a08"); };
const robux: D = (g) => { for (const [r, c] of [[190, "#1f8a3a"], [150, "#3ad05a"]] as [number, string][]) { g.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; g.lineTo(200 + Math.cos(a) * r, 200 + Math.sin(a) * r); } g.closePath(); g.fillStyle = c; g.fill(); g.lineWidth = 14; g.lineJoin = "round"; g.strokeStyle = INK; g.stroke(); } txt(g, "R$", 200, 208, 130, "#ffffff", 16); };
const hand: D = (g) => { rect(g, 210, 0, 280, 330, "#e8323a", 20); rect(g, 180, 300, 340, 80, "#ffffff", 20); g.fillStyle = "#ffffff"; g.strokeStyle = INK; g.lineWidth = 20; g.lineJoin = "round";
  g.beginPath(); g.moveTo(200, 380); g.quadraticCurveTo(120, 520, 190, 620); g.lineTo(510, 620); g.quadraticCurveTo(580, 520, 500, 380); g.closePath(); g.fill(); g.stroke(); for (const x of [215, 305, 395, 485]) { g.beginPath(); g.ellipse(x, 660, 46, 100, 0, 0, 7); g.fill(); g.stroke(); } g.beginPath(); g.ellipse(130, 560, 48, 110, 0.5, 0, 7); g.fill(); g.stroke(); };
const strip: D = (g) => { rect(g, 6, 6, 88, 588, "#ffc81a", 10); g.fillStyle = "#ffffff"; g.fillRect(30, 180, 40, 90); g.fillRect(30, 340, 40, 60); };
const btn = (s: string, c: string, c2: string, down: number): D => (g) => { g.beginPath(); g.ellipse(400, 290, 380, 130, 0, 0, 7); g.fillStyle = c2; g.fill(); g.lineWidth = 20; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.ellipse(400, 170 + down * 80, 360, 130, 0, 0, 7); g.fillStyle = c; g.fill(); g.stroke(); txt(g, s, 400, 178 + down * 80, 130, "#ffffff", 20); };
export const cal = (s: string, c: string): D => (g) => { rect(g, 16, 60, 668, 520, "#ffffff", 22); rect(g, 16, 60, 668, 130, c, 22); for (const x of [180, 520]) rect(g, x - 20, 10, 40, 110, "#5a5c6c", 12); txt(g, s, 350, 400, 230, INK, 0); };
const card: D = (g) => { rect(g, 14, 14, 572, 352, "#2f6fe0", 20); g.fillStyle = "#14204a"; g.fillRect(24, 70, 552, 62); rect(g, 60, 180, 90, 70, "#ffd23a", 10); txt(g, "CARD", 400, 260, 90, "#ffffff", 0); };
export const cross: D = (g) => { g.lineCap = "round"; for (const [w, c] of [[96, INK], [66, "#ff2a3a"]] as [number, string][]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(60, 60); g.lineTo(340, 340); g.moveTo(340, 60); g.lineTo(60, 340); g.stroke(); } };
export const sign = (s: string, c: string, px: number): D => (g) => { rect(g, 14, 14, 872, 272, c, 22); txt(g, s, 450, 158, px, "#ffffff", 20); };
const qm = (c: string): D => (g) => txt(g, "?", 150, 160, 280, c, 30);
const wing: D = (g) => { for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { g.save(); g.translate(700 + s * 60, 520); g.scale(s, 1); g.rotate(-1.15 + i * 0.27); const L = 590 - Math.abs(i - 1.5) * 48; g.beginPath(); g.moveTo(0, -46); g.lineTo(L, -62); g.lineTo(L, -24); g.arc(L, 0, 24, -Math.PI / 2, Math.PI / 2, true); g.lineTo(L, 62); g.lineTo(0, 46); g.closePath(); g.fillStyle = i % 2 ? "#ffc81a" : "#ffdf5a"; g.fill(); g.lineWidth = 14; g.lineJoin = "round"; g.strokeStyle = INK; g.stroke(); g.fillStyle = "#c8820a"; g.fillRect(L - 130, -30, 12, 60); g.restore(); } };
const awning: D = (g) => { for (let i = 0; i < 10; i++) { g.fillStyle = i % 2 ? "#ffffff" : "#e8323a"; g.beginPath(); g.rect(i * 100, 0, 100, 130); g.arc(i * 100 + 50, 130, 50, 0, Math.PI); g.fill(); } g.lineWidth = 14; g.strokeStyle = INK; g.strokeRect(7, 7, 986, 124); };
const tag: D = (g) => { g.beginPath(); g.moveTo(130, 20); g.lineTo(985, 20); g.lineTo(985, 480); g.lineTo(130, 480); g.lineTo(20, 250); g.closePath(); g.fillStyle = "#3ad05a"; g.fill(); g.lineWidth = 26; g.lineJoin = "round"; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(110, 250, 30, 0, 7); g.fillStyle = "#ffffff"; g.fill(); g.lineWidth = 14; g.stroke(); txt(g, "17,500", 570, 190, 220, "#ffffff", 34); txt(g, "ROBUX", 570, 380, 140, "#ffe81a", 26); };
const hat = (c: string): D => (g) => { rect(g, 90, 20, 220, 190, c, 18); rect(g, 90, 150, 220, 44, "#ffffff", 14); rect(g, 20, 200, 360, 44, c, 18); };

// ---- set pieces
const Tk: React.FC<{ at: V3; w?: number; r?: number }> = ({ at, w = 1, r = 0 }) => <C k="tixT" px={[800, 440]} d={ticket} at={at} w={w} r={r} />;
const Rb: React.FC<{ at: V3; w?: number; r?: number }> = ({ at, w = 0.6, r = 0 }) => <C k="rbx" px={[400, 400]} d={robux} at={at} w={w} r={r} />;
/** tickets raining (dir -1) or flying away (dir 1) */
const Rain: React.FC<{ t: number; dir?: number; n?: number; w?: number; z?: number }> = ({ t, dir = -1, n = 16, w = 0.55, z = -0.8 }) => <>{Array.from({ length: n }, (_, i) => { const u = ((t * 0.02 + i * 0.137) % 1), y = dir < 0 ? 5 - u * 5.4 : -0.3 + u * 5.6; return <Tk key={i} at={[((i * 37) % 60) / 10 - 3, y, z - (i % 4) * 0.7]} w={w} r={Math.sin(t * 0.12 + i) * 0.5} />; })}</>;
const Shop: React.FC = () => <><Room wall="#7a5af0" floor="#ffb03a" bare /><Box p={[0, 0.45, -1.0]} s={[5.2, 0.9, 0.7]} c="#ff7a4a" /><Box p={[0, 0.95, -1.0]} s={[5.4, 0.12, 0.85]} c="#fff4e0" /><C k="awn" px={[1000, 190]} d={awning} at={[0, 3.75, -1.4]} w={5.6} r={0} />
  <Box p={[-1.75, 2.2, -2.6]} s={[1.5, 0.08, 0.5]} c="#fff4e0" /><Box p={[1.75, 2.2, -2.6]} s={[1.5, 0.08, 0.5]} c="#fff4e0" />{[[-2.1, "#e8323a"], [-1.4, "#2f6fe0"], [1.4, "#2ab84a"], [2.1, "#a05ad8"]].map(([x, c]) => <C key={x} k={"hat" + c} px={[400, 260]} d={hat(c as string)} at={[x as number, 2.43, -2.45]} w={0.6} r={0} />)}
  <C k="coin" px={[200, 200]} d={coinT} at={[1.76, 2.36, -2.4]} w={0.2} /></>;

// the hook: the avatar holds up a giant ticket, a giant hand rips it away on "deleted"
const Hook: React.FC<{ t: number }> = ({ t }) => { const u = t - HIT, up = u < 0 ? 0 : u * u * 0.0042, near = Math.max(0, 1 - t / HIT); return <><Obby t={0} sign="START" />
  <Tk at={[0, 2.95 + up, 0.35]} w={2.9} r={u < 0 ? 0 : Math.sin(u) * 0.06} /><C k="hand" px={[700, 780]} d={hand} at={[0.2, 4.15 + near * 0.9 + up, 0.5]} w={1.7} r={0.06} />
  <Av at={[0, u > 0 ? Math.max(0, Math.min(0.5, u * 0.09) - Math.max(0, u - 9) * 0.07) : 0, 0]} pose="cheer" ph={0} mood={u < 0 ? "smile" : "shock"} s={1.08} />
  {u >= 0 && u < 8 && <C k="st" px={[500, 500]} d={star("#ff3a4a", "#ffe81a")} at={[0, 3.0, 0.2]} w={3.4 * pop(u, 0.4)} r={u} />}</>; };
const HOOKCAM = cam([0.25, 1.75, 6.6], [0, 2.05, 0], 0.03, 0.002, 48);

const SK = "#4ab4ff";
const BEATS: Beat[] = [
  [0, SK, HOOKCAM, (t) => <Hook t={t} />],
  // the ticket goes into a giant shredder
  [W("used"), "#ff5a7a", tiltUp([0.2, 1.4, 6.2], [0, 1.0, 0], [0, 3.1, 0], 50), (t) => { const y = Math.max(3.7, 5.2 - t * 0.09); return <><Back k="r1" d={rays("#ff5a7a", "#ff7a94")} y={3} /><Ground c="#ffb03a" flat /><Tk at={[0, y + 0.55, -0.35]} w={2.3} /><Box p={[0, 3.55, 0]} s={[3.3, 0.85, 1.0]} c="#3a3c5a" /><Box p={[0, 3.99, 0.1]} s={[2.7, 0.08, 0.5]} c="#101828" /><C k="del" px={[900, 300]} d={sign("DELETE", "#e8323a", 190)} at={[0, 3.55, 0.56]} w={2.1} r={0} /><Box p={[-1.45, 1.6, -0.2]} s={[0.2, 3.2, 0.3]} c="#5a5c7a" /><Box p={[1.45, 1.6, -0.2]} s={[0.2, 3.2, 0.3]} c="#5a5c7a" />
    {Array.from({ length: 11 }, (_, i) => { const v = (t * 0.045 + i * 0.29) % 1; return <C key={i} k="strip" px={[100, 600]} d={strip} at={[-1.15 + i * 0.23, 3.1 - v * 2.9, -0.1 + (i % 3) * 0.2]} w={0.15} r={Math.sin(t * 0.3 + i) * 0.3} />; })}<Av at={[0, 0, 0.9]} pose="cheer" ph={t * 0.4} mood="shock" s={0.8} /></>; }],
  // it really did
  [W("and"), "#5a7af0", pushIn([0.4, 1.9, 5.4], [0, 1.72, 0], 0.52, -0.05), (t) => <><Back k="r2" d={rays("#5a7af0", "#7a96ff")} /><Ground c="#8a5af0" /><Av at={[0, 0, 0]} mood="sad" ry={Math.sin(t * 0.25) * 0.12} />{[0, 1, 2].map((i) => <C key={i} k="strip" px={[100, 600]} d={strip} at={[[-1.25, 1.2, -1.0][i], 2.9 - ((t * 0.03 + i * 0.3) % 1) * 2.6, 0.5]} w={0.13} r={t * 0.08 + i} />)}</>],
  // every single player
  [W("every"), SK, craneUp([0.3, 1.6, 4.2], [0, 1.5, 0], [1.4, 5.6, 9.6], [0, 1.3, -1.5], 50), (t) => <><Obby t={t} sign="START" /><Av at={[0, 0, 1.2]} pose="cheer" ph={t * 0.4} mood="shock" />{[[-1.6, 0], [1.6, 0.1], [-3, 1.3], [3, 1.4], [-0.9, -1.8], [1.0, -1.9], [-2.7, -1.9], [2.8, -2.0], [0, -3.4]].map(([x, z], i) => <Av key={i} L={CROWD[i % 5]} at={[x, 0, z]} pose="cheer" ph={t * 0.4 + i} mood="shock" />)}{Array.from({ length: 10 }, (_, i) => <Tk key={i} at={[((i * 31) % 60) / 10 - 3, 2.5 + t * 0.075 + (i % 3) * 0.35, 1 - (i % 5)]} w={0.75} r={Math.sin(t * 0.2 + i) * 0.3} />)}</>],
  // it used to pay you: tickets rain on his walk
  [W("you", 2), "#ff9a3a", follow([-1.8, 0, 0], [1.8, 0, 0], [0.5, 1.7, 4.9]), (t, d) => <><Ground c="#5ad04a" />{[-5, -2.4, 0.4, 3.2, 6].map((x, i) => <React.Fragment key={x}><Box p={[x, 1.5, -2.7]} s={[1.9, 3 + (i % 2) * 0.8, 0.8]} c={["#8a5af0", "#ff5a7a", "#2fb4e8", "#ffd23a", "#36b856"][i]} /><Box p={[x, 1.6, -2.28]} s={[0.7, 0.8, 0.05]} c="#ffffff" /></React.Fragment>)}<Rain t={t} n={20} z={0.3} /><Av at={[-1.8 + 3.6 * t / d, 0, 0]} pose="walk" ph={t * 0.45} ry={0.5} /></>],
  // just for logging in: he lands on the LOG IN button
  [W("just"), "#36b8f0", cam([-0.3, 1.9, 6.4], [0, 0.72, 0], -0.05, 0.004), (t) => { const h = Math.max(0, 1.3 - t * 0.14), on = h === 0 ? 1 : 0, u = t - 10; return <><Back k="r3" d={rays("#36b8f0", "#5acaff")} /><Ground c="#ffd23a" /><C k={"log" + on} px={[800, 440]} d={btn("LOG IN", "#2ac84a", "#1a7a2e", on)} at={[0, 0.72, 0.5]} w={3.0} r={0} /><Av at={[0, 0.85 + h, 0.05]} pose="cheer" ph={t * 0.4} s={0.85} />{u > 0 && Array.from({ length: 12 }, (_, i) => { const a = Math.PI * (0.05 + i / 12), v = Math.min(1, u / 16) * 2.6; return <Tk key={i} at={[Math.cos(a) * v, 1.4 + Math.sin(a) * v, 0.2 - (i % 3) * 0.4]} w={0.6} r={a - 1.5} />; })}</>; }],
  // it was called Tix
  [W("it", 4), "#8a4af8", tiltUp([0.3, 0.9, 5.8], [0, 0.7, 0], [0, 3.0, 0], 52), (t) => <><Back k="r4" d={rays("#8a4af8", "#a46aff")} y={3} /><Ground c="#ff7ab0" flat /><Box p={[0, 0.45, -0.6]} s={[3.2, 0.9, 1.2]} c="#ffffff" /><Tk at={[0, 2.95, -0.4]} w={3.5} r={Math.PI / 2 + Math.sin(t * 0.1) * 0.03} /><Av at={[0, 0, 1.0]} s={0.6} pose="cheer" ph={t * 0.35} /></>],
  // save it up: the pile grows, a gate post slides past the lens
  [W("you", 4), "#2ac8a0", slide([0, 1.4, 0], [-1.7, 1.7, 5.2], [1.7, 1.7, 5.2]), (t) => <><Room wall="#2ac8a0" floor="#ff8a5a" />{Array.from({ length: Math.min(28, 4 + t) }, (_, i) => { const r = Math.floor(i / 7); return <Tk key={i} at={[-1.35 + (i % 7) * 0.45 + r * 0.1, 0.22 + r * 0.42, -0.7 + (i % 2) * 0.08]} w={0.85} r={((i * 13) % 7 - 3) * 0.06} />; })}<Av at={[0, Math.min(1.75, 0.3 + t * 0.055), -0.9]} pose="cheer" ph={t * 0.35} s={0.8} /><Box p={[0, 2, 3.0]} s={[0.42, 5, 0.3]} c="#6a3ad8" /></>],
  // buy hats
  [W("buy"), "#ff7ab0", cam([0.2, 2.2, 5.0], [0, 2.0, 0], 0.05, 0.012), (t) => <><Back k="r5" d={rays("#ff7ab0", "#ff94c2")} /><Ground c="#5a7af0" /><Av at={[0, 0, 0]} s={0.95} />{["#e8323a", "#2ab84a", "#a05ad8", "#ffd23a"].map((c, i) => t > i * 4 && <C key={c} k={"hat" + c} px={[400, 260]} d={hat(c)} at={[Math.sin(t * 0.3 + i) * 0.03, 2.2 + i * 0.37 + Math.max(0, 0.6 - (t - i * 4) * 0.12), 0.1 + i * 0.02]} w={0.95 - i * 0.07} r={(i % 2 ? 1 : -1) * 0.05} />)}</>],
  // swap for Robux: pan from tickets in to Robux out
  [W("and", 2), "#2f9af0", pan([0, 1.8, 5.2], [-1.0, 1.4, 0], [1.05, 1.4, 0], 46), (t) => <><Back k="r6" d={rays("#2f9af0", "#4aaeff")} w={26} /><Ground c="#ffb03a" /><Box p={[0, 1.2, -0.5]} s={[1.5, 2.4, 1.0]} c="#e8323a" /><C k="swap" px={[900, 300]} d={sign("SWAP", "#8a4af8", 210)} at={[0, 2.15, 0.06]} w={1.35} r={0} /><Box p={[0, 1.2, 0.02]} s={[1.0, 0.7, 0.05]} c="#101828" /><Av at={[-1.75, 0, 0.2]} s={0.8} ry={0.5} /><Tk at={[-1.35 + Math.min(1.2, t * 0.06), 1.25, 0.4]} w={0.75} />{Array.from({ length: 9 }, (_, i) => { const u = Math.max(0, t - 8 - i * 3) / 9, k = Math.min(1, u); return u > 0 && <Rb key={i} at={[0.5 + k * (0.5 + (i % 3) * 0.42), 1.2 + Math.sin(k * Math.PI) * 0.6 - k * (0.95 - Math.floor(i / 3) * 0.42), 0.5 + (i % 2) * 0.1]} w={0.55} />; })}</>],
  // no card
  [W("no"), "#ffc02a", pushIn([-0.3, 1.8, 5.9], [0, 1.45, 0], 0.18, -0.04), (t) => <><Back k="r7" d={rays("#ffb01a", "#ffc84a")} /><Ground c="#36b8f0" /><C k="card" px={[600, 380]} d={card} at={[0, 2.0, 0.4]} w={2.5} r={-0.08} />{t > 7 && <C k="x" px={[400, 400]} d={cross} at={[0, 2.0, 0.6]} w={1.9 * pop(t - 7, 0.35)} r={0} />}<Av at={[0, 0, 0]} s={0.62} pose="cheer" ph={t * 0.4} /></>],
  // no begging your mom
  [W("no", 2), "#5ad0a0", pan([0, 1.5, 4.7], [-0.75, 1.0, 0], [0.75, 1.3, 0], 44), (t) => <><Room wall="#5ad0a0" floor="#c86a4a" /><Toon3D look={KID} expr="sad" pose="armsUp" at={[-0.8, Math.abs(Math.sin(t * 0.35)) * 0.12, 0.2]} height={1.15} seed={2} /><Toon3D look={MOM} expr="angry" pose="point" at={[0.85, 0, 0]} height={1.85} seed={4} /></>],
  // then in 2016
  [W("then"), "#ff6a3a", tiltUp([0.2, 1.3, 5.6], [0, 0.8, 0], [0, 2.4, 0]), (t) => <><Back k="r8" d={rays("#ff6a3a", "#ff8a5a")} y={2.4} /><Ground c="#5a4ae0" flat /><C k="c16" px={[700, 600]} d={cal("2016", "#e8323a")} at={[0, 2.55 + Math.max(0, 1.5 - t * 0.2), 0]} w={3.0} r={0.04} /><Av at={[0, 0, 0.9]} s={0.62} ry={Math.PI} pose="cheer" ph={t * 0.3} /></>],
  // thirty days: everyone runs to spend it
  [W("roblox", 3), SK, follow([-2.4, 0, 0], [2.4, 0, 0], [0.4, 1.9, 5.8]), (t, d) => { const x = -2.4 + 4.8 * t / d, n = Math.max(1, 30 - Math.floor(Math.max(0, t - (W("thirty") - W("roblox", 3))) * 0.9)); return <><Ground c="#5ad04a" />{[-5.4, -2.7, 0, 2.7, 5.4].map((k, i) => <Box key={k} p={[k, 1.4, -2.8]} s={[2.0, 2.8 + (i % 3) * 0.5, 0.8]} c={["#ffd23a", "#8a5af0", "#ff5a7a", "#2fb4e8", "#ff8a3a"][i]} />)}<C k={"dl" + n} px={[900, 300]} d={sign(n + " DAYS LEFT", "#e8323a", 106)} at={[x, 3.15, -0.6]} w={2.7} r={-0.03} />{[[0, 0.5], [-1.15, -0.2], [1.15, -0.3], [-2.2, 0.2], [2.2, 0.3]].map(([dx, z], i) => <group key={i}><Av L={i ? CROWD[i % 5] : HERO} at={[x + dx, Math.abs(Math.sin(t * 0.5 + i)) * 0.14, z]} pose="walk" ph={t * 0.7 + i} ry={0.8} s={0.85} mood="shock" /><Tk at={[x + dx + 0.4, 1.0 + Math.abs(Math.sin(t * 0.5 + i)) * 0.14, z + 0.4]} w={0.5} r={0.15} /></group>)}</>; }],
  // deleted forever: the boss slams the button
  [W("and", 3), "#e8323a", pushIn([0.3, 1.9, 6.2], [0, 0.72, 0], 0.2, 0.07), (t) => { const h = W("deleted", 2) - W("and", 3) + 3, u = t - h, on = u >= 0 ? 1 : 0; return <><Back k="r9" d={rays("#ff4a5a", "#ff6a78")} /><Ground c="#3a4ae0" /><Toon3D look={BOSS} expr={on ? "smug" : "angry"} pose={on ? "point" : "fistUp"} at={[0, 0.35, -0.5]} height={2.15} seed={5} /><C k={"db" + on} px={[800, 440]} d={btn("DELETE", "#ff2a3a", "#8a141e", on)} at={[0, 0.72, 0.5]} w={2.5} r={0} />{on === 1 && <Bits f={u} at={[0, 1.2, 0.4]} n={26} cs={["#ffc81a", "#ffdf5a", "#ffffff"]} />}{u >= 0 && u < 7 && <C k="st" px={[500, 500]} d={star("#ff8a1e", "#ffe81a")} at={[0, 1.0, 0.45]} w={3.0 * pop(u, 0.4)} r={u} />}</>; }],
  // they said: two kinds of money
  [W("they"), "#5a5af0", pan([0, 1.6, 5.2], [-0.8, 1.6, 0], [0.8, 1.6, 0], 46), (t) => <><Room wall="#5a5af0" floor="#ffb03a" /><Box p={[0, 0.5, 0.5]} s={[1.0, 1.0, 0.5]} c="#a8643a" /><Toon3D look={BOSS} expr="neutral" pose="shrug" at={[0, 0.25, 0]} height={1.75} seed={5} /><Tk at={[-1.45, 1.75 + Math.sin(t * 0.2) * 0.08, 0.2]} w={1.35} r={-0.08} /><Rb at={[1.45, 1.75 + Math.sin(t * 0.2 + 2) * 0.08, 0.2]} w={1.15} /></>],
  // confused new players
  [W("confused"), "#ff8ac0", pushIn([-0.2, 1.8, 5.0], [0, 1.65, 0], 0.4, -0.08), (t) => <><Back k="ra" d={rays("#ff7ab8", "#ff94c8")} /><Ground c="#36b8f0" /><Av L={CROWD[4]} at={[0, 0, 0]} ry={Math.sin(t * 0.5) * 0.5} mood="shock" pose="ears" />{[0, 1, 2, 3, 4].map((i) => { const a = t * 0.12 + i * 1.257; return <C key={i} k={"q" + (i % 3)} px={[300, 320]} d={qm(["#ffe81a", "#4ae0ff", "#ffffff"][i % 3])} at={[Math.cos(a) * 1.25, 2.25 + Math.sin(a) * 0.4, Math.sin(a) * 0.6 + 0.3]} w={0.62} r={Math.sin(a) * 0.3} />; })}</>],
  // but here's the twist: the raccoon pulls something from behind the curtain
  [W("but"), "#8a3ae8", slide([0, 1.25, 0], [0.75, 1.5, 5.4], [-0.75, 1.5, 5.4]), (t) => <><Room wall="#8a3ae8" floor="#ff9a3a" bare /><Q at={[0, 0, 0]} e="smug" p="point" h={1.75} /><C k="gift" px={[900, 300]} d={sign("PSST...", "#2ab84a", 180)} at={[0, 2.35 + Math.sin(t * 0.2) * 0.05, -0.2]} w={1.3} r={-0.05} /><Box p={[0, 2, 3.0]} s={[0.3, 5, 0.2]} c="#ff3a6a" /></>],
  [W("ten"), "#ff8a2a", pushIn([0.2, 1.9, 6.4], [0, 1.95, 0], 0.16, 0.05), (t) => <><Back k="rb" d={rays("#ff8a2a", "#ffa44a")} /><Ground c="#3a9af0" /><C k={t < 9 ? "c16" : "c26"} px={[700, 600]} d={cal(t < 9 ? "2016" : "2026", t < 9 ? "#e8323a" : "#2ab84a")} at={[0, 2.2, 0]} w={3.0 * pop(t - 9 < 0 ? t : t - 9, 0.25)} r={-0.04} /></>],
  // the famous Tix Wings: he floats down in them, the crowd below
  [W("the", 3), SK, craneUp([0.2, 0.9, 4.6], [0, 1.5, 0], [0.8, 3.4, 7.6], [0, 1.9, -0.5], 50), (t) => { const y = Math.max(0.45, 1.15 - t * 0.03); return <><Obby t={t} sign="START" /><C k="wing" px={[1400, 1000]} d={wing} at={[0, y + 1.55, -0.3]} w={3.6 + Math.sin(t * 0.4) * 0.1} r={0} /><Av at={[0, y, 0]} pose="cheer" ph={t * 0.3} />{[-2.3, -1.3, 1.3, 2.3].map((x, i) => <Av key={x} L={CROWD[i]} at={[x, 0, 1.5]} s={0.6} pose="cheer" ph={t * 0.4 + i} ry={x > 0 ? -0.5 : 0.5} />)}</>; }],
  [W("back"), "#7a5af0", tiltUp([-0.2, 1.7, 5.8], [0, 1.0, 0], [0, 2.3, 0], 48), (t) => <><Shop /><C k="wing" px={[1400, 1000]} d={wing} at={[0, 2.0 + Math.sin(t * 0.2) * 0.05, -0.7]} w={2.7 * pop(t, 0.2)} r={0} /><C k="nw" px={[900, 300]} d={sign("IT'S BACK!", "#e8323a", 140)} at={[0, 3.2, -0.5]} w={1.7} r={0.05} /></>],
  // they don't cost Tix: he offers a ticket, the seller says no
  [W("and", 4), "#7a5af0", pan([0, 1.6, 4.9], [-0.8, 1.2, 0], [0.75, 1.5, 0], 46), (t, d) => <><Shop /><Av at={[-1.15, 0, 0.4]} ry={0.7} mood={t > d * 0.6 ? "sad" : "smile"} s={0.85} /><Tk at={[-0.45, 1.35, 0.75]} w={0.85} r={0.1} /><Toon3D look={BOSS} expr="smug" pose="shrug" at={[1.0, 0.45, -0.5]} height={1.8} seed={5} />{t > d * 0.6 && <C k="x" px={[400, 400]} d={cross} at={[-0.45, 1.35, 0.95]} w={0.85 * pop(t - d * 0.6, 0.6)} r={0} />}</>],
  // the price slams down
  [W("they", 3), "#2ab84a", tiltUp([0.2, 1.5, 6.2], [0, 1.0, 0], [0, 2.35, 0], 50), (t) => { const h = W("seventeen") - W("they", 3) - 3, u = t - h; return <><Back k="rc" d={rays("#ffc02a", "#ffd45a")} y={2.4} /><Ground c="#ff5a7a" flat /><C k="tag" px={[1000, 500]} d={tag} at={[0, u < 0 ? 5.5 : 2.75 + Math.max(0, 1.2 - u * 0.4), 0.2]} w={3.1} r={-0.05 + Math.sin(Math.max(0, u) * 0.5) * 0.05 * Math.max(0, 1 - u / 20)} /><Av at={[0, 0, 0.9]} s={0.72} mood={u < 0 ? "smile" : "shock"} pose={u < 0 ? "stand" : "cheer"} ph={t * 0.5} />{u >= 3 && u < 9 && <C k="st" px={[500, 500]} d={star("#ff3a4a", "#ffe81a")} at={[0, 2.8, 0.1]} w={4.6} r={u} />}</>; }],
  // his whole body falls apart
  [W("hundred"), "#ff4a5a", pushIn([0.2, 1.7, 5.4], [0, 1.4, 0], 0.3, 0.08), (t) => <><Back k="rd" d={rays("#ff4a5a", "#ff6a78")} /><Ground c="#5a7af0" /><Av at={[0, 0, 0]} mood="shock" pose="fall" apart={rise(t - 6, 20) * 0.32} />{Array.from({ length: 9 }, (_, i) => <Rb key={i} at={[((i * 29) % 50) / 10 - 2.5, 4.4 - ((t * 0.035 + i * 0.21) % 1) * 4.6, -0.8 + (i % 3) * 0.4]} w={0.55} r={t * 0.1 + i} />)}</>],
  // be honest: pick a side
  [W("so"), "#5a7af0", cam([0, 1.8, 7.2], [0, 1.5, 0], -0.03, 0.002), (t) => <><Back k="r2" d={rays("#5a7af0", "#7a96ff")} /><Ground c="#ffb03a" /><Q at={[0, 0, 0.5]} e="neutral" p="shrug" h={1.35} /><Av at={[-1.05, 0, 0]} pose="cheer" ph={t * 0.35} s={0.8} /><Av L={CROWD[0]} at={[1.05, 0, 0]} pose="cheer" ph={t * 0.35 + 1} s={0.8} /><C k="yes" px={[900, 500]} d={(g) => { rect(g, 14, 14, 872, 472, "#2ab84a", 24); txt(g, "YES", 450, 262, 300, "#ffffff", 34); }} at={[-0.98, 2.5, 0.2]} w={1.6} r={-0.06} /><C k="noo" px={[900, 500]} d={(g) => { rect(g, 14, 14, 872, 472, "#e8323a", 24); txt(g, "NO", 450, 262, 320, "#ffffff", 34); }} at={[0.98, 2.5, 0.2]} w={1.6} r={0.06} /></>],
  [LOOP, SK, HOOKCAM, (t, d) => <Hook t={t - d} />],
];
export const CUTS = BEATS.map((b) => b[0]);
const HITS = [HIT, W("deleted", 2) + 3, W("seventeen")];
const L = (at: number, until: number, title: string, color: string): Label => ({ at, until, title, color });
const LABELS: Label[] = [
  L(W("and"), W("every"), "YEP. GONE.", "#e8323a"), L(W("every"), W("you", 2), "EVERYONE!", "#2f6fe0"), L(W("you", 2), W("just"), "FREE MONEY?!", "#2a9a3a"), L(W("you", 4), W("buy"), "SO RICH", "#8a4af8"), L(W("buy"), W("and", 2), "HATS. MANY HATS.", "#2f6fe0"),
  L(W("no", 2), W("then"), "\"PLEASE MOM!\"", "#e8323a"), L(W("confused"), W("but"), "HUH?!", "#8a4af8"), L(W("ten"), W("the", 3), "10 YEARS LATER", "#2f6fe0"), L(W("the", 3), W("back"), "TIX WINGS", "#e8832a"), L(W("and", 4), W("they", 3), "NO TIX ALLOWED", "#e8323a"), L(W("hundred"), W("so"), "THAT'S A LOT", "#101a3a"),
];
export const Tix: React.FC = () => {
  const f = useCurrentFrame();
  let i = BEATS.length - 1; while (i > 0 && f < BEATS[i][0]) i--;
  const [from, bg, camOf, draw] = BEATS[i], end = i === BEATS.length - 1, d = (BEATS[i + 1]?.[0] ?? T) - from, t = f - from, c = camOf(end ? 0 : t, d);
  return (
    <AbsoluteFill>
      <Scene3D cam={c} hits={HITS} bg={bg} sun={[14, 30, 24]} exposure={1.05 + (end ? 0 : i) * 0.0001}>
        <Ink focus={dist(c)} blur={2.5} glow={0.15} /><ambientLight intensity={0.8} />
        <React.Fragment key={i}>{draw(t, d)}</React.Fragment>
      </Scene3D>
      {!getInputProps().clean && <Overlay words={words} labels={LABELS} hook={["WHAT IF", "ROBLOX DELETED", "YOUR FREE MONEY?!"]} hookUntil={W("used")} series={23} captionTop={1180} ctaTop={1345}
        cta={{ at: W("so"), until: LOOP, text: "COMMENT YES OR NO 👇" }} highlight={["DELETED", "FREE", "MONEY", "TIX", "ROBUX", "2016", "FOREVER", "TWIST", "WINGS", "SEVENTEEN", "LOST"]} />}
      {!getInputProps().silent && <Audio src={staticFile("tix/mix.wav")} />}
    </AbsoluteFill>
  );
};
