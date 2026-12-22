// node videos/fist/voice_fit.js <voice.mp3> <out voice48.wav>  (run from truequirks/)
// Uses ElevenLabs' own word timings: cuts every pause down to at most GAP, then speeds up by K. Writes public/fist/voice.json.
const { execFileSync } = require("child_process"), fs = require("fs");
const [mp3, out] = process.argv.slice(2), GAP = 0.24, K = 1.30;
const T = "What,0,.209 if,.244,.302 Mario,.372,.685 never,.755,.929 broke,.975,1.196 bricks,1.231,1.463 with,1.498,1.625 his,1.66,1.765 head?,1.811,2.194 And,2.798,2.995 his,3.053,3.158 own,3.204,3.332 creator,3.39,3.738 says,3.785,4.005 you,4.156,4.272 had,4.342,4.447 it,4.493,4.551 wrong.,4.574,5.016 Freeze,5.294,5.596 the,5.631,5.7 jump.,5.747,6.107 Look.,6.548,6.943 Fist;,7.546,8.046 straight,8.22,8.568 up.,8.615,8.847 Every,8.963,9.253 brick.,9.311,9.729 Every,9.845,10.136 coin.,10.194,10.67 Every,10.82,11.088 mushroom.,11.146,11.738 But,12.016,12.179 wait!,12.225,12.655 His,13.351,13.514 head,13.56,13.723 still,13.781,13.99 hits,14.048,14.222 the,14.257,14.327 brick.,14.362,14.733 So,15.43,15.592 which,15.65,15.824 is,15.871,15.963 it?,16.021,16.254 Head...,16.695,17.159 or,17.67,17.809 fist?,17.891,18.402 In,19.214,19.377 twenty,19.435,19.737 fifteen;,19.795,20.445 Nintendo,20.619,21.06 asked,21.141,21.374 his,21.409,21.513 creator;,21.571,22.117 Shigeru,22.268,22.662 Miyamoto.,22.72,23.394 He,23.998,24.114 raised,24.183,24.427 his,24.462,24.555 own,24.59,24.729 fist;,24.799,25.054 and,25.077,25.159 said...,25.205,25.576 yes!,26.087,26.575 So,27.527,27.69 be,27.759,27.84 honest;,27.875,28.328 did,28.444,28.583 you,28.618,28.688 think,28.734,28.874 it,28.909,28.967 was,29.001,29.094 his,29.129,29.234 head?,29.268,29.594 Because...,30.406,31.207";
const w = T.split(" ").map(x => { const [a, s, e] = x.split(","); return { w: a.replace(";", ","), s: +s, e: +e }; });
// keep segments of the source: split wherever a pause is longer than GAP
const seg = []; let a = 0;
for (let i = 0; i < w.length - 1; i++) if (w[i + 1].s - w[i].e > GAP) { seg.push([a, w[i].e + GAP / 2]); a = w[i + 1].s - GAP / 2; }
seg.push([a, w[w.length - 1].e + 0.05]);
const map = t => { let n = 0; for (const [x, y] of seg) { if (t <= y) return (n + Math.max(0, t - x)) / K; n += y - x; } return n / K; };
let line = 0;
const json = w.map(x => { const o = { w: x.w, s: +map(x.s).toFixed(3), e: +map(x.e).toFixed(3), line }; if (/[.?!]$/.test(x.w)) line++; return o; });
const f = seg.map(([x, y], i) => `[0:a]atrim=${x.toFixed(3)}:${y.toFixed(3)},asetpts=PTS-STARTPTS,afade=t=in:d=0.008,afade=t=out:st=${(y - x - 0.008).toFixed(3)}:d=0.008[a${i}]`).join(";")
  + ";" + seg.map((_, i) => `[a${i}]`).join("") + `concat=n=${seg.length}:v=0:a=1,atempo=${K}[o]`;
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", mp3, "-filter_complex", f, "-map", "[o]", "-ar", "48000", "-ac", "1", out]);
fs.writeFileSync("engine/app/public/fist/voice.json", JSON.stringify(json));
const end = json[json.length - 1].e; console.log(json.length, "words", end.toFixed(2), "s", (json.length / end).toFixed(2), "w/s");
