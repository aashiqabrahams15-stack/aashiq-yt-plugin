// Fizzbo, our own monster (original design): a round coral fuzzball with cream horns, a teal belly, stick legs and a fuse for a tail.
import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { INK } from "../../engine/Card";
type G = CanvasRenderingContext2D;
export type FPose = "stand" | "sneak" | "run" | "scared";
export type FExpr = "sly" | "angry" | "scared" | "dazed";
export const FW = 900, FH = 1000, FFOOT = 960;
const ell = (g: G, x: number, y: number, rx: number, ry: number, fill: string, ol = 0, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, 7); g.fillStyle = fill; g.fill(); if (ol) { g.lineWidth = ol; g.strokeStyle = INK; g.stroke(); } };
const line = (g: G, pts: number[][], w: number, c = INK) => { g.beginPath(); pts.forEach(([x, y]) => g.lineTo(x, y)); g.lineWidth = w; g.strokeStyle = c; g.lineCap = g.lineJoin = "round"; g.stroke(); };

export const drawFizzbo = (g: G, pose: FPose, e: FExpr, phase = 0, lit = false) => {
  const cx = 450, cy = 500, R = 270, sw = Math.sin(phase * Math.PI * 2), fur = lit ? "#ffd0c0" : "#ff6f59";
  // fuse tail
  g.beginPath(); g.moveTo(cx + 230, cy + 90); g.bezierCurveTo(cx + 360, cy + 90, cx + 300, cy - 80, cx + 385, cy - 130);
  g.lineCap = "round"; g.lineWidth = 34; g.strokeStyle = INK; g.stroke(); g.lineWidth = 16; g.strokeStyle = "#f4e2b8"; g.stroke();
  if (lit) for (let i = 0; i < 9; i++) { const a = i * 0.7 + phase * 6; line(g, [[cx + 385, cy - 130], [cx + 385 + Math.cos(a) * 58, cy - 130 + Math.sin(a) * 58]], 12, i % 2 ? "#ffe81a" : "#ff8a1e"); }
  // stick legs
  for (const s of [-1, 1]) { const k = pose === "run" ? s * sw * 120 : pose === "sneak" ? s * sw * 40 : 0, up = pose === "run" ? Math.max(0, s * sw) * 60 : 0;
    line(g, [[cx + s * 100, cy + 220], [cx + s * 105 + k * 0.6, cy + 340], [cx + s * 110 + k, FFOOT - 26 - up]], 22); ell(g, cx + s * 110 + k - 14, FFOOT - 22 - up, 56, 26, "#2fc4b2", 11); }
  // horns
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 90, cy - 225); g.quadraticCurveTo(cx + s * 130, cy - 400, cx + s * 250, cy - 390); g.quadraticCurveTo(cx + s * 190, cy - 300, cx + s * 205, cy - 160); g.closePath(); g.fillStyle = "#fff0cc"; g.fill(); g.lineWidth = 13; g.lineJoin = "round"; g.strokeStyle = INK; g.stroke(); }
  // fuzzy round body
  g.beginPath(); for (let i = 0; i <= 44; i++) { const a = i / 44 * Math.PI * 2, r = R + (i % 2 ? 24 : 0); g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.closePath(); g.fillStyle = fur; g.fill(); g.lineWidth = 14; g.lineJoin = "round"; g.strokeStyle = INK; g.stroke();
  ell(g, cx, cy + 150, 150, 95, "#2fc4b2", 0); for (const [x, y, r] of [[-170, -80, 26], [185, 40, 20], [150, -130, 18], [-200, 60, 16]]) ell(g, cx + x, cy + y, r, r * 0.8, "#e04a48");
  // stick arms
  const H: Record<FPose, number[][]> = { stand: [[-350, 150], [340, 180]], sneak: [[-330, -10], [-250, 120]], run: [[-350, -180], [330, -220]], scared: [[-190, 40], [190, 40]] };
  H[pose].forEach(([x, y], i) => { const s = i ? 1 : -1; line(g, [[cx + s * 235, cy + 40], [cx + (s * 260 + x) / 2 + s * 30, cy + y / 2 + 50], [cx + x, cy + y]], 20); ell(g, cx + x, cy + y, 34, 32, fur, 11); });
  // face
  const ey = cy - 60;
  for (const s of [-1, 1]) { const wide = e === "scared"; ell(g, cx + s * 92, ey, wide ? 80 : 66, wide ? 92 : 70, "#ffffff", 11);
    if (e === "dazed") { line(g, [[cx + s * 92 - 28, ey - 28], [cx + s * 92 + 28, ey + 28]], 12); line(g, [[cx + s * 92 + 28, ey - 28], [cx + s * 92 - 28, ey + 28]], 12); }
    else ell(g, cx + s * 92 - (e === "sly" ? 16 : 0), ey + 8, wide ? 18 : 32, wide ? 20 : 36, INK);
    if (e === "sly" || e === "angry") line(g, [[cx + s * 26, ey - 48], [cx + s * 165, ey - 96]], 24); if (wide) line(g, [[cx + s * 40, ey - 128], [cx + s * 150, ey - 108]], 14); }
  g.lineWidth = 11; g.strokeStyle = INK;
  if (e === "scared") { ell(g, cx, cy + 105, 62, 50, "#5a1d26", 11); line(g, [[cx - 44, cy + 84], [cx + 44, cy + 84]], 14, "#ffffff"); ell(g, cx - 215, ey - 60, 17, 28, "#7fd4ff", 7); }
  else { g.beginPath(); g.moveTo(cx - 110, cy + 62); g.quadraticCurveTo(cx, cy + (e === "dazed" ? 40 : 165), cx + 110, cy + 62); g.closePath(); g.fillStyle = "#5a1d26"; g.fill(); g.stroke(); if (e !== "dazed") for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 70, cy + 62); g.lineTo(cx + s * 50, cy + 100); g.lineTo(cx + s * 30, cy + 62); g.closePath(); g.fillStyle = "#ffffff"; g.fill(); } }
};
/** height = metres from the feet to the horn tips; flip faces it to the right */
export const Fizzbo: React.FC<{ at: [number, number, number]; pose?: FPose; expr?: FExpr; height?: number; phase?: number; lit?: boolean; flip?: boolean; tilt?: number }> = ({ at, pose = "stand", expr = "sly", height = 1.5, phase = 0, lit = false, flip = false, tilt = 0 }) => {
  const { camera } = useThree(), ph = Math.round((((phase % 1) + 1) % 1) * 8) / 8;
  const tex = useMemo(() => { const c = document.createElement("canvas"); c.width = FW; c.height = FH; const g = c.getContext("2d")!; if (flip) { g.translate(FW, 0); g.scale(-1, 1); } drawFizzbo(g, pose, expr, ph, lit); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 1; return t; }, [pose, expr, ph, lit, flip]);
  const k = height / 860, yaw = Math.atan2(camera.position.x - at[0], camera.position.z - at[2]);
  return <group position={at} rotation={[0, yaw, tilt]}><mesh layers={1} position={[0, (FFOOT - FH / 2) * k, 0]}><planeGeometry args={[FW * k, FH * k]} /><meshBasicMaterial map={tex} transparent alphaTest={0.05} toneMapped={false} side={THREE.DoubleSide} /></mesh></group>;
};

// Biscuit, our own cat: small, cream with a lilac scarf, sits or strolls
export type CMood = "calm" | "smug" | "sleep" | "shock";
export const drawCat = (g: G, m: CMood, phase = 0) => {
  const w = Math.sin(phase * Math.PI * 2) * 22, fur = "#ffe2b0", dark = "#e8a04a";
  g.lineCap = g.lineJoin = "round"; g.beginPath(); g.moveTo(400, 540); g.bezierCurveTo(540, 540, 500 + w, 400, 540 + w, 330); g.lineWidth = 60; g.strokeStyle = INK; g.stroke(); g.lineWidth = 38; g.strokeStyle = dark; g.stroke();
  g.beginPath(); g.moveTo(210, 330); g.bezierCurveTo(130, 450, 140, 590, 180, 590); g.lineTo(430, 590); g.bezierCurveTo(470, 560, 440, 420, 390, 330); g.closePath(); g.fillStyle = fur; g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
  for (const x of [250, 350]) ell(g, x, 580, 42, 24, fur, 10);
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(300 + s * 40, 120); g.lineTo(300 + s * 140, 20); g.lineTo(300 + s * 160, 190); g.closePath(); g.fillStyle = dark; g.fill(); g.lineWidth = 12; g.stroke(); }
  ell(g, 300, 220, 175, 145, fur, 12); for (const k of [-1, 0, 1]) line(g, [[300 + k * 36, 88], [300 + k * 28, 128]], 16, dark);
  g.beginPath(); g.moveTo(180, 338); g.quadraticCurveTo(300, 400, 420, 338); g.lineWidth = 50; g.strokeStyle = INK; g.stroke(); g.lineWidth = 30; g.strokeStyle = "#a06ae8"; g.stroke();
  for (const s of [-1, 1]) { const x = 300 + s * 72; if (m === "sleep" || m === "smug") { g.beginPath(); g.moveTo(x - 28, 215); g.quadraticCurveTo(x, m === "smug" ? 185 : 240, x + 28, 215); g.lineWidth = 11; g.strokeStyle = INK; g.stroke(); } else { ell(g, x, 212, 32, 38, "#ffffff", 8); ell(g, x, 216, m === "shock" ? 10 : 18, m === "shock" ? 12 : 28, INK); }
    for (const k of [-1, 1]) line(g, [[300 + s * 105, 262 + k * 10], [300 + s * 200, 256 + k * 24]], 6); }
  ell(g, 300, 255, 15, 11, "#ff7a90"); if (m === "shock") ell(g, 300, 295, 18, 22, "#5a1d26", 7); else for (const s of [-1, 1]) { g.beginPath(); g.moveTo(300, 270); g.quadraticCurveTo(300 + s * 18, 298, 300 + s * 38, 276); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); }
};
export const Cat: React.FC<{ at: [number, number, number]; mood?: CMood; height?: number; phase?: number }> = ({ at, mood = "calm", height = 0.7, phase = 0 }) => {
  const { camera } = useThree(), ph = Math.round((((phase % 1) + 1) % 1) * 8) / 8;
  const tex = useMemo(() => { const c = document.createElement("canvas"); c.width = 640; c.height = 620; drawCat(c.getContext("2d")!, mood, ph); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 1; return t; }, [mood, ph]);
  const k = height / 600, yaw = Math.atan2(camera.position.x - at[0], camera.position.z - at[2]);
  return <group position={at} rotation={[0, yaw, 0]}><mesh layers={1} position={[0, 300 * k, 0]}><planeGeometry args={[640 * k, 620 * k]} /><meshBasicMaterial map={tex} transparent alphaTest={0.05} toneMapped={false} side={THREE.DoubleSide} /></mesh></group>;
};
