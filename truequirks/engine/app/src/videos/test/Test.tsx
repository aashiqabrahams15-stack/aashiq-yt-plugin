// Look test: realistic pitch, real football model, concrete stand, one cartoon stickman, overlay label.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { useAssets, pbrMat } from "../../engine/assets";
import { Scene3D } from "../../engine/Scene3D";
import { Toon3D } from "../../engine/Toon3D";
import { Overlay } from "../../engine/Overlay";
import { glide } from "../../engine/cam";

const linesTex = () => { const c = document.createElement("canvas"); c.width = 2048; c.height = 1400; const g = c.getContext("2d")!;
  for (let i = 0; i < 14; i++) { g.fillStyle = i % 2 ? "rgba(0,0,0,0.13)" : "rgba(255,255,255,0.05)"; g.fillRect(i * 2048 / 14, 0, 2048 / 14 + 1, 1400); }
  g.strokeStyle = "rgba(255,255,255,0.92)"; g.lineWidth = 9; g.strokeRect(60, 60, 1928, 1280); g.beginPath(); g.moveTo(1024, 60); g.lineTo(1024, 1340); g.stroke();
  g.beginPath(); g.arc(1024, 700, 175, 0, Math.PI * 2); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t; };
export const Test: React.FC = () => {
  const f = useCurrentFrame();
  const a = useAssets({ tex: ["leafy_grass", "concrete"], models: ["football"], hdri: ["kloofendal_48d_partly_cloudy_puresky"] });
  const grass = useMemo(() => a && pbrMat(a.tex.leafy_grass, 74, 50, 2.5, { color: "#7fae5a", roughness: 1 }), [a]);
  const conc = useMemo(() => a && pbrMat(a.tex.concrete, 80, 10, 3), [a]);
  const lines = useMemo(() => linesTex(), []);
  const ball = useMemo(() => a && a.models.football.clone(), [a]);
  if (!a || !grass || !conc || !ball) return null;
  const cam = glide({ pos: [-3, 1.1, 5], look: [0, 0.4, 0], fov: 40 }, { pos: [2.5, 1.6, 4.2], look: [0, 0.7, 0], fov: 38 }, f, 0, 89);
  return (
    <AbsoluteFill>
      <Scene3D cam={cam} env={a.hdri.kloofendal_48d_partly_cloudy_puresky} exposure={1.0}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={grass}><planeGeometry args={[74, 50]} /></mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} receiveShadow><planeGeometry args={[74, 50]} /><meshStandardMaterial map={lines} transparent roughness={1} /></mesh>
        {Array.from({ length: 12 }, (_, i) => <mesh key={i} position={[0, 0.5 + i * 0.6, -30 - i * 0.9]} castShadow receiveShadow material={conc}><boxGeometry args={[80, 1.0 + i * 1.2, 0.9]} /></mesh>)}
        <primitive object={ball} position={[0.6, 0.11, 0.6]} scale={1} rotation={[0, f * 0.05, 0]} />
        <Toon3D look={{ shirt: "#d8262e", number: "10", hair: "#2a1a10" }} expr="grin" pose="point" at={[-0.6, 0, -0.4]} />
        <Toon3D look={{ shirt: "#1f6ae0", number: "7" }} expr="shock" pose="shrug" at={[1.8, 0, -2.2]} seed={3} />
      </Scene3D>
      <Overlay words={[{ w: "four", s: 1.0, e: 1.3, line: 0 }, { w: "letters", s: 1.3, e: 2.0, line: 0 }]} labels={[{ at: 20, until: 90, title: "$150,000,000", joke: "FOR FOUR LETTERS", color: "#e8a020" }]} hook={["WHAT IF", ""]} hookUntil={0} />
    </AbsoluteFill>
  );
};
