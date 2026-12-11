"""python3 sheet.py 'out/x/s_*.png' out/sheet.jpg [cols] - contact sheet of stills, frame numbers in the corner"""
import glob, sys
from PIL import Image, ImageDraw
fs = sorted(glob.glob(sys.argv[1])); cols = int(sys.argv[3]) if len(sys.argv) > 3 else 5
W, H = 270, 480; rows = (len(fs) + cols - 1) // cols
out = Image.new("RGB", (cols * W, rows * H), "white"); d = ImageDraw.Draw(out)
for i, f in enumerate(fs):
    out.paste(Image.open(f).convert("RGB").resize((W, H)), ((i % cols) * W, (i // cols) * H)); d.text(((i % cols) * W + 6, (i // cols) * H + 6), f.split("_")[-1][:-4], fill="red")
out.save(sys.argv[2], quality=86)
