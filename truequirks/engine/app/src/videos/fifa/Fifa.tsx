// "What if EA lost the name FIFA over a billion dollars?" - 20 shots timed to voice.json (frame numbers = word starts at 30 fps).
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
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

export const FIFA_FRAMES = 770;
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
const BOX_FRONT = (f: number, k: number): Cam => push({ pos: [0.8, 1.0, 9.6], look: [0, 3.4, 0], fov: 46, roll: -0.03 }, f, 0, 0.0035 + 0.002 * k);
const SHOTS: Shot[] = [
  { from: 0, to: 43, cam: (f) => BOX_FRONT(f, 0) },
  { from: 43, to: 79, cam: (f) => { const a = 0.9 - (f - 43) * 0.012; return { pos: [Math.sin(a) * 9, 3.2, Math.cos(a) * 9], look: [0, 2.6, 0], fov: 50, roll: 0.04 }; } },
  { from: 79, to: 119, cam: (f) => push({ pos: [-4.6, 1.5, 9.6], look: [-6.2, 1.2, 5.2], fov: 42, roll: 0.03 }, f, 79, 0.004) },
  { from: 119, to: 170, cam: (f) => glide({ pos: [2.2, 1.6, 8.6], look: [0, 2.8, 0], fov: 42 }, { pos: [0.6, 2.2, 6.4], look: [0, 3.0, 0], fov: 40, roll: -0.04 }, f, 119, 168) },
  { from: 170, to: 212, cam: (f) => push({ pos: [-22, 1.6, 9], look: [-24.5, 1.2, 5.5], fov: 44, roll: -0.03 }, f, 170, 0.004) },
  { from: 212, to: 248, cam: (f) => glide({ pos: [-14, 6, 6], look: [-45, 17.5, 0], fov: 44 }, { pos: [-20, 9, 3], look: [-45, 18, 0], fov: 38, roll: 0.03 }, f, 212, 246) },
  { from: 248, to: 283, cam: (f) => push({ pos: [0, 3.2, 15], look: [0, 6.5, 0], fov: 48, roll: 0.02 }, f, 248, 0.004) },
  { from: 283, to: 313, cam: (f) => glide({ pos: [0, 3.2, 15], look: [0, 6.8, 0], fov: 46 }, { pos: [0, 5.0, 11.5], look: [0, 7.4, 1.5], fov: 46, roll: -0.05 }, f, 283, 312) },
  { from: 313, to: 368, cam: (f) => push({ pos: O(0.5, 1.7, 1.6), look: O(0, 1.15, -2.4), fov: 44, roll: 0.03 }, f, 313, 0.004) },
  { from: 368, to: 408, cam: (f) => push({ pos: O(-3.5, 1.8, 1.4), look: O(-3.6, 1.9, -4.9), fov: 46, roll: -0.03 }, f, 368, 0.004) },
  { from: 408, to: 437, cam: (f) => push({ pos: O(0.4, 1.5, 0.6), look: O(0, 1.2, -2.6), fov: 42, roll: 0.03 }, f, 408, 0.005) },
  { from: 437, to: 461, cam: (f) => push({ pos: O(0.3, 1.55, 0.4), look: O(0, 1.35, -2.8), fov: 40, roll: -0.04 }, f, 437, 0.008) },
  { from: 461, to: 503, cam: (f) => { const a = -0.6 + (f - 461) * 0.01; return { pos: [Math.sin(a) * 10, 2.4, Math.cos(a) * 10], look: [0, 2.6, 0], fov: 46, roll: 0.03 }; } },
  { from: 503, to: 547, cam: (f) => glide({ pos: [0, 1.2, 9], look: [0, 2.6, 0], fov: 48 }, { pos: [0, 1.6, 6], look: [0, 2.8, 0], fov: 44, roll: -0.03 }, f, 503, 545) },
  { from: 547, to: 570, cam: (f) => glide({ pos: [6, 2.0, 8], look: [0, 2.5, 0], fov: 44 }, { pos: [-2, 2.4, 9], look: [0, 3, -22], fov: 46, roll: 0.05 }, f, 547, 566) },
  { from: 570, to: 591, cam: (f) => push({ pos: [0, 1.4, 16.5], look: [0, 1.0, 9.5], fov: 44, roll: -0.02 }, f, 570, 0.004) },
  { from: 591, to: 609, cam: (f) => push({ pos: [6, 2.2, -14], look: [8, 3.5, -28], fov: 46, roll: 0.04 }, f, 591, 0.005) },
  { from: 609, to: 650, cam: (f) => { const a = (f - 609) * 0.02; return { pos: [Math.sin(a) * 3, 1.6, 6 + Math.cos(a) * 3], look: [0, 1.8, 3], fov: 52, roll: -0.04 }; } },
  { from: 650, to: 710, cam: (f) => glide({ pos: [0, 1.0, 10], look: [0, 3, 0], fov: 48 }, { pos: [0, 0.6, 8], look: [0, 12, -2], fov: 56, roll: 0.03 }, f, 650, 705) },
  { from: 710, to: 745, cam: (f) => push({ pos: [-3.6, 1.45, 9.2], look: [-4.6, 1.3, 6.4], fov: 40, roll: 0.03 }, f, 710, 0.005) },
  { from: 745, to: FIFA_FRAMES, cam: (f) => glide({ pos: [3, 2.2, 11], look: [0, 2.4, 0], fov: 48 }, BOX_FRONT(0, 0), f, 745, FIFA_FRAMES - 1) },
];
const DOF: Record<number, [number, number]> = { 0: [7, 12], 79: [4.5, 14], 119: [5, 10], 170: [4.2, 14], 212: [30, 0], 248: [14, 6], 313: [2.6, 12], 368: [4, 10], 408: [2.8, 14], 437: [2.6, 14], 461: [10, 6], 503: [7, 10], 547: [10, 6], 570: [7, 10], 591: [14, 10], 609: [3, 12], 650: [10, 4], 710: [3, 16], 745: [9, 10] };
const HITS = [3, 43, 185, 251, 315, 437, 512, 582, 599, 624, 668];
const LABELS: Label[] = [
  { at: 91, until: 133, title: "1993 → 2022", joke: "30 YEARS. ONE NAME.", color: "#1f6ae0" },
  { at: 136, until: 170, title: "NOBODY SAID", joke: "\"FOOTBALL GAME\"", color: "#5a5650" },
  { at: 199, until: 248, title: "$150,000,000", joke: "EVERY. SINGLE. YEAR.", color: "#e0a020" },
  { at: 251, until: 283, title: "FOUR. LETTERS.", joke: "THAT'S IT.", color: "#d8262e" },
  { at: 295, until: 313, title: "FIFA:", joke: "WE WANT MORE.", color: "#1f6ae0" },
  { at: 332, until: 368, title: "EVERY 4 YEARS", joke: "$1,000,000,000", color: "#d8262e" },
  { at: 374, until: 408, title: "SAME 4 LETTERS", joke: "BIGGER PRICE TAG", color: "#7a4ab8" },
  { at: 424, until: 437, title: "THE BILL", joke: "IT KEEPS GOING...", color: "#5a5650" },
  { at: 466, until: 503, title: "2023", joke: "THE BIG SPLIT", color: "#1f6ae0" },
  { at: 519, until: 547, title: "EA SPORTS FC", joke: "SAME GAME. NEW NAME.", color: "#18a060" },
  { at: 550, until: 570, title: "BUT HERE'S THE TWIST", color: "#e0a020" },
  { at: 582, until: 591, title: "PLAYERS: STAYED", color: "#2a9a3a" },
  { at: 599, until: 609, title: "CLUBS: STAYED", color: "#2a9a3a" },
  { at: 618, until: 650, title: "ULTIMATE TEAM: STAYED", color: "#2a9a3a" },
  { at: 679, until: 710, title: "EA LOST:", joke: "4 LETTERS", color: "#d8262e" },
  { at: 715, until: 745, title: "BE HONEST", joke: "FIFA OR FC?", color: "#1f6ae0" },
];
const LET = ["F", "I", "F", "A"];
export const Fifa: React.FC = () => {
  const f = useCurrentFrame();
  const shot = shotAt(SHOTS, f), cam = shot.cam(f);
  const dofKey = Math.max(...Object.keys(DOF).map(Number).filter((k) => k <= f)); const [focus, blur] = DOF[dofKey];
  const crack = smooth(f / 40), fc = f >= 512 && f < 745;
  const scr = Math.round(150e6 * smooth((f - 214) / 30) / 1e6) * 1e6;
  const screenTex = canvasTex("scr" + scr, 1400, 760, C.screen(scr));
  const lettersOn = (f >= 248 && f < 313) || (f >= 650 && f < 710);
  return (
    <AbsoluteFill>
      <Scene3D cam={cam} hits={HITS} bg="#7fb6e8" sun={[30, 50, 40]} exposure={1.05}>
        <Ink focus={focus} blur={blur} />
        <ambientLight intensity={0.55} />
        <Stadium screen={screenTex} />
        <Office />
        <GameBox at={[0, 0, 0]} fc={fc} crack={fc ? 0 : f >= 745 ? 1 : crack} ry={f >= 461 && f < 512 ? (f - 461) * 0.12 : 0} />
        {f >= 512 && f < 745 && <Card k="coin" px={[200, 200]} draw={C.coin} at={[-1.55, 0.22, 0.32]} w={0.3} face={[0, 0, 0]} />}
        <Ball at={[0.9, 0.22, 1.4 + Math.max(0, 40 - f) * 0.04]} spin={f * 0.15} />
        {/* shot 2: cash rain around the box */}
        {f >= 43 && f < 79 && Array.from({ length: 26 }, (_, i) => { const a = i * 2.39, r = 1.5 + (i % 5) * 0.7, y = 9 - ((f - 43) * 0.18 + i * 0.6) % 9;
          return <Card key={i} k="cash" px={[300, 150]} draw={C.cash} at={[Math.cos(a) * r, y, Math.sin(a) * r]} w={0.7} face={[0.3 * Math.sin(f * 0.2 + i), a + f * 0.05, 0.4 * Math.cos(f * 0.15 + i)]} />; })}
        {/* the "you" gamer + players */}
        {(f >= 79 && f < 119) && <><Toon3D look={YOU} expr="happy" pose="hold" at={[-6.2, 0, 5.2]} seed={2} /><Card k="pad" px={[360, 220]} draw={C.pad} at={[-6.2, 0.95, 5.5]} w={0.6} />
          <Toon3D look={P1} expr="smile" pose="walk" phase={f / 18} at={[-9 + (f - 79) * 0.06, 0, -1]} seed={5} /><Toon3D look={P2} expr="grin" pose="walk" phase={f / 16} at={[-3 - (f - 79) * 0.05, 0, -3]} seed={6} /></>}
        {(f >= 710 && f < 745) && <><Toon3D look={YOU} expr={f > 734 ? "smug" : "nervous"} pose="shrug" at={[-4.6, 0, 6.4]} seed={2} /></>}
        {/* EA exec paying on the touchline + money screen */}
        {f >= 170 && f < 212 && <><Toon3D look={EXEC} expr="smile" pose="hold" at={[-24.5, 0, 5.5]} seed={7} />
          {Array.from({ length: 6 }, (_, i) => <Card key={i} k="cash" px={[300, 150]} draw={C.cash} at={[-24.5 + 0.55 + Math.sin(i * 2 + f * 0.1) * 0.25, 0.75 + ((f - 185) > 0 ? (f - 185) * 0.03 * (1 + i * 0.3) : 0), 5.9]} w={0.32} face={[0, 0, Math.sin(f * 0.2 + i) * 0.5]} />)}</>}
        {/* the four letters */}
        {lettersOn && LET.map((ch, i) => { const up = f >= 650 ? Math.max(0, f - 668) * (0.35 + i * 0.05) : 0; const rise = f < 313 ? smooth((f - 248 - i * 3) / 12) : 1;
          const lean = f >= 283 && f < 313 ? smooth((f - 283) / 25) : 0;
          return <Card key={i} k={"L" + i} px={[320, 400]} draw={C.letter(ch)} at={[(i - 1.5) * (2.1 + lean * 0.4), (f >= 650 ? 5.6 : 4.5 + 2 * rise) + up, (f >= 650 ? 0.3 : 0) + lean * 3]} w={1.9 + lean * 0.8} face="full" />; })}
        {/* office: bill, stamps, calendar, whiteboard letters, exec */}
        {f >= 313 && f < 461 && <>
          <Toon3D look={EXEC} expr={f >= 437 ? "angry" : f >= 408 ? "nervous" : "neutral"} pose={f >= 437 ? "point" : "hold"} at={O(0, 0, -3.0)} seed={7} />
          <Card k={"bill" + Math.round(Math.min(1, Math.max(0, (f - 410) / 25)) * 10)} px={[420, 900]} draw={C.bill(Math.min(1, Math.max(0, (f - 410) / 25)))} at={O(0.35, 0.82 + (f >= 408 ? 0.35 : 0), -1.95)} w={0.45} face={f >= 408 ? "cam" : [-Math.PI / 2, 0, 0.2]} />
          {f >= 315 && f < 368 && <Card k="b1" px={[600, 250]} draw={C.stamp("$1,000,000,000")} at={O(0, 1.3 + 0.6 * Math.max(0, 1 - (f - 315) / 5), -1.9)} w={0.95} face="cam" />}
          {f >= 332 && f < 368 && <Card k="cal4" px={[400, 400]} draw={C.calendar("EVERY", "4 YRS")} at={O(-0.9, 2.1, -4.85)} w={0.75} face={[0, 0, 0.05]} />}
          {f >= 437 && <Card k="no" px={[600, 250]} draw={C.stamp("NO.")} at={O(0, 1.45, -2.0)} w={0.55 * (1 + 0.5 * Math.max(0, 1 - (f - 437) / 4))} face="cam" />}
          {LET.map((ch, i) => <Card key={i} k={"W" + i + (f >= 374)} px={[320, 400]} draw={C.letter(ch, f >= 374)} at={O(-4.9 + i * 0.85, 1.95, -4.88)} w={0.72} face={[0, 0, (i - 1.5) * 0.04]} />)}
        </>}
        {/* 2023 swap */}
        {f >= 506 && f < 530 && <Card k={"burst" + Math.round((f - 506) / 2)} px={[500, 500]} draw={C.burst((f - 506) / 24)} at={[0, 2.6, 0.6]} w={7} face="full" />}
        {f >= 512 && f < 547 && Array.from({ length: 30 }, (_, i) => { const t = f - 512, a = i * 2.39;
          return <mesh key={i} layers={1} position={[Math.cos(a) * (1 + t * 0.12), 5 + Math.sin(i) * 2 - t * 0.04 * (1 + i % 3), Math.sin(a) * (1 + t * 0.12)]} rotation={[t * 0.2 + i, t * 0.1, 0]}><planeGeometry args={[0.12, 0.2]} /><meshBasicMaterial color={["#f2c230", "#d8262e", "#1f6ae0", "#2ab84a", "#ffffff"][i % 5]} side={2} toneMapped={false} /></mesh>; })}
        {/* the twist: players, clubs, ultimate team */}
        {f >= 570 && f < 591 && <>
          {[P1, P2, P3, P4].map((p, i) => <Toon3D key={i} look={p} expr={i % 2 ? "grin" : "happy"} pose={f > 582 ? "cheer" : "stand"} phase={f / 10 + i * 0.3} at={[(i - 1.5) * 1.5, 0, 9.5]} seed={i + 3} />)}
          {f >= 582 && <Card k="tick" px={[300, 300]} draw={C.tick} at={[0, 3.0, 10]} w={1.0 * Math.min(1, (f - 582) / 4)} face="full" />}
                  </>}
        {f >= 591 && f < 609 && <>{Array.from({ length: 5 }, (_, i) => <Card key={i} k={"bn" + i} px={[400, 260]} draw={C.banner(i)} at={[2 + i * 3.2, 2.2 + Math.sin(f * 0.3 + i) * 0.15, -27.2]} w={2.6} face="cam" />)}
          {f >= 599 && <Card k="tick" px={[300, 300]} draw={C.tick} at={[8, 5.5, -24]} w={1.4} face="full" />}</>}
        {f >= 609 && f < 650 && Array.from({ length: 10 }, (_, i) => { const a = i * 0.63 + (f - 609) * 0.05; return <Card key={i} k={"gc" + i} px={[300, 420]} draw={C.goldCard(i)} at={[Math.cos(a) * 2.2, 1.2 + (i % 3) * 0.6 + Math.sin(f * 0.1 + i) * 0.2, 3 + Math.sin(a) * 2.2]} w={0.65} face="full" />; })}
        {f >= 624 && f < 650 && <Card k="tick" px={[300, 300]} draw={C.tick} at={[0, 2.6, 3]} w={0.8} face="full" />}
        {f >= 715 && f < 745 && <Card k="which" px={[800, 560]} draw={C.which} at={[-4.0, 1.9, 7.0]} w={0.85} face="full" />}
      </Scene3D>
      <Overlay words={words} labels={LABELS} hook={["WHAT IF", "EA LOST THE NAME FIFA", "OVER $1 BILLION?"]} hookUntil={43} highlight={["FIFA", "$150", "BILLION", "2023", "FC", "LETTERS"]} />
      <Audio src={staticFile("fifa/mix.wav")} />
    </AbsoluteFill>
  );
};
