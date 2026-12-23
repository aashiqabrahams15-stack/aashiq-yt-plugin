// Flat drawn things inside the 3D world (letters, signs, cash, the bill...): a canvas texture on a plane.
// Cards live on layer 1 like the characters: they carry their own drawn ink, and the lens blur still sees them.
import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { TEX } from "./quality";

const cache = new Map<string, THREE.CanvasTexture>();
export const canvasTex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  let t = cache.get(key);
  if (!t) { const c = document.createElement("canvas"); c.width = w * TEX; c.height = h * TEX; const g = c.getContext("2d")!; g.scale(TEX, TEX); draw(g); t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; cache.set(key, t); }
  return t;
};
/** w metres wide; face = "cam" turns to the camera (yaw only), "full" fully faces it, or a fixed [rx, ry, rz] */
export const Card: React.FC<{ k: string; px: [number, number]; draw: (g: CanvasRenderingContext2D) => void; at: [number, number, number]; w: number; face?: "cam" | "full" | [number, number, number]; opacity?: number }> =
  ({ k, px, draw, at, w, face = "cam", opacity = 1 }) => {
  const { camera } = useThree();
  const tex = canvasTex(k, px[0], px[1], draw);
  const h = w * px[1] / px[0];
  const rot = useMemo(() => new THREE.Euler(), []);
  if (face === "cam") rot.set(0, Math.atan2(camera.position.x - at[0], camera.position.z - at[2]), 0);
  else if (face === "full") rot.copy(camera.rotation);
  else rot.set(...face);
  return (
    <mesh layers={1} position={at} rotation={rot}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={tex} transparent alphaTest={0.05} toneMapped={false} side={THREE.DoubleSide} opacity={opacity} />
    </mesh>
  );
};
/** helpers for drawing cards */
export const INK = "#221c38";
export const txt = (g: CanvasRenderingContext2D, s: string, x: number, y: number, px: number, fill: string, lw = 14, stroke = "#101828") => {
  g.save(); g.font = `900 ${px}px "Montserrat", sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  if (lw) { g.lineWidth = lw; g.strokeStyle = stroke; g.strokeText(s, x, y); } g.fillStyle = fill; g.fillText(s, x, y); g.restore(); };
export const rect = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, fill: string, lw = 10) => {
  g.fillStyle = fill; g.fillRect(x, y, w, h); if (lw) { g.lineWidth = lw; g.strokeStyle = INK; g.strokeRect(x, y, w, h); } };
