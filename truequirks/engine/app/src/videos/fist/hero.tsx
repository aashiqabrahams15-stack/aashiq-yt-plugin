// Bricko, our own brick-puncher stickman (original design): teal hard hat, goggles, orange work vest, purple gloves.
import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { useCurrentFrame } from "remotion";
import { INK } from "../../engine/Card";
type G = CanvasRenderingContext2D;
export type MPose = "punch" | "bonk" | "stand" | "walk" | "shrug" | "cheer";
export type MExpr = "smile" | "shock" | "angry" | "ouch";
export const MW = 700, MH = 1400, FOOT = 1366; // design canvas; feet at y = FOOT, 990 px = `height` metres
const ell = (g: G, x: number, y: number, rx: number, ry: number, fill: string, ol = 0, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, 7); g.fillStyle = fill; g.fill(); if (ol) { g.lineWidth = ol; g.strokeStyle = INK; g.stroke(); } };
const line = (g: G, pts: number[][], w: number, c = INK) => { g.beginPath(); pts.forEach(([x, y]) => g.lineTo(x, y)); g.lineWidth = w; g.strokeStyle = c; g.lineCap = g.lineJoin = "round"; g.stroke(); };
const glove = (g: G, x: number, y: number, big: boolean) => { const r = big ? 62 : 36; ell(g, x, y, r, r * 0.95, "#8a4ae0", 11);
  if (big) for (const k of [-1, 0, 1]) line(g, [[x + k * 27, y - 48], [x + k * 27, y - 8]], 7); else line(g, [[x - 8, y - 8], [x + 10, y + 4]], 5); };
export const drawHero = (g: G, pose: MPose, e: MExpr, phase = 0, blink = false) => {
  const SHIRT = "#fff2d8", VEST = "#ff8a1e", SKIN = "#f6c294", HAIR = "#141218", HAT = "#14b8a6";
  g.save(); g.translate(94, 376);
  const cx = 256, foot = 980, R = 168, hy = 200, top = 352, hip = 742, sw = Math.sin(phase * Math.PI * 2);
  const air = pose === "punch" || pose === "bonk";
  for (const s of [-1, 1]) { const k = pose === "walk" ? s * sw : 0, fx = cx + s * 50 + k * 60 + (air && s < 0 ? -34 : 0), fy = foot - (air ? (s < 0 ? 62 : 14) : 14);
    line(g, [[cx + s * 46, hip], [cx + s * (air ? 74 : 48) + k * 30, (hip + foot) / 2], [fx, fy - 8]], 15, INK); ell(g, fx + s * 14, fy - 6, 44, 24, "#221c38", 9); }
  const body = () => { g.beginPath(); g.moveTo(cx - 78, top + 6); g.bezierCurveTo(cx - 120, top + 120, cx - 150, hip - 40, cx - 118, hip + 6); g.quadraticCurveTo(cx, hip + 40, cx + 118, hip + 6);
    g.bezierCurveTo(cx + 150, hip - 40, cx + 120, top + 120, cx + 78, top + 6); g.quadraticCurveTo(cx, top - 26, cx - 78, top + 6); g.closePath(); };
  // cream shirt under an open orange work vest with a yellow stripe
  body(); g.fillStyle = SHIRT; g.fill(); g.save(); body(); g.clip(); g.strokeStyle = INK; g.lineWidth = 9;
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 26, top - 30); g.lineTo(cx + s * 44, hip + 60); g.lineTo(cx + s * 190, hip + 60); g.lineTo(cx + s * 190, top - 30); g.closePath(); g.fillStyle = VEST; g.fill(); g.stroke(); g.fillStyle = "#ffe81a"; g.fillRect(s < 0 ? cx - 190 : cx + 42, top + 190, 148, 40); }
  g.restore();
  body(); g.lineWidth = 11; g.strokeStyle = INK; g.stroke();
  const H: Record<MPose, number[][]> = { punch: [[cx - 172, 610], [cx + 232, -92]], bonk: [[cx - 200, 560], [cx + 216, 520]], stand: [[cx - 160, 670], [cx + 160, 670]], walk: [[cx - 150 - 40 * sw, 650], [cx + 150 - 40 * sw, 650]],
    shrug: [[cx - 214, 450], [cx + 214, 450]], cheer: [[cx - 230, 120 + 40 * sw], [cx + 230, 120 - 40 * sw]] };
  const arm = (s: number, h: number[], big: boolean) => { const sx = cx + s * 92, sy = top + 66; line(g, [[sx, sy], big ? [cx + s * 212, 250] : [(sx + h[0]) / 2 + s * 18, (sy + h[1]) / 2 + 6], h], 14); line(g, [[sx, sy], [sx + s * 30, sy + (big ? -20 : 26)]], 30, INK); line(g, [[sx, sy], [sx + s * 28, sy + (big ? -18 : 24)]], 16, SHIRT); glove(g, h[0], h[1], big); };
  arm(-1, H[pose][0], false); arm(1, H[pose][1], pose === "punch");
  ell(g, cx, hy, R * 1.03, R, SKIN, 12);
  const ey = hy + 6;
  for (const s of [-1, 1]) { const x = cx + s * 46;
    if (blink) { line(g, [[x - 20, ey], [x + 20, ey]], 8); }
    else if (e === "ouch") { line(g, [[x - s * 22, ey - 18], [x + s * 14, ey], [x - s * 22, ey + 18]], 9); }
    else { ell(g, x, ey, e === "shock" ? 32 : 26, e === "shock" ? 44 : 38, "#ffffff", 7); ell(g, x - s * 5, ey + 5, 12, 18, INK); ell(g, x - s * 5 + 5, ey - 4, 4, 5, "#ffffff"); }
    line(g, e === "angry" ? [[cx + s * 20, ey - 42], [cx + s * 78, ey - 62]] : [[cx + s * 26, ey - 58], [cx + s * 74, ey - 52]], 13, HAIR); }
  // mouth
  if (e === "smile") { g.beginPath(); g.moveTo(cx - 46, hy + 84); g.quadraticCurveTo(cx, hy + 150, cx + 46, hy + 84); g.closePath(); g.fillStyle = "#5a1d26"; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); }
  else ell(g, cx, hy + 104, e === "shock" ? 24 : 30, e === "shock" ? 26 : 14, "#5a1d26", 7);
  // teal hard hat: dome, ridge, brim, and goggles pushed up on it
  g.beginPath(); g.ellipse(cx, hy - 62, R * 1.06, R * 0.92, 0, Math.PI, 0); g.closePath(); g.fillStyle = HAT; g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.roundRect(cx - 26, hy - 232, 52, 110, 22); g.fillStyle = "#0e8f82"; g.fill(); g.lineWidth = 9; g.stroke();
  for (const s of [-1, 1]) { ell(g, cx + s * 52, hy - 112, 44, 34, "#5a3a8a", 9); ell(g, cx + s * 52, hy - 112, 28, 20, "#bff4ff", 5); }
  g.beginPath(); g.roundRect(cx - 204, hy - 78, 408, 34, 17); g.fillStyle = HAT; g.fill(); g.lineWidth = 11; g.stroke();
  g.restore();
};
export const Hero: React.FC<{ at: [number, number, number]; pose?: MPose; expr?: MExpr; height?: number; phase?: number; tilt?: number; shadow?: boolean }> = ({ at, pose = "stand", expr = "smile", height = 1.75, phase = 0, tilt = 0 }) => {
  const f = useCurrentFrame(), { camera } = useThree(), blink = f % 70 > 65, ph = Math.round(phase * 8) / 8;
  const tex = useMemo(() => { const c = document.createElement("canvas"); c.width = MW; c.height = MH; drawHero(c.getContext("2d")!, pose, expr, ph, blink); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }, [pose, expr, ph, blink]);
  const k = height / 990, yaw = Math.atan2(camera.position.x - at[0], camera.position.z - at[2]);
  return <group position={at} rotation={[0, yaw, tilt]}><mesh layers={1} position={[0, (FOOT - MH / 2) * k, 0]}><planeGeometry args={[MW * k, MH * k]} /><meshBasicMaterial map={tex} transparent alphaTest={0.05} toneMapped={false} side={THREE.DoubleSide} /></mesh></group>;
};
