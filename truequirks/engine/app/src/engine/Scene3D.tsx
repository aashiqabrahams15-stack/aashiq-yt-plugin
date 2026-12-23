// The 3D stage: realistic renderer settings (ACES tone mapping, soft sun shadows, HDRI sky + reflections) and the shot camera.
import React, { useLayoutEffect, useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { continueRender, delayRender, useCurrentFrame, useVideoConfig } from "remotion";
import { Cam, shake } from "./cam";
import { Q3D, widen } from "./quality";

const Rig: React.FC<{ cam: Cam; hits: number[]; env?: THREE.Texture; bg?: THREE.Texture | string; exposure: number }> = ({ cam, hits, env, bg, exposure }) => {
  const { camera, gl, scene } = useThree();
  const f = useCurrentFrame();
  useLayoutEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = exposure; gl.outputColorSpace = THREE.SRGBColorSpace;
    gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap;
    // characters and cards cast no shadows, so the shadow map never changes: draw it once, not every frame
    gl.shadowMap.autoUpdate = false; gl.shadowMap.needsUpdate = true;
    scene.environment = env ?? null; scene.background = typeof bg === "string" ? new THREE.Color(bg) : bg ?? env ?? null;
    if (env) scene.backgroundIntensity = 1;
  }, [gl, scene, env, bg, exposure]);
  const c = camera as THREE.PerspectiveCamera, [sx, sy] = shake(f, hits); c.layers.enable(1);
  c.fov = widen(cam.fov ?? 45); c.near = 0.05; c.far = 2000; c.position.set(cam.pos[0] + sx, cam.pos[1] + sy, cam.pos[2]);
  c.up.set(Math.sin(cam.roll ?? 0), Math.cos(cam.roll ?? 0), 0); c.lookAt(...cam.look); c.updateProjectionMatrix();
  return null;
};
// Draw each video frame exactly once, after everything in it has moved (the default loop redrew every frame ~11 times). Must be the last child.
const DrawOnce: React.FC<{ hold: number; width: number }> = ({ hold, width }) => {
  const advance = useThree((s) => s.advance), size = useThree((s) => s.size);
  useLayoutEffect(() => { if (size.width !== width) return; advance(performance.now()); continueRender(hold); });
  return null;
};
export const Scene3D: React.FC<{ cam: Cam; hits?: number[]; env?: THREE.Texture; bg?: THREE.Texture | string; exposure?: number; sun?: [number, number, number]; children: React.ReactNode }> =
  ({ cam, hits = [], env, bg, exposure = 1, sun = [40, 60, 25], children }) => {
  const { width, height } = useVideoConfig(), f = useCurrentFrame();
  const hold = useMemo(() => delayRender("draw 3D frame " + f), [f]);
  return (
    <ThreeCanvas frameloop="never" width={width} height={height} dpr={Q3D} gl={{ antialias: Q3D <= 1, preserveDrawingBuffer: true }} shadows>
      <Rig cam={cam} hits={hits} env={env} bg={bg} exposure={exposure} />
      <directionalLight position={sun} intensity={2.6} color="#fff4e2" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.03}
        shadow-camera-left={-60} shadow-camera-right={60} shadow-camera-top={60} shadow-camera-bottom={-60} shadow-camera-far={300} />
      <hemisphereLight args={["#cfe3ff", "#5a6a3a", 0.35]} />
      {children}
      <DrawOnce hold={hold} width={width} />
    </ThreeCanvas>
  );
};
