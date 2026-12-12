# words_raw.json (ElevenLabs timings) -> sped-up voice48.wav + public/roblox/voice.json
import json, re, subprocess, os
K = 1.35
raw = json.load(open("words_raw.json")); out = []; line = 0
for w, s, e in raw:
    out.append({"w": re.sub(r"[^\w'$]", "", w), "s": round(s / K, 3), "e": round(e / K, 3), "line": line})
    if w[-1] in ".?!": line += 1
os.makedirs("../../engine/app/public/roblox", exist_ok=True)
json.dump(out, open("../../engine/app/public/roblox/voice.json", "w"), indent=0)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "liam_raw.mp3", "-af", f"atempo={K},apad=pad_dur=0.35", "-ar", "48000", "-ac", "1", "voice48.wav"], check=True)
print(len(out), "words, last ends", out[-1]["e"])
