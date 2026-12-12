// Drawings for the Roblox short (our own): OOF letters, speaker, stamps, price tag, delete button, calendar, thumbs, notes, burst, coin, screens.
import { INK, txt, rect } from "../../engine/Card";
export { stamp, calendar, burst, coin, tick } from "../fifa/cards";
type G = CanvasRenderingContext2D;
export const oof = (g: G) => { txt(g, "OOF!", 400, 170, 230, "#ffd23a", 30); };
export const speaker = (cross: boolean) => (g: G) => { g.fillStyle = "#2a2e3a"; g.beginPath(); g.moveTo(60, 120); g.lineTo(130, 120); g.lineTo(220, 40); g.lineTo(220, 260); g.lineTo(130, 180); g.lineTo(60, 180); g.closePath(); g.fill();
  g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  if (!cross) { g.lineWidth = 14; g.strokeStyle = "#2f7de0"; g.lineCap = "round"; for (const r of [50, 90]) { g.beginPath(); g.arc(230, 150, r, -0.7, 0.7); g.stroke(); } }
  else { g.lineWidth = 24; g.strokeStyle = "#e0262e"; g.lineCap = "round"; g.beginPath(); g.moveTo(250, 90); g.lineTo(330, 210); g.moveTo(330, 90); g.lineTo(250, 210); g.stroke(); } };
export const priceTag = (g: G) => { g.beginPath(); g.moveTo(80, 30); g.lineTo(380, 30); g.lineTo(380, 230); g.lineTo(80, 230); g.lineTo(20, 130); g.closePath(); g.fillStyle = "#f2c230"; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  g.fillStyle = "#ffffff"; g.beginPath(); g.arc(70, 130, 16, 0, 7); g.fill(); g.stroke(); txt(g, "$1", 230, 110, 110, "#d8262e", 12); txt(g, "PER USE", 230, 196, 38, "#101828", 0); };
export const delBtn = (down: number) => (g: G) => { rect(g, 30, 60 + down * 20, 440, 200 - down * 20, "#9a1a20", 12); rect(g, 30, 30 + down * 30, 440, 190 - down * 10, "#e0262e", 12); txt(g, "DELETE", 250, 125 + down * 30, 96, "#ffffff", 12); };
export const thumbs = (up: boolean) => (g: G) => { g.save(); if (!up) { g.translate(150, 150); g.rotate(Math.PI); g.translate(-150, -150); }
  rect(g, 50, 130, 60, 130, "#f6c294", 8); g.beginPath(); g.moveTo(110, 140); g.lineTo(150, 40); g.quadraticCurveTo(190, 30, 180, 90); g.lineTo(170, 130); g.lineTo(250, 130); g.quadraticCurveTo(270, 140, 255, 170); g.lineTo(235, 255); g.lineTo(110, 255); g.closePath();
  g.fillStyle = "#f6c294"; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); g.restore(); };
export const note = (k: number) => (g: G) => { g.fillStyle = ["#2f7de0", "#e8423a", "#36b856", "#a05ad8"][k % 4]; g.beginPath(); g.ellipse(80, 200, 46, 34, -0.4, 0, 7); g.fill(); g.fillRect(114, 40, 16, 160); g.fillRect(114, 40, 80, 26); };
export const deal = (g: G) => { rect(g, 20, 20, 360, 460, "#fbf8ee", 10); txt(g, "DEAL", 200, 90, 80, "#101828", 0); for (let y = 160; y < 360; y += 34) { g.fillStyle = "#cfc8b8"; g.fillRect(50, y, 300, 8); }
  g.lineWidth = 8; g.strokeStyle = "#1f3a9a"; g.beginPath(); g.moveTo(70, 420); g.bezierCurveTo(110, 360, 150, 460, 190, 400); g.bezierCurveTo(220, 370, 260, 440, 320, 400); g.stroke(); };
export const question = (g: G) => { txt(g, "?!", 150, 150, 220, "#ffd23a", 22); };
export const which = (g: G) => { txt(g, "OOF", 220, 150, 170, "#ffd23a", 18); txt(g, "OR", 400, 300, 90, "#ffffff", 12); txt(g, "NEW?", 560, 450, 150, "#2f7de0", 16); };
/** CRT screen: the old PC game title (our own drawing of a title card, not game art) */
export const crt = (k: number, fade = 1) => (g: G) => { g.fillStyle = "#0a0812"; g.fillRect(0, 0, 640, 480); for (let y = 0; y < 480; y += 6) { g.fillStyle = "rgba(255,255,255,0.05)"; g.fillRect(0, y, 640, 2); }
  if (k === 0) { txt(g, "LOADING...", 320, 240, 60, "#3aff6a", 0); return; }
  if (fade < 1) { g.globalAlpha = 1 - fade; txt(g, "LOADING...", 320, 240, 60, "#3aff6a", 0); g.globalAlpha = fade; }
  txt(g, "MESSIAH", 320, 190, 110, "#f2c230", 10, "#5a2a00"); txt(g, "PC  •  2000", 320, 300, 52, "#ffffff", 0); txt(g, "PRESS START", 320, 410, 38, k % 2 ? "#3aff6a" : "#0a0812", 0); g.globalAlpha = 1; };
export const waveform = (ph: number) => (g: G) => { g.fillStyle = "#101828"; g.fillRect(0, 0, 600, 300); g.strokeStyle = "#3aff6a"; g.lineWidth = 6; g.beginPath();
  for (let x = 0; x < 600; x += 6) g.lineTo(x, 150 + Math.sin(x * 0.05 + ph) * 90 * Math.exp(-((x - 300) ** 2) / 20000)); g.stroke(); txt(g, "OOF.WAV", 300, 40, 34, "#ffffff", 0); };
