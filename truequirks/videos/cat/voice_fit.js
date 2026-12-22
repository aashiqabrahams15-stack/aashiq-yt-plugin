// node videos/cat/voice_fit.js <voice.mp3> <out voice48.wav>  (run from truequirks/): trims pauses, speeds up, writes public/cat/voice.json
const { execFileSync } = require("child_process"), fs = require("fs");
const [mp3, out] = process.argv.slice(2), GAP = 0.24, K = 1.17;
const w = fs.readFileSync("videos/cat/words.txt", "utf8").trim().split(/\s+/).map(x => { const [a, s, e] = x.split(","); return { w: a.replace(";", ","), s: +s, e: +e }; });
const LONG = { "Nothing.": 0.42 }; // a beat of silence before the payoff
const seg = []; let a = 0;
for (let i = 0; i < w.length - 1; i++) { const g = LONG[w[i + 1].w] || GAP; if (w[i + 1].s - w[i].e > g) { seg.push([a, w[i].e + g / 2]); a = w[i + 1].s - g / 2; } }
seg.push([a, w[w.length - 1].e]);
const map = t => { let n = 0; for (const [x, y] of seg) { if (t <= y) return (n + Math.max(0, t - x)) / K; n += y - x; } return n / K; };
let line = 0;
const json = w.map(x => { const o = { w: x.w, s: +map(x.s).toFixed(3), e: +map(x.e).toFixed(3), line }; if (/[.?!]$/.test(x.w)) line++; return o; });
const f = seg.map(([x, y], i) => `[0:a]atrim=${x.toFixed(3)}:${y.toFixed(3)},asetpts=PTS-STARTPTS,afade=t=in:d=0.008,afade=t=out:st=${(y - x - 0.008).toFixed(3)}:d=0.008[a${i}]`).join(";")
  + ";" + seg.map((_, i) => `[a${i}]`).join("") + `concat=n=${seg.length}:v=0:a=1,atempo=${K}[o]`;
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", mp3, "-filter_complex", f, "-map", "[o]", "-ar", "48000", "-ac", "1", out]);
fs.writeFileSync("engine/app/public/cat/voice.json", JSON.stringify(json));
const end = json[json.length - 1].e; console.log(json.length, "words", end.toFixed(2), "s", (json.length / end).toFixed(2), "w/s");
