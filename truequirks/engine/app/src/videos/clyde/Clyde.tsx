// Myth #19 "What if one Pac-Man ghost is scared of you?" Every line has its own place and action. Kit shared with ../cat/Cat.
// Facts: Mental Floss (ghost rules), Wikipedia Ghosts (Pac-Man): Blinky chases, Pinky aims ahead of you, Clyde heads for the bottom-left corner when close (about 8 tiles). All drawings are ours.
import React from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { Scene3D } from "../../engine/Scene3D";
import { Ink } from "../../engine/Ink";
import { Toon3D } from "../../engine/Toon3D";
import { txt, rect, INK } from "../../engine/Card";
import { Overlay, Word, Label } from "../../engine/Overlay";
import { V3 } from "../../engine/cam";
import { Box } from "../fifa/world";
import { rays, star, plate, plain, puff, coinT, sun, city, C, Back, Ground, Room, Ball, Cone, Dust, pop, rise, Q, You, cam, dist, D, Beat } from "../cat/Cat";
import raw from "../../../public/clyde/voice.json";

const words = raw as Word[];
export const CLYDE_FRAMES = Math.ceil((words[words.length - 1].e + 0.3) * 30);
const T = CLYDE_FRAMES, LOOP = T - 22, HIT = 9;
const W = (w: string, n = 1) => { let k = 0; for (const x of words) if (x.w.replace(/[^\w']/g, "").toLowerCase() === w && ++k === n) return Math.round(x.s * 30); throw new Error("word not in voice: " + w + " #" + n); };

// ---- drawings
type Mood = "calm" | "angry" | "scared" | "smug" | "cool" | "back";
const ghost = (c: string, m: Mood, k: number, look: number): D => (g) => { g.lineWidth = 18; g.lineJoin = g.lineCap = "round"; g.strokeStyle = INK;
  g.beginPath(); g.moveTo(60, 560); g.lineTo(60, 280); g.bezierCurveTo(60, -30, 540, -30, 540, 280); g.lineTo(540, 560); for (let i = 0; i < 6; i++) g.lineTo(540 - (i + 0.5) * 80, i % 2 === k ? 500 : 590), g.lineTo(540 - (i + 1) * 80, 545); g.closePath(); g.fillStyle = c; g.fill(); g.stroke();
  g.fillStyle = "rgba(255,255,255,0.28)"; g.beginPath(); g.ellipse(170, 170, 42, 78, 0.5, 0, 7); g.fill(); if (m === "back") return;
  for (const s of [-1, 1]) { const x = 300 + s * 105 + look * 14; if (m === "cool") { rect(g, x - 92, 185, 184, 105, "#101018", 14); continue; }
    g.lineWidth = 14; g.beginPath(); g.ellipse(x, 240, m === "scared" ? 82 : 70, m === "scared" ? 98 : 84, 0, 0, 7); g.fillStyle = "#ffffff"; g.fill(); g.stroke(); g.beginPath(); g.arc(x + look * 32, 250, m === "scared" ? 20 : 36, 0, 7); g.fillStyle = m === "scared" ? INK : "#2030c0"; g.fill();
    if (m === "angry") { g.lineWidth = 26; g.beginPath(); g.moveTo(300 + s * 40, 178); g.lineTo(300 + s * 190, 120); g.stroke(); } if (m === "smug") { g.save(); g.beginPath(); g.ellipse(x, 240, 78, 92, 0, 0, 7); g.clip(); g.fillStyle = c; g.fillRect(x - 84, 140, 168, 77); g.restore(); g.lineWidth = 14; g.beginPath(); g.moveTo(x - 72, 217); g.lineTo(x + 72, 217); g.stroke(); } }
  g.lineWidth = 16; g.beginPath(); if (m === "scared") { for (let i = 0; i <= 6; i++) g.lineTo(195 + i * 35, i % 2 ? 420 : 385); g.stroke(); g.beginPath(); g.ellipse(520, 120, 18, 30, 0, 0, 7); g.fillStyle = "#8ad8ff"; g.fill(); g.lineWidth = 9; g.stroke(); }
  else if (m === "angry") { g.moveTo(200, 430); g.quadraticCurveTo(300, 360, 400, 430); g.stroke(); } else { g.moveTo(215, 385); g.quadraticCurveTo(300, 450, 390, 370); g.stroke(); } };
const RED = "#ff2a3a", PINK = "#ff9ad0", BLUE = "#3ad8f0", ORANGE = "#ff9a1e";
const Ghost: React.FC<{ at: V3; w: number; t: number; c?: string; m?: Mood; look?: number; r?: number }> = ({ at, w, t, c = ORANGE, m = "calm", look = 0, r = 0 }) => { const k = Math.floor(Math.abs(t) / 5) % 2; return <C k={`gh${c}${m}${k}${look}`} px={[600, 620]} d={ghost(c, m, k, look)} at={[at[0], at[1] + w * 0.5 + Math.sin(t * 0.25) * 0.04, at[2]]} w={w} r={r} />; };
const chomp = (o: number, flip: boolean): D => (g) => { if (flip) { g.translate(500, 0); g.scale(-1, 1); } const a = 0.08 + o * 0.62; g.beginPath(); g.moveTo(250, 250); g.arc(250, 250, 225, a, Math.PI * 2 - a); g.closePath(); g.fillStyle = "#ffe01a"; g.fill(); g.lineWidth = 18; g.lineJoin = "round"; g.strokeStyle = INK; g.stroke(); };
const Pac: React.FC<{ at: V3; w: number; t: number; flip?: boolean }> = ({ at, w, t, flip = false }) => { const o = [0, 0.5, 1, 0.5][Math.floor(Math.abs(t) / 2) % 4]; return <C k={`pc${o}${flip}`} px={[500, 500]} d={chomp(o, flip)} at={[at[0], at[1] + w / 2, at[2]]} w={w} />; };
const cross: D = (g) => { for (const k of [-1, 1]) { g.beginPath(); g.moveTo(200 - 150 * k, 50); g.lineTo(200 + 150 * k, 350); g.lineCap = "round"; g.lineWidth = 78; g.strokeStyle = INK; g.stroke(); g.lineWidth = 52; g.strokeStyle = "#ffffff"; g.stroke(); } };
const lines: D = (g) => { g.fillStyle = "#e8ecf4"; g.fillRect(0, 0, 900, 900); for (let i = 0; i < 9; i++) { g.fillStyle = "#9aa4b8"; g.fillRect(0, 40 + i * 100, 900, i % 2 ? 6 : 12); txt(g, String(9 - i), 70, 80 + i * 100, 56, "#5a6478", 0); } };
const tomb: D = (g) => { g.beginPath(); g.moveTo(40, 780); g.lineTo(40, 300); g.bezierCurveTo(40, -60, 660, -60, 660, 300); g.lineTo(660, 780); g.closePath(); g.fillStyle = "#9aa4b8"; g.fill(); g.lineWidth = 20; g.strokeStyle = INK; g.stroke(); txt(g, "GAME", 350, 300, 160, "#2a3448", 0); txt(g, "OEVR", 350, 470, 160, "#2a3448", 0); }; // spot the mistake
const stop: D = (g) => { rect(g, 236, 380, 30, 420, "#cfd4dc", 10); g.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; g.lineTo(250 + Math.cos(a) * 230, 240 + Math.sin(a) * 230); } g.closePath(); g.fillStyle = "#e52521"; g.fill(); g.lineWidth = 18; g.strokeStyle = "#ffffff"; g.stroke(); txt(g, "WAIT", 250, 248, 138, "#ffffff", 0); };
const chalk: D = (g) => { rect(g, 10, 10, 1080, 700, "#1f5a44", 26); g.strokeStyle = "#ffffff"; g.lineWidth = 7; for (let i = 0; i < 9; i++) g.strokeRect(120 + i * 95, 400, 95, 95); txt(g, "TOO CLOSE = GO HOME", 550, 120, 82, "#ffe81a", 0); txt(g, "ABUOT 8 TILES", 550, 610, 78, "#ffffff", 0); g.save(); g.translate(130, 255); g.scale(0.22, 0.22); ghost(ORANGE, "scared", 0, 1)(g); g.restore(); g.save(); g.translate(875, 265); g.scale(0.25, 0.25); chomp(0.6, true)(g); g.restore(); };
const code: D = (g) => { rect(g, 10, 10, 1080, 700, "#0a3a22", 22); [["orange_ghost() {", "#9affb0"], ["  chase(you);", "#ffffff"], ["  if (too_close)", "#ffe81a"], ["    go_to_corner();", "#ff9a1e"], ["}", "#9affb0"]].forEach(([s, c], i) => { g.font = "900 82px Montserrat, monospace"; g.textAlign = "left"; g.fillStyle = c; g.fillText(s.trimStart(), 70 + (s.length - s.trimStart().length) * 34, 150 + i * 122); }); };
const flag: D = (g) => { rect(g, 20, 10, 26, 780, "#8a5a3a", 9); g.beginPath(); g.moveTo(46, 30); g.quadraticCurveTo(250, 110, 480, 40); g.lineTo(470, 330); g.quadraticCurveTo(250, 390, 46, 320); g.closePath(); g.fillStyle = "#ffffff"; g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke(); };
const cards: D = (g) => { ["#ffffff", "#ffffff", "#ffffff"].forEach((c, i) => { g.save(); g.translate(300, 420); g.rotate((i - 1) * 0.32); rect(g, -95, -350, 190, 280, c, 11); txt(g, ["2", "7", "3"][i], 0, -210, 150, i % 2 ? "#101828" : "#e8233a", 0); g.restore(); }); };
const badge: D = (g) => { rect(g, 10, 10, 780, 480, "#e8233a", 18); txt(g, "HELLO, MY NAEM IS", 400, 92, 68, "#ffffff", 0); g.fillStyle = "#ffffff"; g.fillRect(40, 160, 720, 290); txt(g, "CLYDE", 400, 315, 210, "#101828", 0); };
const speech: D = (g) => { rect(g, 10, 10, 780, 260, "#ffffff", 16); txt(g, "WHO GOT YOU?", 400, 146, 84, "#101828", 0); };

// ---- set pieces
const Wall: React.FC<{ p: V3; s: V3 }> = ({ p, s }) => <mesh position={p} castShadow><boxGeometry args={s} /><meshStandardMaterial color="#3a5aff" emissive="#1c30c0" /></mesh>;
const Maze: React.FC<{ t: number }> = ({ t }) => <><Ground c="#4a4ad0" />{[-2.3, 2.3].map((x) => <Wall key={x} p={[x, 0.6, -3]} s={[0.5, 1.2, 9]} />)}<Back k="rmz" d={rays("#4a3ad0", "#6a5af0")} z={-7.4} /><Wall p={[0, 0.9, -7]} s={[5, 1.8, 0.5]} /><Wall p={[-0.9, 0.35, -3.6]} s={[1.5, 0.7, 0.6]} /><Wall p={[1.2, 0.35, -4.6]} s={[1.2, 0.7, 0.6]} />{Array.from({ length: 8 }, (_, i) => <Ball key={i} p={[-1.75 + i * 0.5, 0.16 + Math.sin(t * 0.2 + i) * 0.03, 0.9]} r={0.09} c="#ffe8b0" glow="#a08040" />)}{Array.from({ length: 6 }, (_, i) => <Ball key={"b" + i} p={[0.25, 0.3, -1.6 - i * 0.75]} r={0.1} c="#ffe8b0" glow="#a08040" />)}</>;
// hook: you turn up, the orange ghost jumps out of its skin
const Hook: React.FC<{ t: number }> = ({ t }) => { const u = t - HIT, up = u < 0 ? 0 : 0.6 * Math.max(0, 1 - ((u - 8) / 8) ** 2); return <><Maze t={t} /><Ghost at={[0.3, 0.42 + up, 0]} w={2.0} t={t} m={u < 0 ? "smug" : "scared"} look={-1} r={u > 0 ? Math.sin(u * 1.4) * 0.05 : 0} /><Pac at={[-0.74 + Math.min(0, u) * 0.03, 0.12, 0.7]} w={0.78} t={t} />{u >= 0 && u < 16 && <C k="bang" px={[400, 400]} d={plain("!", "#ffe81a", 330)} at={[-0.6, 1.6, 0.3]} w={1.1 * pop(u, 0.7)} />}</>; };
const HOOKCAM = cam([0.1, 1.5, 5.8], [0, 1.45, 0], 0.03, 0.004);
const BEATS: Beat[] = [
  [0, "#4a3ad0", HOOKCAM, (t) => <Hook t={t} />],
  // under the bed
  [W("ghost"), "#5a3ab0", cam([-0.4, 1.3, 5.0], [0, 1.1, 0], -0.04), (t) => <><Room wall="#a88aff" floor="#7a5ae8" /><Box p={[0, 1.05, -0.2]} s={[2.8, 0.4, 1.5]} c="#ff7ab8" /><Box p={[0, 1.32, -0.2]} s={[2.6, 0.2, 1.4]} c="#ffffff" />{[-1.3, 1.3].map((x) => <Box key={x} p={[x, 0.5, 0.45]} s={[0.16, 1, 0.16]} c="#8a5a3a" />)}<Ghost at={[Math.sin(t * 1.8) * 0.03, 0, 0.35]} w={0.95} t={t} m="scared" /></>],
  [W("scared"), "#2f9ae0", cam([0.2, 1.4, 4.6], [0, 1.4, 0], 0.05, 0.012), (t) => <><Back k="rb" d={rays("#2f9ae0", "#5ab8f0")} r={t * 0.015} /><Ground c="#1f7ab8" /><You at={[-0.55, 0, 0.2]} e="grin" p="shrug" h={1.95} /><Ghost at={[0.68, 0, -0.2]} w={0.8} t={t} m="scared" look={-1} r={Math.sin(t * 1.6) * 0.06} /><C k="you" px={[800, 250]} d={plate("YOU", "#f08a2c", 180)} at={[-0.5, 0.42, 0.6]} w={0.95 * pop(t - 4, 0.4)} r={-0.04} /></>],
  // police line-up: red
  [W("not"), "#d8dce8", cam([0.4, 1.4, 5.0], [0, 1.35, 0], -0.04), (t) => <><Back k="ln" d={lines} px={[900, 900]} w={7} y={2.4} z={-2} /><Ground c="#8a94a8" /><Ghost at={[0, 0, 0]} w={1.9} t={t} c={RED} m="angry" />{t > 7 && <C k="x" px={[400, 400]} d={cross} at={[0, 1.15, 0.4]} w={1.5 * pop(t - 7, 0.5)} />}</>],
  // highway chase
  [W("he"), "#ff8a3a", cam([-0.4, 1.4, 5.6], [0, 1.1, 0], 0.05), (t) => <><Back k="city" d={city} px={[1200, 900]} w={13} y={2.8} z={-5} /><Ground c="#7a7a9a" />{[0, 1, 2, 3].map((i) => <Box key={i} p={[((i * 1.8 - t * 0.22) % 7.2 + 7.2) % 7.2 - 3.6, 0.01, 1.0]} s={[0.9, 0.03, 0.12]} c="#ffe81a" />)}<Ghost at={[-0.52, 0.05, 0]} w={1.25} t={t} c={RED} m="angry" look={1} r={-0.12} /><Pac at={[0.74, 0.2 + Math.abs(Math.sin(t * 0.5)) * 0.15, 0.3]} w={0.7} t={t} /><Dust t={t} x={-1.1} dir={-1} /></>],
  [W("chasing"), "#7ae0c8", cam([0.3, 1.3, 5.2], [0, 1.2, 0], -0.05), (t) => <><Ground c="#5ad07a" />{[-2.2, -1, 1.4, 2.6].map((x, i) => <React.Fragment key={x}><Box p={[x - t * 0.06, 0.8, -2 - i * 0.4]} s={[0.35, 1.6, 0.35]} c="#7a4a2a" /><Ball p={[x - t * 0.06, 2.1, -2 - i * 0.4]} r={0.85} c="#3aba5a" /></React.Fragment>)}<Ghost at={[-0.45, 0.05, 0.1]} w={1.45} t={t} c={RED} m="angry" look={1} r={-0.1} /><You at={[0.76, Math.abs(Math.sin(t * 0.7)) * 0.14, 0.3]} e="shock" p="walk" h={1.45} ph={t * 0.12} /></>],
  // pink at the bakery
  [W("not", 2), "#ffd8ec", cam([-0.4, 1.4, 5.0], [0, 1.35, 0], 0.04), (t) => <><Room wall="#ffc0e0" floor="#fff0f8" /><Box p={[-1.3, 0.5, 0]} s={[0.9, 1, 0.8]} c="#ffffff" /><Cone p={[-1.3, 1.25, 0]} r={0.35} h={0.5} c="#ff6fae" /><Ball p={[-1.3, 1.55, 0]} r={0.12} c="#e8233a" /><Ghost at={[0.25, 0, 0]} w={1.8} t={t} c={PINK} m="calm" />{t > 7 && <C k="x" px={[400, 400]} d={cross} at={[0.25, 1.1, 0.4]} w={1.4 * pop(t - 7, 0.5)} />}</>],
  // pink jumps out in front
  [W("she"), "#6a3a1a", cam([0.3, 1.5, 5.2], [0, 1.2, 0], -0.05), (t) => <><Back k="ry" d={rays("#ffc83a", "#ffdc6a")} /><Ground c="#c8843a" /><Box p={[1.4, 1.2, -0.3]} s={[1.0, 2.4, 1]} c="#a8543a" /><Pac at={[-0.95 + rise(t, 9) * 0.3, 0.1, 0.4]} w={0.75} t={t < 9 ? t : 0} /><Ghost at={[1.3 - rise(t - 3, 6) * 0.85, 0, 0.2]} w={1.4} t={t} c={PINK} m="smug" look={-1} />{t > 8 && <C k="bang" px={[400, 400]} d={plain("!", "#ff2a3a", 330)} at={[-0.62, 1.5, 0.5]} w={0.75 * pop(t - 8, 0.6)} />}</>],
  // the stage
  [W("it's"), "#4a1020", cam([-0.2, 1.4, 4.9], [0, 1.4, 0], 0.03, 0.01), (t) => <><Room wall="#e83a5a" floor="#ffb86a" />{[-1, 1].map((s) => <Box key={s} p={[s * (1.15 + rise(t, 10) * 0.85), 1.9, -0.9]} s={[1.5, 4, 0.3]} c="#ff5a6a" />)}<mesh position={[0, 0.03, 0.1]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1.25, 36]} /><meshStandardMaterial color="#fff4b0" emissive="#806a20" /></mesh><Ghost at={[0, 0.05, 0.1]} w={1.75} t={t} m="smug" /><pointLight position={[0, 3.4, 1.6]} intensity={22} distance={8} color="#fff0c0" /></>],
  // desert run
  [W("he", 2), "#ffb04a", cam([0.3, 1.0, 5.2], [0, 1.15, 0], -0.06, 0.012), (t, d) => <><Ground c="#f4c46a" /><C k="sun" px={[300, 300]} d={sun} at={[-1.1, 3.0, -6]} w={1.8} />{[[-3, -6, 2.4], [3, -7, 3]].map(([x, z, r]) => <Cone key={x} p={[x, r * 0.4, z]} r={r} h={r} c="#e88a4a" n={6} />)}<Ghost at={[0.1, 0, -2.4 + t / d * 2.2]} w={1.5} t={t} m="angry" /><Dust t={t} x={-0.4} dir={-1} /><Dust t={t + 5} x={0.5} dir={1} /></>],
  [W("closer"), "#e85a1a", cam([-0.3, 1.2, 4.8], [0, 1.35, 0], 0.05, 0.014), (t) => <><Back k="r1" d={rays("#e85a1a", "#ff7a2a")} r={t * 0.02} /><Ground c="#ffa04a" /><Ghost at={[0, 0, 0]} w={2.0 + t * 0.012} t={t} c={ORANGE} m="angry" /></>],
  [W("closer", 2), "#d8102a", cam([0.2, 1.2, 4.0], [0, 1.35, 0], -0.07, 0.022), (t) => <><Back k="r2" d={rays("#c8102a", "#ff2a3a")} r={-t * 0.03} /><Ghost at={[Math.sin(t * 2.2) * 0.04, -0.35, 0]} w={2.75 + t * 0.02} t={t} m="angry" /></>],
  // you're dead
  [W("you're"), "#6a78f0", cam([0.3, 1.4, 5.0], [0, 1.35, 0], 0.03), (t) => <><Ground c="#5ad08a" /><C k="moon" px={[300, 300]} d={sun} at={[1.2, 3.1, -5]} w={1.1} /><C k="tomb" px={[700, 800]} d={tomb} at={[0, 1.45 * rise(t + 1, 5), 0]} w={1.9} r={0.03} />{[-1.5, 1.5].map((x) => <Cone key={x} p={[x, 0.7, -1.4]} r={0.5} h={1.8} c="#2a9a6a" />)}<pointLight position={[0, 2.6, 2]} intensity={12} distance={7} color="#c8d8ff" /></>],
  // wait
  [W("wait"), "#2ab8c8", cam([-0.3, 1.3, 4.9], [0, 1.3, 0], -0.05, 0.003), (t) => <><Back k="rt" d={rays("#2ab8c8", "#4ad0e0")} r={t * 0.01} /><Ground c="#1a8a98" /><Q at={[-0.6, 0, 0]} e="shock" p="point" h={1.65} /><C k="stop" px={[500, 800]} d={stop} at={[0.5, 1.2, 0.3]} w={0.9 * pop(t, 0.5)} /></>],
  // he runs away over the beach
  [W("he", 3), "#ff9ab0", cam([0.4, 1.3, 5.2], [0, 1.15, 0], 0.05), (t, d) => <><Ground c="#ffe0a0" /><Box p={[0, 0, -7]} s={[40, 0.1, 8]} c="#2f9ae0" /><C k="sun" px={[300, 300]} d={sun} at={[1.0, 2.7, -8]} w={2.2} /><Ghost at={[0.6 - t / d * 0.9, 0, 0.3 - t / d * 1.6]} w={1.6} t={t} m="back" r={0.12} /><Dust t={t} x={0.9} dir={1} /><Pac at={[1.15, 0.05, 0.9]} w={0.7} t={0} flip /></>],
  // the classroom rule
  [W("every"), "#c89a5a", cam([-0.3, 1.6, 4.9], [0, 1.65, 0], -0.03), (t) => <><Room wall="#e8c48a" floor="#a8743a" /><C k="chalk" px={[1100, 720]} d={chalk} at={[0, 1.95, -0.5]} w={2.2} r={0} /><Q at={[-0.62, 0, 0.7]} e="happy" p="point" h={1.15} /></>],
  // white flag in the snow
  [W("he", 5), "#8ac8f0", cam([0.3, 1.4, 5.0], [0, 1.3, 0], 0.04), (t) => <><Ground c="#f4faff" />{[[-3, -6, 3], [2.6, -7, 3.8]].map(([x, z, r]) => <Cone key={x} p={[x, r * 0.5, z]} r={r} h={r * 1.4} c="#c8e0f4" n={6} />)}<Ghost at={[-0.25, 0, 0]} w={1.6} t={t} m="scared" /><C k="flag" px={[500, 800]} d={flag} at={[0.72, 1.4, 0.3]} w={0.85} r={Math.sin(t * 0.4) * 0.16} /></>],
  // the corner
  [W("corner"), "#3a5a8a", cam([-0.5, 1.7, 4.8], [0.1, 1.0, 0], -0.04), (t) => <><Box p={[0, -0.5, 0]} s={[12, 1, 10]} c="#5a7ab8" /><Box p={[0, 2.5, -1.6]} s={[12, 7, 0.3]} c="#7aa0e0" /><Box p={[-1.8, 2.5, 0]} s={[0.3, 7, 8]} c="#5a80c8" /><Ghost at={[-0.42, 0, -0.5]} w={1.15} t={t} m="back" /><Pac at={[0.66, 0.1, 0.6]} w={0.62} t={t} flip /><C k="q" px={[400, 400]} d={plain("?", "#ffe81a", 300)} at={[0.66, 1.15, 0.6]} w={0.7} /></>],
  // the code
  [W("it's", 2), "#1fc86a", cam([0.2, 1.5, 4.7], [0, 1.6, 0], 0.05, 0.01), (t) => <><Ground c="#2ae07a" /><C k="code" px={[1100, 720]} d={code} at={[0, 1.85, 0]} w={1.85} r={0.02} />{Array.from({ length: 10 }, (_, i) => <Box key={i} p={[-2.6 + i * 0.58, 0.3 + ((i * 7) % 5) * 0.12, -1.5]} s={[0.4, 0.6 + ((i * 7) % 5) * 0.24, 0.4]} c={i % 2 ? "#1f8a3a" : "#2ac85a"} />)}<pointLight position={[0, 2, 2.4]} intensity={8} distance={6} color="#9affb0" /></>],
  // not a hunter: he brought flowers
  [W("he", 6), "#9ae05a", cam([-0.4, 1.4, 5.0], [0, 1.25, 0], 0.03), (t) => <><Ground c="#5cc03a" />{Array.from({ length: 16 }, (_, i) => <Ball key={i} p={[((i * 37) % 60) / 12 - 2.5, 0.14, -((i * 23) % 30) / 12 + 0.7]} r={0.12} c={["#ffffff", "#ff7ab8", "#ffe01a"][i % 3]} />)}<Ghost at={[0.45, 0, 0]} w={1.6} t={t} m="smug" look={-1} /><Pac at={[-0.68, 0.1, 0.4]} w={0.75} t={0} /><C k="ht" px={[400, 400]} d={plain("♥", "#ff2a5a", 260)} at={[-0.35, 1.75 + Math.sin(t * 0.2) * 0.06, 0.4]} w={0.8} /></>],
  // poker table
  [W("bluffing"), "#0a3a2a", cam([0.3, 1.6, 4.8], [0, 1.3, 0], -0.05), (t) => <><Room wall="#3ad09a" floor="#ffb05a" /><Ghost at={[0, 0.35, -0.4]} w={1.75} t={t} m="cool" /><mesh position={[0, 0.62, 0.5]} castShadow><cylinderGeometry args={[1.45, 1.45, 0.16, 40]} /><meshStandardMaterial color="#1f9a5a" /></mesh><C k="cards" px={[600, 460]} d={cards} at={[0.55, 1.1, 0.75]} w={0.85} />{[0, 1, 2].map((i) => <mesh key={i} position={[-0.75, 0.75 + i * 0.09, 0.8]}><cylinderGeometry args={[0.17, 0.17, 0.08, 20]} /><meshStandardMaterial color={i % 2 ? "#ffffff" : "#e8233a"} /></mesh>)}<C k="coinTQ" px={[200, 200]} d={coinT} at={[-0.35, 0.82, 1.0]} w={0.24} /></>],
  // the name tag
  [W("his", 3), "#ffd23a", cam([-0.2, 1.3, 4.6], [0, 1.3, 0], 0.04, 0.014), (t) => <><Back k="rn" d={rays("#ffd23a", "#ffe47a")} r={t * 0.015} /><Ghost at={[0, 0.45, 0]} w={1.9} t={t} m="calm" /><C k="bdg" px={[800, 500]} d={badge} at={[0, 0.3, 0.5]} w={1.3 * pop(t - 6, 0.3)} r={-0.05} /></>],
  // all four: who got you the most?
  [W("so"), "#6a3ad0", cam([0.3, 1.5, 5.4], [0, 1.4, 0], -0.03), (t) => <><Back k="rv" d={rays("#6a3ad0", "#8a5af0")} r={t * 0.012} /><Ground c="#7a4ae8" /><C k="sp" px={[800, 280]} d={speech} at={[0, 2.35, 0.1]} w={1.8 * pop(t, 0.25)} r={0.02} />{[RED, PINK, BLUE, ORANGE].map((c, i) => <Ghost key={c} at={[(i - 1.5) * 0.56, 0.62 + Math.abs(Math.sin(t * 0.2 + i * 0.8)) * 0.18, i % 2 ? 0.3 : 0]} w={0.64} t={t + i * 3} c={c} m={(["angry", "smug", "calm", "scared"] as Mood[])[i]} />)}</>],
  [LOOP, "#4a3ad0", HOOKCAM, () => <Hook t={0} />],
];
export const CUTS = BEATS.map((b) => b[0]).slice(1);
const HITS = [HIT, W("not") + 7, W("not", 2) + 7, W("you're") + 4, W("wait"), W("bluffing")];
const L = (at: number, until: number, title: string, color: string): Label => ({ at, until, title, color });
const LABELS: Label[] = [
  L(W("not"), W("he"), "NOT RED", "#e8233a"), L(W("he"), W("not", 2), "NEVER STOPS", "#101a3a"), L(W("not", 2), W("she"), "NOT PINK", "#e85aa0"), L(W("she"), W("it's"), "SNEAKY!", "#8a5ae0"), L(W("it's"), W("he", 2), "THIS ONE!", "#e87a10"),
  L(W("closer"), W("closer", 2), "UH OH", "#101a3a"), L(W("closer", 2), W("you're"), "RUN!", "#101828"), L(W("he", 3), W("every"), "BYE BYE", "#e8423a"), L(W("he", 5), W("corner"), "I GIVE UP", "#2f7de0"), L(W("corner"), W("it's", 2), "SAFE CORNER", "#e87a10"),
  L(W("it's", 2), W("he", 6), "THE SECRET RULE", "#1f8a3a"), L(W("he", 6), W("bluffing"), "NOT A HUNTER", "#e8423a"), L(W("bluffing"), W("his", 3), "TERRIBLE CARDS", "#101828"),
];
export const Clyde: React.FC = () => {
  const f = useCurrentFrame();
  let i = BEATS.length - 1; while (i > 0 && f < BEATS[i][0]) i--;
  const [from, bg, camOf, draw] = BEATS[i], end = i === BEATS.length - 1, d = (BEATS[i + 1]?.[0] ?? T) - from, t = f - from, c = camOf(end ? t - d : t, d);
  return (
    <AbsoluteFill>
      <Scene3D cam={c} hits={HITS} bg={bg} sun={[14, 30, 24]} exposure={1.05 + (end ? 0 : i) * 0.0001}>
        <Ink focus={dist(c)} blur={2.5} glow={0.15} /><ambientLight intensity={0.8} />
        <React.Fragment key={i}>{draw(t, d)}</React.Fragment>
      </Scene3D>
      {!getInputProps().clean && <Overlay words={words} labels={LABELS} hook={["WHAT IF", "PAC-MAN GHOST", "FEARS YOU?!"]} hookUntil={W("not")} captionTop={1180}
        cta={{ at: W("corner"), until: W("bluffing"), text: "COMMENT YOUR WORST GHOST 👻" }} highlight={["PAC-MAN", "PACMAN", "GHOST", "SCARED", "RED", "PINK", "ORANGE", "CLOSER", "DEAD", "WAIT", "CODE", "BLUFFING", "CLYDE"]} />}
      {!getInputProps().silent && <Audio src={staticFile("clyde/mix.wav")} />}
    </AbsoluteFill>
  );
};
