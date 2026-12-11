// Effect drawings for the blue shell short (all our own drawings): place badge, warning sign, shell sketch with
// stamps, a "keep it close" diagram, a CRT race screen, a target reticle, explosion, smoke, dizzy stars, TQ coin.
import { Pen, label } from "./toon";
const paper = (p: Pen, w: number, h: number) => { p.poly([[8, 8], [w - 8, 4], [w - 4, h - 8], [6, h - 4]], "#f8f3e4", 4); for (let y = 60; y < h; y += 40) p.stroke([[20, y], [w - 20, y]], 1, "rgba(90,130,200,0.18)"); };
const txt = (p: Pen, s: string, x: number, y: number, px: number, fill: string, stroke = "#101828", lw = 14, italic = false) => {
  const g = p.g; g.save(); g.font = `${italic ? "italic " : ""}900 ${px}px "Inter Display", Inter, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineJoin = "round"; g.lineWidth = lw; g.strokeStyle = stroke; g.strokeText(s, x, y); g.fillStyle = fill; g.fillText(s, x, y); g.restore(); };
/** "1ST" place badge, 500 x 300 */
export const fxPos = (p: Pen) => { txt(p, "1ST", 250, 160, 210, "#ffd23a", "#101828", 26, true); };
/** warning sign + sound waves, 600 x 600, ph 0..1 */
export const fxWarn = (p: Pen, ph: number) => {
  for (let k = 0; k < 3; k++) { const r = 200 + ((ph + k / 3) % 1) * 90, pts: [number, number][] = [];
    for (let a = -50; a <= 50; a += 5) pts.push([300 + Math.cos((a - 90) * Math.PI / 180) * r, 330 + Math.sin((a - 90) * Math.PI / 180) * r]);
    p.stroke(pts, 12, "rgba(255,80,60,0.9)"); }
  p.poly([[300, 110], [470, 430], [130, 430]], "#ffd23a", 12); txt(p, "!", 300, 330, 200, "#d8262e", "#101828", 0);
};
/** shell sketch on paper, 500 x 500; st -1 cross / 1 tick (0..1 pop), 0 none */
export const fxShellSk = (p: Pen, st: number) => {
  paper(p, 500, 500);
  p.ell(250, 300, 150, 55, "#f2e6c8", 5); p.ell(250, 260, 140, 110, "#1f6ae0", 5, 180, 360); p.ell(250, 262, 150, 30, "#ffffff", 5);
  for (const x of [190, 250, 310]) p.poly([[x - 18, 200], [x + 18, 200], [x, 140]], "#ffffff", 4);
  for (const s of [-1, 1]) p.ell(250 + s * 185, 220, 70, 30, "#ffffff", 5, 0, 360, s * 0.4);
  label(p, "SHELL", 250, 430, 50, "#2a2a3a", false);
  if (st !== 0) { const s = Math.min(1, Math.abs(st)), sc = 1.8 - 0.8 * s, cx = 250, cy = 260;
    if (st > 0) { p.ell(cx, cy, 160 * sc, 160 * sc, null, 14 * sc); p.stroke([[cx - 90 * sc, cy], [cx - 20 * sc, cy + 70 * sc], [cx + 100 * sc, cy - 80 * sc]], 26 * sc, "#2a9a3a"); }
    else { p.stroke([[cx - 140 * sc, cy - 140 * sc], [cx + 140 * sc, cy + 140 * sc]], 30 * sc, "#d8262e"); p.stroke([[cx + 140 * sc, cy - 140 * sc], [cx - 140 * sc, cy + 140 * sc]], 30 * sc, "#d8262e"); } }
};
/** diagram: four karts bunching up toward the finish, 700 x 500; u 0 spread .. 1 close */
export const fxDiagram = (p: Pen, u: number) => {
  paper(p, 700, 500); label(p, "EVERY RACE", 350, 70, 56, "#2a2a3a", false);
37:export const fxTV = (p: Pen, ph: number) => {
38-  p.poly([[0, 0], [600, 0], [600, 450], [0, 450]], "#2a7a2a", 0);
39-  p.ell(300, 250, 250, 150, "#6a6a76", 0); p.ell(300, 250, 170, 85, "#2a7a2a", 0);
40-  const col = ["#d8262e", "#2a9a3a", "#f2c230", "#7a4ab8"];
41-  for (let k = 0; k < 4; k++) { const a = ph * Math.PI * 2 - k * 0.35; p.ell(300 + Math.cos(a) * 210, 250 + Math.sin(a) * 118, 16, 12, col[k], 3); }
42-  const a = ph * Math.PI * 2 - 1.6; p.ell(300 + Math.cos(a) * 210, 250 + Math.sin(a) * 118, 12, 10, "#1f6ae0", 3);
43-  txt(p, "MARIO KART 64", 300, 55, 52, "#ffffff", "#101828", 10);
44-  for (let y = 0; y < 450; y += 6) p.stroke([[0, y], [600, y]], 1.5, "rgba(0,0,0,0.12)");
45-};
46-/** red target reticle, 400 x 400, ph 0..1 spin */
47-export const fxTarget = (p: Pen, ph: number) => {
48-  const pts = (r: number) => { const o: [number, number][] = []; for (let a = 0; a <= 48; a++) o.push([200 + Math.cos(a / 48 * Math.PI * 2) * r, 200 + Math.sin(a / 48 * Math.PI * 2) * r]); return o; };
49-  p.stroke(pts(150), 16, "#ff2a2a"); p.stroke(pts(80), 10, "#ff2a2a");
--
69:export const fxCoin = (p: Pen) => {
70-  p.ell(100, 100, 92, 92, "#e8b020", 8); p.ell(100, 100, 72, 72, "#ffd84a", 4);
71-  const g = p.g; g.save(); g.font = '900 70px "Inter Display", Inter, sans-serif'; g.textAlign = "center"; g.textBaseline = "middle";
72-  g.fillStyle = "#8a5a10"; g.fillText("TQ", 102, 104); g.fillStyle = "#fff4c0"; g.fillText("TQ", 99, 100); g.restore();
73-};
