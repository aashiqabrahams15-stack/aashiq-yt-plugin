"""Download free CC0 Poly Haven assets into app/public/ph/ (not kept in git; run again on a new computer).
usage: python3 fetch_assets.py model:football tex:asphalt_01 hdri:aarfontein_dirt_road [--res 1k|2k]"""
import json, os, sys, urllib.request
UA = {"User-Agent": "truequirks-engine/1.0"}
open_ = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers=UA))
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "app", "public", "ph")
args = [a for a in sys.argv[1:] if not a.startswith("--")]
res = sys.argv[sys.argv.index("--res") + 1] if "--res" in sys.argv else "1k"
if "--res" in sys.argv: args.remove(res)
def get(url, path):
    if os.path.exists(path): return
    os.makedirs(os.path.dirname(path), exist_ok=True)
    open(path + ".part", "wb").write(open_(url).read()); os.replace(path + ".part", path)
for a in args:
    kind, name = a.split(":")
    files = json.load(open_(f"https://api.polyhaven.com/files/{name}"))
    if kind == "model":
        g = files["gltf"][res]["gltf"]; d = os.path.join(OUT, "models", name)
        get(g["url"], os.path.join(d, name + ".gltf"))
        for rel, f in g["include"].items(): get(f["url"], os.path.join(d, rel))
    elif kind == "tex":
        for key, short in [("Diffuse", "diff"), ("nor_gl", "nor"), ("Rough", "rough"), ("AO", "ao")]:
            if key in files: get(files[key][res]["jpg"]["url"], os.path.join(OUT, "tex", name, short + ".jpg"))
    elif kind == "hdri":
        get(files["hdri"][res]["hdr"]["url"], os.path.join(OUT, "hdri", name + ".hdr"))
    print("ok", a)
