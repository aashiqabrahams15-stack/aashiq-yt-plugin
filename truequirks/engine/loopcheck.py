"""python3 engine/loopcheck.py VIDEO.mp4 -> does the last frame match the first, and is any second dark or grey? Text bands are ignored for the loop."""
import subprocess, sys
import numpy as np
W, H = 108, 192
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", sys.argv[1], "-vf", f"scale={W}:{H}", "-pix_fmt", "rgb24", "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
v = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3).astype(float); n = len(v)
keep = np.ones(H, bool); keep[int(H*.03):int(H*.26)] = False; keep[int(H*.59):int(H*.84)] = False  # hook/label, captions/badge
d = np.abs(v[0] - v[-1])[keep].mean(); ok = d < 9  # FIFA, the loop the owner loves, scores 8.3
print(f"LOOP {'ok' if ok else 'FAIL'}: first vs last frame differ {d:.1f} (limit 9)")
bad = []
for s in range(0, n - 14, 30):
    f = v[s:s+30]; mx, mn = f.max(-1), f.min(-1); lum = f.mean(); col = (mx - mn).mean()
    if lum < 70 or col < 45: bad.append(f"{s//30}s (light {lum:.0f}, colour {col:.0f})")
print("BRIGHT ok" if not bad else "BRIGHT FAIL: " + ", ".join(bad) + "  (limits: light 70, colour 45)")
sys.exit(0 if ok and not bad else 1)
