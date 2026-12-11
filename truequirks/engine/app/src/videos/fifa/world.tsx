// FIFA short sets in the True Quirks look: a stadium (striped pitch, goals, tiered stands with a painted crowd, floodlights,
// big screen, ad boards) with a giant game box on the centre spot, and an EA office (desk, monitor, window, whiteboard).
import React from "react";
import * as THREE from "three";
import { canvasTex, INK, txt, rect } from "../../engine/Card";

export const PL = 64, PW = 42; // pitch length (x) and width (z), metres
export const OFF: [number, number, number] = [200, 0, 0];
const Mat: React.FC<{ c: string; r?: number; map?: THREE.Texture }> = ({ c, r = 0.85, map }) => <meshStandardMaterial color={c} roughness={r} metalness={0} map={map} />;
export const Box: React.FC<{ p: [number, number, number]; s: [number, number, number]; c: string; r?: number; ry?: number; map?: THREE.Texture }> = ({ p, s, c, r, ry = 0, map }) => (
  <mesh position={p} rotation={[0, ry, 0]} castShadow receiveShadow><boxGeometry args={s} /><Mat c={c} r={r} map={map} /></mesh>);

const pitchTex = () => canvasTex("pitch", 2048, 1344, (g) => {
  for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? "#3c9e3a" : "#4cb447"; g.fillRect(i * 128, 0, 128, 1344); }
  g.strokeStyle = "#f4f4ee"; g.lineWidth = 12; const L = 64, T = 64, W = 1920, H = 1216;
  g.strokeRect(L, T, W, H); g.beginPath(); g.moveTo(1024, T); g.lineTo(1024, T + H); g.stroke();
  g.beginPath(); g.arc(1024, 672, 176, 0, Math.PI * 2); g.stroke(); g.fillStyle = "#f4f4ee"; g.beginPath(); g.arc(1024, 672, 12, 0, Math.PI * 2); g.fill();
  for (const s of [0, 1]) { const x = s ? L + W : L, d = s ? -1 : 1; g.strokeRect(Math.min(x, x + d * 320), 352, 320, 640); g.strokeRect(Math.min(x, x + d * 112), 512, 112, 320); }
});
const crowdTex = (k: number) => { const t = canvasTex("crowd" + k, 1024, 128, (g) => {
  g.fillStyle = ["#2c3a66", "#5e2a34", "#2a5a3e", "#3a3a52"][k % 4]; g.fillRect(0, 0, 1024, 128);
  const shirts = ["#ffffff", "#f2c230", "#d8262e", "#3a6ab8", "#2a9a3a", "#f08a2c", "#7a4ab8"];
  let r = k * 9301 + 49297; const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 64; i++) { const x = i * 16 + 8 + (rnd() - 0.5) * 4, y = 44 + (rnd() - 0.5) * 8;
    g.fillStyle = shirts[Math.floor(rnd() * shirts.length)]; g.beginPath(); g.ellipse(x, y + 46, 9, 26, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = rnd() > 0.5 ? "#f6c294" : "#a8683e"; g.beginPath(); g.arc(x, y + 6, 8, 0, Math.PI * 2); g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); }
}); t.wrapS = THREE.RepeatWrapping; return t; };
const adTex = () => { const t = canvasTex("ads", 2048, 96, (g) => {
  const cols = ["#d8262e", "#1f6ae0", "#f2c230", "#2a9a3a", "#7a4ab8", "#111111"], words = ["GOAL!", "PLAY", "KICK", "SCORE", "PASS", "WIN", "QUIRKERS", "TRUE QUIRKS"];
  for (let i = 0; i < 8; i++) { g.fillStyle = cols[i % 6]; g.fillRect(i * 256, 0, 256, 96); txt(g, words[i], i * 256 + 128, 50, 38, "#ffffff", 0); } }); t.wrapS = THREE.RepeatWrapping; return t; };

/** our own made-up game box cover: "FIFA" or "EA SPORTS FC", optional crack 0..1 */
export const coverTex = (fc: boolean, crack: number) => canvasTex(`cover${fc}${Math.round(crack * 6)}`, 512, 720, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 720); gr.addColorStop(0, fc ? "#0a3a2a" : "#0a2a5a"); gr.addColorStop(1, fc ? "#18c070" : "#2a8af0"); g.fillStyle = gr; g.fillRect(0, 0, 512, 720);
  g.fillStyle = "rgba(255,255,255,0.12)"; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(i * 120 - 100, 720); g.lineTo(i * 120 + 60, 0); g.lineTo(i * 120 + 110, 0); g.lineTo(i * 120 - 50, 720); g.fill(); }
  g.fillStyle = "#ffffff"; g.beginPath(); g.arc(256, 480, 118, 0, Math.PI * 2); g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.fillStyle = "#15131a";
  for (let k = 0; k < 5; k++) { const a = k * Math.PI * 2 / 5 - Math.PI / 2; g.beginPath(); g.arc(256 + Math.cos(a) * 78, 480 + Math.sin(a) * 78, 24, 0, Math.PI * 2); g.fill(); }
  g.beginPath(); g.arc(256, 480, 30, 0, Math.PI * 2); g.fill();
  txt(g, "EA SPORTS", 256, 72, 46, "#ffffff", 10); txt(g, fc ? "FC" : "FIFA", 256, 250, fc ? 200 : 170, "#ffffff", 18);
  rect(g, 40, 640, 432, 46, "#f2c230", 0); txt(g, fc ? "THE NEW NAME" : "THE FOOTBALL GAME", 256, 664, 30, "#101828", 0);
  g.lineWidth = 12; g.strokeStyle = INK; g.strokeRect(6, 6, 500, 708);
  if (crack > 0) { const pts = [[256, 0], [290, 120], [220, 230], [300, 350], [230, 470], [280, 600], [250, 720]]; const n = Math.max(2, Math.round(pts.length * crack));
    g.lineCap = g.lineJoin = "round"; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1, n)) g.lineTo(p[0], p[1]); g.lineWidth = 20; g.strokeStyle = "#ffffff"; g.stroke(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); }
});
export const GameBox: React.FC<{ at: [number, number, number]; fc: boolean; crack: number; ry?: number; scale?: number }> = ({ at, fc, crack, ry = 0, scale = 1 }) => {
  const side = <meshStandardMaterial color="#101828" roughness={0.6} />;
  return (
    <group position={at} rotation={[0, ry, 0]} scale={scale}>
      <mesh position={[0, 2.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.6, 5, 0.5]} />
        {[0, 1, 2, 3].map((i) => <meshStandardMaterial key={i} attach={`material-${i}`} color="#101828" roughness={0.6} />)}
        <meshStandardMaterial attach="material-4" map={coverTex(fc, crack)} roughness={0.5} emissive="#ffffff" emissiveMap={coverTex(fc, crack)} emissiveIntensity={0.18} />
        <meshStandardMaterial attach="material-5" map={coverTex(fc, crack)} roughness={0.5} />
      </mesh>
      {void side}
    </group>
  );
};
export const Ball: React.FC<{ at: [number, number, number]; spin?: number }> = ({ at, spin = 0 }) => {
  const t = canvasTex("ball", 512, 256, (g) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, 512, 256); g.fillStyle = "#15131a";
    for (let i = 0; i < 12; i++) { g.beginPath(); g.arc((i % 6) * 88 + 40 + (i > 5 ? 44 : 0), i > 5 ? 180 : 72, 26, 0, Math.PI * 2); g.fill(); } });
  return <mesh position={at} rotation={[spin, spin * 0.3, 0]} castShadow><sphereGeometry args={[0.22, 32, 20]} /><meshStandardMaterial map={t} roughness={0.5} /></mesh>;
};
const Stand: React.FC<{ at: [number, number, number]; len: number; ry: number; k: number }> = ({ at, len, ry, k }) => {
  const crowd = crowdTex(k).clone(); crowd.repeat.set(len / 16, 1); crowd.needsUpdate = true;
  const conc = <meshStandardMaterial color="#b9b9c4" roughness={0.9} />;
  return (
    <group position={at} rotation={[0, ry, 0]}>
      {Array.from({ length: 8 }, (_, i) => (
        <group key={i}>
          <mesh position={[0, i + 0.5, i * 1.4]} castShadow receiveShadow><boxGeometry args={[len, 1, 1.4]} />
            {[0, 1, 2, 3, 4].map((m) => <meshStandardMaterial key={m} attach={`material-${m}`} color="#b9b9c4" roughness={0.9} />)}
            <meshStandardMaterial attach="material-5" map={crowd} roughness={1} /></mesh>
          {i > 0 && <mesh position={[0, i / 2, i * 1.4]} receiveShadow><boxGeometry args={[len, i, 1.4]} />{conc}</mesh>}
        </group>))}
      <mesh position={[0, 13.5, 6.5]} rotation={[-0.1, 0, 0]} castShadow><boxGeometry args={[len + 2, 0.4, 13]} /><meshStandardMaterial color="#e6e6ee" roughness={0.7} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * len / 2, 6.8, 11]}><boxGeometry args={[0.5, 13.6, 0.5]} /><meshStandardMaterial color="#e6e6ee" /></mesh>)}
    </group>
  );
};
export const Stadium: React.FC<{ screen?: THREE.Texture }> = ({ screen }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow><planeGeometry args={[400, 400]} /><Mat c="#3a8f3a" /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[PL + 4, PW + 4]} /><meshStandardMaterial map={pitchTex()} roughness={1} /></mesh>
    {[-1, 1].map((s) => (
      <group key={s} position={[s * PL / 2, 0, 0]}>
        {[-3.66, 3.66].map((z) => <Box key={z} p={[0, 1.22, z]} s={[0.15, 2.44, 0.15]} c="#ffffff" />)}
        <Box p={[0, 2.44, 0]} s={[0.15, 0.15, 7.5]} c="#ffffff" />
        {[-3.66, 3.66].map((z) => <Box key={"b" + z} p={[s * 1.0, 1.2, z]} s={[2.0, 0.06, 0.06]} c="#dddddd" />)}
        <Box p={[s * 2.0, 1.2, 0]} s={[0.06, 2.4, 7.3]} c="#e8e8e8" />
      </group>))}
    {[-1, 1].map((s) => <React.Fragment key={s}>
      <Box p={[0, 0.45, s * (PW / 2 + 3)]} s={[PL + 6, 0.9, 0.2]} c="#ffffff" map={adTex()} />
      <Box p={[s * (PL / 2 + 4), 0.45, 0]} s={[0.2, 0.9, PW + 6]} c="#ffffff" map={adTex()} />
    </React.Fragment>)}
    <Stand at={[0, 0, -PW / 2 - 6]} len={PL + 12} ry={Math.PI} k={0} />
    <Stand at={[0, 0, PW / 2 + 6]} len={PL + 12} ry={0} k={1} />
    <Stand at={[-PL / 2 - 7, 0, 0]} len={PW + 12} ry={-Math.PI / 2} k={2} />
    <Stand at={[PL / 2 + 7, 0, 0]} len={PW + 12} ry={Math.PI / 2} k={3} />
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], i) => (
      <group key={i} position={[sx * (PL / 2 + 16), 0, sz * (PW / 2 + 16)]}>
        <Box p={[0, 15, 0]} s={[0.8, 30, 0.8]} c="#8a8a96" />
        <mesh position={[0, 31, 0]} rotation={[0, Math.atan2(-sx, -sz), 0]}><boxGeometry args={[6, 3.2, 0.6]} /><meshStandardMaterial color="#fffbe8" emissive="#fff4c8" emissiveIntensity={1.4} /></mesh>
      </group>))}
    <group position={[-PL / 2 - 13, 18, 0]} rotation={[0, Math.PI / 2, 0]}>
      <Box p={[0, 0, -0.35]} s={[15, 8.4, 0.5]} c="#15151d" />
      {screen && <mesh position={[0, 0, 0]}><planeGeometry args={[14, 7.6]} /><meshBasicMaterial map={screen} toneMapped={false} /></mesh>}
    </group>
  </group>
);
export const Office: React.FC = () => {
  const [X, , Z] = OFF;
  return (
    <group position={[X, 0, Z]}>
      <Box p={[0, -0.05, 0]} s={[14, 0.1, 12]} c="#3b4766" />
      <Box p={[0, 1.7, -5]} s={[14, 3.4, 0.1]} c="#b4b8c8" />
      <Box p={[-7, 1.7, 0]} s={[0.1, 3.4, 12]} c="#a7abbd" />
      <Box p={[0, 3.45, 0]} s={[14, 0.1, 12]} c="#e8eaf0" />
      <mesh position={[2.8, 1.9, -4.94]}><planeGeometry args={[4.6, 2.2]} /><meshBasicMaterial color="#9fd0ff" toneMapped={false} /></mesh>
      {[0.5, 1.65, 2.8, 3.95, 5.1].map((x) => <Box key={x} p={[x, 1.9, -4.9]} s={[0.08, 2.3, 0.08]} c="#3a3f4a" />)}
      <Box p={[2.8, 0.78, -4.9]} s={[4.8, 0.08, 0.14]} c="#3a3f4a" />
      <Box p={[-3.6, 1.9, -4.93]} s={[4.4, 1.9, 0.05]} c="#ffffff" />
      <Box p={[-3.6, 1.9, -4.96]} s={[4.6, 2.1, 0.04]} c="#8a909c" />
      <Box p={[0, 0.76, -2.2]} s={[3.6, 0.08, 1.3]} c="#5a3a24" r={0.6} />
      {[[-1.7, -2.75], [1.7, -2.75], [-1.7, -1.65], [1.7, -1.65]].map(([x, z], i) => <Box key={i} p={[x, 0.36, z]} s={[0.08, 0.72, 0.08]} c="#3a2618" />)}
      <Box p={[0.9, 1.1, -2.6]} s={[0.9, 0.55, 0.06]} c="#15151d" />
      <Box p={[0.9, 0.85, -2.6]} s={[0.12, 0.2, 0.12]} c="#2a2a32" />
      <Box p={[0, 0.5, -3.35]} s={[0.8, 1.0, 0.7]} c="#26304a" />
      <Box p={[0, 1.25, -3.65]} s={[0.8, 1.1, 0.12]} c="#26304a" />
      <Box p={[-5.8, 0.6, -4.2]} s={[1.0, 1.2, 0.8]} c="#6a4a30" />
      <mesh position={[-5.8, 1.55, -4.2]} castShadow><sphereGeometry args={[0.45, 16, 12]} /><Mat c="#3a8a3a" /></mesh>
      <pointLight position={[0, 3.0, 0]} intensity={6} distance={12} color="#fff1dc" />
    </group>
  );
};
