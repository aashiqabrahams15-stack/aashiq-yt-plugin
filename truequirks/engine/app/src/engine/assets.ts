// Load textures / glTF models / HDRIs from public/ph and hold the Remotion render until they are ready.
import { useEffect, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";

export type Pbr = { map: THREE.Texture; normalMap?: THREE.Texture; roughnessMap?: THREE.Texture; aoMap?: THREE.Texture };
export type Assets = { tex: Record<string, Pbr>; models: Record<string, THREE.Group>; hdri: Record<string, THREE.DataTexture> };
export type Want = { tex?: string[]; models?: string[]; hdri?: string[] };

const cache: { p?: Promise<Assets>; key?: string } = {};
const load = async (w: Want): Promise<Assets> => {
  const tl = new THREE.TextureLoader(), gl = new GLTFLoader(), hl = new RGBELoader();
  const t = (u: string) => tl.loadAsync(staticFile(u)).catch(() => undefined);
  const out: Assets = { tex: {}, models: {}, hdri: {} };
  await Promise.all([
    ...(w.tex ?? []).map(async (n) => {
      const [map, normalMap, roughnessMap, aoMap] = await Promise.all(["diff", "nor", "rough", "ao"].map((k) => t(`ph/tex/${n}/${k}.jpg`)));
      if (!map) throw new Error("missing texture " + n);
      map.colorSpace = THREE.SRGBColorSpace;
      for (const x of [map, normalMap, roughnessMap, aoMap]) if (x) { x.wrapS = x.wrapT = THREE.RepeatWrapping; x.anisotropy = 8; }
      out.tex[n] = { map, normalMap, roughnessMap, aoMap };
    }),
    ...(w.models ?? []).map(async (n) => { const g = await gl.loadAsync(staticFile(`ph/models/${n}/${n}.gltf`)); g.scene.traverse((o) => { o.castShadow = o.receiveShadow = true; }); out.models[n] = g.scene; }),
    ...(w.hdri ?? []).map(async (n) => { const h = await hl.loadAsync(staticFile(`ph/hdri/${n}.hdr`)); h.mapping = THREE.EquirectangularReflectionMapping; out.hdri[n] = h; }),
  ]);
  return out;
};
export const useAssets = (w: Want): Assets | null => {
  const [a, setA] = useState<Assets | null>(null);
  const [h] = useState(() => delayRender("assets"));
  useEffect(() => {
    const key = JSON.stringify(w);
    if (cache.key !== key) { cache.key = key; cache.p = load(w); }
    cache.p!.then((x) => { setA(x); continueRender(h); });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return a;
};
/** a real-world PBR material with the texture repeated every `metres` metres over a surface of size w x h */
export const pbrMat = (p: Pbr, w: number, h: number, metres: number, extra: THREE.MeshStandardMaterialParameters = {}) => {
  const rep = (x?: THREE.Texture) => { if (!x) return undefined; const c = x.clone(); c.repeat.set(w / metres, h / metres); c.needsUpdate = true; return c; };
  return new THREE.MeshStandardMaterial({ map: rep(p.map), normalMap: rep(p.normalMap), roughnessMap: rep(p.roughnessMap), aoMap: rep(p.aoMap), ...extra });
};
