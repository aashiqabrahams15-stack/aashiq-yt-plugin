// The six camera moves from engine/cam.ts, one per shot, in our own look. A sample to look at, not a video to post.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Scene3D } from "../../engine/Scene3D";
import { Ink } from "../../engine/Ink";
import { Cam, V3, tiltUp, follow, pan, slide, pushIn, craneUp } from "../../engine/cam";
import { Toon3D } from "../../engine/Toon3D";
import { FANS, Room, You, dist, rise } from "../cat/Cat";
import { Block, BlockHouse, BlockTree, Cat as Kitty, Clouds, Fizzbo, PixelGround } from "../cat/blocky";

const N = 48; export const MOVES_FRAMES = N * 6;
const SKY = "#5cc0ff";
const Trees = () => <>{[[-5, -6], [-2.6, -7], [0.4, -8], [3, -6.4], [5.4, -7.4], [-7.6, -7], [8, -6]].map(([x, z], i) => <BlockTree key={i} x={x} z={z} s={1.1} />)}</>;
const A: V3 = [-2.6, 0, 0], B: V3 = [2.6, 0, 0];
const SHOTS: [string, string, (t: number, d: number) => Cam, (t: number) => React.ReactNode][] = [
  ["1. TILT UP", SKY, tiltUp([0.3, 0.55, 5.4], [0, 0.5, 0], [0, 3.7, 0], 52), (t) => <><PixelGround /><Clouds t={t} /><Trees /><Fizzbo at={[0, 0, 0]} pose="stand" expr="angry" height={5.4} phase={t * 0.05} /><You at={[-0.85, 0, 2.2]} e="shock" h={0.8} /></>],
  ["2. FOLLOW", SKY, follow(A, B), (t) => <><PixelGround /><Clouds t={t} /><Trees /><BlockHouse at={[-3.4, 0, -4]} s={1} /><BlockHouse at={[3, 0, -4.4]} s={1.1} /><You at={[A[0] + (B[0] - A[0]) * t / (N - 1), 0, 0]} p="walk" e="happy" ph={t * 0.16} /></>],
  ["3. PAN", "#5a48b8", pan([0, 1.5, 4.6], [-1.15, 0.85, 0], [1.15, 1.2, 0]), (t) => <><Room wall="#5a48b8" floor="#3a2a7a" /><Kitty at={[-1.05, 0, 0]} mood="smug" height={1.25} phase={t * 0.04} /><You at={[1.05, 0, 0]} e="shock" p="armsUp" /></>],
  ["4. SLIDE", SKY, slide([0, 1.1, 0], [-1.9, 1.3, 4.6], [1.9, 1.3, 4.6]), (t) => <><PixelGround /><Clouds t={t} /><Trees /><Fizzbo at={[0, 0, -0.4]} expr="sly" height={1.9} phase={t * 0.06} />{[0, 1, 2, 3].map((y) => <Block key={y} p={[0, y * 0.62 + 0.31, 2.4]} s={[0.62, 0.62, 0.62]} t="log" />)}</>],
  ["5. PUSH IN", "#ff9a3a", pushIn([0.2, 1.5, 5.6], [0, 1.22, 0], 0.66, 0.06), (t) => <><Room wall="#ff9a3a" floor="#c85a1e" /><You at={[0, 0, 0]} e={t < 14 ? "smile" : "shock"} p={t < 14 ? "stand" : "armsUp"} /></>],
  ["6. CRANE UP", SKY, craneUp([0.5, 0.9, 3.4], [0, 1.0, 0], [2.2, 5.4, 9.4], [0, 0.6, -2]), (t) => <><PixelGround /><Clouds t={t} /><Trees /><You at={[0, 0, 0]} e={t < 20 ? "neutral" : "shock"} p={t < 20 ? "stand" : "armsUp"} />
    {[[-1.9, -1.6], [1.9, -1.7], [-3.4, -0.2], [3.5, -0.3], [0, -3], [-2.2, 1.7], [2.4, 1.6], [-3.4, -3.6], [3.6, -3.7]].map(([x, z], i) => <Fizzbo key={i} at={[x, 0, z]} expr="sly" height={1.7} phase={t * 0.06 + i} />)}</>],
];
export const Moves: React.FC = () => {
  const f = useCurrentFrame(), i = Math.min(5, Math.floor(f / N)), t = f - i * N, [name, bg, camOf, draw] = SHOTS[i], c = camOf(t, N);
  return <AbsoluteFill>
    <Scene3D cam={c} hits={[]} bg={bg} sun={[14, 30, 24]} exposure={1.05 + i * 0.0001}><Ink focus={dist(c)} blur={2} glow={0.15} /><ambientLight intensity={0.8} /><React.Fragment key={i}>{draw(t)}</React.Fragment></Scene3D>
    <div style={{ position: "absolute", top: 130, width: "100%", textAlign: "center", font: "900 92px Arial Black, Arial", color: "#fff", WebkitTextStroke: "18px #14101e", paintOrder: "stroke fill", transform: `scale(${rise(t, 5)})` }}>{name}</div>
  </AbsoluteFill>;
};
