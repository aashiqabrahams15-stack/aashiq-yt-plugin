// Real photo cut-outs (public/photos/*.png, free licences only) standing in the 3D world. usePhotos holds the render until they are loaded.
import React, { useEffect, useState } from "react";
import * as THREE from "three";
import { continueRender, delayRender, staticFile } from "remotion";

const tex: Record<string, THREE.Texture> = {};
export const usePhotos = (names: string[]) => {
  const [ok, setOk] = useState(false), [hold] = useState(() => delayRender("photos"));
  useEffect(() => { Promise.all(names.map(async (n) => { const t = await new THREE.TextureLoader().loadAsync(staticFile(`photos/${n}.png`)); t.colorSpace = THREE.SRGBColorSpace; tex[n] = t; })).then(() => { setOk(true); continueRender(hold); }); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return ok;
};
/** w metres wide, standing on y = at[1] */
export const Photo: React.FC<{ n: string; at: [number, number, number]; w: number; r?: number }> = ({ n, at, w, r = 0 }) => {
  const i = tex[n].image as { width: number; height: number }, h = w * i.height / i.width;
  return <mesh layers={1} position={[at[0], at[1] + h / 2, at[2]]} rotation={[0, 0, r]}><planeGeometry args={[w, h]} /><meshBasicMaterial map={tex[n]} transparent alphaTest={0.05} toneMapped={false} side={THREE.DoubleSide} /></mesh>;
};
