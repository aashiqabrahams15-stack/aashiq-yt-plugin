// The True Quirks look, as one post pass: ink lines on the world (depth/normal jumps), lens blur by depth, warm grade + vignette.
// In 4K finals: no lens blur and no faint glow (sharp everywhere, and many times faster to draw).
// Characters (layer 1) carry their own drawn ink, so the world ink skips them but the blur still sees their depth.
import { useFrame, useThree } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";
import { Q3D } from "./quality";

const quadVS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const inkFS = `
uniform sampler2D tColor; uniform sampler2D tNormal; uniform sampler2D tDepth; uniform sampler2D tCharDepth;
uniform vec2 px; uniform float thick; uniform float cn; uniform float cf; uniform float focus; uniform float blur; uniform float vig; uniform float glow; uniform float gr;
varying vec2 vUv;
float lin(float d){ float z = d * 2.0 - 1.0; return (2.0 * cn * cf) / (cf + cn - z * (cf - cn)); }
float dep(vec2 uv){ return min(lin(texture2D(tDepth, uv).x), lin(texture2D(tCharDepth, uv).x)); }
void main(){
  float d0 = dep(vUv);
  // lens blur: radius grows with distance from the focus plane
  float r = blur * clamp(abs(d0 - focus) / max(d0, 0.001), 0.0, 1.0);
  vec3 col = texture2D(tColor, vUv).rgb; float wsum = 1.0;
  if (r > 0.5) { for (int i = 0; i < 16; i++) { float a = float(i) * 2.39996; float rr = sqrt(float(i) + 0.5) / 4.0 * r;
    vec2 uv = vUv + vec2(cos(a), sin(a)) * rr * px; float dw = dep(uv); float w = dw < d0 - 0.5 ? 0.25 : 1.0; col += texture2D(tColor, uv).rgb * w; wsum += w; } }
  col /= wsum;
  // glow: bright things (lava, fire, eyes, shine) bleed soft light around them
  if (glow > 0.0) { vec3 g = vec3(0.0); for (int i = 0; i < 24; i++) { float a = float(i) * 2.39996; vec2 uv = vUv + vec2(cos(a), sin(a)) * sqrt(float(i) + 0.5) / 4.9 * 34.0 * gr * px;
    g += max(texture2D(tColor, uv).rgb - 0.7, 0.0); } col += g / 24.0 * glow * 3.0; }
  // world ink: silhouettes + creases (not on characters, which draw their own)
  float dw0 = lin(texture2D(tDepth, vUv).x); vec3 n0 = texture2D(tNormal, vUv).xyz * 2.0 - 1.0;
  float e = 0.0; vec2 o = px * thick * clamp(8.0 / dw0, 0.65, 1.0);
  for (int i = 0; i < 4; i++) {
    vec2 dir = i == 0 ? vec2(1,0) : i == 1 ? vec2(-1,0) : i == 2 ? vec2(0,1) : vec2(0,-1);
    float d = lin(texture2D(tDepth, vUv + dir * o).x); vec3 n = texture2D(tNormal, vUv + dir * o).xyz * 2.0 - 1.0;
    e = max(e, step(0.035 * dw0 + 0.02, abs(d - dw0)));
    e = max(e, step(0.55, 1.0 - dot(n, n0)) * step(dw0, cf * 0.5));
  }
  float chr = step(lin(texture2D(tCharDepth, vUv).x), dw0 - 0.05);
  e *= 1.0 - chr; e *= 1.0 - clamp(r / 6.0, 0.0, 0.6);
  col = mix(col, vec3(0.003, 0.0025, 0.004), e);
  // grade: a touch more saturation and contrast, warm vignette
  float l = dot(col, vec3(0.2126, 0.7152, 0.0722)); col = mix(vec3(l), col, 1.1); col = (col - 0.5) * 1.04 + 0.5;
  vec2 q = vUv - 0.5; col *= mix(1.0, 1.0 - vig, smoothstep(0.25, 0.8, length(q * vec2(1.0, 0.75)) * 1.4));
  gl_FragColor = vec4(max(col, 0.0), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export const Ink: React.FC<{ thick?: number; focus?: number; blur?: number; vig?: number; glow?: number }> = ({ thick = 2.6, focus = 4, blur = 0, vig = 0.38, glow = 0 }) => {
  const { gl, scene, camera, size } = useThree();
  const k = gl.getPixelRatio();
  const t = useMemo(() => {
    const w = Math.round(size.width * k), h = Math.round(size.height * k);
    const color = new THREE.WebGLRenderTarget(w, h, { samples: 0, colorSpace: THREE.SRGBColorSpace });
    const normal = new THREE.WebGLRenderTarget(w, h); normal.depthTexture = new THREE.DepthTexture(w, h);
    const chars = new THREE.WebGLRenderTarget(w, h); chars.depthTexture = new THREE.DepthTexture(w, h);
    const mat = new THREE.ShaderMaterial({ vertexShader: quadVS, fragmentShader: inkFS, depthTest: false, depthWrite: false,
      uniforms: { tColor: { value: color.texture }, tNormal: { value: normal.texture }, tDepth: { value: normal.depthTexture }, tCharDepth: { value: chars.depthTexture },
        px: { value: new THREE.Vector2(1 / w, 1 / h) }, thick: { value: 1 }, cn: { value: 0.05 }, cf: { value: 2000 }, focus: { value: 4 }, blur: { value: 0 }, vig: { value: 0.38 }, glow: { value: 0 }, gr: { value: 1 } } });
    const qs = new THREE.Scene(); qs.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));
    return { color, normal, chars, mat, qs, qc: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), nm: new THREE.MeshNormalMaterial(), dm: new THREE.MeshBasicMaterial({ colorWrite: false }), h };
  }, [size.width, size.height, k]);
  useFrame(() => {
    const cam = camera as THREE.PerspectiveCamera, u = t.mat.uniforms;
    u.cn.value = cam.near; u.cf.value = cam.far; u.thick.value = thick * t.h / 1920; u.focus.value = focus; u.blur.value = Q3D > 1 ? 0 : blur * t.h / 1920; u.vig.value = vig; u.glow.value = Q3D > 1 && glow < 0.3 ? 0 : glow; u.gr.value = t.h / 1920;
    gl.setRenderTarget(t.color); gl.render(scene, camera);
    const bg = scene.background; scene.background = null;
    cam.layers.set(0); scene.overrideMaterial = t.nm; gl.setRenderTarget(t.normal); gl.clear(); gl.render(scene, camera);
    cam.layers.set(1); scene.overrideMaterial = null; gl.setRenderTarget(t.chars); gl.clear(); gl.render(scene, camera);
    cam.layers.enableAll(); scene.background = bg;
    gl.setRenderTarget(null); gl.render(t.qs, t.qc);
  }, 1);
  return null;
};
