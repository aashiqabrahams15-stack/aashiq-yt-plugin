// node engine/stings.js <outdir> : our own 3 effects (synthesized, no stock sounds, no whoosh). SAMPLES ONLY: not used in any video until the owner says yes.
const fs = require("fs"), path = require("path"), SR = 48000, dir = process.argv[2];
const hz = m => 440 * 2 ** ((m - 69) / 12), sq = p => Math.tanh(4 * Math.sin(2 * Math.PI * p)), tri = p => 2 * Math.abs(2 * (((p % 1) + 1) % 1) - 1) - 1;
const make = (sec, notes) => { const b = new Float64Array(Math.round(sec * SR));
  for (const { t = 0, d, f, g, w = tri, k = 6 } of notes) { let ph = 0; const s0 = Math.round(t * SR), n = Math.round(d * SR);
    for (let i = 0; i < n && s0 + i < b.length; i++) { const x = i / SR; ph += (typeof f === "function" ? f(x) : f) / SR; b[s0 + i] += w(ph) * g * Math.exp(-k * x) * Math.min(1, i / 150) * Math.min(1, (n - i) / 600); } }
  const peak = b.reduce((a, v) => Math.max(a, Math.abs(v)), 0); return b.map(v => v / peak * 0.8); };
const stings = {
  // frame 0: a short pick-up note, then a bright chord that bends up into place
  attention: make(0.7, [{ d: 0.09, f: hz(76), g: 0.6, w: sq, k: 4 }, ...[81, 85, 88].map(m => ({ t: 0.1, d: 0.55, f: x => hz(m - 1.5 * Math.exp(-30 * x)), g: 0.5, w: sq, k: 5 }))]),
  // surprise reveal: two quick steps up, then an unresolved wobbling chord
  surprise: make(1.3, [{ d: 0.1, f: hz(64), g: 0.7 }, { t: 0.11, d: 0.1, f: hz(68), g: 0.7 }, ...[72, 78, 81].map(m => ({ t: 0.24, d: 1, f: x => hz(m + 0.35 * Math.sin(38 * x)), g: 0.6, k: 3 })), { t: 0.24, d: 1, f: hz(48), g: 0.5, w: sq, k: 3 }]),
  // heavy statement: a deep falling drum hit under a low power chord
  statement: make(1.3, [{ d: 0.9, f: x => 48 + 130 * Math.exp(-28 * x), g: 1.4, w: p => Math.sin(2 * Math.PI * p), k: 4 }, ...[45, 52, 57].map(m => ({ d: 1.2, f: hz(m), g: 0.3, w: sq, k: 3 }))]),
};
fs.mkdirSync(dir, { recursive: true });
for (const [name, b] of Object.entries(stings)) {
  if (!b.every(Number.isFinite) || Math.abs(b[b.length - 1]) > 0.02) throw new Error(name + ": bad samples or a click at the end");
  const o = Buffer.alloc(44 + b.length * 2); o.write("RIFF", 0); o.writeUInt32LE(36 + b.length * 2, 4); o.write("WAVEfmt ", 8); o.writeUInt32LE(16, 16); o.writeUInt16LE(1, 20); o.writeUInt16LE(1, 22);
  o.writeUInt32LE(SR, 24); o.writeUInt32LE(SR * 2, 28); o.writeUInt16LE(2, 32); o.writeUInt16LE(16, 34); o.write("data", 36); o.writeUInt32LE(b.length * 2, 40);
  b.forEach((v, i) => o.writeInt16LE(Math.round(v * 32767), 44 + i * 2)); fs.writeFileSync(path.join(dir, name + ".wav"), o);
}
