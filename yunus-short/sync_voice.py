#!/usr/bin/env python3
"""Drop in a voiceover and retime the video to it.

Usage: python3 sync_voice.py path/to/voice.mp3

Copies the file to public/voice.mp3, gets word timestamps from Groq Whisper,
writes src/transcript.json (captions) and src/timing.json (scene starts), so every
scene cut lands on the first word of its line.
"""
import json, re, shutil, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).parent
src = Path(sys.argv[1])
dst = ROOT / "public" / "voice.mp3"
if src.suffix.lower() == ".mp3":
    shutil.copy(src, dst)
else:
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(src), "-ac", "1", "-b:a", "128k", str(dst)], check=True)

out = subprocess.run(
    ["curl", "-sf", "https://api.groq.com/openai/v1/audio/transcriptions",
     "-H", "Authorization: Bearer placeholder",  # the session proxy injects the real key
     "-F", f"file=@{dst}", "--form-string", "model=whisper-large-v3",
     "--form-string", "response_format=verbose_json", "--form-string", "timestamp_granularities[]=word",
     "--form-string", "language=en"],
    capture_output=True, text=True, check=True,
).stdout
words = json.loads(out)["words"]
assert words, "transcription returned no words"
transcript = [{"text": w["word"].strip(), "startMs": round(w["start"] * 1000), "endMs": round(w["end"] * 1000)} for w in words]
(ROOT / "src" / "transcript.json").write_text(json.dumps(transcript, ensure_ascii=False, indent=1))

# Scene starts: the transcript word nearest the scene's expected position that matches its first word.
script = (ROOT / "src" / "script.ts").read_text()
lines = re.findall(r'id: "(\w+)".*?text: "(.*?)" }', script)
norm = lambda s: re.sub(r"[^a-z]", "", s.lower())
total = sum(len(t.split()) for _, t in lines)
starts, cum = {}, 0
for sid, text in lines:
    guess = round(cum / total * len(words))
    first = norm(text.split()[0])
    near = sorted(range(max(0, guess - 6), min(len(words), guess + 7)), key=lambda i: abs(i - guess))
    idx = next((i for i in near if norm(words[i]["word"]) == first), guess)
    starts[sid] = 0 if cum == 0 else round(max(words[min(idx, len(words) - 1)]["start"] - 0.1, 0), 2)
    cum += len(text.split())
end = round(words[-1]["end"] + 2.5, 2)
(ROOT / "src" / "timing.json").write_text(json.dumps({"starts": starts, "end": end}, indent=1))
print(f"{len(words)} words, video length {end}s. Scene starts: {starts}")
