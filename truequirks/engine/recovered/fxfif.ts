// Effect drawings for the FIFA short (all our own drawings): label pill + joke line, money counter, flying cash, giant
// letters, a long bill, a calendar, a tick, gold player cards, club banners, the box crack, a "which one are you" card, TQ coin.
import { Pen } from "./toon";
const F = '"Inter Display", Inter, sans-serif';
const txt = (p: Pen, s: string, x: number, y: number, px: number, fill: string, stroke = "#101828", lw = 14, italic = false) => {
  const g = p.g; g.save(); g.font = `${italic ? "italic " : ""}900 ${px}px ${F}`; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineJoin = "round"; if (lw > 0) { g.lineWidth = lw; g.strokeStyle = stroke; g.strokeText(s, x, y); } g.fillStyle = fill; g.fillText(s, x, y); g.restore(); };
const fit = (s: string, max: number, w: number) => Math.min(max, w / (0.62 * Math.max(1, s.length)));
const pill = (p: Pen, x0: number, y0: number, x1: number, y1: number, fill: string) => { const r = (y1 - y0) / 2, pts: [number, number][] = [];
  for (let a = 90; a <= 270; a += 15) pts.push([x0 + r + Math.cos(a * Math.PI / 180) * r, y0 + r - Math.sin(a * Math.PI / 180) * r]);
  for (let a = -90; a <= 90; a += 15) pts.push([x1 - r + Math.cos(a * Math.PI / 180) * r, y0 + r - Math.sin(a * Math.PI / 180) * r]); p.poly(pts, fill, 8); };
/** stickman-style label: coloured pill title + black joke pill under it, 700 x 300 */
export const fxLbl = (p: Pen, title: string, joke: string, col: string) => {
  pill(p, 20, 14, 680, 150, col); txt(p, title, 350, 84, fit(title, 96, 600), "#ffffff", "#101828", 10);
  if (joke) { pill(p, 70, 178, 630, 278, "#151820"); txt(p, joke, 350, 230, fit(joke, 54, 520), "#ffffff", "#151820", 0); }
};
/** scoreboard money counter, 800 x 450; u 0..1 spins up to the value */
export const fxMoney = (p: Pen, u: number, value: number, unit: string) => {
  p.poly([[0, 0], [800, 0], [800, 450], [0, 450]], "#0c0f18", 10);
  for (let y = 0; y < 450; y += 8) p.stroke([[0, y], [800, y]], 2, "rgba(255,255,255,0.05)");
  const v = Math.round(value * Math.min(1, u * u * (3 - 2 * u)) / 1e6) * 1e6;
  txt(p, "$" + v.toLocaleString("en-US"), 400, 200, 86, "#3aff6a", "#0c0f18", 0); txt(p, unit, 400, 330, 64, "#f2c230", "#0c0f18", 0);
};
/** a falling banknote, 300 x 150, k varies the tilt */
export const fxCash = (p: Pen) => { p.poly([[6, 6], [294, 6], [294, 144], [6, 144]], "#5ac85a", 6); p.ell(150, 75, 42, 42, "#8ae08a", 4); txt(p, "$", 150, 78, 64, "#1f6a2a", "#5ac85a", 0); };
/** one giant gold letter, 300 x 380 */
export const fxLetter = (p: Pen, ch: string, tag = false) => {
  txt(p, ch, 150, 200, 330, "#ffd23a", "#101828", 26);
  if (tag) { p.poly([[150, 300], [290, 300], [290, 370], [150, 370], [120, 335]], "#ffffff", 5); txt(p, "$$$", 215, 336, 40, "#d8262e", "#fff", 0); }
};
/** the bill on paper, 420 x 900; u 0..1 how far it has unrolled */
export const fxBill = (p: Pen, u: number) => {
  const h = 260 + 620 * u; p.poly([[10, 10], [410, 10], [410, h], [380, h + 20], [350, h], [320, h + 20], [290, h], [260, h + 20], [230, h], [200, h + 20], [170, h], [140, h + 20], [110, h], [80, h + 20], [50, h], [10, h + 20]], "#fbf8ee", 6);
  txt(p, "INVOICE", 210, 60, 58, "#101828", "#fff", 0); txt(p, "FOR: F  I  F  A", 210, 120, 34, "#5a5650", "#fff", 0);
  for (let y = 170; y < h - 90; y += 34) { p.stroke([[40, y], [250, y]], 6, "#c8c2b4"); p.stroke([[300, y], [380, y]], 6, "#c8c2b4"); }
  if (u > 0.6) txt(p, "TOTAL: $1,000,000,000", 210, h - 50, 34, "#d8262e", "#fbf8ee", 0);
};
/** red rubber stamp text, 600 x 240 */
export const fxStampR = (p: Pen, s: string) => { p.poly([[20, 30], [580, 14], [588, 210], [28, 226]], null, 14); txt(p, s, 304, 122, fit(s, 150, 520), "#e0262e", "#e0262e", 0); };
/** calendar card, 400 x 400 */
export const fxCal = (p: Pen, top: string, big: string) => { p.poly([[20, 40], [380, 40], [380, 380], [20, 380]], "#ffffff", 8); p.poly([[20, 40], [380, 40], [380, 130], [20, 130]], "#d8262e", 8);
  txt(p, top, 200, 88, 52, "#ffffff", "#d8262e", 0); txt(p, big, 200, 260, fit(big, 150, 330), "#101828", "#fff", 0); };
/** green tick in a circle, 300 x 300 */
export const fxTick = (p: Pen) => { p.ell(150, 150, 130, 130, "#2ab84a", 10); p.stroke([[80, 155], [130, 205], [225, 100]], 34, "#ffffff"); };
/** our own gold player card, 300 x 420 */
export const fxCard = (p: Pen, k: number) => {
  p.poly([[20, 40], [150, 10], [280, 40], [280, 330], [150, 410], [20, 330]], ["#f2c230", "#e8b020", "#ffd84a"][k % 3], 8);
  p.poly([[40, 60], [150, 34], [260, 60], [260, 318], [150, 386], [40, 318]], null, 4);
  txt(p, String(99 - (k % 6)), 85, 100, 64, "#4a3410", "#ffd84a", 0); p.ell(165, 175, 55, 60, "#f8f3e4", 5); p.ell(165, 290, 85, 55, "#3a6ab8", 5, 180, 360);
  txt(p, ["STRIKER", "KEEPER", "WINGER", "CAPTAIN", "DEFENDER", "MIDFIELD"][k % 6], 150, 345, 34, "#4a3410", "#ffd84a", 0);
};
/** club banner, 400 x 260 */
export const fxBanner = (p: Pen, k: number) => { const c = [["#d8262e", "#ffffff"], ["#1f6ae0", "#f2c230"], ["#111111", "#ffffff"], ["#2a9a3a", "#ffffff"], ["#7a4ab8", "#f2c230"]][k % 5];
  p.poly([[10, 20], [390, 10], [395, 240], [5, 250]], c[0], 8); p.poly([[10, 100], [395, 92], [395, 160], [8, 168]], c[1], 0); txt(p, ["REDS", "BLUES", "UNITED", "ROVERS", "CITY"][k % 5], 200, 130, 74, c[0], c[1], 8); };
/** cracks drawn over the box cover, 400 x 560, u 0..1 grows */
export const fxCrack = (p: Pen, u: number) => { const pts: [number, number][] = [[200, 0], [230, 90], [180, 170], [240, 260], [190, 350], [230, 440], [200, 560]];
  const n = Math.max(2, Math.round(pts.length * u)); p.stroke(pts.slice(0, n), 16, "#ffffff"); p.stroke(pts.slice(0, n), 7, "#101828");
  if (u > 0.5) { p.stroke([[180, 170], [110, 220], [60, 210]], 6, "#101828"); p.stroke([[240, 260], [320, 300]], 6, "#101828"); } };
/** "WHICH ONE ARE YOU?" with two answers, 800 x 560 */
export const fxWhich = (p: Pen) => {
  txt(p, "WHICH ONE", 400, 70, 96, "#ffffff", "#101828", 14); txt(p, "ARE YOU?", 400, 170, 96, "#ffd23a", "#101828", 14);
  for (const [x, t, c] of [[210, "FIFA", "#1f6ae0"], [590, "FC", "#14b86a"]] as [number, string, string][]) { p.poly([[x - 170, 250], [x + 170, 250], [x + 170, 530], [x - 170, 530]], c, 10);
    if (t === "FIFA") { p.ell(x, 340, 62, 62, "#ffffff", 6); p.ell(x, 340, 22, 22, "#111", 0); } else { p.poly([[x - 70, 300], [x + 70, 300], [x + 70, 380], [x - 70, 380]], "#f2c230", 6); txt(p, "NEW", x, 342, 48, "#101828", "#f2c230", 0); }
    txt(p, t, x, 460, 96, "#ffffff", "#101828", 12); }
};
/** white flash burst, 500 x 500, ph 0..1 */
export const fxBurst = (p: Pen, ph: number) => { const r = 60 + 190 * ph, n = 14, pts: [number, number][] = [];
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, rr = i % 2 ? r * 0.55 : r; pts.push([250 + Math.cos(a) * rr, 250 + Math.sin(a) * rr]); }
  p.poly(pts, `rgba(255,236,120,${1 - ph * 0.8})`, 0); };
/** the hidden TQ coin, 200 x 200 */
export const fxCoin = (p: Pen) => {
  p.ell(100, 100, 92, 92, "#e8b020", 8); p.ell(100, 100, 72, 72, "#ffd84a", 4);
  const g = p.g; g.save(); g.font = `900 70px ${F}`; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "#8a5a10"; g.fillText("TQ", 102, 104); g.fillStyle = "#fff4c0"; g.fillText("TQ", 99, 100); g.restore();
};
/** a gamepad, 360 x 220 */
export const fxPad = (p: Pen) => { p.poly([[60, 40], [300, 40], [350, 180], [290, 210], [230, 150], [130, 150], [70, 210], [10, 180]], "#2a2e3a", 8);
  p.stroke([[80, 95], [140, 95]], 16, "#cfd4dc"); p.stroke([[110, 65], [110, 125]], 16, "#cfd4dc");
  [["#2ab84a", 260, 70], ["#d8262e", 290, 100], ["#1f6ae0", 230, 100], ["#f2c230", 260, 130]].forEach(([c, x, y]) => p.ell(x as number, y as number, 14, 14, c as string, 3)); };
