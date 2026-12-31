// Our OWN toy world for the Notch story: original creatures (Bloop, Pip), candy cubes, lollipop trees, mushroom houses. Nothing copied from any game.
import React from "react";
import { canvasTex } from "../../engine/Card";
type P3 = [number, number, number];
type Kind = "grass" | "log" | "leaf" | "plank" | "cob" | "dirt";
const COL: Record<Kind, [string, string]> = { grass: ["#ff7a5a", "#ffd23a"], dirt: ["#8a5af0", "#c8a8ff"], plank: ["#2ac8c0", "#b0fff0"], cob: ["#ff5aa0", "#ffc8e0"], log: ["#ffb02a", "#fff0b0"], leaf: ["#3a8af0", "#c0e0ff"] };
const cubeTex = (t: Kind) => canvasTex("toycube_" + t, 256, 256, (g) => { const [a, b] = COL[t]; g.fillStyle = a; g.fillRect(0, 0, 256, 256); g.lineWidth = 22; g.strokeStyle = b; g.strokeRect(26, 26, 204, 204); g.fillStyle = b; g.beginPath(); g.moveTo(98, 78); g.lineTo(184, 128); g.lineTo(98, 178); g.closePath(); g.fill(); });
const M: React.FC<{ c: string }> = ({ c }) => <meshStandardMaterial color={c} roughness={0.85} />;
export const Block: React.FC<{ p: P3; s: P3; t?: Kind }> = ({ p, s, t = "grass" }) => <mesh position={p} castShadow receiveShadow><boxGeometry args={s} /><meshStandardMaterial map={cubeTex(t)} roughness={0.85} /></mesh>;
export const PixelGround: React.FC = () => <>
  <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[80, 80]} /><M c="#ffd98a" /></mesh>
  {Array.from({ length: 16 }, (_, i) => <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[((i * 37) % 130) / 10 - 6.5, 0.01, 3 - ((i * 53) % 110) / 10]} receiveShadow><circleGeometry args={[0.35 + (i % 3) * 0.2, 28]} /><M c={i % 2 ? "#ffc25a" : "#ffb8a0"} /></mesh>)}</>;
export const Clouds: React.FC<{ t: number }> = ({ t }) => <>{[[-4, 5.6, -9], [2.5, 6.4, -10], [6.5, 5.2, -9]].map(([x, y, z], i) => <group key={i} position={[x + t * 0.004, y, z]}>{[[-0.8, 0, 0.55], [0, 0.25, 0.8], [0.85, 0, 0.6]].map(([a, b, r], j) => <mesh key={j} position={[a, b, 0]}><sphereGeometry args={[r, 20, 16]} /><M c="#ffffff" /></mesh>)}</group>)}</>;
export const BlockTree: React.FC<{ x: number; z: number; s?: number }> = ({ x, z, s = 1 }) => { const c = ["#ff6aa8", "#8a5af0", "#2ac8b0"][Math.abs(Math.round(x * 3)) % 3]; return <group position={[x, 0, z]} scale={s}><mesh position={[0, 1, 0]} castShadow><cylinderGeometry args={[0.13, 0.18, 2, 14]} /><M c="#fff4e0" /></mesh><mesh position={[0, 2.6, 0]} castShadow><sphereGeometry args={[1.05, 28, 20]} /><M c={c} /></mesh></group>; };
export const BlockHouse: React.FC<{ at: P3; s?: number }> = ({ at, s = 1 }) => <group position={at} scale={s}>
  <mesh position={[0, 0.9, 0]} castShadow receiveShadow><cylinderGeometry args={[0.95, 1.1, 1.8, 28]} /><M c="#fff4e0" /></mesh>
  <mesh position={[0, 1.75, 0]} scale={[1.7, 1.15, 1.7]} castShadow><sphereGeometry args={[1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /><M c="#ff5a4a" /></mesh>
  {[[-0.7, 2.35, 1.12], [0.35, 2.6, 0.92], [0.95, 2.1, 1.12]].map((p, i) => <mesh key={i} position={p as P3}><sphereGeometry args={[0.2, 16, 12]} /><M c="#ffffff" /></mesh>)}
  <mesh position={[0, 0.55, 1.0]}><boxGeometry args={[0.55, 1.1, 0.15]} /><M c="#2a9ae0" /></mesh></group>;
// Bloop: coral pear body, mint horns, big eyes, little feet
type FE = "sly" | "angry" | "scared" | "dazed";
const Critter: React.FC<{ at: P3; h: number; body: string; belly: string; horn: string; e: FE; phase: number }> = ({ at, h, body, belly, horn, e, phase }) => { const hop = Math.abs(Math.sin(phase * Math.PI * 2)) * 0.03, big = e === "scared" ? 1.35 : 1; return <group position={[at[0], at[1] + hop, at[2]]} scale={h} rotation={[0, 0, Math.sin(phase * Math.PI * 2) * 0.04]}>
  <mesh position={[0, 0.34, 0]} scale={[1, 0.95, 0.9]} castShadow><sphereGeometry args={[0.32, 32, 24]} /><M c={body} /></mesh>
  <mesh position={[0, 0.62, 0]} scale={[1, 1, 0.9]} castShadow><sphereGeometry args={[0.25, 32, 24]} /><M c={body} /></mesh>
  <mesh position={[0, 0.32, 0.13]} scale={[0.75, 0.8, 0.6]}><sphereGeometry args={[0.3, 28, 20]} /><M c={belly} /></mesh>
  {[-1, 1].map((s) => <React.Fragment key={s}><mesh position={[s * 0.13, 0.9, 0]} rotation={[0, 0, -s * 0.35]} castShadow><coneGeometry args={[0.06, 0.2, 16]} /><M c={horn} /></mesh>
    <mesh position={[s * 0.14, 0.05, 0.08]} scale={[1, 0.6, 1.3]} castShadow><sphereGeometry args={[0.1, 18, 12]} /><M c={horn} /></mesh>
    <mesh position={[s * 0.1, 0.67, 0.19]} scale={big}><sphereGeometry args={[0.068, 18, 14]} /><M c="#ffffff" /></mesh><mesh position={[s * 0.1, 0.67, 0.19 + 0.058 * big]}><sphereGeometry args={[0.032, 14, 10]} /><M c="#1a1424" /></mesh>
    {e === "angry" && <mesh position={[s * 0.1, 0.765, 0.23]} rotation={[0, 0, s * 0.45]}><boxGeometry args={[0.13, 0.03, 0.03]} /><M c="#1a1424" /></mesh>}</React.Fragment>)}
  <mesh position={[0, 0.555, 0.235]} scale={e === "scared" ? [0.8, 1.2, 0.5] : [1.5, 0.4, 0.5]}><sphereGeometry args={[0.04, 16, 12]} /><M c="#5a1d26" /></mesh></group>; };
export const Fizzbo: React.FC<{ at: P3; expr?: FE; height?: number; phase?: number }> = ({ at, expr = "sly", height = 1.6, phase = 0 }) => <Critter at={at} h={height * 1.05} body="#ff7a4a" belly="#ffe0b8" horn="#3ad8b0" e={expr} phase={phase} />;
export const Cat: React.FC<{ at: P3; mood?: "calm" | "smug" | "sleep" | "shock"; height?: number; phase?: number }> = ({ at, mood = "calm", height = 0.8, phase = 0 }) => <Critter at={at} h={height} body="#8a6af8" belly="#e4d8ff" horn="#ffd23a" e={mood === "shock" ? "scared" : "sly"} phase={phase} />;
