"""Glitch check for a finished video: python3 qa.py VIDEO.mp4 OUTDIR [cut frames, comma separated]
Checks every frame for black/white flashes, frozen picture (no change for 12+ frames), sudden jumps that are not planned cuts,
the length, size, fps, audio loudness (-14 LUFS target) and that audio and video end together. Writes a contact sheet of every 10th frame."""
import json, subprocess, sys, os
import numpy as np
from PIL import Image
vid, out = sys.argv[1], sys.argv[2]; cuts = set(int(x) for x in sys.argv[3].split(",")) if len(sys.argv) > 3 and sys.argv[3] else set()
os.makedirs(out, exist_ok=True)
info = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", vid], capture_output=True, text=True).stdout)
v = next(s for s in info["streams"] if s["codec_type"] == "video"); a = [s for s in info["streams"] if s["codec_type"] == "audio"]
W, H = 108, 192
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", vid, "-vf", f"scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3).astype(np.float32)
n = len(fr); luma = fr.mean(axis=(1, 2, 3)); diff = np.r_[0, np.abs(fr[1:] - fr[:-1]).mean(axis=(1, 2, 3))]
problems = []
for i in range(n):
    if luma[i] < 12: problems.append((i, "BLACK frame"))
    if luma[i] > 245: problems.append((i, "WHITE flash"))
# a jump that is far bigger than the frames around it and not a planned cut (or 1 frame away from one)
for i in range(2, n - 2):
    local = np.median(np.r_[diff[i - 2:i], diff[i + 1:i + 3]])
    if diff[i] > max(18, local * 5) and not any(abs(i - c) <= 1 for c in cuts): problems.append((i, f"POP / jump (change {diff[i]:.0f} vs {local:.0f} around it)"))
# a picture frozen for 12+ frames
run = 0
for i in range(1, n):
    run = run + 1 if diff[i] < 0.15 else 0
    if run == 12: problems.append((i - 11, "FROZEN for 12+ frames"))
fps = eval(v["r_frame_rate"]); vdur = n / fps; adur = float(a[0]["duration"]) if a else 0
loud = subprocess.run(["ffmpeg", "-v", "info", "-i", vid, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
lufs = [l for l in loud.splitlines() if l.strip().startswith("I:")][-1:] ; peak = [l for l in loud.splitlines() if "Peak:" in l][-1:]
rep = [f"size {v['width']}x{v['height']}  fps {fps:g}  frames {n}  video {vdur:.2f}s  audio {adur:.2f}s  ({'OK' if abs(vdur - adur) < 0.3 else 'AUDIO/VIDEO LENGTH MISMATCH'})",
       f"loudness {lufs[0].strip() if lufs else '?'}  true peak {peak[0].strip() if peak else '?'}", f"problems: {len(problems)}"] + [f"  frame {i} ({i / fps:.2f}s): {m}" for i, m in problems]
open(f"{out}/qa.txt", "w").write("\n".join(rep)); print("\n".join(rep))
step = 10; tiles = [Image.fromarray(fr[i].astype(np.uint8)) for i in range(0, n, step)]; cols = 12; rows = (len(tiles) + cols - 1) // cols
sheet = Image.new("RGB", (cols * W, rows * H)); [sheet.paste(t, ((k % cols) * W, (k // cols) * H)) for k, t in enumerate(tiles)]; sheet.save(f"{out}/every10.jpg", quality=85)
