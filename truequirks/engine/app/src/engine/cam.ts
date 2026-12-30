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

// ---- six movie moves (owner's reel, 31 Dec 2026). Each returns (t, d) => Cam, so it fits a BEATS row like cam(); it plays over the whole shot, one move per shot.
type Move = (t: number, d: number) => Cam;
/** any move from camera A to B over the shot: eased, but never fully still at the ends */
export const move = (A: Cam, B: Cam): Move => (t, d) => { const u = Math.max(0, Math.min(1, t / Math.max(1, d - 1))), k = 0.3 * u + 0.7 * smooth(u); return { pos: mix(A.pos, B.pos, k), look: mix(A.look, B.look, k), fov: (A.fov ?? 46) + ((B.fov ?? 46) - (A.fov ?? 46)) * k, roll: (A.roll ?? 0) + ((B.roll ?? 0) - (A.roll ?? 0)) * k }; };
/** 1 tilt up: camera low and still, eyes travel from the feet to the face: makes it look huge */
export const tiltUp = (pos: V3, low: V3, high: V3, fov = 50) => move({ pos, look: low, fov }, { pos, look: high, fov });
/** 2 follow: camera travels with someone walking from a to b */
export const follow = (a: V3, b: V3, off: V3 = [0.6, 1.5, 4.2], fov = 46): Move => { const at = (p: V3): Cam => ({ pos: [p[0] + off[0], p[1] + off[1], p[2] + off[2]], look: [p[0], p[1] + 1.1, p[2]], fov }); return (t, d) => { const u = t / Math.max(1, d - 1); return { pos: mix(at(a).pos, at(b).pos, u), look: mix(at(a).look, at(b).look, u), fov }; }; };
/** 3 pan: camera stays, turns from one face to the other */
export const pan = (pos: V3, a: V3, b: V3, fov = 40) => move({ pos, look: a, fov }, { pos, look: b, fov });
/** 4 slide: camera moves sideways; put something close to the lens so it hides the subject for a moment */
export const slide = (look: V3, from: V3, to: V3, fov = 46) => move({ pos: from, look: [look[0] + from[0] * 0.5, look[1], look[2]], fov }, { pos: to, look: [look[0] + to[0] * 0.5, look[1], look[2]], fov });
/** 5 push in: closer when it suddenly matters */
export const pushIn = (from: V3, look: V3, k = 0.5, roll = 0, fov = 46) => move({ pos: from, look, fov }, { pos: mix(from, look, k), look, fov, roll });
/** 6 crane up: rise and show everything (use for the big reveal; the last shot must still end on frame 1 for the loop) */
export const craneUp = (from: V3, look: V3, to: V3, lookTo: V3, fov = 48) => move({ pos: from, look, fov }, { pos: to, look: lookTo, fov });
