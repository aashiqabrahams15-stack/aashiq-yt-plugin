// Look test 2: the classic True Quirks look (ink lines, flat colours, bean character) in a detailed office.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Scene3D } from "../../engine/Scene3D";
import { Toon3D } from "../../engine/Toon3D";
import { Ink } from "../../engine/Ink";
import { Overlay } from "../../engine/Overlay";
import { glide } from "../../engine/cam";
import { QUIRK_FOX, QUIRK_RACCOON, QUIRK_CAT } from "../../engine/mascot";

const M: React.FC<{ c: string; r?: number }> = ({ c, r = 0.9 }) => <meshStandardMaterial color={c} roughness={r} metalness={0} />;
const Box: React.FC<{ p: [number, number, number]; s: [number, number, number]; c: string; r?: number }> = ({ p, s, c, r }) => (
  <mesh position={p} castShadow receiveShadow><boxGeometry args={s} /><M c={c} r={r} /></mesh>);
export const Office: React.FC = () => {
  const f = useCurrentFrame();
  const cam = glide({ pos: [0.35, 1.0, 5.2], look: [0.35, 0.85, 0], fov: 46 }, { pos: [0.35, 1.0, 5.0], look: [0.35, 0.85, 0], fov: 46 }, f, 0, 89);
  return (
    <AbsoluteFill>
      <Scene3D cam={cam} bg="#1a1830" sun={[3, 6, 5]} exposure={1.05}>
        <Ink focus={2.9} blur={10} />
        <ambientLight intensity={0.5} />
        <pointLight position={[0, 2.6, 1]} intensity={6} distance={9} color="#fff1dc" />
        <Box p={[0, -0.05, 0]} s={[10, 0.1, 10]} c="#3e4f7a" />
        <Box p={[0, 1.6, -2.5]} s={[10, 3.2, 0.1]} c="#a39aa6" />
        <Box p={[-3, 1.6, 0]} s={[0.1, 3.2, 10]} c="#958c9a" />
        <Box p={[0, 0.02, -2.4]} s={[10, 0.12, 0.08]} c="#6a5a4a" />
        {/* desk */}
        <Box p={[1.2, 0.74, -1.4]} s={[1.8, 0.06, 0.8]} c="#9a6a3e" r={0.7} />
        {[[0.4, -1.1], [2.0, -1.1], [0.4, -1.7], [2.0, -1.7]].map(([x, z], i) => <Box key={i} p={[x, 0.36, z]} s={[0.06, 0.72, 0.06]} c="#7a5230" />)}
        {/* computer + monitor */}
        <Box p={[1.2, 0.83, -1.5]} s={[0.7, 0.12, 0.45]} c="#d8d0bc" />
        <Box p={[1.2, 1.12, -1.55]} s={[0.6, 0.48, 0.42]} c="#e2dac6" />
        <mesh position={[1.2, 1.13, -1.33]}><planeGeometry args={[0.46, 0.34]} /><meshBasicMaterial color="#1f2a6a" /></mesh>
        <Box p={[1.25, 0.79, -1.15]} s={[0.5, 0.03, 0.16]} c="#c9c0aa" />
        {/* arcade cabinet */}
        <Box p={[-1.9, 0.85, -1.9]} s={[0.75, 1.7, 0.7]} c="#c8262e" />
        <Box p={[-1.9, 1.85, -1.85]} s={[0.78, 0.3, 0.74]} c="#f2c230" />
        <mesh position={[-1.9, 1.35, -1.53]} rotation={[-0.2, 0, 0]}><planeGeometry args={[0.55, 0.42]} /><meshBasicMaterial color="#101018" /></mesh>
        <Box p={[-1.9, 1.0, -1.45]} s={[0.7, 0.08, 0.3]} c="#2a2a32" />
        {/* posters + calendar */}
        <Box p={[-0.6, 1.9, -2.43]} s={[0.6, 0.8, 0.02]} c="#22336a" />
        <Box p={[2.3, 2.0, -2.43]} s={[0.5, 0.6, 0.02]} c="#e8b020" />
                <Toon3D look={QUIRK_FOX} expr="grin" pose="point" at={[-0.42, 0, 0.3]} height={1.5} seed={4} />
        <Toon3D look={QUIRK_RACCOON} expr="happy" pose="cheer" at={[0.35, 0, 0.5]} height={1.5} seed={5} />
        <Toon3D look={QUIRK_CAT} expr="smile" pose="shrug" at={[1.12, 0, 0.3]} height={1.5} seed={6} />
      </Scene3D>
      <Overlay words={[{ w: "in", s: 0.5, e: 0.7, line: 0 }, { w: "1981", s: 0.7, e: 2.5, line: 0 }]} labels={[{ at: 26, until: 90, title: "1981", joke: "NO BUDGET. NO PIXELS.", color: "#1f6ae0" }]} hook={["WHAT IF", "MARIO'S MUSTACHE", "WAS A PIXEL TRICK?"]} hookUntil={25} highlight={["1981"]} />
    </AbsoluteFill>
  );
};
