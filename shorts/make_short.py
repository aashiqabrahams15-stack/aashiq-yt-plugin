"""Make a vertical sports-story Short: ElevenLabs voiceover + word-synced captions + score cards.

Usage: python3 shorts/make_short.py shorts/stories/remontada.json out/remontada.mp4
Story JSON: {"voice_id": "...", "colors": ["#hex", "#hex"], "lines": [{"text": "...", "card": "optional big text"}]}
"""
import base64, json, os, subprocess, sys, urllib.request

W, H = 1080, 1920


def tts(text, voice_id):
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}/with-timestamps",
        data=json.dumps({"text": text, "model_id": "eleven_multilingual_v2",
                         "voice_settings": {"stability": 0.4, "similarity_boost": 0.8, "style": 0.4}}).encode(),
        headers={"Content-Type": "application/json", "xi-api-key": os.environ.get("ELEVEN_API_KEY", "proxy")})
    r = json.load(urllib.request.urlopen(req, timeout=180))
    return base64.b64decode(r["audio_base64"]), r["alignment"]


def words_with_times(text, al):
    """Split the narration into words with start/end seconds from character alignment."""
    starts, ends = al["character_start_times_seconds"], al["character_end_times_seconds"]
    assert "".join(al["characters"]) == text, "alignment does not match text"
    out, i = [], 0
    for w in text.split(" "):
        j = text.index(w, i)
        if w.strip():
            out.append((w, starts[j], ends[j + len(w) - 1], j))
        i = j + len(w)
    return out


def ts(t):
    h, rem = divmod(max(t, 0), 3600)
    m, s = divmod(rem, 60)
    return f"{int(h)}:{int(m):02d}:{s:05.2f}"


def ass_color(hexc):  # #RRGGBB -> &H00BBGGRR
    h = hexc.lstrip("#")
    return f"&H00{h[4:6]}{h[2:4]}{h[0:2]}".upper()


def build_ass(words, cards, total):
    head = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Inter ExtraBold,104,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,1,0,0,0,100,100,0,0,1,8,4,5,60,60,0,1
Style: Card,Inter ExtraBold,150,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,1,0,0,0,100,100,2,0,1,10,0,8,40,40,330,1
Style: Tag,Inter ExtraBold,46,&H0000D7FF,&H00FFFFFF,&H00000000,&H00000000,1,0,0,0,100,100,6,0,1,4,0,2,40,40,170,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    ev = []
    # captions: 3 words per chunk, current word highlighted yellow
    chunks, cur = [], []
    for wd in words:  # max 3 words per chunk, never across a sentence end
        cur.append(wd)
        if len(cur) == 3 or wd[0][-1] in ".!?":
            chunks.append(cur)
            cur = []
    chunks += [cur] if cur else []
    for k, chunk in enumerate(chunks):
        end_chunk = chunks[k + 1][0][1] if k + 1 < len(chunks) else total
        for n, (w, s, e, _) in enumerate(chunk):
            e2 = chunk[n + 1][1] if n + 1 < len(chunk) else end_chunk
            txt = " ".join(("{\\c&H0000D7FF&}" + x.upper() + "{\\c&H00FFFFFF&}") if m == n else x.upper()
                           for m, (x, *_r) in enumerate(chunk))
            pop = "{\\fscx112\\fscy112\\t(0,90,\\fscx100\\fscy100)}" if n == 0 else ""
            ev.append(f"Dialogue: 1,{ts(s)},{ts(e2)},Cap,,0,0,0,,{pop}{txt}")
    for start, end, text in cards:
        ev.append(f"Dialogue: 0,{ts(start)},{ts(end)},Card,,0,0,0,,"
                  "{\\fad(120,120)\\fscx130\\fscy130\\t(0,200,\\fscx100\\fscy100)}" + text)
    ev.append(f"Dialogue: 0,{ts(0)},{ts(total)},Tag,,0,0,0,,FOLLOW FOR MORE")
    return head + "\n".join(ev) + "\n"


def main(story_path, out_path):
    story = json.load(open(story_path))
    lines = story["lines"]
    text = " ".join(l["text"] for l in lines)
    work = os.path.splitext(out_path)[0]
    os.makedirs(os.path.dirname(out_path) or ".", exist_ok=True)
    cache = work + ".tts.json"  # reuse paid TTS when only visuals change
    if os.path.exists(cache) and json.load(open(cache))["key"] == [text, story["voice_id"]]:
        c = json.load(open(cache)); audio, al = base64.b64decode(c["audio"]), c["al"]
    else:
        audio, al = tts(text, story["voice_id"])
        json.dump({"key": [text, story["voice_id"]], "audio": base64.b64encode(audio).decode(), "al": al}, open(cache, "w"))
    words = words_with_times(text, al)
    total = al["character_end_times_seconds"][-1] + 0.6

    # each card shows from its line's first word until the next card starts
    offs, pos = [], 0
    for l in lines:
        offs.append(pos)
        pos += len(l["text"]) + 1
    first_word_time = lambda off: next(s for _, s, _, j in words if j >= off)
    card_starts = [(first_word_time(o), l["card"]) for o, l in zip(offs, lines) if l.get("card")]
    cards = [(s, card_starts[i + 1][0] if i + 1 < len(card_starts) else total, c)
             for i, (s, c) in enumerate(card_starts)]

    open(work + ".mp3", "wb").write(audio)
    open(work + ".ass", "w").write(build_ass(words, cards, total))

    c1, c2 = story["colors"]
    bg = f"gradients=s={W}x{H}:c0={c1}:c1={c2}:x0=0:y0=0:x1={W}:y1={H}:speed=0.02:d={total:.2f}:r=30"
    fx = f"vignette=PI/4,ass={work}.ass"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", bg,
                    "-i", work + ".mp3", "-filter_complex", f"[0:v]{fx}[v]", "-map", "[v]", "-map", "1:a",
                    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "23", "-preset", "veryfast", "-c:a", "aac", "-b:a", "192k",
                    "-shortest", out_path], check=True)
    print(f"{out_path}  ({total:.1f}s)")


if __name__ == "__main__":
    main(*sys.argv[1:3])
