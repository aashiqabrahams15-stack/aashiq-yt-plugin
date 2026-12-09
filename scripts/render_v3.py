"""Faster, livelier Short: 2 shots per picture, stronger motion, dust, flicker, pop captions, wind + whooshes.
Usage: python3 -I render_v3.py <scenes_dir> <timings.json> <voice.wav> <out.mp4> "TITLE|SUBTITLE" "Source text"
timings.json rows: [line_no, start, end, text]; picture N is used for line N; line 2 is the title line.
"""
import json, re, subprocess, sys, os, glob
import numpy as np, soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
W, H, FPS = 1080, 1920, 30
scenes_dir, tpath, voice, out, title, source = sys.argv[1:7]
TI = int(sys.argv[7]) - 1 if len(sys.argv) > 7 else 1  # title line (1-based), default line 2
rows = json.load(open(tpath))
vdur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", voice]))
total = vdur + 1.2

files = {}
for f in glob.glob(f"{scenes_dir}/*"):
    m = re.search(r"(\d+)", os.path.basename(f))
    if m and f.lower().endswith((".png", ".jpg", ".jpeg", ".webp")):
        files[int(m.group(1))] = f
assert all(r[0] in files for r in rows), "missing pictures"

# shots: each picture split in two when it lasts over 3.5 s, so the cut comes every ~2-3 s
starts = [0.0] + [r[1] for r in rows[1:]]
ends = starts[1:] + [total]
shots = []  # (file, duration)
for r, a, b in zip(rows, starts, ends):
    n = 2 if b - a > 3.5 else 1
    shots += [(files[r[0]], (b - a) / n)] * n

SHAKE = "+6*sin(on/11)"  # slight handheld drift
MOVES = [  # zoom, x, y ; faster than v2
    ("1.0+0.18*t/D", "iw/2-(iw/zoom/2)" + SHAKE, "ih/2-(ih/zoom/2)"),
    ("1.2-0.16*t/D", "iw/2-(iw/zoom/2)", "ih/2-(ih/zoom/2)" + SHAKE),
    ("1.15", "(iw-iw/zoom)*t/D", "ih/2-(ih/zoom/2)" + SHAKE),
    ("1.1+0.12*t/D", "iw/2-(iw/zoom/2)" + SHAKE, "(ih-ih/zoom)*(1-t/D)"),
    ("1.15", "(iw-iw/zoom)*(1-t/D)", "ih/2-(ih/zoom/2)" + SHAKE),
    ("1.25-0.2*t/D", "(iw-iw/zoom)*0.3", "(ih-ih/zoom)*0.4"),
]
inputs, chains = [], []
for i, (f, d) in enumerate(shots):
    z, x, y = (e.replace("D", f"{d:.3f}").replace("t", f"(on/{FPS})") for e in MOVES[i % len(MOVES)])
    inputs += ["-loop", "1", "-framerate", str(FPS), "-t", f"{d:.3f}", "-i", f]
    chains.append(f"[{i}:v]scale={W*2}:{H*2}:force_original_aspect_ratio=increase,crop={W*2}:{H*2},"
                  f"zoompan=z='{z}':x='max(0,{x})':y='max(0,{y})':d=1:s={W}x{H}:fps={FPS},trim=duration={d:.3f},setsar=1[v{i}]")
n = len(shots)

# drifting dust: random soft specks, scrolled slowly (wraps seamlessly)
rng = np.random.default_rng(7)
dust = np.zeros((H, W), np.uint8)
for _ in range(260):
    y0, x0, s = rng.integers(0, H), rng.integers(0, W), rng.integers(1, 4)
    dust[y0:y0 + s, x0:x0 + s] = rng.integers(90, 200)
dpath = f"{HERE}/dust.pgm"
open(dpath, "wb").write(b"P5 %d %d 255\n" % (W, H) + dust.tobytes())
inputs += ["-loop", "1", "-framerate", str(FPS), "-t", f"{total:.2f}", "-i", dpath]
chains.append(f"[{n}:v]gblur=sigma=1.5,scroll=h=0.0004:v=-0.0009,format=gray[da];"
              f"color=c=0xFFE6BF:s={W}x{H}:r={FPS}:d={total:.2f}[dc];[dc][da]alphamerge,format=yuva420p[dust]")

# pop captions: 1-3 words at a time, timed by character share inside each line
def ts(t): return f"{int(t//3600)}:{int(t%3600//60):02d}:{t%60:05.2f}"
ev = []
for idx, (no, a, b, text) in enumerate(rows):
    if idx == TI:  # title line is shown as the big title instead
        continue
    words = text.replace("...", "…").split()
    chunks, cur = [], []
    for w in words:
        cur.append(w)
        if len(cur) == 3 or re.search(r"[.,:;!?…]$", w):
            chunks.append(" ".join(cur)); cur = []
    if cur: chunks.append(" ".join(cur))
    tot = sum(len(c) for c in chunks); t = a
    for c in chunks:
        e = t + (b - a) * len(c) / tot
        ev.append(f"Dialogue: 0,{ts(t)},{ts(e)},Pop,,0,0,0,,{{\\fscx70\\fscy70\\t(0,90,\\fscx100\\fscy100)}}{c.upper()}")
        t = e
ass = f"{HERE}/captions_v3.ass"
open(ass, "w").write(f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Pop,Montserrat,86,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,1,0,0,0,100,100,1,0,1,7,3,2,80,80,620,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
""" + "\n".join(ev) + "\n")

cinzel, fonts = f"{HERE}/fonts/Cinzel.ttf", f"{HERE}/fonts"
t1, t2 = (title.split("|") + [""])[:2]
a = rows[TI][1]
fade = f"alpha='if(lt(t,{a}),0,if(lt(t,{a+0.25}),(t-{a})/0.25,if(lt(t,{a+1.8}),1,max(0,1-(t-{a+1.8})/0.3))))'"
txt = (f"drawbox=x=0:y=ih*0.37:w=iw:h=330:color=black@0.45:t=fill:enable='between(t,{a},{a+2.1})',"
       f"drawtext=fontfile={cinzel}:text='{t1}':fontsize=130:fontcolor=0xE8C27A:borderw=4:bordercolor=0x0d0904:x=(w-tw)/2:y=h*0.40:{fade},"
       f"drawtext=fontfile={cinzel}:text='{t2}':fontsize=72:fontcolor=0xF2D9A6:borderw=3:bordercolor=0x0d0904:x=(w-tw)/2:y=h*0.40+150:{fade},"
       f"drawtext=fontfile={cinzel}:text='Source\\: {source}':fontsize=46:fontcolor=white@0.9:borderw=2:bordercolor=black@0.7:"
       f"x=(w-tw)/2:y=h*0.22:enable='gte(t,{rows[-1][1]})'")
concat = "".join(f"[v{i}]" for i in range(n)) + f"concat=n={n}:v=1:a=0[base]"
graph = ";".join(chains + [concat,
    f"[base][dust]overlay=format=auto,eq=contrast=1.07:saturation=1.1:brightness='0.025*sin(2*PI*t*0.7)':eval=frame,"
    f"noise=alls=6:allf=t,vignette=PI/5,{txt},subtitles={ass}:fontsdir={fonts},"
    f"fade=t=in:d=0.3,fade=t=out:st={total-0.6:.2f}:d=0.6[v]"])

# sound bed: soft wind + a whoosh on every cut (synthesised, no music)
sr = 48000; N = int(total * sr)
wind = np.cumsum(rng.standard_normal(N)); wind -= np.convolve(wind, np.ones(4800) / 4800, "same")
wind = wind / np.abs(wind).max() * 0.05 * (0.7 + 0.3 * np.sin(np.linspace(0, total * 0.6, N)))
cut, t = [], 0.0
for _, d in shots[:-1]:
    t += d; cut.append(t)
for c in cut:
    L = int(0.45 * sr); s0 = max(0, int((c - 0.25) * sr))
    w = rng.standard_normal(L); w = np.convolve(w, np.ones(12) / 12, "same")
    w *= np.sin(np.linspace(0, np.pi, L)) ** 2 * 0.09
    wind[s0:s0 + L] += w[:max(0, min(L, N - s0))]
sfx = f"{HERE}/sfx_v3.wav"; sf.write(sfx, wind.astype(np.float32), sr)

cmd = ["ffmpeg", "-v", "error", "-y", *inputs, "-i", voice, "-i", sfx, "-filter_complex",
       graph + f";[{n+1}:a]aresample=48000,apad[va];[{n+2}:a]volume=1[sa];[va][sa]amix=inputs=2:duration=longest:normalize=0[a]",
       "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-maxrate", "8M", "-bufsize", "16M",
       "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-t", f"{total:.2f}", "-movflags", "+faststart", out]
subprocess.run(cmd, check=True)
print("rendered", out, f"{total:.1f}s", f"{n} shots")
