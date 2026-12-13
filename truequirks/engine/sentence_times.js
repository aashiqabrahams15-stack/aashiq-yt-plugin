// node engine/sentence_times.js <name> <voice.mp3>  ->  engine/app/public/<name>/voice.json
// No Python/whisper needed: finds the pauses with ffmpeg, gives each pause-to-pause piece its script words,
// and spreads the words inside a piece by their length. Good enough for captions and shot cuts.
const { execSync } = require("child_process"), fs = require("fs");
const [name, mp3] = process.argv.slice(2);
const log = execSync(`ffmpeg -hide_banner -i "${mp3}" -af silencedetect=n=-35dB:d=0.18 -f null - 2>&1`).toString();
const dur = parseFloat(execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 "${mp3}"`).toString());
const st = [...log.matchAll(/silence_start: ([\d.]+)/g)].map(m => +m[1]), en = [...log.matchAll(/silence_end: ([\d.]+)/g)].map(m => +m[1]);
const pieces = []; let t = 0;
st.forEach((s, i) => { if (s - t > 0.15) pieces.push([t, s]); t = en[i] ?? dur; });
if (dur - t > 0.15) pieces.push([t, dur]);
const script = fs.readFileSync(`videos/${name}/script.txt`, "utf8").trim();
const sentences = script.split(/(?<=[.?!])\s+/);
// groups: words per piece, given in videos/<name>/pieces.txt (one piece per line) if it exists, else one sentence per piece
const groups = fs.existsSync(`videos/${name}/pieces.txt`) ? fs.readFileSync(`videos/${name}/pieces.txt`, "utf8").trim().split(/\r?\n/) : sentences;
if (groups.length !== pieces.length) { console.error(`pieces: heard ${pieces.length}, text has ${groups.length}`); console.error(pieces.map(p => p.map(x => x.toFixed(2)).join("-")).join(" ")); process.exit(1); }
let line = -1, out = [];
const lineOf = g => { const i = sentences.findIndex(s => s.includes(g.trim().split(" ")[0]) && s.includes(g.trim().split(" ").slice(-1)[0])); return i; };
groups.forEach((g, gi) => {
  const ws = g.trim().split(/\s+/), [a, b] = pieces[gi], len = ws.map(w => w.replace(/[^\w]/g, "").length + 2), tot = len.reduce((x, y) => x + y, 0);
  let s = a; const l = Math.max(lineOf(g), line); line = l;
  ws.forEach((w, i) => { const e = s + (b - a) * len[i] / tot; out.push({ w, s: +s.toFixed(2), e: +e.toFixed(2), line: l }); s = e; });
});
fs.mkdirSync(`engine/app/public/${name}`, { recursive: true });
fs.writeFileSync(`engine/app/public/${name}/voice.json`, JSON.stringify(out, null, 0));
console.log(`${out.length} words, ${pieces.length} pieces, ends ${out[out.length - 1].e}s`);
