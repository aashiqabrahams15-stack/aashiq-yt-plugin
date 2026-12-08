"""Build the vertical Short: scene pictures + camera motion + title + captions + voiceover.
Usage: python3 render.py <scenes_dir> <out.mp4>
Scenes are matched by number in the file name (scene01.png, scene_3.jpg, 12.webp ...).
"""
import json, re, subprocess, sys, os, glob

HERE = os.path.dirname(os.path.abspath(__file__))
W, H, FPS = 1080, 1920, 30
scenes_dir, out = sys.argv[1], sys.argv[2]
rows = json.load(open(f"{HERE}/timings.json"))          # [scene, start, end, text]
voice = f"{HERE}/thumamah_v2.wav"
total = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                       "-of", "csv=p=0", voice]).decode()) + 1.5

files = {}
for f in glob.glob(f"{scenes_dir}/*"):
    m = re.search(r"(\d+)", os.path.basename(f))
    if m and f.lower().endswith((".png", ".jpg", ".jpeg", ".webp")):
        files[int(m.group(1))] = f
missing = [r[0] for r in rows if r[0] not in files]
assert not missing, f"missing scenes: {missing}"

# each scene lasts until the next one starts; first starts at 0, last runs to the end
starts = [0.0] + [r[1] for r in rows[1:]]
durs = [b - a for a, b in zip(starts, starts[1:] + [total])]

# camera moves, cycled so no two neighbours match (z = zoom, x/y = pan centre)
MOVES = [
    ("1.0+0.12*t/D", "iw/2-(iw/zoom/2)", "ih/2-(ih/zoom/2)"),                  # slow push in
    ("1.12-0.12*t/D", "iw/2-(iw/zoom/2)", "ih/2-(ih/zoom/2)"),                 # slow pull out
    ("1.1", "(iw-iw/zoom)*t/D", "ih/2-(ih/zoom/2)"),                          # pan left to right
    ("1.08+0.06*t/D", "iw/2-(iw/zoom/2)", "(ih-ih/zoom)*(1-t/D)"),             # rise up while pushing in
    ("1.1", "(iw-iw/zoom)*(1-t/D)", "ih/2-(ih/zoom/2)"),                      # pan right to left
]

inputs, chains = [], []
for i, (r, d) in enumerate(zip(rows, durs)):
    z, x, y = MOVES[i % len(MOVES)]
    z, x, y = (e.replace("D", f"{d:.3f}").replace("t", "(on/%d)" % FPS) for e in (z, x, y))
    inputs += ["-loop", "1", "-framerate", str(FPS), "-t", f"{d:.3f}", "-i", files[r[0]]]
    chains.append(
        f"[{i}:v]scale={W*2}:{H*2}:force_original_aspect_ratio=increase,crop={W*2}:{H*2},"
        f"zoompan=z='{z}':x='{x}':y='{y}':d=1:s={W}x{H}:fps={FPS},"
        f"trim=duration={d:.3f},setsar=1[v{i}]")

concat = "".join(f"[v{i}]" for i in range(len(rows))) + f"concat=n={len(rows)}:v=1:a=0[base]"
cinzel, mont = f"{HERE}/fonts/Cinzel.ttf", f"{HERE}/fonts"
t2 = rows[1][1]
title = (f"[base]drawbox=x=0:y=ih*0.37:w=iw:h=330:color=black@0.45:t=fill:enable='between(t,{t2},{t2+2.6})',drawtext=fontfile={cinzel}:text='THUMAMAH':fontsize=120:fontcolor=0xE8C27A:"
         f"borderw=4:bordercolor=0x0d0904:shadowx=3:shadowy=3:shadowcolor=black@0.6:x=(w-tw)/2:y=h*0.40:"
         f"alpha='if(lt(t,{t2}),0,if(lt(t,{t2+0.6}),(t-{t2})/0.6,if(lt(t,{t2+2.2}),1,max(0,1-(t-{t2+2.2})/0.4))))',"
         f"drawtext=fontfile={cinzel}:text='IBN UTHAL':fontsize=70:fontcolor=0xF2D9A6:"
         f"borderw=3:bordercolor=0x0d0904:x=(w-tw)/2:y=h*0.40+140:"
         f"alpha='if(lt(t,{t2}),0,if(lt(t,{t2+0.6}),(t-{t2})/0.6,if(lt(t,{t2+2.2}),1,max(0,1-(t-{t2+2.2})/0.4))))'")
t_end = rows[-1][1]
source = (f",drawtext=fontfile={cinzel}:text='Source\\: Sahih al-Bukhari 4372':fontsize=46:"
          f"fontcolor=white@0.9:borderw=2:bordercolor=black@0.7:x=(w-tw)/2:y=h*0.22:enable='gte(t,{t_end})'")
look = ",eq=contrast=1.05:saturation=1.08,noise=alls=7:allf=t,vignette=PI/5,fade=t=in:d=0.4"
subs = (f",subtitles={HERE}/thumamah_captions.srt:fontsdir={mont}:force_style="
        "'FontName=Montserrat,Bold=1,FontSize=13,PrimaryColour=&H00FFFFFF,OutlineColour=&H00101010,"
        "BorderStyle=1,Outline=1.6,Shadow=0.8,Alignment=2,MarginV=95'")
graph = ";".join(chains + [concat, title + source + look + subs + f",fade=t=out:st={total-0.8:.2f}:d=0.8[v]"])

cmd = ["ffmpeg", "-v", "error", "-y", *inputs, "-i", voice, "-filter_complex", graph,
       "-map", "[v]", "-map", f"{len(rows)}:a", "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-maxrate", "8M", "-bufsize", "16M",  # YouTube-recommended 1080p30 upload rate
       "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-af", "apad", "-t", f"{total:.2f}",
       "-movflags", "+faststart", out]
subprocess.run(cmd, check=True)
print("rendered", out, f"{total:.1f}s")
