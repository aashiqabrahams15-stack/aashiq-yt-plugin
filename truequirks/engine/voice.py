"""Kokoro am_fenrir voice + word timings. usage: .venv/bin/python voice.py SCRIPT.md OUTDIR [speeds...]; reads the lines under the Script heading."""
# speed is tuned per script to about 3.8 words per second
import json, re, sys, numpy as np, soundfile as sf, librosa
from kokoro import KPipeline
SRC, OUT = sys.argv[1], sys.argv[2]
L = [l.strip() for l in open(SRC).read().split('## Script')[1].strip().split('\n') if l.strip()]
p = KPipeline(lang_code='a'); VOICE = __import__("os").environ.get("TQ_VOICE", "am_fenrir"); SR = 24000; GAP = 0.22; TARGET = 3.8
DISP = {}
def run(sp):
    segs, words, t = [], [], 0.03
    for i, line in enumerate(L):
        aud, ws, off = [], [], 0.0
        for r in p(line, voice=VOICE, speed=sp):
            a = np.asarray(r.audio, dtype=np.float32)
            for tk in r.tokens:
                if tk.start_ts is None or not re.search(r"[A-Za-z0-9]", tk.text): continue
                ws.append({"w": DISP.get(tk.text, tk.text), "s": off + tk.start_ts, "e": off + tk.end_ts})
            aud.append(a); off += len(a) / SR
        x = np.concatenate(aud); a0 = max(0, ws[0]['s'] - 0.03); a1 = min(len(x)/SR, ws[-1]['e'] + 0.12)
        seg = x[int(a0*SR):int(a1*SR)]
        for w in ws: words.append({"w": w['w'], "s": round(t + w['s'] - a0, 3), "e": round(t + w['e'] - a0, 3), "line": i})
        segs.append((t, seg)); t += len(seg)/SR + GAP
    return segs, words, t - GAP + 0.35
best = None
for sp in [float(v) for v in sys.argv[3:]] or [1.36]:
    for _ in range(2):
        segs, words, total = run(sp); wps = len(words) / words[-1]['e']
        print('speed', round(sp, 3), 'wps', round(wps, 2))
        if best is None or abs(wps - TARGET) < abs(best[3] - TARGET): best = (segs, words, total, wps)
segs, words, total, wps = best; print('chosen wps', round(wps, 2))
y = np.zeros(int(total*SR), np.float32)
for st, seg in segs: y[int(st*SR):int(st*SR)+len(seg)] += seg
y = y / np.abs(y).max() * 0.89
y48 = librosa.resample(y, orig_sr=SR, target_sr=48000)
sf.write(OUT + '/voice48.wav', y48, 48000); sf.write(OUT + '/voice.wav', y48, 48000)
json.dump(words, open(OUT + '/voice.json', 'w'), indent=0)
print('dur', round(total, 2), 'words', len(words), 'frames', int(round(total*30)))
for w in words: print(w['line'], w['w'], int(round(w['s']*30)))
