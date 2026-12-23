// A cartoon character card standing in the realistic 3D world: always faces the camera (yaw only), with a soft contact shadow.
import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { useCurrentFrame } from "remotion";
import { TEX } from "./quality";
import { drawToon, Expr, Look, Pose, W, H } from "./toon";

const shadowTex = (() => { let t: THREE.Texture | null = null; return () => {
  if (t) return t; const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!;
  const r = g.createRadialGradient(64, 64, 4, 64, 64, 62); r.addColorStop(0, "rgba(0,0,0,0.55)"); r.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  return (t = new THREE.CanvasTexture(c)); }; })();
export const Toon3D: React.FC<{ look: Look; expr?: Expr; pose?: Pose; at: [number, number, number]; height?: number; phase?: number; seed?: number }> =
  ({ look, expr = "neutral", pose = "stand", at, height = 1.75, phase = 0, seed = 1 }) => {
  const f = useCurrentFrame(); const { camera } = useThree();
  const blink = ((f + seed * 17) % 70) < 4;
  const key = `${JSON.stringify(look)}|${expr}|${pose}|${Math.round(phase * 8) / 8}|${blink}`;
  const tex = useMemo(() => { const c = document.createElement("canvas"); c.width = W * TEX; c.height = H * TEX; const g = c.getContext("2d")!; g.scale(TEX, TEX); drawToon(g, look, expr, pose, phase, blink);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  const w = height * W / 990, h = height * H / 990;
  const yaw = Math.atan2(camera.position.x - at[0], camera.position.z - at[2]);
  return (
    <group position={at} userData={{ noInk: true }}>
      <mesh layers={1} rotation={[0, yaw, 0]} position={[0, h / 2 - height * 34 / 990, 0]}>
        <planeGeometry args={[w, h]} /><meshBasicMaterial map={tex} transparent alphaTest={0.05} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh layers={1} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}><planeGeometry args={[height * 0.7, height * 0.35]} /><meshBasicMaterial map={shadowTex()} transparent depthWrite={false} /></mesh>
    </group>
  );
};
