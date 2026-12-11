// The True Quirks character: big round head, bean-shaped body with buttons, thin ink limbs (matches the Mario/Creeper videos).
export type Expr = "neutral" | "smile" | "happy" | "grin" | "shock" | "angry" | "sad" | "laugh" | "smug" | "nervous" | "bored";
export type Pose = "stand" | "point" | "armsUp" | "hold" | "shrug" | "walk" | "cheer" | "sit";
export type Look = { shirt: string; skin?: string; hair?: string; tie?: string; glasses?: boolean; number?: string; beard?: string; buttons?: boolean; pants?: string };
export const W = 512, H = 1024; // design canvas; feet at y = 990
const INK = "#17151d";
type P = [number, number];
const path = (g: CanvasRenderingContext2D, pts: P[], w: number, col = INK) => {
  g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.lineWidth = w; g.strokeStyle = col; g.lineCap = g.lineJoin = "round"; g.stroke(); };
const curve = (g: CanvasRenderingContext2D, a: P, c: P, b: P, w: number, col = INK) => { g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(...c, ...b); g.lineWidth = w; g.strokeStyle = col; g.lineCap = "round"; g.stroke(); };
const ell = (g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, fill: string | null, ol = 0) => {
  g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); if (fill) { g.fillStyle = fill; g.fill(); } if (ol) { g.lineWidth = ol; g.strokeStyle = INK; g.stroke(); } };
const face = (g: CanvasRenderingContext2D, cx: number, cy: number, e: Expr, blink: boolean) => {
  const ex = 42, ey = cy - 4;
  if (blink || e === "bored") for (const s of [-1, 1]) path(g, [[cx + s * ex - 13, ey + 2], [cx + s * ex + 13, ey + 2]], 7);
  else if (e === "happy" || e === "laugh" || e === "smug") for (const s of [-1, 1]) curve(g, [cx + s * ex - 16, ey + 6], [cx + s * ex, ey - 14], [cx + s * ex + 16, ey + 6], 7);
  else { const r = e === "shock" ? 13 : 9; for (const s of [-1, 1]) { if (e === "shock") ell(g, cx + s * ex, ey, r + 7, r + 9, "#ffffff", 5); ell(g, cx + s * ex, ey, r, r * 1.15, INK); } }
  const by = ey - 34;
  if (e === "angry") for (const s of [-1, 1]) path(g, [[cx + s * 22, by + 8], [cx + s * 60, by - 6]], 8);
  else if (e === "sad" || e === "nervous") for (const s of [-1, 1]) path(g, [[cx + s * 22, by - 6], [cx + s * 58, by + 6]], 7);
  else if (e !== "happy" && e !== "laugh") for (const s of [-1, 1]) path(g, [[cx + s * 26, by], [cx + s * 58, by - 3]], 7);
  const my = cy + 52;
  if (e === "smile" || e === "smug") curve(g, [cx - 30, my - 4], [cx, my + 16], [cx + 30, my - 4], 7);
  else if (e === "happy" || e === "grin" || e === "laugh") { g.beginPath(); g.moveTo(cx - 44, my - 8); g.quadraticCurveTo(cx, my + 50, cx + 44, my - 8); g.closePath(); g.fillStyle = "#5a1d26"; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
    g.save(); g.clip(); g.fillStyle = "#ffffff"; g.fillRect(cx - 46, my - 10, 92, 16); g.restore(); }
  else if (e === "shock") ell(g, cx, my + 8, 17, 23, "#5a1d26", 6);
  else if (e === "sad" || e === "angry") curve(g, [cx - 26, my + 10], [cx, my - 6], [cx + 26, my + 10], 7);
  else if (e === "nervous") path(g, [[cx - 28, my], [cx - 14, my - 6], [cx, my], [cx + 14, my - 6], [cx + 28, my]], 6);
  else path(g, [[cx - 20, my], [cx + 20, my]], 7);
};
export const drawToon = (g: CanvasRenderingContext2D, L: Look, e: Expr, pose: Pose, phase = 0, blink = false) => {
  g.clearRect(0, 0, W, H);
  const cx = 256, foot = 985, hip = pose === "sit" ? 760 : 770, top = 390, hy = 235, R = 148, sw = Math.sin(phase * Math.PI * 2);
  const walk = pose === "walk" ? sw : 0;
  for (const s of [-1, 1]) { const k = s * walk; const fx = cx + s * 48 + k * 60; path(g, [[cx + s * 42, hip - 10], [cx + s * 46 + k * 30, (hip + foot) / 2], [fx, foot - 12]], 15, L.pants ?? INK); ell(g, fx + s * 14, foot - 8, 30, 14, INK); }
  const sh: P = [cx, top + 55];
  const hands: Record<Pose, [P, P]> = { stand: [[cx - 140, 700], [cx + 140, 700]], walk: [[cx - 130 - 40 * sw, 680], [cx + 130 - 40 * sw, 680]], hold: [[cx - 80, 600], [cx + 80, 600]],
    point: [[cx - 140, 700], [cx + 245, 440]], armsUp: [[cx - 200, 250], [cx + 200, 250]], shrug: [[cx - 205, 470], [cx + 205, 470]],
    cheer: [[cx - 195, 260 + 40 * sw], [cx + 195, 260 - 40 * sw]], sit: [[cx - 100, 640], [cx + 100, 640]] };
  const body = () => { g.beginPath(); g.moveTo(cx - 92, top + 40); g.bezierCurveTo(cx - 118, top + 170, cx - 112, hip + 10, cx - 70, hip + 20); g.lineTo(cx + 70, hip + 20);
    g.bezierCurveTo(cx + 112, hip + 10, cx + 118, top + 170, cx + 92, top + 40); g.quadraticCurveTo(cx, top - 10, cx - 92, top + 40); g.closePath();
    g.fillStyle = L.shirt; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
    if (L.tie) { g.beginPath(); g.moveTo(cx - 14, top + 22); g.lineTo(cx + 14, top + 22); g.lineTo(cx + 20, top + 190); g.lineTo(cx, top + 222); g.lineTo(cx - 20, top + 190); g.closePath(); g.fillStyle = L.tie; g.fill(); g.lineWidth = 5; g.stroke(); }
    else if (L.number) { g.font = '900 120px "Montserrat", sans-serif'; g.textAlign = "center"; g.lineWidth = 10; g.strokeStyle = INK; g.strokeText(L.number, cx, top + 220); g.fillStyle = "#ffffff"; g.fillText(L.number, cx, top + 220); }
    else if (L.buttons !== false) for (let i = 0; i < 4; i++) ell(g, cx, top + 70 + i * 85, 10, 10, "#e8ecf2", 4); };
  const [hl, hr] = hands[pose];
  const arm = (s: number, h: P) => { path(g, [[sh[0] + s * 88, sh[1]], [(sh[0] + s * 88 + h[0]) / 2 + s * 14, (sh[1] + h[1]) / 2 + 10], h], 14); ell(g, h[0], h[1], 14, 14, INK); };
  body(); arm(-1, hl); arm(1, hr);
  ell(g, cx, hy, R, R * 0.97, L.skin ?? "#f2c9a0", 10);
  if (L.hair) { g.save(); g.beginPath(); g.ellipse(cx, hy, R, R * 0.97, 0, 0, Math.PI * 2); g.clip();
    g.beginPath(); g.moveTo(cx - R - 5, hy - 10); g.quadraticCurveTo(cx - R + 10, hy - R - 40, cx, hy - R - 10); g.quadraticCurveTo(cx + R - 10, hy - R - 40, cx + R + 5, hy - 10);
    for (let i = 6; i >= 0; i--) g.lineTo(cx - R + (2 * R) * (i / 6), hy - 62 + (i % 2) * 22); g.closePath(); g.fillStyle = L.hair; g.fill(); g.restore();
    ell(g, cx, hy, R, R * 0.97, null, 10); }
  if (L.beard) { g.beginPath(); g.moveTo(cx - 22, hy + 92); g.lineTo(cx + 22, hy + 92); g.lineTo(cx, hy + 138); g.closePath(); g.fillStyle = L.beard; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
    curve(g, [cx - 40, hy + 60], [cx, hy + 48], [cx + 40, hy + 60], 10, L.beard); }
  face(g, cx, hy + 20, e, blink);
  if (L.glasses) for (const s of [-1, 1]) ell(g, cx + s * 42, hy + 16, 30, 26, null, 6);
};
