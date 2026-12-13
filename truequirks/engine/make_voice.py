"""python3 engine/make_voice.py <name> [K]  ->  videos/<name>/voice48.wav + engine/app/public/<name>/voice.json
Reads videos/<name>/liam_raw.mp3 + videos/<name>/script.txt. Word timings come from local whisper (free),
the words themselves from script.txt (exact spelling)."""
import json, re, subprocess, sys, os, difflib
name = sys.argv[1]; K = float(sys.argv[2]) if len(sys.argv) > 2 else 1.35
d = f"videos/{name}"; pub = f"engine/app/public/{name}"; os.makedirs(pub, exist_ok=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{d}/liam_raw.mp3", "-af", f"silenceremove=stop_periods=-1:stop_duration=0.32:stop_threshold=-40dB,atempo={K},apad=pad_dur=0.35", "-ar", "48000", "-ac", "1", f"{d}/voice48.wav"], check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{d}/voice48.wav", "-ar", "16000", f"{d}/v16.wav"], check=True)
subprocess.run([os.path.expanduser("~/.local/bin/whisper-ctranslate2"), f"{d}/v16.wav", "--model", "small", "--language", "en", "--word_timestamps", "True",
                "--output_format", "json", "--output_dir", d], check=True, capture_output=True)
segs = json.load(open(f"{d}/v16.json"))["segments"]
heard = [(re.sub(r"[^\w]", "", w["word"]).lower(), w["start"], w["end"]) for s in segs for w in s["words"]]
script = open(f"{d}/script.txt").read().split()
norm = lambda w: re.sub(r"[^\w]", "", w).lower()
sm = difflib.SequenceMatcher(a=[norm(w) for w in script], b=[h[0] for h in heard], autojunk=False)
t = [None] * len(script)
for a, b, n in sm.get_matching_blocks():
    for k in range(n): t[a + k] = heard[b + k][1:]
# fill words whisper heard differently by spreading them between known neighbours
for i in range(len(script)):
    if t[i] is None:
        j = i
        while j < len(script) and t[j] is None: j += 1
        s0 = t[i - 1][1] if i else 0.0; s1 = t[j][0] if j < len(script) else s0 + 0.4 * (j - i)
        for k in range(i, j): w = (s1 - s0) / (j - i); t[k] = (round(s0 + w * (k - i), 3), round(s0 + w * (k - i + 1), 3))
out = []; line = 0
for w, (s, e) in zip(script, t):
    out.append({"w": re.sub(r"[^\w'$]", "", w), "s": round(s, 3), "e": round(e, 3), "line": line})
    if w[-1] in ".?!": line += 1
json.dump(out, open(f"{pub}/voice.json", "w"), indent=0)
miss = sum(1 for a, b, n in [(0, 0, 0)]) and len(script) - sum(n for *_, n in sm.get_matching_blocks())
gaps = sorted(((round(b["s"] - a["e"], 2), a["w"]) for a, b in zip(out, out[1:])), reverse=True)[:3]
print(f"{name}: {len(out)} words, {out[-1]['e']:.1f} s, {len(out)/out[-1]['e']:.2f} w/s, guessed {miss}, longest pauses {gaps}")
