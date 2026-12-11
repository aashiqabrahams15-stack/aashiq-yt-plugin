// Camera keys: every shot is a function frame -> {pos, look, fov, roll}; helpers for glides, push-ins and impact shakes.
export type V3 = [number, number, number];
export type Cam = { pos: V3; look: V3; fov?: number; roll?: number };
export type Shot = { from: number; to: number; cam: (f: number) => Cam };
export const smooth = (u: number) => { const x = Math.max(0, Math.min(1, u)); return x * x * x * (x * (x * 6 - 15) + 10); };
export const mix = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
/** glide from camera A to B between frames f0..f1 (smootherstep) */
export const glide = (A: Cam, B: Cam, f: number, f0: number, f1: number): Cam => {
  const u = smooth((f - f0) / (f1 - f0));
  return { pos: mix(A.pos, B.pos, u), look: mix(A.look, B.look, u), fov: (A.fov ?? 45) + ((B.fov ?? 45) - (A.fov ?? 45)) * u, roll: (A.roll ?? 0) + ((B.roll ?? 0) - (A.roll ?? 0)) * u };
};
/** slow push toward the look point: never a dead-still hold */
export const push = (c: Cam, f: number, f0: number, rate = 0.004): Cam => { const k = Math.min(0.5, (f - f0) * rate); return { ...c, pos: mix(c.pos, c.look, k) }; };
/** impact shake: flips sign every frame, decays over 7 frames */
export const shake = (f: number, hits: number[], amp = 0.06): [number, number] => {
  let x = 0, y = 0;
  for (const h of hits) { const d = f - h; if (d >= 0 && d < 7) { const a = amp * (1 - d / 7) * (d % 2 ? -1 : 1); x += a; y += a * 0.6; } }
  return [x, y];
};
export const shotAt = (shots: Shot[], f: number) => shots.find((s) => f >= s.from && f < s.to) ?? shots[shots.length - 1];
