// node engine/mix.js <name>  (run from truequirks/; videos/<name>/mix.json = {booms,dings,rise,drop} as [word, nth] pairs or seconds): chiptune + booms + dings + rising notes + music drop before the payoff, -14 LUFS
const { execFileSync, spawnSync } = require("child_process"), path = require("path"), fs = require("fs");
const name = process.argv[2], pub = `engine/app/public/${name}`, voice = `${pub}/voice48.wav`, out = `${pub}/mix.wav`, cfg = JSON.parse(fs.readFileSync(`videos/${name}/mix.json`));
const w = require(path.resolve(`${pub}/voice.json`));
const word = (x, n = 1) => { let k = 0; for (const v of w) if (v.w.replace(/[^\w']/g, "").toLowerCase() === x && ++k === n) return v; throw new Error(x); };
const at = (x, n = 1) => word(x, n).s, sec = (a) => typeof a === "number" ? a : at(a[0], a[1] || 1);
const dur = Math.ceil((w[w.length - 1].e + 0.3) * 30) / 30;
const booms = cfg.booms.map(sec);
const dings = cfg.dings.map(sec);
const music = out.replace(/mix\.wav$/, "music.wav"), rise = out.replace(/mix\.wav$/, "rise.wav");
execFileSync("node", ["engine/chiptune.js", dur.toFixed(3), music, booms.map(x => x.toFixed(2)).join(",")]);
// climbing notes (A minor), about 1 s, ending exactly on the big moment. Notes only, no whoosh.
const SR = 48000, N = Math.round(dur * SR), b = new Float64Array(N), scale = [57, 60, 62, 64, 67, 69, 72, 74, 76, 79];
const dropTo = sec(cfg.drop), dropFrom = dropTo - 0.4;
for (const end of [...cfg.rise.map(sec), dropFrom]) scale.forEach((m, i) => { const s0 = Math.floor((end - 1 + i / scale.length) * SR), f = 440 * 2 ** ((m - 69) / 12), g = 0.05 + 0.13 * i / scale.length;
  for (let k = 0; k < 0.1 * SR; k++) if (s0 + k >= 0 && s0 + k < N) b[s0 + k] += (2 * Math.abs(2 * ((k / SR * f) % 1) - 1) - 1) * g * Math.min(1, k / 200) * Math.min(1, (0.1 * SR - k) / 400); });
const pcm = Buffer.alloc(44 + N * 2); pcm.write("RIFF", 0); pcm.writeUInt32LE(36 + N * 2, 4); pcm.write("WAVEfmt ", 8); pcm.writeUInt32LE(16, 16); pcm.writeUInt16LE(1, 20); pcm.writeUInt16LE(1, 22); pcm.writeUInt32LE(SR, 24); pcm.writeUInt32LE(SR * 2, 28); pcm.writeUInt16LE(2, 32); pcm.writeUInt16LE(16, 34); pcm.write("data", 36); pcm.writeUInt32LE(N * 2, 40);
for (let i = 0; i < N; i++) pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, b[i])) * 32767), 44 + i * 2); fs.writeFileSync(rise, pcm);
const ding = dings.map((t, i) => `aevalsrc=0.4*sin(2*PI*if(lt(t\\,0.07)\\,988\\,1319)*t)*exp(-7*t):s=48000:d=0.45,adelay=${Math.round(t * 1000)}:all=1[d${i}]`).join(";");
const f = `[1:a]volume='if(between(t,${dropFrom.toFixed(3)},${dropTo.toFixed(3)}),0,0.20)':eval=frame[m];[0:a]apad[v];${ding};[v][m][2:a]${dings.map((_, i) => `[d${i}]`).join("")}amix=inputs=${3 + dings.length}:normalize=0:duration=longest,atrim=0:${dur.toFixed(4)},loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[o]`;
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", voice, "-i", music, "-i", rise, "-filter_complex", f, "-map", "[o]", "-ac", "2", out]);
// approved sounds: "samples": [["sounds/samples/E_Deep_Drum.mp3", ["one", 3], 0.7]] = file, when, volume
for (const [file, when, vol] of cfg.samples || []) { execFileSync("ffmpeg", ["-v", "error", "-y", "-i", out, "-i", file, "-filter_complex", `[1:a]aresample=48000,aformat=channel_layouts=stereo,volume=${vol},adelay=${Math.round(sec(when) * 1000)}:all=1[s];[0:a][s]amix=inputs=2:normalize=0:duration=first[o]`, "-map", "[o]", "-ac", "2", out + ".s.wav"]); fs.renameSync(out + ".s.wav", out); }
const lufs = p => parseFloat(spawnSync("ffmpeg", ["-hide_banner", "-i", p, "-af", "ebur128", "-f", "null", "-"]).stderr.toString().match(/I:\s+(-?[\d.]+) LUFS\s+Threshold/g).pop().split(/\s+/)[1]);
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", out, "-af", `volume=${(-14 - lufs(out)).toFixed(2)}dB,alimiter=limit=0.84:level=false`, "-ar", "48000", out + ".tmp.wav"]);
fs.renameSync(out + ".tmp.wav", out);
console.log("mix", dur.toFixed(2), "s", lufs(out), "LUFS; music off", dropFrom.toFixed(2), "to", dropTo.toFixed(2));
