"""Thumbnail: a clean still + big outlined words. usage: python3 thumb.py STILL.png OUT.png "LINE ONE" "LINE TWO" """
import sys
from PIL import Image, ImageDraw, ImageFont
src, out, *lines = sys.argv[1:]
im = Image.open(src).convert("RGB").resize((1080, 1920)); d = ImageDraw.Draw(im)
font = "app/public/fonts/" + next(f for f in __import__("os").listdir("app/public/fonts") if "Black" in f or "ExtraBold" in f)
y = 170
for i, s in enumerate(lines):
    size = 150 if i == 0 else 120; f = ImageFont.truetype(font, size)
    while d.textlength(s, font=f) > 1000: size -= 6; f = ImageFont.truetype(font, size)
    w = d.textlength(s, font=f); d.text(((1080 - w) / 2, y), s, font=f, fill="#ffd23a" if i == 0 else "#ffffff", stroke_width=14, stroke_fill="#101828"); y += size + 30
im.save(out); im.resize((270, 480)).save(out.replace(".png", "_small.jpg"), quality=85)
