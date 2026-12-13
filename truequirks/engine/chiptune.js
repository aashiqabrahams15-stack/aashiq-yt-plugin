// node engine/chiptune.js SECONDS OUT.wav [boomAt,boomAt,...]
// Same original 8-bit track as music.py "chiptune" (140 bpm, Am - F - C - G), in plain Node so no Python is needed.
// Optional booms (low hits, NOT whooshes) at the given seconds.
const fs = require("fs");
const SR = 48000;
const [dur, out, booms = ""] = [parseFloat(process.argv[2]), process.argv[3], process.argv[4]];
let seed = 11; const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(2 * Math.PI * rnd());
const env = (n, a = 0.005, r = 0.2) => Float64Array.from({ length: n }, (_, i) => Math.min(1, i / SR / Math.max(a, 1e-4)) * Math.exp(-i / SR / r));
function highpass(x, f) { // RBJ biquad, Q 0.707, run twice like butter(2)
  const w = 2 * Math.PI * f / SR, al = Math.sin(w) / (2 * 0.7071), c = Math.cos(w);
  const b0 = (1 + c) / 2, b1 = -(1 + c), b2 = (1 + c) / 2, a0 = 1 + al, a1 = -2 * c, a2 = 1 - al;
  const y = new Float64Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) { const v = (b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; }
  return y;
}
const N = Math.floor(dur * SR), buf = new Float64Array(N);
const put = (x, at, g = 1) => { const i = Math.floor(at * SR); for (let k = 0; k < x.length && i + k < N; k++) if (i + k >= 0) buf[i + k] += x[k] * g; };
const sq = (f, n, d = 0.5) => Float64Array.from({ length: n }, (_, i) => ((i / SR * f) % 1 < d ? 1 : -1));
const tri = (f, n) => Float64Array.from({ length: n }, (_, i) => 2 * Math.abs(2 * ((i / SR * f) % 1) - 1) - 1);
const mul = (a, b) => a.map((v, i) => v * b[i]);
const noise = n => Float64Array.from({ length: n }, gauss);
const note = m => 440 * 2 ** ((m - 69) / 12);
const hat = (r = 0.01) => { const n = Math.floor(0.06 * SR); return mul(highpass(highpass(noise(n), 7500), 7500), env(n, 0.001, r)).map(v => v * 0.35); };

const bpm = 140, b = 60 / bpm;
const prog = [[45, [69, 72, 76]], [41, [65, 69, 72]], [48, [72, 76, 79]], [43, [67, 71, 74]]];
const mel = [76, 0, 76, 79, 81, 79, 76, 74, 72, 0, 72, 74, 76, 74, 72, 71];
for (let i = 0; i <= Math.floor(dur / b); i++) {
  const at = i * b, [root, ch] = prog[Math.floor(i / 4) % 4];
  if (i % 2 === 0) { const n = Math.floor(0.12 * SR), e = env(n, 0.001, 0.05); put(Float64Array.from({ length: n }, (_, k) => Math.sin(2 * Math.PI * (60 + 200 * Math.exp(-k / SR * 40)) * k / SR) * e[k]), at, 0.6); }
  if (i % 2) { const n = Math.floor(0.1 * SR); put(mul(highpass(highpass(noise(n), 2000), 2000), env(n, 0.001, 0.04)), at, 0.35); }
  put(hat(0.01), at + b / 2, 0.35);
  for (let k = 0; k < 2; k++) { const n = Math.floor(b / 2 * 0.85 * SR); put(mul(tri(note(root + (k ? 12 : 0)), n), env(n, 0.002, 0.2)), at + k * b / 2, 0.28); }
  for (let k = 0; k < 4; k++) { const n = Math.floor(b / 4 * 0.8 * SR); put(mul(sq(note(ch[k % 3]), n, 0.125), env(n, 0.001, 0.04)), at + k * b / 4, 0.03); }
  const m = mel[i % 16];
  if (m) { const n = Math.floor(b * 0.8 * SR), e = env(n, 0.003, 0.25); put(sq(note(m), n, 0.5).map((v, k) => v * e[k] * (1 + 0.03 * Math.sin(2 * Math.PI * 6 * k / SR))), at, 0.055); }
}
let peak = 1e-9; for (const v of buf) peak = Math.max(peak, Math.abs(v));
for (let i = 0; i < N; i++) buf[i] = buf[i] / peak * 0.9;
// booms: deep sine drop + soft noise thump (loud on their own track, mixed by ffmpeg)
for (const s of booms.split(",").filter(Boolean).map(Number)) {
  const n = Math.floor(0.7 * SR), e = env(n, 0.002, 0.25);
  put(Float64Array.from({ length: n }, (_, k) => Math.sin(2 * Math.PI * (38 + 90 * Math.exp(-k / SR * 9)) * k / SR) * e[k]), s, 1.4);
}
const pcm = Buffer.alloc(44 + N * 2);
pcm.write("RIFF", 0); pcm.writeUInt32LE(36 + N * 2, 4); pcm.write("WAVEfmt ", 8); pcm.writeUInt32LE(16, 16); pcm.writeUInt16LE(1, 20);
pcm.writeUInt16LE(1, 22); pcm.writeUInt32LE(SR, 24); pcm.writeUInt32LE(SR * 2, 28); pcm.writeUInt16LE(2, 32); pcm.writeUInt16LE(16, 34);
pcm.write("data", 36); pcm.writeUInt32LE(N * 2, 40);
for (let i = 0; i < N; i++) pcm.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(buf[i] * 32767))), 44 + i * 2);
fs.writeFileSync(out, pcm);
console.log("music ok", dur + "s", out);
