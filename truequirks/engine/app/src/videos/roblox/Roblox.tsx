// Myth #11 "What if Roblox's oof sound was never made for Roblox?" - shots timed to voice.json (Liam, 3.8 words/s).
import React from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { Scene3D } from "../../engine/Scene3D";
import { Ink } from "../../engine/Ink";
import { Toon3D } from "../../engine/Toon3D";
import { Card, canvasTex } from "../../engine/Card";
import { Overlay, Word, Label } from "../../engine/Overlay";
import { Cam, Shot, glide, push, shotAt, smooth, V3 } from "../../engine/cam";
import { Look } from "../../engine/toon";
import { QUIRK } from "../../engine/mascot";
import { Obby, Blocky, BlockLook, PcRoom, OFF } from "./world";
import * as C from "./cards";
import { cash } from "../fifa/cards";
import raw from "../../../public/roblox/voice.json";

const words = raw as Word[];
export const ROBLOX_FRAMES = Math.ceil((words[words.length - 1].e + 0.35) * 30);
const T = ROBLOX_FRAMES;
/** frame where the nth time a word is spoken starts */
const W = (w: string, n = 1) => { let k = 0; for (const x of words) if (x.w.toLowerCase() === w.toLowerCase() && ++k === n) return Math.round(x.s * 30); throw new Error("word not in voice: " + w + " #" + n); };
const O = (x: number, y: number, z: number): V3 => [OFF[0] + x, y, OFF[2] + z];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const lerp = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const PT = (i: number): V3 => [Math.sin(i * 1.3) * 3, -0.25 + (i % 3) * 0.35 + 0.25, -7 - i * 3.2]; // obby platform tops
const HERO: BlockLook = { skin: "#f5cd30", shirt: "#2f7de0", pants: "#36b856", hair: "#3a2a1a" };
const CROWD: BlockLook[] = [
  { skin: "#f5cd30", shirt: "#e8423a", pants: "#2a2e3a" }, { skin: "#c88a5a", shirt: "#a05ad8", pants: "#2f7de0", hair: "#141218" },
  { skin: "#f6d2b0", shirt: "#36b856", pants: "#5a3a22", hair: "#f2c230" }, { skin: "#8a5a3a", shirt: "#f08a2c", pants: "#2a2e3a", hair: "#141218" },
  { skin: "#f5cd30", shirt: "#ffffff", pants: "#e8423a" }, { skin: "#f6d2b0", shirt: "#2f7de0", pants: "#a8743a", hair: "#7a4a20" }];
const CREATOR: Look = { shirt: "#3a3a52", hair: "#2a1a10", glasses: true, beard: "#2a1a10" };

// hook: the hero leaps off the start pad and smashes into blocks on "oof"
const OOF1 = W("oof");
const hookAv = (f: number): { at: V3; apart: number } => {
  const k = Math.min(f, OOF1) / OOF1, fall = Math.max(0, f - OOF1);
  return { at: [4.0 + Math.min(f, OOF1 + 20) * 0.085, 1.7 * Math.sin(Math.PI * k * 0.8) - fall * fall * 0.0025, -1.0], apart: smooth(fall / 16) }; };
// the camera rides beside the hero (face toward camera), then stops on the burst
const HOOKCAM = (t: number): Cam => { if (t >= OOF1 + 18) { const a = hookAv(t).at, u = (t - OOF1 - 18) * 0.035; return { pos: add(a, [0.8 + Math.sin(u) * 1.5, 5.2 - u * 1.6, 2.2 + Math.cos(u) * 0.6]), look: add(a, [0, -0.5, 0]), fov: 52, roll: 0.08 + u * 0.15 }; } // cut: look down as the blocks fall
  const a = hookAv(Math.min(t, OOF1 + 4)).at, l = add(a, [0, 1.25, 0]); return push({ pos: add(l, [2.4, 0.35, 3.0]), look: l, fov: 50, roll: -0.05 }, t, 0, 0.004); };

let S: (i: number) => number = () => 0;
// the run: hop start pad -> platform 0 -> platform 1, step off on "died", fall, burst on the second "oof"
const runAv = (f: number): { at: V3; pose: "walk" | "fall"; apart: number } => {
  const a0 = S(3), a1 = W("died"), a2 = W("oof", 2), start: V3 = [0, 0, -4.4];
  if (f < a1) { const seg = Math.max(0, (f - a0) / (a1 - a0)) * 2, i = Math.min(1, Math.floor(seg)), k = Math.min(1, seg - i);
    const p = lerp(i ? PT(0) : start, i ? PT(1) : PT(0), k); return { at: [p[0], p[1] + 1.2 * Math.sin(Math.PI * k), p[2]], pose: "walk", apart: 0 }; }
  const k = Math.min(1, (f - a1) / (a2 - a1)); const p = add(PT(1), [0.8 * k, -9 * k * k, -1.6 * k]);
  return { at: p, pose: "fall", apart: f >= a2 ? smooth((f - a2) / 14) : 0 }; };

const PLAN: [number, (t: number, d: number) => Cam, ((t: number, d: number) => Cam)?][] = [
  [0, (t) => HOOKCAM(t)],
  [W("because"), (t) => push({ pos: [0.1, 1.6, 7.0], look: [0, 1.35, 1.0], fov: 48, roll: 0.04 }, t, 0, 0.006)],
  [W("it", 2), (t, d) => glide({ pos: O(-2.2, 2.3, -1.6), look: O(-3.9, 2.5, -4.7), fov: 42 }, { pos: O(-3.2, 2.5, -3.0), look: O(-4.0, 2.55, -4.7), fov: 38, roll: -0.04 }, t, 0, d)],
  [W("you"), (t) => { const a = runAv(S(3) + t).at; return { pos: add(a, [4.2, 2.2, 3.0]), look: add(a, [0, 0.9, -0.5]), fov: 46, roll: 0.04 }; }],
  [W("died"), (t) => { const a = runAv(S(4) + t).at; return { pos: add(PT(1), [2.2, 4.2, 3.2]), look: add(a, [0, 0.8, 0]), fov: 48, roll: -0.05 }; },
    (t) => { const a = runAv(S(4) + 24 + t).at; return { pos: add(a, [-1.8, -1.2, 3.2]), look: add(a, [0, 1.2, 0]), fov: 50, roll: 0.06 }; }],
  [W("oof", 2), (t) => { const a = runAv(W("oof", 2)).at; return push({ pos: add(a, [1.4, 1.6, 4.0]), look: add(a, [0, 1.6, 0]), fov: 50, roll: -0.04 }, t, 0, 0.006); }],
  [W("but"), (t, d) => glide({ pos: O(3.2, 2.1, 2.6), look: O(0, 1.4, -3.6), fov: 50 }, { pos: O(1.6, 1.7, 0.6), look: O(0, 1.3, -3.6), fov: 46, roll: 0.03 }, t, 0, d),
    (t) => push({ pos: O(2.4, 2.4, -1.6), look: O(3.4, 2.5, -4.85), fov: 42, roll: -0.03 }, t, 0, 0.005)],
  [W("pc"), (t) => push({ pos: O(0.15, 1.35, -1.9), look: O(0, 1.27, -3.3), fov: 40, roll: 0.02 }, t, 0, 0.006)],
  [W("its"), (t) => push({ pos: O(0.6, 1.5, 0.8), look: O(-1.0, 1.25, -2.3), fov: 42, roll: -0.03 }, t, 0, 0.005)],
  [W("wanted"), (t) => push({ pos: O(-2.8, 1.6, -0.2), look: O(-1.0, 1.3, -2.3), fov: 44, roll: 0.04 }, t, 0, 0.005)],
  [W("so"), (t, d) => glide({ pos: [0, 1.8, 9.0], look: [0, 1.4, 1.0], fov: 50 }, { pos: [0.5, 1.7, 7.6], look: [0, 1.5, 1.0], fov: 48, roll: -0.03 }, t, 0, d)],
  [W("creators"), (t) => { const a = -0.5 + t * 0.008; return { pos: [Math.sin(a) * 6.2, 2.0, 1 + Math.cos(a) * 6.2], look: [0, 1.6, 1.0], fov: 46, roll: 0.03 }; },
    (t) => push({ pos: [2.2, 2.7, 6.8], look: [0, 2.0, 1.0], fov: 46, roll: -0.03 }, t, 0, 0.005)],
  [W("then"), (t) => push({ pos: [0, 2.0, 6.4], look: [0, 2.2, 1.0], fov: 44, roll: -0.03 }, t, 0, 0.006)],
  [W("deleted"), (t) => push({ pos: [0.3, 2.1, 8.2], look: [0, 1.75, 1.2], fov: 50, roll: 0.05 }, t, 0, 0.006)],
  [W("millions"), (t, d) => glide({ pos: [0, 5.5, -26], look: [0, 1.2, -38], fov: 50 }, { pos: [2.5, 3.2, -30], look: [0, 1.3, -38], fov: 46, roll: 0.03 }, t, 0, d)],
  [W("and", 2), (t) => push({ pos: [-1.3, 2.5, -30.2], look: [0, 1.4, -37.5], fov: 46, roll: -0.04 }, t, 0, 0.005)],
  [W("but", 2), (t) => push({ pos: [0.2, 1.4, 4.8], look: [0, 1.25, 1.0], fov: 42, roll: 0.04 }, t, 0, 0.007)],
  [W("three"), (t) => push({ pos: [0, 2.2, 6.2], look: [0, 2.3, 1.0], fov: 44, roll: -0.03 }, t, 0, 0.006)],
  [W("oof", 3), (t) => { const a = 0.5 - t * 0.012; return { pos: [Math.sin(a) * 8, 2.6, -38 + Math.cos(a) * 8], look: [0, 1.8, -38], fov: 50, roll: 0.04 }; }],
  [W("so", 2), (t) => push({ pos: [0.2, 1.7, 7.4], look: [0, 1.5, 1.0], fov: 48, roll: -0.03 }, t, 0, 0.004),
    (t) => push({ pos: [-2.4, 1.6, 6.0], look: [-0.4, 1.5, 1.0], fov: 46, roll: 0.03 }, t, 0, 0.004)],
  [T - 25, (t, d) => glide({ pos: [2.4, 1.9, 0.4], look: [0, 1.3, -4.6], fov: 48 }, HOOKCAM(0), t, 0, d - 1)],
];
S = (i: number) => PLAN[i][0];
/** a second angle on the same moment: swing 35 degrees around what we look at and move in 20% */
const alt = (c: Cam, k: number): Cam => { const [lx, ly, lz] = c.look, dx = c.pos[0] - lx, dz = c.pos[2] - lz, r = (k % 2 ? 1 : -1) * 0.6;
  return { ...c, pos: [lx + (dx * Math.cos(r) - dz * Math.sin(r)) * 0.8, ly + (c.pos[1] - ly) * 0.9, lz + (dx * Math.sin(r) + dz * Math.cos(r)) * 0.8], roll: -(c.roll ?? 0), fov: (c.fov ?? 45) - 3 }; };
// a new picture about every second: shots longer than 42 frames get a cut to a second angle halfway
export const SHOTS: Shot[] = PLAN.flatMap(([from, cam, second], i) => { const to = PLAN[i + 1]?.[0] ?? T, d = to - from;
  if (i === 0 || i === PLAN.length - 1 || d <= 42) return [{ from, to, cam: (f: number) => cam(f - from, d) }];
  const mid = from + Math.round(d / 2);
  return [{ from, to: mid, cam: (f: number) => cam(f - from, d) }, { from: mid, to, cam: (f: number) => second ? second(f - mid, to - mid) : alt(cam(f - from, d), i) }]; });
const DOF: Record<number, [number, number]> = { [S(0)]: [6, 8], [S(1)]: [4.4, 12], [S(2)]: [3, 14], [S(3)]: [5.5, 8], [S(4)]: [5, 8], [S(5)]: [4.4, 12], [S(6)]: [5, 8], [S(7)]: [1.6, 14],
  [S(8)]: [3.4, 12], [S(9)]: [2.3, 14], [S(10)]: [6, 8], [S(11)]: [6, 8], [S(12)]: [5.4, 10], [S(13)]: [5.4, 10], [S(14)]: [12, 4], [S(15)]: [5.5, 10], [S(16)]: [3.8, 14], [S(17)]: [5.2, 10],
  [S(18)]: [8, 6], [S(19)]: [5.6, 10], [S(20)]: [6, 8] };
const HITS = [OOF1, W("wasn't"), W("oof", 2), W("2000"), W("paid"), W("deal"), W("2022"), W("deleted"), W("hated"), W("oof", 3)];
const LABELS: Label[] = [
  { at: W("wasn't"), until: S(2), title: "THE OOF:", joke: "BORROWED.", color: "#e8423a" },
  { at: W("nobody"), until: S(3), title: "A GAME NOBODY", joke: "REMEMBERS...", color: "#5a5650" },
  { at: W("died"), until: S(5), title: "EVERY DEATH:", joke: "OOF.", color: "#2f7de0" },
  { at: W("2000"), until: S(7), title: "THE YEAR 2000", joke: "6 YEARS BEFORE ROBLOX", color: "#a05ad8" },
  { at: W("messiah"), until: S(8), title: "MESSIAH (PC)", joke: "THE OOF'S REAL HOME", color: "#f08a2c" },
  { at: W("paid"), until: S(10), title: "ITS CREATOR:", joke: "PAY ME.", color: "#36b856" },
  { at: W("deal"), until: S(11), title: "THE DEAL", joke: "ABOUT $1 PER USE", color: "#f2a020" },
  { at: W("2022"), until: S(13), title: "2022", joke: "OOF: DELETED", color: "#e8423a" },
  { at: W("players"), until: S(15), title: "MILLIONS OF PLAYERS", joke: "NEW SOUND...", color: "#2f7de0" },
  { at: W("hated"), until: S(16), title: "THE PLAYERS:", joke: "GIVE IT BACK.", color: "#e8423a" },
  { at: W("twist") - 4, until: S(17), title: "BUT HERE'S THE TWIST", color: "#f2a020" },
  { at: W("later"), until: S(18), title: "3 YEARS LATER", color: "#a05ad8" },
  { at: W("back"), until: S(19), title: "OOF IS BACK", joke: "LEGENDS NEVER DIE", color: "#36b856" },
  { at: W("honest"), until: T - 25, title: "BE HONEST", joke: "OOF OR NEW SOUND?", color: "#2f7de0" },
];
const SKY = canvasTex("robloxSky", 64, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#2f7ff0"); gr.addColorStop(0.55, "#7fc4ff"); gr.addColorStop(1, "#ffe2a8"); g.fillStyle = gr; g.fillRect(0, 0, 64, 512); });
const CONF = ["#f2c230", "#e8423a", "#2f7de0", "#36b856", "#ffffff", "#a05ad8"];
const Confetti: React.FC<{ f: number; at: V3; n?: number }> = ({ f, at, n = 36 }) => <>{Array.from({ length: n }, (_, i) => { const a = i * 2.39;
  return <mesh key={i} layers={1} position={[at[0] + Math.cos(a) * (0.6 + f * 0.1), at[1] + 2 + Math.sin(i) * 1.5 - f * 0.04 * (1 + i % 3), at[2] + Math.sin(a) * (0.6 + f * 0.1)]} rotation={[f * 0.2 + i, f * 0.1, 0]}>
    <planeGeometry args={[0.12, 0.2]} /><meshBasicMaterial color={CONF[i % 6]} side={2} toneMapped={false} /></mesh>; })}</>;

export const Roblox: React.FC = () => {
  const f = useCurrentFrame();
  const shot = shotAt(SHOTS, f), cam = shot.cam(f);
  const dofKey = Math.max(...Object.keys(DOF).map(Number).filter((k) => k <= f)); const [focus, blur] = DOF[dofKey];
  const crtK = f < S(8) ? (f < W("messiah") - 8 ? 0 : 1 + (Math.floor(f / 12) % 2)) : -1, crtFade = Math.min(1, Math.max(0, (f - W("messiah") + 8) / 6));
  const screen = crtK >= 0 ? canvasTex("crt" + crtK + "_" + Math.round(crtFade * 6), 640, 480, C.crt(crtK, crtFade)) : canvasTex("wave" + (f % 6), 600, 300, C.waveform(f * 0.4));
  const hook = f < S(1) ? hookAv(f) : f >= T - 25 ? hookAv(0) : null;
  const run = f >= S(3) && f < S(6) ? runAv(f) : null;
  const inPc = (f >= S(2) && f < S(3)) || (f >= S(6) && f < S(10));
  return (
    <AbsoluteFill>
      <Scene3D cam={cam} hits={HITS} bg={SKY} sun={[20, 40, 30]} exposure={1.1}>
        <Ink focus={focus} blur={blur} />
        <ambientLight intensity={0.6} />
        <Obby t={f} />
        {inPc && <PcRoom screen={screen} t={f} />}
        {/* hook + loop ending */}
        {hook && <Blocky L={HERO} at={hook.at} ry={0.9} pose={hook.apart > 0 ? "fall" : "walk"} ph={f * 0.6} mood={f >= OOF1 - 4 && f < S(1) ? "shock" : "smile"} apart={hook.apart} />}
        {f >= OOF1 && f < S(1) && <><Card k={"hb" + Math.round((f - OOF1) / 2)} px={[500, 500]} draw={C.burst(Math.min(1, (f - OOF1) / 20))} at={add(hookAv(OOF1).at, [0, 1.4, 0.2])} w={4} face="full" />
          <Card k="oof1" px={[800, 340]} draw={C.oof} at={f < OOF1 + 18 ? add(hookAv(OOF1).at, [0.2, 2.3, 0.6]) : add(hookAv(f).at, [-0.3, 0.4, -0.75])} w={1.7 * (1 + 0.4 * Math.max(0, 1 - (f - OOF1) / 5))} face="full" /></>}
        {/* snapback: Quirk shocked, the speaker gets a BORROWED stamp */}
        {f >= S(1) && f < S(2) && <>
          <Toon3D look={QUIRK} expr={f >= W("wasn't") ? "shock" : "nervous"} pose={f >= W("wasn't") ? "armsUp" : "stand"} at={[-0.75, 0, 1.2]} seed={11} />
          <Card k="spk" px={[400, 300]} draw={C.speaker(false)} at={[0.7, 1.5, 1.0]} w={0.9} face="cam" />
          {f >= W("wasn't") && <Card k="borrowed" px={[600, 250]} draw={C.stamp("BORROWED")} at={[0.55, 1.25, 1.5]} w={1.25 * (1 + 0.5 * Math.max(0, 1 - (f - W("wasn't")) / 4))} face="cam" />}</>}
        {/* the forgotten game: dusty box + question mark + dust */}
        {f >= S(2) && f < S(3) && <>
          {f >= W("nobody") && <Card k="q" px={[300, 300]} draw={C.question} at={O(-3.5, 3.15, -4.5)} w={0.5} face="cam" />}
          {Array.from({ length: 16 }, (_, i) => <mesh key={i} layers={1} position={O(-4.6 + (i % 8) * 0.25, 2.2 + ((i * 0.37 + f * 0.004) % 1.2), -4.3 + (i % 3) * 0.15)}><planeGeometry args={[0.02, 0.02]} /><meshBasicMaterial color="#fff6d8" toneMapped={false} /></mesh>)}</>}
        {/* the run, the fall, the second oof */}
        {run && <Blocky L={HERO} at={run.at} ry={run.pose === "walk" ? Math.PI * 0.75 : 0.4} pose={run.pose} ph={f * 0.6} mood={run.pose === "fall" ? "shock" : "smile"} apart={run.apart} />}
        {f >= S(3) && f < W("oof", 2) - 8 && <Card k="coin" px={[200, 200]} draw={C.coin} at={add(PT(2), [0.5, 0.25, 0.4])} w={0.32} face="cam" />}
        {f >= W("oof", 2) && f < S(6) && <><Card k={"rb" + Math.round((f - W("oof", 2)) / 2)} px={[500, 500]} draw={C.burst(Math.min(1, (f - W("oof", 2)) / 20))} at={add(runAv(W("oof", 2)).at, [0, 1.4, 0.2])} w={4} face="full" />
          <Card k="oof2" px={[800, 340]} draw={C.oof} at={add(runAv(W("oof", 2)).at, [0, 2.9, 0.4])} w={3 * (1 + 0.4 * Math.max(0, 1 - (f - W("oof", 2)) / 5))} face="full" /></>}
        {/* the year 2000 */}
        {f >= W("2000") && f < S(7) && <Card k="cal2000" px={[400, 400]} draw={C.calendar("YEAR", "2000")} at={O(3.4, 2.6, -4.84)} w={0.95} face={[0, 0, 0.04]} />}
        {/* the creator finds out, wants to get paid */}
        {f >= S(8) && f < S(10) && <>
          <Toon3D look={CREATOR} expr={f >= S(9) ? "smug" : f >= W("found") ? "shock" : "neutral"} pose={f >= S(9) ? "point" : f >= W("found") ? "armsUp" : "stand"} at={O(-1.0, 0, -2.3)} seed={8} />
          {f >= W("found") && f < S(9) && <Card k="qq" px={[300, 300]} draw={C.question} at={O(-1.0, 2.45, -2.2)} w={0.6} face="cam" />}
          {f >= W("paid") && Array.from({ length: 8 }, (_, i) => <Card key={i} k="cash" px={[300, 150]} draw={cash} at={O(-2.6 + i * 0.45 + (i > 3 ? 1.4 : 0), 0.9 + ((f - W("paid")) * 0.02 * (1 + i * 0.2)) % 1.3, -2.6 + Math.sin(i) * 0.3)} w={0.3} face={[0, 0, Math.sin(f * 0.2 + i) * 0.5]} />)}</>}
        {/* the deal */}
        {f >= S(10) && f < S(11) && <>
          <Toon3D look={CREATOR} expr="happy" pose="hold" at={[-1.5, 0, 1.0]} seed={8} />
          <Blocky L={HERO} at={[1.5, 0, 1.0]} ry={-0.3} pose="stand" mood="smile" />
          <Card k="deal" px={[400, 500]} draw={C.deal} at={[0, 1.6 + Math.sin(f * 0.1) * 0.05, 1.2]} w={0.85} face="cam" />
          {f >= W("deal") && <Card k="tickd" px={[300, 300]} draw={C.tick} at={[0.45, 2.3, 1.3]} w={0.55 * Math.min(1, (f - W("deal")) / 4)} face="full" />}</>}
        {/* creators paid about a dollar */}
        {f >= S(11) && f < S(12) && <>
          {[-1.8, 0, 1.8].map((x, i) => <Blocky key={i} L={CROWD[i]} at={[x, 0, 1.0]} ry={0} pose={i === 1 ? "cheer" : "stand"} ph={f * 0.3} mood="smile" />)}
          <Card k="tag" px={[400, 260]} draw={C.priceTag} at={[0, 2.95, 1.0]} w={1.2} face={[0, 0, Math.sin(f * 0.15) * 0.15]} />
          {Array.from({ length: 6 }, (_, i) => <Card key={i} k="cash" px={[300, 150]} draw={cash} at={[-2 + i * 0.8, 3.6 - ((f - S(11)) * 0.03 + i * 0.4) % 3.2, 0.8]} w={0.35} face={[0, 0, Math.sin(f * 0.2 + i)]} />)}</>}
        {/* 2022: deleted */}
        {f >= S(12) && f < S(13) && <>
          <Card k="cal2022" px={[400, 400]} draw={C.calendar("YEAR", "2022")} at={[0, 2.75, 1.0]} w={1.3 * (f >= W("2022") ? 1 + 0.3 * Math.max(0, 1 - (f - W("2022")) / 4) : 1)} face="cam" />
          <Blocky L={HERO} at={[-1.9, 0, 1.0]} ry={0.3} mood={f >= W("2022") ? "shock" : "smile"} /></>}
        {f >= S(13) && f < S(14) && <>
          <Card k={"del" + (f >= W("deleted") + 3 ? 1 : 0)} px={[500, 300]} draw={C.delBtn(f >= W("deleted") + 3 ? 1 : 0)} at={[0, 0.95, 1.6]} w={1.5} face="cam" />
          <Card k="spkx" px={[400, 300]} draw={C.speaker(f >= W("deleted") + 3)} at={[-0.7, 2.35, 1.0]} w={1.1} face="cam" />
          {f < W("completely") + 10 && <Card k="oofdel" px={[800, 340]} draw={C.oof} at={[0.9, 2.6 - Math.max(0, f - W("deleted") - 3) * 0.06, 1.0]} w={1.5 * Math.max(0.05, 1 - Math.max(0, f - W("deleted") - 3) / 30)} face={[0, 0, Math.max(0, f - W("deleted")) * 0.05]} />}</>}
        {/* millions of players + a new sound, then they hate it */}
        {f >= S(14) && f < S(16) && Array.from({ length: 15 }, (_, i) => { const hate = f >= W("hated");
          return <Blocky key={i} L={CROWD[i % 6]} at={[-4.6 + (i % 5) * 2.3 + (Math.floor(i / 5) % 2) * 0.9, 0, -36 - Math.floor(i / 5) * 1.7]} ry={Math.sin(i * 3) * 0.3} pose={f >= S(15) ? "ears" : "stand"} mood={hate ? "sad" : f >= S(15) ? "shock" : "smile"} ph={f * 0.2 + i} />; })}
        {f >= W("new") && f < S(16) && Array.from({ length: 6 }, (_, i) => <Card key={i} k={"note" + i} px={[220, 260]} draw={C.note(i)} at={[-3 + i * 1.2, 2.6 + ((f * 0.02 + i * 0.3) % 1.5), -35.5]} w={0.45} face="cam" />)}
        {f >= W("hated") && f < S(16) && Array.from({ length: 4 }, (_, i) => <Card key={i} k="tdown" px={[300, 300]} draw={C.thumbs(false)} at={[-3 + i * 2, 3.4 + Math.sin(f * 0.3 + i) * 0.1, -35]} w={0.7} face="cam" />)}
        {/* the twist */}
        {f >= S(16) && f < S(17) && <><Toon3D look={QUIRK} expr="grin" pose="point" at={[0, 0, 1.0]} seed={11} /><Card k="tw" px={[300, 300]} draw={C.question} at={[0.7, 2.4, 1.1]} w={0.5} face="cam" /></>}
        {f >= S(17) && f < S(18) && <Card k="cal3" px={[400, 400]} draw={C.calendar("3 YEARS", "LATER")} at={[0, 2.3, 1.0]} w={1.6} face={[0, 0, Math.sin((f - S(17)) * 0.4) * 0.08 * Math.max(0, 1 - (f - S(17)) / 15)]} />}
        {/* oof comes back */}
        {f >= S(18) && f < S(19) && <>
          {Array.from({ length: 15 }, (_, i) => <Blocky key={i} L={CROWD[i % 6]} at={[-4.6 + (i % 5) * 2.3 + (Math.floor(i / 5) % 2) * 0.9, 0, -36 - Math.floor(i / 5) * 1.7]} pose="cheer" mood="smile" ph={f * 0.4 + i} />)}
          <Card k="oofback" px={[800, 340]} draw={C.oof} at={[0, 2.9, lerp([0, 0, -20], [0, 0, -36.5], smooth((f - S(18)) / 10))[2]]} w={2.2} face="full" />
          <Confetti f={f - S(18)} at={[0, 1, -36]} n={50} /></>}
        {/* ending: Quirk + the hero, be honest */}
        {f >= S(19) && f < T - 25 && <>
          <Toon3D look={QUIRK} expr={f >= W("what's") ? "laugh" : "smug"} pose="shrug" at={[-1.2, 0, 1.0]} seed={11} />
          <Blocky L={HERO} at={[1.3, 0, 1.0]} ry={-0.3} pose="stand" mood="smile" />
          {f >= W("honest") && <Card k="which" px={[800, 560]} draw={C.which} at={[0.05, 2.15, 1.3]} w={0.9} face="full" />}</>}
      </Scene3D>
      {!getInputProps().clean && <Overlay words={words} labels={LABELS} hook={["WHAT IF", "ROBLOX'S OOF", "WAS NEVER ROBLOX'S?"]} hookUntil={S(1)} series={11}
        cta={{ at: W("deleted"), until: S(16), text: "COMMENT: OOF OR NEW SOUND?" }} highlight={["OOF", "ROBLOX", "ROBLOX'S", "2000", "MESSIAH", "2022", "DOLLAR", "DELETED", "HATED"]} />}
      {!getInputProps().silent && <Audio src={staticFile("roblox/mix.wav")} />}
    </AbsoluteFill>
  );
};
// for the sound mix and the glitch check: every planned cut, and the sound effects (seconds)
export const CUTS = [...SHOTS.map((s) => s.from).slice(1), OOF1 + 18].sort((a, b) => a - b);
export const EVENTS = [
  // whoosh only on the big scene changes, never on every cut (owner: constant swooshing is annoying)
  ...[S(2), S(3), S(6), S(10), S(14), S(18)].map((c) => ({ t: c / 30 - 0.08, k: "whoosh", g: 0.45 })),
  ...HITS.map((h) => ({ t: h / 30, k: "hit", g: 0.8 })),
  ...LABELS.map((l) => ({ t: l.at / 30, k: "pop", g: 0.6 })),
  { t: W("wasn't") / 30, k: "stamp", g: 0.9 }, { t: W("2022") / 30, k: "stamp", g: 0.9 }, { t: W("deleted") / 30 + 0.1, k: "stamp", g: 0.8 },
  { t: W("paid") / 30, k: "cash", g: 0.8 }, { t: W("dollar") / 30, k: "cash", g: 0.7 }, { t: W("deal") / 30, k: "pop", g: 0.8 },
  { t: (W("twist") - 30) / 30, k: "riser", g: 0.7 }, { t: W("oof", 3) / 30, k: "cheer", g: 0.9 }, { t: W("players") / 30, k: "cheer", g: 0.4 },
];
