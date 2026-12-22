// node videos/fist/mix.js <voice48.wav> <out mix.wav>  (run from truequirks/): chiptune + hit booms + coin dings + voice, -14 LUFS
const { execFileSync } = require("child_process"), path = require("path");
const [voice, out] = process.argv.slice(2);
const w = require(path.resolve("engine/app/public/fist/voice.json"));
const at = (x, n = 1) => { let k = 0; for (const v of w) if (v.w.replace(/[^\w]/g, "").toLowerCase() === x && ++k === n) return v.s; throw new Error(x); };
const dur = Math.ceil((w[w.length - 1].e + 0.3) * 30) / 30;
const booms = [8 / 30, at("wrong"), at("fist"), at("brick"), at("mushroom"), at("hits"), at("fist", 2), at("yes")];
const dings = [8 / 30 + 0.05, at("coin"), at("coin") + 0.09, at("yes") + 0.1];
const music = out.replace(/mix\.wav$/, "music.wav");
execFileSync("node", ["engine/chiptune.js", dur.toFixed(3), music, booms.map(x => x.toFixed(2)).join(",")]);
const ding = dings.map((t, i) => `aevalsrc=0.5*sin(2*PI*if(lt(t\\,0.07)\\,988\\,1319)*t)*exp(-7*t):s=48000:d=0.45,adelay=${Math.round(t * 1000)}:all=1[d${i}]`).join(";");
const f = `[1:a]volume=0.20[m];[0:a]apad[v];${ding};[v][m]${dings.map((_, i) => `[d${i}]`).join("")}amix=inputs=${2 + dings.length}:normalize=0:duration=longest,atrim=0:${dur.toFixed(4)},volume=1.0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[o]`;
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", voice, "-i", music, "-filter_complex", f, "-map", "[o]", "-ac", "2", out]);
console.log("mix", dur.toFixed(2), "s");
// second pass: bring the file to exactly -14 LUFS (single-pass loudnorm lands low on short files)
const fs = require("fs"), { spawnSync } = require("child_process");
const log = spawnSync("ffmpeg", ["-hide_banner", "-i", out, "-af", "ebur128", "-f", "null", "-"]).stderr.toString();
const I = parseFloat(log.match(/I:\s+(-?[\d.]+) LUFS\s+Threshold/g).pop().split(/\s+/)[1]);
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", out, "-af", `volume=${(-14 - I).toFixed(2)}dB,alimiter=limit=0.84:level=false`, "-ar", "48000", out + ".tmp.wav"]);
fs.renameSync(out + ".tmp.wav", out);
console.log("gain", (-14 - I).toFixed(2), "dB");
