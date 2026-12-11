// Drawings for the FIFA short (our own): cash, giant letters, the bill, stamps, calendar, tick, club banner, gold card, gamepad, burst, coin, money screen.
import { INK, txt, rect } from "../../engine/Card";
type G = CanvasRenderingContext2D;
export const cash = (g: G) => { rect(g, 8, 8, 284, 134, "#5ac85a", 8); g.fillStyle = "#8ae08a"; g.beginPath(); g.arc(150, 75, 44, 0, Math.PI * 2); g.fill(); txt(g, "$", 150, 78, 70, "#1f6a2a", 0); };
export const letter = (ch: string, tag = false) => (g: G) => { txt(g, ch, 160, 200, 340, "#ffd23a", 26);
  if (tag) { g.beginPath(); g.moveTo(170, 320); g.lineTo(300, 320); g.lineTo(300, 390); g.lineTo(170, 390); g.lineTo(140, 355); g.closePath(); g.fillStyle = "#ffffff"; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); txt(g, "$$$", 228, 356, 40, "#d8262e", 0); } };
export const bill = (u: number) => (g: G) => { const h = 300 + 560 * u; g.beginPath(); g.moveTo(10, 10); g.lineTo(410, 10); for (let x = 410; x >= 10; x -= 40) g.lineTo(x, h + ((x / 40) % 2 ? 20 : 0)); g.closePath(); g.fillStyle = "#fbf8ee"; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  txt(g, "INVOICE", 210, 64, 60, "#101828", 0); txt(g, "FOR: F I F A", 210, 124, 36, "#5a5650", 0);
  for (let y = 180; y < h - 100; y += 36) { g.fillStyle = "#cfc8b8"; g.fillRect(40, y, 210, 8); g.fillRect(300, y, 80, 8); }
  if (u > 0.5) txt(g, "TOTAL: $1,000,000,000", 210, h - 50, 32, "#d8262e", 0); };
export const stamp = (s: string) => (g: G) => { g.lineWidth = 16; g.strokeStyle = "#e0262e"; g.strokeRect(20, 30, 560, 190); txt(g, s, 300, 128, s.length > 6 ? 84 : 150, "#e0262e", 0); };
export const calendar = (top: string, big: string) => (g: G) => { rect(g, 20, 50, 360, 330, "#ffffff", 10); rect(g, 20, 50, 360, 92, "#d8262e", 10);
  for (const x of [110, 290]) { g.fillStyle = INK; g.fillRect(x - 8, 26, 16, 50); } txt(g, top, 200, 98, 50, "#ffffff", 0); txt(g, big, 200, 268, big.length > 4 ? 90 : 130, "#101828", 0); };
export const tick = (g: G) => { g.fillStyle = "#2ab84a"; g.beginPath(); g.arc(150, 150, 130, 0, Math.PI * 2); g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.moveTo(80, 155); g.lineTo(130, 205); g.lineTo(225, 100); g.lineWidth = 34; g.strokeStyle = "#ffffff"; g.lineCap = "round"; g.stroke(); };
export const banner = (k: number) => (g: G) => { const c = [["#d8262e", "#ffffff"], ["#1f6ae0", "#f2c230"], ["#111111", "#ffffff"], ["#2a9a3a", "#ffffff"], ["#7a4ab8", "#f2c230"]][k % 5];
  rect(g, 10, 10, 380, 240, c[0], 10); g.fillStyle = c[1]; g.fillRect(14, 96, 372, 70); txt(g, ["REDS", "BLUES", "UNITED", "ROVERS", "CITY"][k % 5], 200, 132, 76, c[0], 10, c[1]); };
export const goldCard = (k: number) => (g: G) => { g.beginPath(); g.moveTo(20, 40); g.lineTo(150, 10); g.lineTo(280, 40); g.lineTo(280, 330); g.lineTo(150, 410); g.lineTo(20, 330); g.closePath();
  g.fillStyle = ["#f2c230", "#e8b020", "#ffd84a"][k % 3]; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
  txt(g, String(99 - (k % 6)), 82, 100, 64, "#4a3410", 0); g.fillStyle = "#f6c294"; g.beginPath(); g.arc(165, 175, 52, 0, Math.PI * 2); g.fill(); g.lineWidth = 6; g.stroke();
  g.fillStyle = "#3a6ab8"; g.beginPath(); g.ellipse(165, 290, 82, 52, 0, Math.PI, 0); g.fill(); g.stroke(); txt(g, ["STRIKER", "KEEPER", "WINGER", "CAPTAIN", "DEFENDER", "MIDFIELD"][k % 6], 150, 350, 32, "#4a3410", 0); };
export const pad = (g: G) => { g.beginPath(); g.moveTo(60, 40); g.lineTo(300, 40); g.lineTo(350, 180); g.lineTo(290, 210); g.lineTo(230, 150); g.lineTo(130, 150); g.lineTo(70, 210); g.lineTo(10, 180); g.closePath();
  g.fillStyle = "#2a2e3a"; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.fillStyle = "#cfd4dc"; g.fillRect(72, 87, 76, 16); g.fillRect(102, 57, 16, 76);
  [["#2ab84a", 260, 70], ["#d8262e", 290, 100], ["#1f6ae0", 230, 100], ["#f2c230", 260, 130]].forEach(([c, x, y]) => { g.fillStyle = c as string; g.beginPath(); g.arc(x as number, y as number, 14, 0, Math.PI * 2); g.fill(); }); };
export const burst = (ph: number) => (g: G) => { const r = 60 + 190 * ph; g.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, rr = i % 2 ? r * 0.55 : r; g.lineTo(250 + Math.cos(a) * rr, 250 + Math.sin(a) * rr); }
  g.closePath(); g.fillStyle = `rgba(255,236,120,${1 - ph * 0.85})`; g.fill(); };
export const coin = (g: G) => { g.fillStyle = "#e8b020"; g.beginPath(); g.arc(100, 100, 92, 0, Math.PI * 2); g.fill(); g.lineWidth = 8; g.strokeStyle = "#8a5a10"; g.stroke();
  g.fillStyle = "#ffd84a"; g.beginPath(); g.arc(100, 100, 72, 0, Math.PI * 2); g.fill(); txt(g, "TQ", 100, 102, 72, "#fff4c0", 8, "#8a5a10"); };
export const screen = (v: number) => (g: G) => { g.fillStyle = "#0c0f18"; g.fillRect(0, 0, 1400, 760); for (let y = 0; y < 760; y += 8) { g.fillStyle = "rgba(255,255,255,0.04)"; g.fillRect(0, y, 1400, 2); }
  txt(g, "$" + v.toLocaleString("en-US"), 700, 330, 170, "#3aff6a", 0); txt(g, "PER YEAR", 700, 560, 110, "#f2c230", 0); };
export const which = (g: G) => { txt(g, "FIFA", 200, 150, 150, "#ffffff", 16); txt(g, "OR", 400, 300, 90, "#ffd23a", 12); txt(g, "FC", 600, 450, 170, "#18c070", 16); };
