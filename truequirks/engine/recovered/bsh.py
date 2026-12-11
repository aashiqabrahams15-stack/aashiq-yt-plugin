TITLE = "What if Mario Kart's blue shell exists to stop you winning"
TOTAL = 753
PLACES = '''/** a round race track TRK (radius RT, finish line at angle 0, laps counter-clockwise) and a 1996 design office OFF */
export const TRK: V3 = [3000, 0, 0];
export const OFF: V3 = [3700, 0, 0];
export const RT = 40;
const cl = (u: number) => Math.max(0, Math.min(1, u));
/** world x, z and heading (rotation.y) at arc length s, lane l (metres outward) */
export const trackP = (s: number, l: number): [number, number, number] => { const a = s / RT, r = RT + l; return [TRK[0] + Math.cos(a) * r, TRK[2] + Math.sin(a) * r, -a]; };
export type KS = { s: number; l: number; hop: number; flip: number; yaw: number; on: boolean };
export type SS = { on: boolean; s: number; l: number; h: number };
export const VK = 14;
const LN = [0, -2.2, 2.2, -1.0];
export const HIT = 696 / 30;
// shot: [first frame, last frame, player s at start, gaps of the 3 rivals, shell gap start, shell gap end, shell height start, end]
const RA: Record<number, [number, number, number, number[], number | null, number, number, number]> = {
  1: [0, 52, -60, [14, 22, 30], 5, 3.4, 1.1, 1.1],
  2: [52, 86, -38, [14, 22, 30], 8, 2.2, 1.1, 1.0],
  3: [86, 108, -30, [11, 19, 27], null, 0, 0, 0],
  4: [108, 152, -22, [11, 19, 27], null, 0, 0, 0],
  5: [152, 170, 30, [10, 18, 26], null, 0, 0, 0],
  6: [170, 198, 36, [10, 18, 26], 30, 25, 1.1, 1.1],
  7: [198, 232, 44, [10, 18, 26], 4.2, 3.0, 1.1, 1.1],
  8: [232, 266, 60, [8, 15, 22], 14, 11, 1.2, 1.2],
  12: [385, 430, -24, [2.4, 4.6, 6.8], null, 0, 0, 0],
  13: [430, 470, 40, [2.4, 4.6, 6.8], 6.8, 0.8, 0.5, 2.4],
  14: [470, 500, 60, [2.6, 4.8, 7], 3.4, 1.4, 1.6, 1.2],
  16: [566, 618, 80, [35, 70, 105], null, 0, 0, 0],
  18: [655, 703, 120, [9, 16, 23], 7.5, 0, 1.2, 0.45],
  19: [703, 730, 160, [7, 10, 13], null, 0, 0, 0],
  20: [730, 753, -60 - VK * 23 / 30, [14, 22, 30], 7, 5, 1.1, 1.1],
};
export const raceOn = (id: number) => !!RA[id];
export const raceAt = (id: number, t: number): { k: KS[]; sh: SS } => {
  const off = { k: [0, 1, 2, 3].map(() => ({ s: 0, l: 0, hop: 0, flip: 0, yaw: 0, on: false })), sh: { on: false, s: 0, l: 0, h: 0 } };
  const r = RA[id]; if (!r) return off;
  const [f0, f1, s0, gp, g0, g1, h0, h1] = r, ta = f0 / 30, dt = t - ta, u = cl((t - ta) / ((f1 - f0) / 30));
  let sP = s0 + VK * dt, hop = 0, flip = 0, yaw = 0;
  if (id === 18 && t > HIT) { const v = cl((t - HIT) / 0.75); sP = s0 + VK * (HIT - ta) + 4 * Math.sin(v * Math.PI / 2); hop = 1.8 * Math.sin(Math.PI * v); flip = Math.PI * 2 * v; yaw = 3 * v; }
  if (id === 19) { sP = s0; yaw = 0.15 * Math.sin(t * 5); }
  const k: KS[] = [{ s: sP, l: LN[0], hop, flip, yaw, on: true }];
  for (let i = 0; i < 3; i++) k.push({ s: (id === 19 ? s0 + VK * dt * 0.9 : sP) - gp[i], l: LN[i + 1], hop: 0, flip: 0, yaw: 0, on: true });
  if (id === 18) for (let i = 1; i < 4; i++) k[i].s = s0 + VK * dt - gp[i - 1];
  let sh = off.sh;
  if (g0 !== null && !(id === 18 && t > HIT)) { const g = g0 + (g1 - g0) * u, h = h0 + (h1 - h0) * (id === 13 ? Math.sin(u * Math.PI * 0.6) / Math.sin(Math.PI * 0.6) : u);
    sh = { on: true, s: (id === 18 ? s0 + VK * dt : sP) - g, l: id === 13 ? LN[3] * (1 - u) : 0, h }; }
  return { k, sh };
};
'''
SHOTS = '''export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 52, light: "day" },        // HOOK: the blue shell chasing you, close
  { id: 2, a: 52, b: 86, light: "day" },       // ...to stop you winning
  { id: 3, a: 86, b: 108, light: "day" },      // you're in first place
  { id: 4, a: 108, b: 152, light: "day" },     // the finish line is close
  { id: 5, a: 152, b: 170, light: "day" },     // then you hear it
  { id: 6, a: 170, b: 198, light: "day" },     // that sound
  { id: 7, a: 198, b: 232, light: "day" },     // the blue shell
  { id: 8, a: 232, b: 266, light: "day" },     // it first appeared in (1996)
  { id: 9, a: 266, b: 300, light: "inside" },  // Mario Kart 64
  { id: 10, a: 300, b: 340, light: "inside" }, // the director, Hideki Konno
  { id: 11, a: 340, b: 385, light: "inside" }, // wanted every race to stay close
  { id: 12, a: 385, b: 430, light: "day" },    // until the very end
  { id: 13, a: 430, b: 470, light: "day" },    // so he made a shell that hunts
  { id: 14, a: 470, b: 500, light: "day" },    // whoever is in first
  { id: 15, a: 500, b: 566, light: "inside" }, // years later, Nintendo tried taking it out
  { id: 16, a: 566, b: 618, light: "day" },    // but the game felt like it was missing something
  { id: 17, a: 618, b: 655, light: "inside" }, // so it stayed
  { id: 18, a: 655, b: 703, light: "day" },    // so next time a blue shell steals your win
  { id: 19, a: 703, b: 730, light: "day" },    // it's doing its job
  { id: 20, a: 730, b: TOTAL, light: "day" },  // a new shell starts the chase (ends on frame 0 -> loop)
];
export const TINT: Record<number, string> = {};
export const XFADE: Record<number, number> = {};
export const FLASH_AT = -100;
export const STRIKES: number[] = [];
'''
CAMS = '''const O3 = (x: number, y: number, z: number) => at(OFF, x, y, z);
/** a camera in the frame of a point on the track: back along the lap, side outward, up; looking ahead/up */
const tc = (s: number, l: number, back: number, side: number, up: number, ahead: number, lookUp: number, fov = 50, roll = 0, lookSide = 0): Shot => {
  const a = s / RT, tx = -Math.sin(a), tz = Math.cos(a), nx = Math.cos(a), nz = Math.sin(a), [x, z] = trackP(s, l);
  return { pos: [x - tx * back + nx * side, up, z - tz * back + nz * side], look: [x + tx * ahead + nx * lookSide, lookUp, z + tz * ahead + nz * lookSide], fov, roll };
};
const kp = (id: number, f: number) => raceAt(id, f / FPS).k[0];
const shp = (id: number, f: number) => raceAt(id, f / FPS).sh;
const lerpS = (A: Shot, B: Shot, u: number): Shot => { const e = u * u * (3 - 2 * Math.min(1, Math.max(0, u))), m = (a: V3, b: V3): V3 => [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e];
  return { pos: m(A.pos, B.pos), look: m(A.look, B.look), fov: (A.fov ?? 50) + ((B.fov ?? 50) - (A.fov ?? 50)) * e, roll: (A.roll ?? 0) + ((B.roll ?? 0) - (A.roll ?? 0)) * e }; };
const hookAt = (id: number, f: number, k = 0) => { const S = shp(id, f); return tc(S.s, 0, 2.9 - 0.5 * k, 0.95, 1.45, 2.6, 0.95, 50, 0.03); };
const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: (f) => hookAt(1, f, Math.min(1, f / 52)) }],
  2: [{ f: 52, s: (f) => { const K = kp(2, f); return tc(K.s + 4, 0, 0, 5.0, 1.3, -6.5, 0.8, 56, -0.04); }, cut: true }],
  3: [{ f: 86, s: (f) => { const K = kp(3, f); return tc(K.s, 0, -4.6 + (f - 86) * 0.03, 0.6, 1.3, 0, 0.85, 50, 0.03); }, cut: true }],
  4: [{ f: 108, s: (f) => { const K = kp(4, f); return tc(K.s, 0, 4.5, 0.3, 2.4, 14, 2.6, 54, -0.03); }, cut: true }],
  5: [{ f: 152, s: (f) => { const K = kp(5, f); return tc(K.s, 0, -2.0 + (f - 152) * 0.012, 0.35, 1.2, 0, 1.0, 44, 0.03); }, cut: true }],
  6: [{ f: 170, s: (f) => { const K = kp(6, f); return tc(K.s, 0, -1.9, 1.2, 1.25, 0, 1.0, 46, -0.05); }, cut: true }],
  7: [{ f: 198, s: (f) => { const S = shp(7, f); return tc(S.s, 0, -1.7 + (f - 198) * 0.01, 0.7, 1.2, 0, 1.05, 44, 0.04); }, cut: true }],
  8: [{ f: 232, s: (f) => { const K = kp(8, f); return tc(K.s, 0, 12, -7, 4.5, 0, 0.8, 55, 0.02); }, cut: true }],
  9: [{ f: 266, s: (f) => dolly(O3(4.0, 1.35, 0.2), O3(4.0, 1.27, -1.54), pushK(f, 266, 0.004, 0.014, 15), { fov: 48, roll: 0.03 }) }],
  10: [{ f: 300, s: (f) => dolly(O3(0.7, 1.6, -1.1), O3(1.5, 1.5, -3.8), pushK(f, 300, 0.003, 0.012, 15), { fov: 50, roll: -0.03 }) }],
  11: [{ f: 340, s: (f) => dolly(O3(1.0, 1.95, -2.4), O3(1.0, 1.95, -4.6), pushK(f, 340, 0.003, 0.012, 15), { fov: 52, roll: 0.03 }) }],
  12: [{ f: 385, s: (f) => { const K = kp(12, f); return tc(K.s, 0, -6.5, 1.8, 1.1, -4, 0.8, 54, -0.03); }, cut: true }],
  13: [{ f: 430, s: (f) => { const K = kp(13, f); return tc(K.s, 0, 13, 2.5, 3.6, -2, 1.4, 54, 0.03); }, cut: true }],
  14: [{ f: 470, s: (f) => { const K = kp(14, f); return tc(K.s, 0, -4.6, 0.6, 1.35, 0, 0.85, 52, -0.03); }, cut: true }],
  15: [{ f: 500, s: (f) => dolly(O3(-0.6, 1.95, -2.3), O3(-0.6, 1.95, -4.6), pushK(f, 500, 0.003, 0.012, 15), { fov: 54, roll: -0.03 }) }],
  16: [{ f: 566, s: (f) => { const K = kp(16, f); return tc(K.s, 0, -7, 0.8, 1.6, -12, 0.7, 52, 0.03); }, cut: true }],
  17: [{ f: 618, s: (f) => dolly(O3(-0.6, 1.95, -2.5), O3(-0.6, 1.95, -4.6), pushK(f, 618, 0.004, 0.016, 15), { fov: 52, roll: 0.03 }) }],
  18: [{ f: 655, s: (f) => { const K = kp(18, f), sx = Math.min(K.s, raceAt(18, HIT).k[0].s); return tc(sx, 0, 3.0, 4.6, 1.7, -0.3, 0.9, 54, -0.03); }, cut: true }],
  19: [{ f: 703, s: (f) => { const K = kp(19, f); return tc(K.s, 0, -3.2 + (f - 703) * 0.02, 2.0, 1.3, 0, 0.95, 50, 0.03); }, cut: true }],
  20: [{ f: 730, s: (f) => { const K = kp(20, f); return lerpS(tc(K.s, 0, 7, 3.0, 2.2, 0, 0.9, 54, -0.03), hookAt(20, f, 0), (f - 730) / 23); }, cut: true }],
};
const KICKS: [number, number][] = [[3.13, 0.5], [5.4, 0.6], [5.7, 0.7], [6.3, 0.5], [6.77, 0.6], [10.23, 0.4], [15.37, 0.6], [18.2, 0.8], [20.87, 0.7], [HIT, 1.0], [23.77, 0.5]];
'''
DOF = '''export const DOF: Dof[] = [ { f: 0, cInf: 4 }, { f: 52, cInf: 2 }, { f: 86, cInf: 4 }, { f: 108, cInf: 0 }, { f: 152, cInf: 6 }, { f: 198, cInf: 5 }, { f: 232, cInf: 0 }, { f: 266, cInf: 3 }, { f: 300, cInf: 3 }, { f: 340, cInf: 0 }, { f: 385, cInf: 2 }, { f: 430, cInf: 0 }, { f: 470, cInf: 3 }, { f: 500, cInf: 0 }, { f: 566, cInf: 2 }, { f: 618, cInf: 0 }, { f: 655, cInf: 2 }, { f: 703, cInf: 5 }, { f: 730, cInf: 3 } ];
'''
W_STORY = "TRK, OFF, raceAt, trackP"
BUILD, SETT, SETFILE, ORIGIN = "buildBsh", "BshSet", "bshset", "TRK"
WORLD = '''    { // karts along the track (wheels turning, hit flip), the winged blue shell (spinning, flapping), flags + clouds
      const S = this.SB, R = raceAt(id, t);
      S.karts.forEach((K, i) => { const k = R.k[i]; K.root.visible = k.on; if (!k.on) return;
        const [x, z, h] = trackP(k.s, k.l); K.root.position.set(x, k.hop, z); K.root.rotation.set(0, h + k.yaw, 0);
        K.body.rotation.set(k.flip, 0, 0); K.body.position.y = 0.02 * Math.sin(t * 30 + i);
        K.wheels.forEach((w) => (w.rotation.x = k.s / 0.27)); });
      const sh = R.sh; S.shell.root.visible = sh.on;
      if (sh.on) { const [x, z, h] = trackP(sh.s, sh.l); S.shell.root.position.set(x, sh.h + 0.06 * Math.sin(t * 9), z); S.shell.root.rotation.set(0.12, h, 0);
        S.shell.spin.rotation.y = t * 14; S.shell.wingL.rotation.z = 0.55 * Math.sin(t * 22); S.shell.wingR.rotation.z = -0.55 * Math.sin(t * 22); }
      S.flags.forEach((g, k) => { (g.userData.f as THREE.Mesh).rotation.y = 0.35 * Math.sin(t * 5 + k); });
      S.clouds.forEach((c, k) => { if (c.userData.x0 === undefined) c.userData.x0 = c.position.x; c.position.x = c.userData.x0 + t * (0.5 + 0.1 * (k % 3)); });
      void OFF;
    }'''
SUN = "{}"
WIDE = "([8, 13, 16] as number[])"
C_STORY = "TRK, OFF, raceAt, trackP, HIT"
C_FX, FXFILE = "fxPos, fxWarn, fxShellSk, fxDiagram, fxTV, fxTarget, fxBoom, fxPuff, fxDizzy, fxCoin", "fxbsh"
OUTFITS = '''const RCOL = ["#d8262e", "#2a9a3a", "#f2c230", "#7a4ab8"];
const RACER = (i: number): Outfit => ({ jacket: RCOL[i], pants: "#3a3a46", boots: "#2a2a30", hat: "cap", cap: RCOL[i], hair: ["#5a3b2a", "#1a1410", "#b88a4a", "#2a201a"][i], skin: ["#f0c8a0", "#c99067", "#f5c9a0", "#8a5a3a"][i] });
const DIRK: Outfit = { jacket: "#2a2e3a", pants: "#26232f", boots: "#1d1b22", hat: "hair", hair: "#1a1410", skin: "#f0c8a0", glasses: true, collar: true };
const STAF: Outfit = { jacket: "#3a6ab8", pants: "#3a3a46", boots: "#2a2a30", hat: "hair", hair: "#3a2a20", skin: "#e8b890" };
type PP = { i: number; o: Outfit; k: string };
const C_R = [0, 1, 2, 3].map((i): PP => ({ i: 1 + i, o: RACER(i), k: "racer" + i }));
const C_K: PP = { i: 6, o: DIRK, k: "dirk" }, C_S: PP = { i: 7, o: STAF, k: "staf" };
'''
CAST = '''const BG = (out: Stage, cam: CamInfo, t: number, t0: number, text: string, col: string, dy: number, w: number, dx = 0, d = 2.0) => badge(out, cam, t, t0, text, col, dy * d / 5, w * d / 5, -0.04, dx * d / 5, d);
const B = 0.95, S = -0.55;
const BZ = -4.6;
const board = (out: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, w: number) => fxAt(out, key, cw, ch, draw, OFF[0] + x, y, OFF[2] + BZ, w, w * ch / cw);
const pin = (t: number, t0: number) => q(Math.min(1, Math.max(0, (t - t0) / 0.2)), 6);
const SHB = "#1f6ae0";
/** the four racers in their karts; ex = player expression, rx = rivals' expression */
const racers = (cam: CamInfo, t: number, out: Stage, id: number, ex: Expr, rx: Expr = "stern") => {
  const R = raceAt(id, t);
  R.k.forEach((k, i) => { if (!k.on) return; const [x, z] = trackP(k.s - 0.15, k.l);
    put(cam, t, out, C_R[i], x, z, { expr: i === 0 ? ex : rx, mode: "sit" }, 0.36 + k.hop, 0.62); });
  return R;
};
const kAt = (id: number, t: number, i: number, up: number): [number, number, number] => { const k = raceAt(id, t).k[i], [x, z] = trackP(k.s, k.l); return [x, up + k.hop, z]; };
const shots = (cam: CamInfo, t: number, out: Stage, id: number) => {
  const [OX, , OZ] = OFF;
  if (id === 1 || id === 2 || id === 20) racers(cam, t, out, id, id === 2 ? "grin" : "smile");
  if (id === 3) { racers(cam, t, out, id, "grin"); hud(out, cam, t, 3.13, "pos1", 500, 300, fxPos, 0.0, 0.42, 1.6, 0.75, -0.05); }
  if (id === 4) { racers(cam, t, out, id, "grin"); fxAt(out, "coin", 200, 200, fxCoin, TRK[0] + 40 - 1.3, 4.35, TRK[2] - 0.12, 0.34, 0.34); BG(out, cam, t, 3.73, "FINISH LINE", "#101828", B + 0.2, 1.6); }
  if (id === 5) racers(cam, t, out, id, t > 5.35 ? "shock" : "grin");
  if (id === 6) { racers(cam, t, out, id, "shock"); const ph = q((t * 2) % 1, 10); hud(out, cam, t, 5.7, `warn${ph}`, 600, 600, (p) => fxWarn(p, ph), 0, 0.32, 1.3, 0.55); }
  if (id === 7) { racers(cam, t, out, id, "shock"); BG(out, cam, t, 6.77, "THE BLUE SHELL", SHB, B + 0.3, 1.9, 0, 1.2); }
  if (id === 8) { racers(cam, t, out, id, "grin"); year(out, cam, t, 7.9, "1996", -0.1, 0.3, 1.1); }
  if (id === 9) { const ph = q((t * 0.6) % 1, 24); fxAt(out, `tv${ph}`, 600, 450, (p) => fxTV(p, ph), OX + 4.0, 1.27, OZ - 1.53, 0.92, 0.69); BG(out, cam, t, 8.9, "MARIO KART 64", "#d8262e", S - 1.0, 2.0, 0, 1.2); }
  if (id === 10 || id === 11) { const u = id === 10 ? 0 : q(Math.min(1, Math.max(0, (t - 11.53) / 1.1)), 12); board(out, `dia${u}`, 700, 500, (p) => fxDiagram(p, u), 1.0, 2.0, 1.25); board(out, "shsk0", 500, 500, (p) => fxShellSk(p, 0), -0.8, 2.0, 0.95); }
  if (id === 10) { put(cam, t, out, C_K, OX + 1.9, OZ - 3.7, { expr: t > 10.6 ? "smile" : "neutral", prop: ["point", 1] }); BG(out, cam, t, 10.23, "DIRECTOR", "#5a5650", B, 1.4, 0, 1.4); BG(out, cam, t, 10.73, "HIDEKI KONNO", "#d8262e", S - 0.9, 1.9, 0, 1.4); }
  if (id === 11) BG(out, cam, t, 12.43, "STAY CLOSE", "#2a9a3a", S - 0.8, 1.6, 0, 1.0);
  if (id === 12) { racers(cam, t, out, id, "nervous", "grin"); BG(out, cam, t, 13.3, "UNTIL THE VERY END", "#101828", B + 0.4, 2.1); }
  if (id === 13) { racers(cam, t, out, id, "grin", t > 14.5 ? "laugh" : "stern"); BG(out, cam, t, 15.17, "IT HUNTS", SHB, B + 0.3, 1.5); }
  if (id === 14) { racers(cam, t, out, id, "nervous"); const [x, y, z] = kAt(14, t, 0, 0.9), ph = q((t * 1.5) % 1, 12); if (t > 15.37) fxAt(out, `tgt${ph}`, 400, 400, (p) => fxTarget(p, ph), x, y, z, 1.7, 1.7);
    BG(out, cam, t, 15.87, "WHOEVER IS 1ST", "#d8262e", B + 0.4, 1.9); }
  if (id === 15 || id === 17) { const st = id === 15 ? (t > 18.2 ? -pin(t, 18.2) : 0) : (t > 20.87 ? pin(t, 20.87) : -1);
    board(out, `shsk${st}`, 500, 500, (p) => fxShellSk(p, st), -0.6, 2.0, 0.95); board(out, "dia1", 700, 500, (p) => fxDiagram(p, 1), 1.0, 2.0, 1.25); }
  if (id === 15) { put(cam, t, out, C_S, OX - 1.55, OZ - 3.7, { expr: t > 18.2 ? "stern" : "neutral", prop: ["stamp", t > 18.2 ? 1 : 0] }); BG(out, cam, t, 16.77, "YEARS LATER", "#5a5650", B + 0.3, 1.6, 0, 1.2); BG(out, cam, t, 18.3, "TAKEN OUT?", "#d8262e", S - 1.0, 1.6, 0, 1.2); }
  if (id === 16) { racers(cam, t, out, id, "whistle", "dazed"); BG(out, cam, t, 20.3, "SOMETHING'S MISSING", "#5a5650", B + 0.4, 2.1); }
  if (id === 17) BG(out, cam, t, 20.97, "IT STAYED", "#2a9a3a", S - 1.0, 1.5, 0, 1.2);
  if (id === 18) { racers(cam, t, out, id, t > HIT ? "shock" : "nervous", "grin"); BG(out, cam, t, 22.9, "STEALS YOUR WIN", "#d8262e", B + 0.6, 2.0);
    if (t > HIT) { const ph = q(Math.min(1, (t - HIT) / 0.5), 8), [x, , z] = kAt(18, HIT, 0, 0); fxAt(out, `boom${ph}`, 500, 500, (p) => fxBoom(p, ph), x, 1.3, z, 3.4, 3.4); } }
  if (id === 19) { racers(cam, t, out, id, "dazed", "laugh"); const [x, , z] = kAt(19, t, 0, 0), ph = q((t * 1.6) % 1, 12), sp = q((t * 1.2) % 1, 12);
    fxAt(out, `stars${ph}`, 500, 250, (p) => fxDizzy(p, ph), x, 1.75, z, 0.9, 0.45); fxAt(out, `smk${sp}`, 300, 500, (p) => fxPuff(p, sp), x, 1.4, z, 0.9, 1.5);
    if (t < 24.4) BG(out, cam, t, 23.77, "IT'S DOING ITS JOB", SHB, B + 0.15, 2.1); }
};
'''
