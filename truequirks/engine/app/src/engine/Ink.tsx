// The True Quirks look: render the scene, then draw black ink lines where depth or surface direction jumps (silhouettes + creases).
import { useFrame, useThree } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";

const quadVS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const inkFS = `
uniform sampler2D tColor; uniform sampler2D tNormal; uniform sampler2D tDepth; uniform vec2 px; uniform float thick; uniform float cn; uniform float cf;
varying vec2 vUv;
float lin(float d){ float z = d * 2.0 - 1.0; return (2.0 * cn * cf) / (cf + cn - z * (cf - cn)); }
void main(){
  vec4 col = texture2D(tColor, vUv);
  float d0 = lin(texture2D(tDepth, vUv).x); vec3 n0 = texture2D(tNormal, vUv).xyz * 2.0 - 1.0;
  float e = 0.0; vec2 o = px * thick * clamp(12.0 / d0, 0.55, 1.0);
  for (int i = 0; i < 4; i++) {
    vec2 dir = i == 0 ? vec2(1,0) : i == 1 ? vec2(-1,0) : i == 2 ? vec2(0,1) : vec2(0,-1);
    float d = lin(texture2D(tDepth, vUv + dir * o).x); vec3 n = texture2D(tNormal, vUv + dir * o).xyz * 2.0 - 1.0;
    e = max(e, step(0.035 * d0 + 0.02, abs(d - d0)));
    e = max(e, step(0.55, 1.0 - dot(n, n0)) * step(d0, cf * 0.5));
  }
  gl_FragColor = vec4(mix(col.rgb, vec3(0.003, 0.0025, 0.004), e), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
/** takes over R3F rendering: colour pass + normal/depth pass + ink composite */
export const Ink: React.FC<{ thick?: number }> = ({ thick = 2.4 }) => {
  const { gl, scene, camera, size } = useThree();
  const k = gl.getPixelRatio();
  const t = useMemo(() => {
    const w = Math.round(size.width * k), h = Math.round(size.height * k);
    const color = new THREE.WebGLRenderTarget(w, h, { samples: 4, colorSpace: THREE.SRGBColorSpace });
    const normal = new THREE.WebGLRenderTarget(w, h); normal.depthTexture = new THREE.DepthTexture(w, h);
    const mat = new THREE.ShaderMaterial({ vertexShader: quadVS, fragmentShader: inkFS, depthTest: false, depthWrite: false,
      uniforms: { tColor: { value: color.texture }, tNormal: { value: normal.texture }, tDepth: { value: normal.depthTexture }, px: { value: new THREE.Vector2(1 / w, 1 / h) }, thick: { value: thick * k * (h / 1920) * 1.0 }, cn: { value: 0.05 }, cf: { value: 2000 } } });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); const qs = new THREE.Scene(); qs.add(quad);
    return { color, normal, mat, qs, qc: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), nm: new THREE.MeshNormalMaterial() };
  }, [size.width, size.height, k, thick]);
  useFrame(() => {
    const cam = camera as THREE.PerspectiveCamera; t.mat.uniforms.cn.value = cam.near; t.mat.uniforms.cf.value = cam.far;
    gl.setRenderTarget(t.color); gl.render(scene, camera);
    // normals pass: hide sky/cards that should not get ink (userData.noInk)
    const bg = scene.background; scene.background = null; const hidden: THREE.Object3D[] = [];
    scene.traverse((o) => { if (o.userData.noInk && o.visible) { o.visible = false; hidden.push(o); } });
    scene.overrideMaterial = t.nm; gl.setRenderTarget(t.normal); gl.clear(); gl.render(scene, camera);
    scene.overrideMaterial = null; scene.background = bg; hidden.forEach((o) => (o.visible = true));
    gl.setRenderTarget(null); gl.render(t.qs, t.qc);
  }, 1);
  return null;
};
