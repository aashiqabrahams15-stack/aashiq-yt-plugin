// Our own flat cartoon stickman, drawn on a canvas: round head, ink outline, coloured shirt, stick limbs.
export type Expr = "neutral" | "smile" | "grin" | "shock" | "angry" | "sad" | "laugh" | "smug" | "nervous";
export type Pose = "stand" | "point" | "armsUp" | "hold" | "shrug" | "walk" | "kick" | "cheer";
export type Look = { shirt: string; pants?: string; skin?: string; hair?: string; cap?: string; tie?: string; glasses?: boolean; number?: string };
export const W = 512, H = 1024; // design canvas; feet at y = 990
const INK = "#15131a";
const line = (g: CanvasRenderingContext2D, pts: [number, number][], w: number, col = INK) => {
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]);
  g.lineWidth = w; g.strokeStyle = col; g.lineCap = g.lineJoin = "round"; g.stroke(); };
const ell = (g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, fill: string | null, ol = 0) => {
  g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); if (fill) { g.fillStyle = fill; g.fill(); } if (ol) { g.lineWidth = ol; g.strokeStyle = INK; g.stroke(); } };
const face = (g: CanvasRenderingContext2D, cx: number, cy: number, e: Expr, blink: boolean) => {
  const ex = 34, ey = cy - 10;
  if (blink) for (const s of [-1, 1]) line(g, [[cx + s * ex - 12, ey], [cx + s * ex + 12, ey]], 7);
  else if (e === "laugh" || e === "smug") for (const s of [-1, 1]) line(g, [[cx + s * ex - 13, ey + 4], [cx + s * ex, ey - 7], [cx + s * ex + 13, ey + 4]], 7);
  else { const r = e === "shock" ? 15 : 11; for (const s of [-1, 1]) { ell(g, cx + s * ex, ey, r + 6, r + 8, "#ffffff", 5); ell(g, cx + s * ex + 2, ey + 2, r * 0.6, r * 0.75, INK); } }
  if (e === "angry") for (const s of [-1, 1]) line(g, [[cx + s * 18, ey - 30], [cx + s * 52, ey - 40]], 8);
  if (e === "sad" || e === "nervous") for (const s of [-1, 1]) line(g, [[cx + s * 18, ey - 38], [cx + s * 50, ey - 30]], 7);
  const my = cy + 42;
  if (e === "smile" || e === "smug") line(g, [[cx - 30, my - 6], [cx, my + 8], [cx + 30, my - 6]], 7);
  else if (e === "grin" || e === "laugh") { g.beginPath(); g.moveTo(cx - 40, my - 10); g.quadraticCurveTo(cx, my + 50, cx + 40, my - 10); g.closePath(); g.fillStyle = "#5a1a22"; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); line(g, [[cx - 34, my - 4], [cx + 34, my - 4]], 9, "#ffffff"); }
  else if (e === "shock") ell(g, cx, my + 6, 16, 22, "#5a1a22", 6);
  else if (e === "sad" || e === "angry") line(g, [[cx - 26, my + 8], [cx, my - 4], [cx + 26, my + 8]], 7);
  else if (e === "nervous") line(g, [[cx - 28, my], [cx - 14, my - 6], [cx, my], [cx + 14, my - 6], [cx + 28, my]], 6);
  else line(g, [[cx - 22, my], [cx + 22, my]], 7);
};
/** draw one frame of a character; phase 0..1 drives walking/cheering, blink closes the eyes */
export const drawToon = (g: CanvasRenderingContext2D, L: Look, e: Expr, pose: Pose, phase = 0, blink = false) => {
  g.clearRect(0, 0, W, H);
  const cx = 256, foot = 990, hip = 760, neck = 470, headY = 330, sw = Math.sin(phase * Math.PI * 2);
  // shadow-side legs
  const leg = (s: number, k: number) => { const kx = cx + s * 34 + k * 40, fx = cx + s * 40 + k * 70; line(g, [[cx + s * 24, hip], [kx, (hip + foot) / 2], [fx, foot]], 18, L.pants ?? INK); line(g, [[fx - 6, foot], [fx + s * 20 + 20, foot]], 22); };
  const walk = pose === "walk" ? sw : 0;
  leg(-1, pose === "kick" ? -0.3 : walk); leg(1, pose === "kick" ? 1.3 : -walk);
  // arms
  const sh: [number, number] = [cx, neck + 40];
  const arm = (s: number, hand: [number, number]) => { line(g, [[sh[0] + s * 70, sh[1]], [(sh[0] + s * 70 + hand[0]) / 2 + s * 10, (sh[1] + hand[1]) / 2], hand], 16); ell(g, hand[0], hand[1], 15, 15, L.skin ?? "#f6efe4", 5); };
  const hands: Record<Pose, [[number, number], [number, number]]> = {
    stand: [[cx - 120, 720], [cx + 120, 720]], walk: [[cx - 110 - 30 * sw, 700], [cx + 110 - 30 * sw, 700]], hold: [[cx - 70, 600], [cx + 70, 600]],
    point: [[cx - 120, 720], [cx + 230, 470]], armsUp: [[cx - 180, 300], [cx + 180, 300]], shrug: [[cx - 190, 520], [cx + 190, 520]],
    kick: [[cx - 170, 560], [cx + 150, 640]], cheer: [[cx - 170, 280 + 40 * sw], [cx + 170, 280 - 40 * sw]],
  };
  const [hl, hr] = hands[pose];
  // shirt (rounded torso)
  g.beginPath(); g.moveTo(cx - 80, neck + 20); g.quadraticCurveTo(cx - 100, hip, cx - 70, hip + 10); g.lineTo(cx + 70, hip + 10); g.quadraticCurveTo(cx + 100, hip, cx + 80, neck + 20); g.closePath();
  g.fillStyle = L.shirt; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  if (L.tie) { g.beginPath(); g.moveTo(cx - 12, neck + 22); g.lineTo(cx + 12, neck + 22); g.lineTo(cx + 18, neck + 180); g.lineTo(cx, neck + 210); g.lineTo(cx - 18, neck + 180); g.closePath(); g.fillStyle = L.tie; g.fill(); g.lineWidth = 5; g.stroke(); }
  if (L.number) { g.font = '900 110px "Montserrat", sans-serif'; g.textAlign = "center"; g.fillStyle = "#ffffff"; g.lineWidth = 8; g.strokeStyle = INK; g.strokeText(L.number, cx, neck + 175); g.fillText(L.number, cx, neck + 175); }
  arm(-1, hl); arm(1, hr);
  // head
  ell(g, cx, headY, 118, 112, L.skin ?? "#f6efe4", 9);
  if (L.hair) { g.beginPath(); g.ellipse(cx, headY - 40, 120, 80, 0, Math.PI, Math.PI * 2); g.fillStyle = L.hair; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); }
  if (L.cap) { g.beginPath(); g.ellipse(cx, headY - 50, 122, 72, 0, Math.PI, Math.PI * 2); g.fillStyle = L.cap; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); line(g, [[cx - 20, headY - 52], [cx + 170, headY - 40]], 18, L.cap); line(g, [[cx - 20, headY - 52], [cx + 170, headY - 40]], 4); }
  face(g, cx, headY + 10, e, blink);
  if (L.glasses) for (const s of [-1, 1]) ell(g, cx + s * 34, headY, 28, 24, null, 6);
};
