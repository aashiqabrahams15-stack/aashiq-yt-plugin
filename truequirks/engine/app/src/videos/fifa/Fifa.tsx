// "What if EA lost the name FIFA over a billion dollars?" - 20 shots timed to voice.json (frame numbers = word starts at 30 fps).
import React from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { Scene3D } from "../../engine/Scene3D";
import { Ink } from "../../engine/Ink";
import { Toon3D } from "../../engine/Toon3D";
import { Card, canvasTex } from "../../engine/Card";
import { Overlay, Word, Label } from "../../engine/Overlay";
import { Cam, Shot, glide, push, shotAt, smooth } from "../../engine/cam";
import { Look } from "../../engine/toon";
import { Stadium, Office, GameBox, Ball, OFF } from "./world";
import * as C from "./cards";
import raw from "../../../public/fifa/voice.json";

export const FIFA_FRAMES = Math.ceil(((raw as Word[])[(raw as Word[]).length - 1].e + 0.35) * 30);
/** frame where the nth time a word is spoken starts (timing follows the voice, whatever the voice) */
const W = (w: string, n = 1) => { let k = 0; for (const x of raw as Word[]) if (x.w.toLowerCase() === w.toLowerCase() && ++k === n) return Math.round(x.s * 30); throw new Error("word not in voice: " + w + " #" + n); };
// captions: show numbers the way people read them
const words: Word[] = (() => { const w = (raw as Word[]).map((x) => ({ ...x })); const out: Word[] = [];
  for (let i = 0; i < w.length; i++) {
    const s = w.slice(i, i + 4).map((x) => x.w.toLowerCase()).join(" ");
    if (s.startsWith("one hundred and fifty")) { out.push({ ...w[i], w: "$150", e: w[i + 3].e }); i += 3; continue; }
    if (w[i].w.toLowerCase() === "twenty" && w[i + 1]?.w.toLowerCase() === "twenty-three") { out.push({ ...w[i], w: "2023", e: w[i + 1].e }); i += 1; continue; }
    out.push(w[i]); }
  return out; })();
const [OX, , OZ] = OFF;
const O = (x: number, y: number, z: number): [number, number, number] => [OX + x, y, OZ + z];
const YOU: Look = { shirt: "#f08a2c", hair: "#141218" };
const EXEC: Look = { shirt: "#2a2e3a", tie: "#d8262e", hair: "#3a2a20", glasses: true, buttons: false };
const P1: Look = { shirt: "#d8262e", hair: "#141218", number: "10" }, P2: Look = { shirt: "#1f6ae0", hair: "#3a2a20", number: "7" }, P3: Look = { shirt: "#ffffff", hair: "#141218", number: "9" }, P4: Look = { shirt: "#2a9a3a", hair: "#7a4a20", number: "4" };
const BOX_FRONT = (t: number): Cam => push({ pos: [0.8, 1.0, 9.6], look: [0, 3.4, 0], fov: 46, roll: -0.03 }, t, 0, 0.0035);
const T = FIFA_FRAMES;
// [start frame, camera(t = frames into the shot, d = shot length)]
const PLAN: [number, (t: number, d: number) => Cam, ((t: number, d: number) => Cam)?][] = [
  [0, (t) => BOX_FRONT(t)],
  [W("billion"), (t) => { const a = 0.9 - t * 0.012; return { pos: [Math.sin(a) * 9, 3.2, Math.cos(a) * 9], look: [0, 2.6, 0], fov: 50, roll: 0.04 }; }],
  [W("and"), (t) => push({ pos: [3.4, 1.4, 6.8], look: [1.6, 1.7, 0.8], fov: 44, roll: -0.04 }, t, 0, 0.005)],
  [W("you"), (t) => push({ pos: [-4.6, 1.5, 9.6], look: [-6.2, 1.2, 5.2], fov: 42, roll: 0.03 }, t, 0, 0.004)],
  [W("football"), (t, d) => glide({ pos: [2.2, 1.6, 8.6], look: [0, 2.8, 0], fov: 42 }, { pos: [0.6, 2.2, 6.4], look: [0, 3.0, 0], fov: 40, roll: -0.04 }, t, 0, d)],
  [W("and", 2), (t) => push({ pos: [-22, 1.6, 9], look: [-24.5, 1.2, 5.5], fov: 44, roll: -0.03 }, t, 0, 0.004)],
  [W("hundred"), (t, d) => glide({ pos: [-14, 6, 6], look: [-45, 13.2, 0], fov: 44 }, { pos: [-20, 9, 3], look: [-45, 14.2, 0], fov: 40, roll: 0.03 }, t, 0, d),
    (t) => push({ pos: [-8, 13, 0], look: [-45, 16.5, 0], fov: 40, roll: -0.02 }, t, 0, 0.003)],
  [W("for", 2), (t) => push({ pos: [0, 3.2, 15], look: [0, 6.5, 0], fov: 48, roll: 0.02 }, t, 0, 0.004)],
  [W("then"), (t, d) => glide({ pos: [0, 3.2, 15], look: [0, 6.8, 0], fov: 46 }, { pos: [0, 5.0, 11.5], look: [0, 7.4, 1.5], fov: 46, roll: -0.05 }, t, 0, d)],
  [W("a", 3), (t) => push({ pos: O(0.5, 1.7, 1.6), look: O(0, 1.15, -2.4), fov: 44, roll: 0.03 }, t, 0, 0.004)],
  [W("ea", 4), (t) => push({ pos: O(0.4, 1.5, 0.6), look: O(0, 1.2, -2.6), fov: 42, roll: 0.03 }, t, 0, 0.005)],
  [W("no"), (t) => push({ pos: O(0.3, 1.55, 0.4), look: O(0, 1.35, -2.8), fov: 40, roll: -0.04 }, t, 0, 0.008)],
  [W("so"), (t) => { const a = -0.6 + t * 0.01; return { pos: [Math.sin(a) * 10, 2.4, Math.cos(a) * 10], look: [0, 2.6, 0], fov: 46, roll: 0.03 }; }],
  [W("ea", 5), (t, d) => glide({ pos: [0, 1.2, 9], look: [0, 2.6, 0], fov: 48 }, { pos: [0, 1.6, 6], look: [0, 2.8, 0], fov: 44, roll: -0.03 }, t, 0, d)],
  [W("but"), (t, d) => glide({ pos: [6, 2.0, 8], look: [0, 2.5, 0], fov: 44 }, { pos: [-2, 2.4, 9], look: [0, 3, -22], fov: 46, roll: 0.05 }, t, 0, d)],
  [W("players") - 3, (t) => push({ pos: [0, 1.4, 16.5], look: [0, 1.0, 9.5], fov: 44, roll: -0.02 }, t, 0, 0.004)],
  [W("clubs") - 3, (t) => push({ pos: [6, 2.2, -14], look: [8, 3.5, -28], fov: 46, roll: 0.04 }, t, 0, 0.005)],
  [W("ultimate") - 2, (t) => { const a = t * 0.02; return { pos: [Math.sin(a) * 3, 1.6, 6 + Math.cos(a) * 3], look: [0, 1.8, 3], fov: 52, roll: -0.04 }; }],
  [W("only") - 4, (t, d) => glide({ pos: [0, 1.0, 10], look: [0, 3, 0], fov: 48 }, { pos: [0, 0.6, 8], look: [0, 12, -2], fov: 56, roll: 0.03 }, t, 0, d)],
  [W("so", 2), (t) => push({ pos: [-3.6, 1.45, 9.2], look: [-4.6, 1.3, 6.4], fov: 40, roll: 0.03 }, t, 0, 0.005)],
  [T - 25, (t, d) => glide({ pos: [3, 2.2, 11], look: [0, 2.4, 0], fov: 48 }, BOX_FRONT(0), t, 0, d - 1)],
];
/** a second angle on the same moment: swing 35 degrees around what we look at and move in 20% */
const alt = (c: Cam, k: number): Cam => { const [lx, ly, lz] = c.look, dx = c.pos[0] - lx, dz = c.pos[2] - lz, r = (k % 2 ? 1 : -1) * 0.6;
  return { ...c, pos: [lx + (dx * Math.cos(r) - dz * Math.sin(r)) * 0.8, ly + (c.pos[1] - ly) * 0.9, lz + (dx * Math.sin(r) + dz * Math.cos(r)) * 0.8], roll: -(c.roll ?? 0), fov: (c.fov ?? 45) - 3 }; };
// a new picture about every second: shots longer than 42 frames (1.4 s) get a cut to a second angle halfway
const SHOTS: Shot[] = PLAN.flatMap(([from, cam, second], i) => { const to = PLAN[i + 1]?.[0] ?? T, d = to - from;
  if (i === 0 || i === PLAN.length - 1 || d <= 42) return [{ from, to, cam: (f: number) => cam(f - from, d) }];
  const mid = from + Math.round(d / 2);
  return [{ from, to: mid, cam: (f: number) => cam(f - from, d) }, { from: mid, to, cam: (f: number) => second ? second(f - mid, to - mid) : alt(cam(f - from, d), i) }]; });
const S = (i: number) => PLAN[i][0]; // start frame of beat i (before the extra angle cuts)
const DOF: Record<number, [number, number]> = { [S(0)]: [9, 12], [S(1)]: [9, 6], [S(2)]: [5, 14], [S(3)]: [4.5, 14], [S(4)]: [7, 10], [S(5)]: [4.2, 14], [S(6)]: [30, 0], [S(7)]: [14, 6], [S(9)]: [4, 12],
  [S(10)]: [3, 14], [S(11)]: [3, 14], [S(12)]: [10, 6], [S(13)]: [7, 10], [S(14)]: [10, 6], [S(15)]: [7, 10], [S(16)]: [14, 10], [S(17)]: [3, 12], [S(18)]: [10, 4], [S(19)]: [3, 16], [S(20)]: [9, 10] };
const HITS = [3, W("billion"), W("chose"), W("paid"), W("four"), W("billion", 2), W("no"), W("sports"), W("stayed"), W("stayed", 2), W("stayed", 3), W("lost", 2)];
const LABELS: Label[] = [
  { at: W("chose"), until: S(3), title: "EA:", joke: "NO THANKS.", color: "#1f6ae0" },
  { at: W("thirty"), until: S(4), title: "1993 → 2022", joke: "30 YEARS. ONE NAME.", color: "#1f6ae0" },
  { at: W("played"), until: S(5), title: "NOBODY SAID", joke: "\"FOOTBALL GAME\"", color: "#5a5650" },
  { at: W("hundred"), until: S(7), title: "$150,000,000", joke: "EVERY. SINGLE. YEAR.", color: "#e0a020" },
  { at: W("four"), until: S(8), title: "FOUR. LETTERS.", joke: "THAT'S IT.", color: "#d8262e" },
  { at: W("wanted"), until: S(9), title: "FIFA:", joke: "WE WANT MORE.", color: "#1f6ae0" },
  { at: W("every"), until: S(10), title: "EVERY 4 YEARS", joke: "$1,000,000,000", color: "#d8262e" },
  { at: W("bill"), until: S(11), title: "THE BILL", joke: "IT KEEPS GOING...", color: "#5a5650" },
  { at: W("twenty-three"), until: S(13), title: "2023", joke: "THE BIG SPLIT", color: "#1f6ae0" },
  { at: W("fc"), until: S(14), title: "EA SPORTS FC", joke: "SAME GAME. NEW NAME.", color: "#18a060" },
  { at: W("twist") - 4, until: S(15), title: "BUT HERE'S THE TWIST", color: "#e0a020" },
  { at: W("stayed"), until: S(16), title: "PLAYERS: STAYED", color: "#2a9a3a" },
  { at: W("stayed", 2), until: S(17), title: "CLUBS: STAYED", color: "#2a9a3a" },
  { at: W("team"), until: S(18), title: "ULTIMATE TEAM: STAYED", color: "#2a9a3a" },
  { at: W("letters", 2), until: S(19), title: "EA LOST:", joke: "4 LETTERS", color: "#d8262e" },
  { at: W("honest"), until: T - 25, title: "BE HONEST", joke: "FIFA OR FC?", color: "#1f6ae0" },
];
const LET = ["F", "I", "F", "A"];
export const Fifa: React.FC = () => {
  const f = useCurrentFrame();
  const shot = shotAt(SHOTS, f), cam = shot.cam(f);
  const dofKey = Math.max(...Object.keys(DOF).map(Number).filter((k) => k <= f)); const [focus, blur] = DOF[dofKey];
  const crack = smooth(f / (S(1) - 3)), FCF = W("sports"), fc = f >= FCF && f < S(20);
  const scr = Math.round(150e6 * smooth((f - S(6) - 2) / 30) / 1e6) * 1e6;
  const screenTex = canvasTex("scr" + scr, 1400, 760, C.screen(scr));
  const lettersOn = (f >= S(7) && f < S(9)) || (f >= S(18) && f < S(19));
  return (
    <AbsoluteFill>
      <Scene3D cam={cam} hits={HITS} bg="#7fb6e8" sun={[30, 50, 40]} exposure={1.05}>
        <Ink focus={focus} blur={blur} />
        <ambientLight intensity={0.55} />
        <Stadium screen={screenTex} />
        <Office />
        <GameBox at={[0, 0, 0]} fc={fc} crack={fc ? 0 : f >= S(20) ? 1 : crack} ry={f >= S(12) && f < FCF ? (f - S(12)) * 0.12 : 0} />
        {f >= FCF && f < S(20) && <Card k="coin" px={[200, 200]} draw={C.coin} at={[-1.55, 0.22, 0.32]} w={0.3} face={[0, 0, 0]} />}
        <Ball at={[0.9, 0.22, 1.4 + Math.max(0, S(1) - 3 - f) * 0.04]} spin={f * 0.15} />
        {/* shot 2: cash rain around the box */}
        {f >= S(1) && f < S(2) && Array.from({ length: 26 }, (_, i) => { const a = i * 2.39, r = 1.5 + (i % 5) * 0.7, y = 9 - ((f - S(1)) * 0.18 + i * 0.6) % 9;
          return <Card key={i} k="cash" px={[300, 150]} draw={C.cash} at={[Math.cos(a) * r, y, Math.sin(a) * r]} w={0.7} face={[0.3 * Math.sin(f * 0.2 + i), a + f * 0.05, 0.4 * Math.cos(f * 0.15 + i)]} />; })}
        {f >= S(2) && f < S(3) && <Toon3D look={EXEC} expr={f >= W("chose") ? "smug" : "neutral"} pose={f >= W("chose") ? "shrug" : "stand"} at={[2.4, 0, 1.4]} seed={7} />}
        {/* the "you" gamer + players */}
        {(f >= S(3) && f < S(4)) && <><Toon3D look={YOU} expr="happy" pose="hold" at={[-6.2, 0, 5.2]} seed={2} /><Card k="pad" px={[360, 220]} draw={C.pad} at={[-6.2, 0.95, 5.5]} w={0.6} />
          <Toon3D look={P1} expr="smile" pose="walk" phase={f / 18} at={[-9 + (f - S(3)) * 0.06, 0, -1]} seed={5} /><Toon3D look={P2} expr="grin" pose="walk" phase={f / 16} at={[-3 - (f - S(3)) * 0.05, 0, -3]} seed={6} /></>}
        {(f >= S(19) && f < S(20)) && <><Toon3D look={YOU} expr={f > W("call") ? "smug" : "nervous"} pose="shrug" at={[-4.6, 0, 6.4]} seed={2} /></>}
        {/* EA exec paying on the touchline + money screen */}
        {f >= S(5) && f < S(6) && <><Toon3D look={EXEC} expr="smile" pose="hold" at={[-24.5, 0, 5.5]} seed={7} />
          {Array.from({ length: 6 }, (_, i) => <Card key={i} k="cash" px={[300, 150]} draw={C.cash} at={[-24.5 + 0.55 + Math.sin(i * 2 + f * 0.1) * 0.25, 0.75 + ((f - W("paid")) > 0 ? (f - W("paid")) * 0.03 * (1 + i * 0.3) : 0), 5.9]} w={0.32} face={[0, 0, Math.sin(f * 0.2 + i) * 0.5]} />)}</>}
        {/* the four letters */}
        {lettersOn && LET.map((ch, i) => { const up = f >= S(18) ? Math.max(0, f - W("lost", 2)) * (0.35 + i * 0.05) : 0; const rise = f < S(9) ? smooth((f - S(7) - i * 3) / 12) : 1;
          const lean = f >= S(8) && f < S(9) ? smooth((f - S(8)) / 25) : 0;
          return <Card key={i} k={"L" + i} px={[320, 400]} draw={C.letter(ch)} at={[(i - 1.5) * (2.1 + lean * 0.4), (f >= S(18) ? 5.6 : 4.5 + 2 * rise) + up, (f >= S(18) ? 0.3 : 0) + lean * 3]} w={1.9 + lean * 0.8} face="full" />; })}
        {/* office: bill, stamps, calendar, whiteboard letters, exec */}
        {f >= S(9) && f < S(12) && <>
          <Toon3D look={EXEC} expr={f >= S(11) ? "angry" : f >= S(10) ? "nervous" : "neutral"} pose={f >= S(11) ? "point" : "hold"} at={O(0, 0, -3.0)} seed={7} />
          <Card k={"bill" + Math.round(Math.min(1, Math.max(0, (f - S(10) - 2) / 25)) * 10)} px={[420, 900]} draw={C.bill(Math.min(1, Math.max(0, (f - S(10) - 2) / 25)))} at={O(0.35, 0.82 + (f >= S(10) ? 0.35 : 0), -1.95)} w={0.45} face={f >= S(10) ? "cam" : [-Math.PI / 2, 0, 0.2]} />
          {f >= W("billion", 2) && f < S(10) && <Card k="b1" px={[600, 250]} draw={C.stamp("$1,000,000,000")} at={O(0, 1.3 + 0.6 * Math.max(0, 1 - (f - W("billion", 2)) / 5), -1.9)} w={0.95} face="cam" />}
          {f >= W("every") && f < S(10) && <Card k="cal4" px={[400, 400]} draw={C.calendar("EVERY", "4 YRS")} at={O(-0.9, 2.1, -4.85)} w={0.75} face={[0, 0, 0.05]} />}
          {f >= S(11) && <Card k="no" px={[600, 250]} draw={C.stamp("NO.")} at={O(0, 1.45, -2.0)} w={0.55 * (1 + 0.5 * Math.max(0, 1 - (f - S(11)) / 4))} face="cam" />}
          {LET.map((ch, i) => <Card key={i} k={"W" + i + (f >= W("billion", 2))} px={[320, 400]} draw={C.letter(ch, f >= W("billion", 2))} at={O(-4.9 + i * 0.85, 1.95, -4.88)} w={0.72} face={[0, 0, (i - 1.5) * 0.04]} />)}
        </>}
        {/* 2023 swap */}
        {f >= FCF - 6 && f < FCF + 18 && <Card k={"burst" + Math.round((f - FCF + 6) / 2)} px={[500, 500]} draw={C.burst((f - FCF + 6) / 24)} at={[0, 2.6, 0.6]} w={7} face="full" />}
        {f >= FCF && f < S(14) && Array.from({ length: 30 }, (_, i) => { const t = f - FCF, a = i * 2.39;
          return <mesh key={i} layers={1} position={[Math.cos(a) * (1 + t * 0.12), 5 + Math.sin(i) * 2 - t * 0.04 * (1 + i % 3), Math.sin(a) * (1 + t * 0.12)]} rotation={[t * 0.2 + i, t * 0.1, 0]}><planeGeometry args={[0.12, 0.2]} /><meshBasicMaterial color={["#f2c230", "#d8262e", "#1f6ae0", "#2ab84a", "#ffffff"][i % 5]} side={2} toneMapped={false} /></mesh>; })}
        {/* the twist: players, clubs, ultimate team */}
        {f >= S(15) && f < S(16) && <>
          {[P1, P2, P3, P4].map((p, i) => <Toon3D key={i} look={p} expr={i % 2 ? "grin" : "happy"} pose={f > W("stayed") ? "cheer" : "stand"} phase={f / 10 + i * 0.3} at={[(i - 1.5) * 1.5, 0, 9.5]} seed={i + 3} />)}
          {f >= W("stayed") && <Card k="tick" px={[300, 300]} draw={C.tick} at={[0, 3.0, 10]} w={1.0 * Math.min(1, (f - W("stayed")) / 4)} face="full" />}
                  </>}
        {f >= S(16) && f < S(17) && <>{Array.from({ length: 5 }, (_, i) => <Card key={i} k={"bn" + i} px={[400, 260]} draw={C.banner(i)} at={[2 + i * 3.2, 2.2 + Math.sin(f * 0.3 + i) * 0.15, -27.2]} w={2.6} face="cam" />)}
          {f >= W("stayed", 2) && <Card k="tick" px={[300, 300]} draw={C.tick} at={[8, 5.5, -24]} w={1.4} face="full" />}</>}
        {f >= S(17) && f < S(18) && Array.from({ length: 10 }, (_, i) => { const a = i * 0.63 + (f - S(17)) * 0.05; return <Card key={i} k={"gc" + i} px={[300, 420]} draw={C.goldCard(i)} at={[Math.cos(a) * 2.2, 1.2 + (i % 3) * 0.6 + Math.sin(f * 0.1 + i) * 0.2, 3 + Math.sin(a) * 2.2]} w={0.65} face="full" />; })}
        {f >= W("stayed", 3) && f < S(18) && <Card k="tick" px={[300, 300]} draw={C.tick} at={[0, 2.6, 3]} w={0.8} face="full" />}
        {f >= W("honest") && f < S(20) && <Card k="which" px={[800, 560]} draw={C.which} at={[-4.0, 1.9, 7.0]} w={0.85} face="full" />}
      </Scene3D>
      {!getInputProps().clean && <Overlay words={words} labels={LABELS} hook={["WHAT IF", "EA LOST THE NAME FIFA", "OVER $1 BILLION?"]} hookUntil={S(1)} cta={{ at: W("fc") + 12, until: S(16), text: "COMMENT: FIFA OR FC?" }} highlight={["FIFA", "$150", "BILLION", "2023", "FC", "LETTERS"]} />}
      <Audio src={staticFile("fifa/mix.wav")} />
    </AbsoluteFill>
  );
};
