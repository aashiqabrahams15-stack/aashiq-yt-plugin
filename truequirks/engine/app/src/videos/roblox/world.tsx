// Roblox short sets in the True Quirks look (all our own designs, no real logos):
// an "obby" of floating stud platforms over a void, blocky avatars, and a year-2000 PC room (OFF).
import React from "react";
import * as THREE from "three";
import { canvasTex, INK, txt, rect } from "../../engine/Card";
import { Box } from "../fifa/world";

export const OFF: [number, number, number] = [200, 0, 0];
const studTex = (c: string) => { const t = canvasTex("stud" + c, 256, 256, (g) => {
  g.fillStyle = c; g.fillRect(0, 0, 256, 256);
  for (const [x, y] of [[64, 64], [192, 64], [64, 192], [192, 192]]) { g.fillStyle = "rgba(255,255,255,0.18)"; g.beginPath(); g.arc(x - 4, y - 4, 34, 0, 7); g.fill(); g.fillStyle = "rgba(0,0,0,0.12)"; g.beginPath(); g.arc(x + 4, y + 4, 34, 0, 7); g.fill(); }
  g.strokeStyle = "rgba(0,0,0,0.25)"; g.lineWidth = 4; g.strokeRect(0, 0, 256, 256); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const Plat: React.FC<{ p: [number, number, number]; s: [number, number, number]; c: string }> = ({ p, s, c }) => {
  const t = studTex(c).clone(); t.needsUpdate = true; t.repeat.set(s[0] / 2, s[2] / 2);
  return <mesh position={p} castShadow receiveShadow><boxGeometry args={s} /><meshStandardMaterial color="#ffffff" map={t} roughness={0.8} /></mesh>; };
const signTex = (s: string, c: string) => canvasTex("sign" + s, 512, 200, (g) => { rect(g, 8, 8, 496, 184, c, 10); txt(g, s, 256, 104, 84, "#ffffff", 12); });
const Sign: React.FC<{ p: [number, number, number]; s: string; c: string; ry?: number }> = ({ p, s, c, ry = 0 }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Box p={[0, 0.9, 0]} s={[0.12, 1.8, 0.12]} c="#6a4a30" />
    <mesh position={[0, 1.9, 0.07]}><planeGeometry args={[1.6, 0.62]} /><meshStandardMaterial map={signTex(s, c)} roughness={0.9} /></mesh>
    <Box p={[0, 1.9, 0]} s={[1.66, 0.68, 0.1]} c="#5a3a22" />
  </group>);
const Tree: React.FC<{ p: [number, number, number]; k?: number }> = ({ p, k = 0 }) => (
  <group position={p}><Box p={[0, 0.8, 0]} s={[0.4, 1.6, 0.4]} c="#7a4a26" />
    <Box p={[0, 2.0, 0]} s={[1.5, 1.1, 1.5]} c={k % 2 ? "#3aa84a" : "#2e9a44"} /><Box p={[0, 2.8, 0]} s={[0.9, 0.7, 0.9]} c="#4cc05a" /></group>);
/** the obby: start pad at the origin, platforms leading off toward -z, lava-glow void far below, blocky clouds */
export const Obby: React.FC<{ t: number; sign?: string }> = ({ t, sign = "SPWAN" }) => {
  const cols = ["#e8423a", "#2f7de0", "#f2c230", "#36b856", "#a05ad8", "#f08a2c"];
  return (
    <group>
      <Plat p={[0, -0.5, 0]} s={[10, 1, 10]} c="#9aa4b4" />
      <Plat p={[0, 0.02, 0]} s={[2.4, 0.06, 2.4]} c="#3ac06a" />
      {Array.from({ length: 9 }, (_, i) => <Plat key={i} p={[Math.sin(i * 1.3) * 3, -0.25 + (i % 3) * 0.35, -7 - i * 3.2]} s={[2.2, 0.5, 2.2]} c={cols[i % 6]} />)}
      <Plat p={[0, -0.4, -38]} s={[12, 0.8, 8]} c="#9aa4b4" />
      {/* spinning bar + moving block: something always moves */}
      <mesh position={[Math.sin(-9 * 1.3) * 0, 0.9, -13.4]} rotation={[0, t * 0.08, 0]} castShadow><boxGeometry args={[5, 0.3, 0.3]} /><meshStandardMaterial color="#e8423a" roughness={0.6} /></mesh>
      <Plat p={[4 + Math.sin(t * 0.05) * 2.5, 0.3, -20]} s={[2, 0.4, 2]} c="#f2c230" />
      {/* the void: glowing "lava" sheet far below */}
      <mesh position={[0, -14, -15]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[400, 400]} /><meshBasicMaterial color="#ff6a2a" toneMapped={false} /></mesh>
      <Tree p={[-3.6, 0, -3.4]} /><Tree p={[3.8, 0, 2.6]} k={1} /><Tree p={[-4, 0, 3.6]} k={1} /><Tree p={[-4.4, -0.4, -37]} /><Tree p={[4.6, -0.4, -40]} k={1} />
      <Sign p={[-3.2, 0, -1.2]} s={sign} c="#2f7de0" ry={0.35} />{/* spot the mistake: SPAWN spelt wrong */}
      <Sign p={[-2.2, -0.4, -35]} s="FINISH" c="#36b856" ry={0.2} />
      <Box p={[2.8, 0.4, 3.2]} s={[0.8, 0.8, 0.8]} c="#c08a40" /><Box p={[3.5, 0.3, 3.4]} s={[0.6, 0.6, 0.6]} c="#a8743a" />
      <Box p={[-3.0, 0.25, 0.8]} s={[0.5, 0.5, 0.5]} c="#e8423a" /><Box p={[-2.5, 0.2, 1.4]} s={[0.4, 0.4, 0.4]} c="#2f7de0" />
      {/* checkpoint flags */}
      {[[-1.1, -36], [1.2, -36.4]].map(([x, z], i) => <group key={i} position={[x, -0.4, z]}><Box p={[0, 1.1, 0]} s={[0.08, 2.2, 0.08]} c="#e8e8e8" />
        <mesh position={[0.36, 1.95, 0]} rotation={[0, Math.sin(t * 0.3 + i) * 0.3, 0]}><planeGeometry args={[0.7, 0.42]} /><meshStandardMaterial color={i ? "#f2c230" : "#e8423a"} side={2} /></mesh></group>)}
      {/* blocky clouds drifting */}
      {Array.from({ length: 8 }, (_, i) => <group key={i} position={[((i * 23 + t * 0.03) % 90) - 45, 9 + (i % 3) * 2.5, -25 - (i % 4) * 9]}>
        <mesh><boxGeometry args={[4, 1.2, 2]} /><meshStandardMaterial color="#ffffff" roughness={1} /></mesh>
        <mesh position={[1.2, 0.7, 0]}><boxGeometry args={[2, 1, 1.6]} /><meshStandardMaterial color="#ffffff" roughness={1} /></mesh></group>)}
    </group>);
};
/** blocky avatar: our own generic block character (head, torso, arms, legs); pose animates limbs; apart 0..1 flies the parts away */
export type BlockLook = { skin: string; shirt: string; pants: string; hair?: string };
const faceTex = (mood: string) => canvasTex("bface" + mood, 256, 256, (g) => {
  g.fillStyle = "#15131a"; for (const x of [88, 168]) { g.beginPath(); g.ellipse(x, 104, 14, mood === "shock" ? 22 : 18, 0, 0, 7); g.fill(); }
  g.lineWidth = 12; g.lineCap = "round"; g.strokeStyle = "#15131a"; g.beginPath();
  if (mood === "shock") { g.ellipse(128, 182, 22, 28, 0, 0, 7); g.fillStyle = "#5a1a20"; g.fill(); g.stroke(); }
  else if (mood === "sad") { g.arc(128, 210, 40, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke(); }
  else { g.arc(128, 150, 48, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); } });
export const Blocky: React.FC<{ L: BlockLook; at: [number, number, number]; ry?: number; pose?: "stand" | "walk" | "cheer" | "ears" | "fall"; ph?: number; mood?: "smile" | "shock" | "sad"; apart?: number; s?: number }> =
  ({ L, at, ry = 0, pose = "stand", ph = 0, mood = "smile", apart = 0, s = 1 }) => {
  const sw = pose === "walk" ? Math.sin(ph) * 0.7 : 0, fl = pose === "fall" ? 1 : 0;
  const armUp = pose === "cheer" ? -2.6 + Math.sin(ph) * 0.3 : pose === "ears" ? -2.4 : fl * -2.8;
  const A = (k: number, dx: number, dy: number, dz: number): [number, number, number] => [dx + apart * Math.sin(k * 2.1) * 2.2, dy + apart * (1.5 + k * 0.4) - apart * apart * 2.5, dz + apart * Math.cos(k * 1.7) * 2];
  const M = (c: string) => <meshStandardMaterial color={c} roughness={0.7} />;
  return (
    <group position={at} rotation={[0, ry, 0]} scale={s}>
      <group position={A(0, 0, 1.75, 0)} rotation={[apart * 2, apart * 3, 0]}>
        <mesh castShadow><boxGeometry args={[0.62, 0.62, 0.62]} />{M(L.skin)}</mesh>
        <mesh position={[0, 0, 0.312]}><planeGeometry args={[0.6, 0.6]} /><meshStandardMaterial map={faceTex(mood)} transparent roughness={0.9} /></mesh>
        {L.hair && <mesh position={[0, 0.3, -0.04]}><boxGeometry args={[0.68, 0.16, 0.7]} />{M(L.hair)}</mesh>}
      </group>
      <mesh position={A(1, 0, 1.03, 0)} rotation={[apart * 1.5, 0, apart]} castShadow><boxGeometry args={[0.9, 0.82, 0.45]} />{M(L.shirt)}</mesh>
      {[-1, 1].map((d) => <group key={"a" + d} position={A(2 + d, d * 0.62, 1.4, 0)} rotation={[d > 0 ? sw : -sw, 0, armUp * d * (pose === "ears" ? 0.5 : 0.35) + apart * d]}>
        <mesh position={[0, -0.4, 0]} castShadow><boxGeometry args={[0.34, 0.82, 0.38]} />{M(L.skin)}</mesh></group>)}
      {[-1, 1].map((d) => <group key={"l" + d} position={A(5 + d, d * 0.22, 0.62, 0)} rotation={[d > 0 ? -sw : sw, 0, fl * d * 0.4 + apart * d]}>
        <mesh position={[0, -0.31, 0]} castShadow><boxGeometry args={[0.42, 0.62, 0.42]} />{M(L.pants)}</mesh></group>)}
    </group>);
};
/** year-2000 PC room at OFF: desk, beige tower, CRT, speakers, posters, shelf with a dusty box, lamp, window */
export const PcRoom: React.FC<{ screen: THREE.Texture; t: number; words?: string[][] }> = ({ screen, t, words = [["GAME", "LAN", "2000"], ["NIGHT", "PARTY", "Y2K!"]] }) => {
  const poster = (k: number) => canvasTex("pst" + words[0][k] + k, 300, 420, (g) => { rect(g, 6, 6, 288, 408, ["#2a2a5a", "#5a2a2a", "#1f4a3a"][k], 8);
    txt(g, words[0][k], 150, 120, 80, ["#f2c230", "#ffffff", "#3aff6a"][k], 10); txt(g, words[1][k], 150, 260, 64, "#ffffff", 8); });
  const O = (x: number, y: number, z: number): [number, number, number] => [OFF[0] + x, y, OFF[2] + z];
  return (
    <group>
      <Box p={O(0, -0.05, 0)} s={[12, 0.1, 12]} c="#8a6a4a" />
      <Box p={O(0, 2, -5)} s={[12, 4.2, 0.2]} c="#6a8ab0" /><Box p={O(-6, 2, 0)} s={[0.2, 4.2, 12]} c="#7a98bc" /><Box p={O(6, 2, 0)} s={[0.2, 4.2, 12]} c="#7a98bc" />
      <Box p={O(0, 0.74, -3.6)} s={[3.4, 0.1, 1.4]} c="#b08a5a" />{[-1.6, 1.6].map((x) => <Box key={x} p={O(x, 0.36, -3.6)} s={[0.1, 0.72, 1.3]} c="#9a7448" />)}
      {/* CRT monitor */}
      <Box p={O(0, 1.25, -3.75)} s={[1.1, 0.9, 0.9]} c="#d8d2c0" />
      <mesh position={O(0, 1.27, -3.29)}><planeGeometry args={[0.86, 0.66]} /><meshBasicMaterial map={screen} toneMapped={false} /></mesh>
      <Box p={O(1.25, 1.1, -3.7)} s={[0.42, 0.75, 0.8]} c="#d0c8b4" />{/* beige tower */}
      <Box p={O(1.25, 1.2, -3.29)} s={[0.3, 0.05, 0.02]} c="#2a2a32" />
      {[-0.85, 0.85].map((x) => <Box key={x} p={O(x * 1.0 - 0.0, 1.0, -3.6)} s={[0.24, 0.42, 0.24]} c="#2a2a32" />)}
      <Box p={O(0, 0.82, -3.1)} s={[0.9, 0.04, 0.3]} c="#cfc8b4" />{/* keyboard */}
      <Box p={O(0.7, 0.81, -3.1)} s={[0.12, 0.04, 0.18]} c="#cfc8b4" />
      {/* shelf with the dusty game box */}
      <Box p={O(-3.6, 2.2, -4.7)} s={[2.2, 0.08, 0.5]} c="#9a7448" />
      <Box p={O(-4.2, 2.6, -4.7)} s={[0.5, 0.7, 0.15]} c="#4a3a6a" /><Box p={O(-3.6, 2.55, -4.7)} s={[0.45, 0.6, 0.15]} c="#6a2a2a" />
      {[0, 1, 2].map((k) => <mesh key={k} position={O(-2 + k * 2.2, 2.4, -4.88)}><planeGeometry args={[1.1, 1.54]} /><meshStandardMaterial map={poster(k)} roughness={0.9} /></mesh>)}
      {/* window with moving clouds outside */}
      <mesh position={O(5.88, 2.3, -1)} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[2.4, 1.6]} /><meshBasicMaterial color="#8ac8f0" toneMapped={false} /></mesh>
      <mesh position={O(5.86, 2.5 + Math.sin(t * 0.05) * 0.1, -1.4 + ((t * 0.01) % 1.5))} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[0.7, 0.3]} /><meshBasicMaterial color="#ffffff" toneMapped={false} /></mesh>
      <Box p={O(5.9, 2.3, -1)} s={[0.1, 1.7, 2.5]} c="#f4f0e6" />
      {/* chair, lamp, bin, CD stack, cables */}
      <Box p={O(0.2, 0.5, -2.2)} s={[0.8, 0.1, 0.8]} c="#2a2e3a" /><Box p={O(0.2, 0.95, -1.85)} s={[0.8, 0.9, 0.1]} c="#2a2e3a" /><Box p={O(0.2, 0.25, -2.2)} s={[0.1, 0.5, 0.1]} c="#555" />
      <Box p={O(-1.4, 1.15, -3.8)} s={[0.06, 0.7, 0.06]} c="#333" /><mesh position={O(-1.4, 1.55, -3.7)} castShadow><coneGeometry args={[0.22, 0.3, 16, 1, true]} /><meshStandardMaterial color="#e8423a" side={2} /></mesh>
      <Box p={O(-2.2, 0.25, -3.4)} s={[0.4, 0.5, 0.4]} c="#5a5a66" />
      {[0, 1, 2, 3, 4].map((k) => <Box key={k} p={O(-0.9, 0.82 + k * 0.025, -3.3)} s={[0.3, 0.02, 0.3]} c={k % 2 ? "#c0c8d8" : "#e0e6f0"} />)}
      <pointLight position={O(-1.2, 1.6, -3.3)} intensity={3} distance={5} color="#ffd8a0" />
      <pointLight position={O(0, 3.2, 0)} intensity={6} distance={12} color="#fff1dc" />
    </group>);
};
export { INK };
