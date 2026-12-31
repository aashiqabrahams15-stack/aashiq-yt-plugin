// The True Quirks character: big round head, bean-shaped body with buttons, thin ink limbs (matches the Mario/Creeper videos).
export type Expr = "neutral" | "smile" | "happy" | "grin" | "shock" | "angry" | "sad" | "laugh" | "smug" | "nervous" | "bored";
export type Pose = "stand" | "point" | "armsUp" | "hold" | "shrug" | "walk" | "cheer" | "sit" | "fistUp";
export type Look = { animal?: "fox" | "raccoon" | "cat"; cap?: string; fedora?: string; erase?: number; shirt: string; skin?: string; hair?: string; tie?: string; glasses?: boolean; number?: string; beard?: string; buttons?: boolean; pants?: string };
export const W = 512, H = 1024; // design canvas; feet at y = 990
const INK = "#221c38"; // dark navy-plum, like the old videos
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
  else { const r = e === "shock" ? 13 : 9; for (const s of [-1, 1]) { if (e === "shock") ell(g, cx + s * ex, ey, r + 7, r + 9, "#ffffff", 5); ell(g, cx + s * ex, ey, r, r * 1.45, INK); } }
  const by = ey - 34;
  if (e === "angry") for (const s of [-1, 1]) path(g, [[cx + s * 22, by + 8], [cx + s * 60, by - 6]], 8);
  else if (e === "sad" || e === "nervous") for (const s of [-1, 1]) path(g, [[cx + s * 22, by - 6], [cx + s * 58, by + 6]], 7);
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
  // proportions measured from the Mario/Creeper frames: head about 0.36 of the height, pear body, thin limbs
  const cx = 256, foot = 980, R = 168, hy = 200, top = 352, hip = pose === "sit" ? 700 : 742, sw = Math.sin(phase * Math.PI * 2);
  const walk = pose === "walk" ? sw : 0;
  for (const s of [-1, 1]) { const k = s * walk, fx = cx + s * 46 + k * 60;
    path(g, [[cx + s * 44, hip], [cx + s * 46 + k * 30, (hip + foot) / 2], [fx, foot - 10]], 13, L.pants ?? INK); ell(g, fx + s * 12, foot - 7, 26, 12, INK); }
  const hands: Record<Pose, [P, P]> = { stand: [[cx - 150, 690], [cx + 150, 690]], walk: [[cx - 140 - 40 * sw, 670], [cx + 140 - 40 * sw, 670]], hold: [[cx - 70, 560], [cx + 70, 560]],
    point: [[cx - 150, 690], [cx + 250, 420]], armsUp: [[cx - 205, 230], [cx + 205, 230]], shrug: [[cx - 210, 450], [cx + 210, 450]],
    cheer: [[cx - 200, 240 + 40 * sw], [cx + 200, 240 - 40 * sw]], sit: [[cx - 95, 620], [cx + 95, 620]], fistUp: [[cx - 150, 690], [cx + 196, 130]] };
  const [hl, hr] = hands[pose];
  const arm = (s: number, h: P) => { const sx = cx + s * 92, sy = top + 70; path(g, [[sx, sy], [(sx + h[0]) / 2 + s * 18, (sy + h[1]) / 2 + 6], h], 12); if (pose === "fistUp" && s > 0) { ell(g, h[0], h[1], 46, 44, L.skin ?? "#f6c294", 10); for (const k of [-1, 0, 1]) path(g, [[h[0] + k * 21, h[1] - 38], [h[0] + k * 21, h[1] - 6]], 6); } else ell(g, h[0], h[1], 15, 15, INK); };
  if (L.animal) animalTail(g, L.animal, cx, hip, phase);
  // pear body
  g.beginPath(); g.moveTo(cx - 78, top + 6); g.bezierCurveTo(cx - 120, top + 120, cx - 150, hip - 40, cx - 118, hip + 6); g.quadraticCurveTo(cx, hip + 40, cx + 118, hip + 6);
  g.bezierCurveTo(cx + 150, hip - 40, cx + 120, top + 120, cx + 78, top + 6); g.quadraticCurveTo(cx, top - 26, cx - 78, top + 6); g.closePath();
  g.fillStyle = L.shirt; g.fill(); g.lineWidth = 11; g.strokeStyle = INK; g.stroke();
  if (L.tie) { g.beginPath(); g.moveTo(cx - 14, top + 4); g.lineTo(cx + 14, top + 4); g.lineTo(cx + 20, top + 170); g.lineTo(cx, top + 200); g.lineTo(cx - 20, top + 170); g.closePath(); g.fillStyle = L.tie; g.fill(); g.lineWidth = 6; g.stroke(); }
  else if (L.number) { g.font = '900 120px "Montserrat", sans-serif'; g.textAlign = "center"; g.lineWidth = 10; g.strokeStyle = INK; g.strokeText(L.number, cx, top + 220); g.fillStyle = "#ffffff"; g.fillText(L.number, cx, top + 220); }
  else if (L.buttons !== false) for (let i = 0; i < 4; i++) ell(g, cx, top + 60 + i * 82, 11, 11, "#dfe3ea", 4);
  arm(-1, hl); arm(1, hr);
  if (L.animal) { animalHead(g, L.animal, cx, hy, R, e, blink); capOn(g, L.cap, cx, hy, R); return; }
  // head + smooth bowl hair
  ell(g, cx, hy, R * 1.03, R, L.skin ?? "#f6c294", 0);
  if (L.hair) { g.save(); g.beginPath(); g.ellipse(cx, hy, R * 1.03, R, 0, 0, Math.PI * 2); g.clip();
    g.beginPath(); g.moveTo(cx - R * 1.1, hy + 10); g.quadraticCurveTo(cx - R * 0.9, hy - 70, cx, hy - 62); g.quadraticCurveTo(cx + R * 0.9, hy - 70, cx + R * 1.1, hy + 10);
    g.lineTo(cx + R * 1.1, hy - R - 10); g.lineTo(cx - R * 1.1, hy - R - 10); g.closePath(); g.fillStyle = L.hair; g.fill(); g.restore(); }
  ell(g, cx, hy, R * 1.03, R, null, 12);
  capOn(g, L.cap, cx, hy, R);
  if (L.beard) { g.beginPath(); g.moveTo(cx - 22, hy + 100); g.lineTo(cx + 22, hy + 100); g.lineTo(cx, hy + 146); g.closePath(); g.fillStyle = L.beard; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
    curve(g, [cx - 40, hy + 66], [cx, hy + 54], [cx + 40, hy + 66], 10, L.beard); }
  face(g, cx, hy + 30, e, blink);
  if (L.glasses) for (const s of [-1, 1]) ell(g, cx + s * 42, hy + 26, 37, 35, null, 7);
  if (L.fedora) { g.lineWidth = 11; g.strokeStyle = INK; g.fillStyle = L.fedora; g.lineJoin = "round"; g.beginPath(); g.moveTo(cx - 118, hy - 78); g.quadraticCurveTo(cx - 112, 14, cx - 62, 12); g.quadraticCurveTo(cx, 40, cx + 62, 12); g.quadraticCurveTo(cx + 112, 14, cx + 118, hy - 78); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#e8323a"; g.fillRect(cx - 114, hy - 112, 228, 34); ell(g, cx, hy - 72, R * 1.28, 30, L.fedora, 11); }
  // rubbed out from the feet up: 0 = whole, 1 = gone
  if (L.erase) { const y = 1000 - L.erase * 1000; g.save(); g.globalCompositeOperation = "destination-out"; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 32) g.lineTo(x, y + ((x / 32) % 2 ? 26 : -14)); g.lineTo(W, H); g.closePath(); g.fill(); g.restore(); }
};

const capOn = (g: CanvasRenderingContext2D, cap: string | undefined, cx: number, hy: number, R: number) => {
  if (!cap) return; // the mascot's cap: dome + brim + "TQ"
  g.beginPath(); g.ellipse(cx, hy - 48, R * 1.04, R * 0.72, 0, Math.PI, Math.PI * 2); g.closePath(); g.fillStyle = cap; g.fill(); g.lineWidth = 11; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.ellipse(cx + 95, hy - 50, 120, 26, -0.08, 0, Math.PI * 2); g.fillStyle = cap; g.fill(); g.stroke();
  g.font = '900 88px "Montserrat", sans-serif'; g.textAlign = "center"; g.lineWidth = 9; g.strokeStyle = INK; g.strokeText("TQ", cx - 10, hy - 82); g.fillStyle = "#ffffff"; g.fillText("TQ", cx - 10, hy - 82);
};
const FUR = { fox: ["#f07a2a", "#fff4e4", "#2a1a14"], raccoon: ["#8e8f9c", "#eeeef2", "#2a2a32"], cat: ["#f2b84a", "#fff4e4", "#5a3a1a"] } as const;
const animalTail = (g: CanvasRenderingContext2D, a: keyof typeof FUR, cx: number, hip: number, phase: number) => {
  const [fur, light] = FUR[a], w = Math.sin(phase * Math.PI * 2) * 12;
  g.save(); g.translate(cx + 90, hip - 40); g.rotate(-0.5 + w * 0.01);
  g.beginPath(); g.ellipse(80, -40, a === "cat" ? 30 : 70, a === "cat" ? 120 : 130, 0.6, 0, Math.PI * 2); g.fillStyle = fur; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  if (a === "fox") { g.beginPath(); g.ellipse(140, -130, 34, 44, 0.6, 0, Math.PI * 2); g.fillStyle = light; g.fill(); g.lineWidth = 6; g.stroke(); }
  if (a === "raccoon") for (const k of [-60, 0, 60]) { g.beginPath(); g.ellipse(80 + k * 0.55, -40 - k * 0.85, 62, 16, 0.6, 0, Math.PI * 2); g.fillStyle = "#3a3a44"; g.fill(); }
  g.restore();
};
const animalHead = (g: CanvasRenderingContext2D, a: keyof typeof FUR, cx: number, hy: number, R: number, e: Expr, blink: boolean) => {
  const [fur, light, nose] = FUR[a];
  for (const s of [-1, 1]) { // ears
    g.beginPath(); g.moveTo(cx + s * R * 0.35, hy - R * 0.75); g.lineTo(cx + s * R * (a === "raccoon" ? 0.95 : 0.9), hy - R * (a === "raccoon" ? 1.15 : 1.45)); g.lineTo(cx + s * R * 1.0, hy - R * 0.35); g.closePath();
    g.fillStyle = fur; g.fill(); g.lineWidth = 11; g.strokeStyle = INK; g.stroke();
    g.beginPath(); g.moveTo(cx + s * R * 0.5, hy - R * 0.7); g.lineTo(cx + s * R * 0.85, hy - R * (a === "raccoon" ? 1.0 : 1.22)); g.lineTo(cx + s * R * 0.9, hy - R * 0.45); g.closePath(); g.fillStyle = a === "raccoon" ? "#3a3a44" : "#f6a8a0"; g.fill(); }
  g.beginPath(); g.ellipse(cx, hy, R * 1.08, R * 0.98, 0, 0, Math.PI * 2); g.fillStyle = fur; g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
  // white cheeks / muzzle
  g.beginPath(); g.ellipse(cx, hy + R * 0.42, R * (a === "fox" ? 0.78 : 0.6), R * 0.48, 0, 0, Math.PI * 2); g.fillStyle = light; g.fill();
  if (a === "raccoon") for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 46, hy + 14, 62, 40, s * 0.25, 0, Math.PI * 2); g.fillStyle = "#2a2a32"; g.fill(); }
  // eyes (white with a big pupil, mascot style)
  for (const s of [-1, 1]) {
    if (blink) { g.beginPath(); g.moveTo(cx + s * 46 - 20, hy + 14); g.lineTo(cx + s * 46 + 20, hy + 14); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); continue; }
    if (e === "happy" || e === "laugh") { g.beginPath(); g.moveTo(cx + s * 46 - 22, hy + 22); g.quadraticCurveTo(cx + s * 46, hy - 4, cx + s * 46 + 22, hy + 22); g.lineWidth = 9; g.strokeStyle = a === "raccoon" ? "#ffffff" : INK; g.stroke(); continue; }
    g.beginPath(); g.ellipse(cx + s * 46, hy + 12, 26, 32, 0, 0, Math.PI * 2); g.fillStyle = "#ffffff"; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    g.beginPath(); g.ellipse(cx + s * 46 + 4, hy + 16, e === "shock" ? 10 : 15, e === "shock" ? 12 : 19, 0, 0, Math.PI * 2); g.fillStyle = INK; g.fill();
    g.beginPath(); g.arc(cx + s * 46 + 9, hy + 8, 5, 0, Math.PI * 2); g.fillStyle = "#ffffff"; g.fill(); }
  // nose + mouth
  g.beginPath(); g.ellipse(cx, hy + R * 0.36, 20, 14, 0, 0, Math.PI * 2); g.fillStyle = nose; g.fill();
  const my = hy + R * 0.55;
  if (e === "grin" || e === "laugh" || e === "happy") { g.beginPath(); g.moveTo(cx - 34, my - 6); g.quadraticCurveTo(cx, my + 44, cx + 34, my - 6); g.closePath(); g.fillStyle = "#5a1d26"; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); }
  else if (e === "shock") { g.beginPath(); g.ellipse(cx, my + 8, 14, 18, 0, 0, Math.PI * 2); g.fillStyle = "#5a1d26"; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); }
  else { g.beginPath(); g.moveTo(cx - 26, my); g.quadraticCurveTo(cx - 12, my + 14, cx, my); g.quadraticCurveTo(cx + 12, my + 14, cx + 26, my); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); }
  if (a === "cat") for (const s of [-1, 1]) for (const k of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 60, hy + R * 0.4 + k * 10); g.lineTo(cx + s * 140, hy + R * 0.33 + k * 22); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); }
};
