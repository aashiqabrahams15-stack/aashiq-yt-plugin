// The look of our 22k Creeper hit: blocky green Creeper, blocky cat, pixel grass, trees and house. Every texture is drawn here, none is taken from the game.
import React from "react";
import * as THREE from "three";
import { canvasTex } from "../../engine/Card";
export type FPose = "stand" | "sneak" | "run" | "scared";
export type FExpr = "sly" | "angry" | "scared" | "dazed";
export type CMood = "calm" | "smug" | "sleep" | "shock";
type P3 = [number, number, number];

const rnd = (i: number) => { const x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); };
const near = (t: THREE.Texture) => { t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; return t; };
const noise = (key: string, pal: string[], n = 8, over?: (g: CanvasRenderingContext2D) => void) => near(canvasTex(key, n, n, (g) => {
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { g.fillStyle = pal[Math.floor(rnd(x * 31 + y * 17 + key.length * 5) * pal.length)]; g.fillRect(x, y, 1, 1); } over?.(g); }));
const px = (g: CanvasRenderingContext2D, c: string, r: number[][]) => { g.fillStyle = c; r.forEach(([x, y, w, h]) => g.fillRect(x, y, w, h)); };

const SKIN = ["#3fae35", "#58c84a", "#2f8f2c", "#74d864", "#4aba3e", "#8ae07a"], LIT = ["#d8ffd0", "#f4fff0", "#b8f4a8", "#ffffff"];
const face = (e: FExpr) => (g: CanvasRenderingContext2D) => { const K = "#0a140a";
  if (e === "scared") { px(g, "#ffffff", [[1, 1, 2, 3], [5, 1, 2, 3]]); px(g, K, [[2, 2, 1, 1], [5, 2, 1, 1], [3, 5, 2, 2]]); return; }
  px(g, K, [[1, 2, 2, 2], [5, 2, 2, 2], [3, 4, 2, 3], [2, 5, 1, 3], [5, 5, 1, 3]]); };
const Part: React.FC<{ p: P3; s: P3; skin: THREE.Texture; front?: THREE.Texture }> = ({ p, s, skin, front }) => <mesh position={p} castShadow receiveShadow><boxGeometry args={s} />
  {[0, 1, 2, 3, 4, 5].map((i) => <meshStandardMaterial key={i} attach={`material-${i}`} map={i === 4 && front ? front : skin} roughness={0.95} />)}</mesh>;

/** same props as the old monster, so every scene keeps its timing. height = metres to the top of the head */
export const Fizzbo: React.FC<{ at: P3; pose?: FPose; expr?: FExpr; height?: number; phase?: number; lit?: boolean; flip?: boolean; tilt?: number }> = ({ at, pose = "stand", expr = "sly", height = 1.5, phase = 0, lit = false, flip = false, tilt = 0 }) => {
  const pal = lit ? LIT : SKIN, id = lit ? "L" : "N", skin = noise("crSkin" + id, pal), front = noise("crFace" + id + expr, pal, 8, face(expr)), foot = noise("crFootxx" + id, pal, 8, (g) => px(g, "#1c3a1c", [[0, 6, 8, 2]]));
  const sw = Math.sin(phase * Math.PI * 2) * (pose === "run" ? 0.75 : pose === "sneak" ? 0.35 : 0), ry = pose === "run" ? 0.85 : pose === "sneak" ? 0.7 : pose === "scared" ? -0.12 : 0.28;
  return <group position={at} rotation={[pose === "scared" ? -0.1 : pose === "sneak" ? 0.06 : 0, flip ? ry : ry * 0.8, tilt]} scale={height / 1.7}>
    {[-1, 1].map((x) => [-1, 1].map((z) => <group key={x + "" + z} position={[x * 0.13, 0.38, z * 0.2]} rotation={[(x * z > 0 ? sw : -sw), 0, 0]}><Part p={[0, -0.19, 0]} s={[0.25, 0.38, 0.25]} skin={foot} /></group>))}
    <Part p={[0, 0.76, 0]} s={[0.5, 0.78, 0.27]} skin={skin} />
    <group position={[0, 1.42, 0]} rotation={[0, pose === "scared" ? Math.sin(phase * 40) * 0.08 : 0, pose === "stand" && expr === "angry" ? 0.05 : 0]}><Part p={[0, 0, 0]} s={[0.56, 0.56, 0.56]} skin={skin} front={front} /></group>
  </group>; };

const FUR = ["#f0a040", "#e8923a", "#f6b25a", "#dd8430"], CREAM = ["#fff0d8", "#fbe6c4", "#ffffff"];
const catFace = (m: CMood) => (g: CanvasRenderingContext2D) => { px(g, "#fff0d8", [[2, 5, 6, 4]]); px(g, "#c8702a", [[2, 0, 1, 2], [4, 0, 2, 2], [7, 0, 1, 2]]); px(g, "#ff7a90", [[4, 5, 2, 1]]); px(g, "#4a2010", [[4, 7, 2, 1]]);
  if (m === "sleep") px(g, "#2a140a", [[1, 4, 3, 1], [6, 4, 3, 1]]); else if (m === "smug") { px(g, "#7ae04a", [[1, 4, 3, 1], [6, 4, 3, 1]]); px(g, "#2a140a", [[1, 3, 3, 1], [6, 3, 3, 1], [3, 4, 1, 1], [6, 4, 1, 1]]); }
  else { px(g, "#7ae04a", [[1, 2, 3, 3], [6, 2, 3, 3]]); px(g, "#101010", m === "shock" ? [[2, 3, 1, 1], [7, 3, 1, 1]] : [[2, 2, 1, 3], [7, 2, 1, 3]]); } };
export const Cat: React.FC<{ at: P3; mood?: CMood; height?: number; phase?: number }> = ({ at, mood = "calm", height = 0.7, phase = 0 }) => {
  const fur = noise("catFur", FUR), cream = noise("catCream", CREAM), front = noise("catFace" + mood, FUR, 10, catFace(mood)), w = Math.sin(phase * Math.PI * 2);
  const Head = ({ p }: { p: P3 }) => <group position={p} rotation={[0, 0, w * 0.05]}><Part p={[0, 0, 0]} s={[0.46, 0.38, 0.36]} skin={fur} front={front} />{[-1, 1].map((s) => <Part key={s} p={[s * 0.15, 0.24, 0]} s={[0.12, 0.12, 0.1]} skin={fur} />)}</group>;
  return <group position={at} rotation={[0, 0.25, 0]} scale={height}>
    {mood === "sleep" ? <><Part p={[-0.12, 0.17, 0]} s={[0.85, 0.32, 0.44]} skin={fur} /><Head p={[0.38, 0.2, 0.2]} /><group position={[-0.5, 0.1, 0.1]} rotation={[0, 0.7 + w * 0.2, 0]}><Part p={[0.1, 0, 0.18]} s={[0.55, 0.12, 0.12]} skin={fur} /></group></>
      : <><Part p={[0, 0.3, -0.12]} s={[0.36, 0.52, 0.34]} skin={fur} front={cream} />{[-1, 1].map((s) => <React.Fragment key={s}><Part p={[s * 0.11, 0.16, 0.12]} s={[0.12, 0.32, 0.12]} skin={cream} /><Part p={[s * 0.2, 0.07, -0.05]} s={[0.14, 0.14, 0.36]} skin={fur} /></React.Fragment>)}<Head p={[0, 0.75, 0.04]} />
        <group position={[0.16, 0.08, -0.28]} rotation={[0, 0, -0.5 + w * 0.35]}><Part p={[0.05, 0.27, 0]} s={[0.1, 0.55, 0.1]} skin={fur} /></group></>}
  </group>; };

// ---- block world
const GRASS = ["#5cc03a", "#6ad046", "#4fb030", "#7ade56"], DIRT = ["#8a5a32", "#7a4e2a", "#966640"], LOG = ["#6a4a2a", "#5a3e22", "#7a5632"], LEAF = ["#2e8a1e", "#3a9a26", "#257a18", "#46a62e"], PLANK = ["#c89a5a", "#b8894a", "#d4a868"], COB = ["#8a8a92", "#9a9aa2", "#74747c"];
const side = () => near(canvasTex("blkSide", 16, 16, (g) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const p = y < 4 + (rnd(x * 7) > 0.5 ? 1 : 0) ? GRASS : DIRT; g.fillStyle = p[Math.floor(rnd(x * 31 + y * 17) * p.length)]; g.fillRect(x, y, 1, 1); } }));
export const Block: React.FC<{ p: P3; t?: "grass" | "log" | "leaf" | "plank" | "cob" | "dirt"; s?: P3 }> = ({ p, t = "grass", s = [1, 1, 1] }) => { const m = t === "grass" ? side() : noise("blk" + t, { log: LOG, leaf: LEAF, plank: PLANK, cob: COB, dirt: DIRT }[t], 16);
  return <Part p={p} s={s} skin={m} />; };
const floorTex = (key: string, pal: string[]) => { const t = noise(key, pal, 64); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(7, 5); return t; };
export const PixelGround: React.FC<{ kind?: "grass" | "night" | "sand" }> = ({ kind = "grass" }) => <mesh position={[0, 0, -4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[56, 40]} /><meshStandardMaterial map={floorTex("fl" + kind, { grass: GRASS, night: ["#2a6a4a", "#317a54", "#245c40"], sand: ["#f4d890", "#ecca7c", "#fae4a8"] }[kind])} roughness={1} /></mesh>;
export const BlockTree: React.FC<{ x: number; z: number; s?: number }> = ({ x, z, s = 1 }) => <group position={[x, 0, z]} scale={s * 0.62}>{[0, 1, 2].map((y) => <Block key={y} p={[0, y + 0.5, 0]} t="log" />)}<Block p={[0, 3.5, 0]} s={[3, 1.4, 3]} t="leaf" /><Block p={[0, 4.7, 0]} s={[1.8, 1.1, 1.8]} t="leaf" /></group>;
export const BlockHouse: React.FC<{ at: P3; s?: number }> = ({ at, s = 1 }) => <group position={at} scale={s}>
  <Block p={[0, 0.2, 0]} s={[2.5, 0.4, 2]} t="cob" /><Block p={[0, 1.1, 0]} s={[2.4, 1.5, 1.9]} t="plank" />{[-1.2, 1.2].map((x) => <Block key={x} p={[x, 0.95, 0.95]} s={[0.26, 1.9, 0.26]} t="log" />)}
  {[0, 1, 2, 3].map((i) => <Block key={i} p={[0, 2.0 + i * 0.3, 0]} s={[2.9 - i * 0.62, 0.32, 2.4 - i * 0.2]} t="log" />)}
  <mesh position={[0, 0.75, 1.0]}><boxGeometry args={[0.55, 1.1, 0.1]} /><meshStandardMaterial color="#7a4a22" /></mesh><mesh position={[0.16, 0.72, 1.07]}><boxGeometry args={[0.08, 0.08, 0.06]} /><meshStandardMaterial color="#ffd23a" /></mesh>
  {[-0.75, 0.75].map((x) => <mesh key={x} position={[x, 1.2, 0.98]}><boxGeometry args={[0.45, 0.45, 0.08]} /><meshStandardMaterial color="#9ae0ff" emissive="#3a7090" /></mesh>)}</group>;
export const Clouds: React.FC<{ t: number }> = ({ t }) => <>{[[-3.4, 6.2, 3], [2.6, 7, 3.6], [6, 5.8, 2.6]].map(([x, y, w], i) => <mesh key={i} position={[x + t * 0.008, y, -14]}><boxGeometry args={[w, 0.6, 1.4]} /><meshBasicMaterial color="#ffffff" /></mesh>)}</>;
