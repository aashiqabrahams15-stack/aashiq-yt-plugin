"""Make a cartoon sports-story Short: ElevenLabs voiceover + animated cartoon scenes + word-synced captions.

Usage:
  python3 shorts/make_short.py shorts/stories/remontada.json out/remontada.mp4
  python3 shorts/make_short.py shorts/stories/remontada.json out/remontada.mp4 --stills 1,10,30   # preview frames only
Story JSON: voice_id, kits, roster, scenes[] (each scene = one narration line; see stories/remontada.json).
"""
import base64, json, os, subprocess, sys, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))


def fake_tts(text, wps=3.2):
    """shortcut: silent audio + evenly spaced word timing, for previewing visuals without spending ElevenLabs quota."""
    starts, t = [], 0.3
    for i, ch in enumerate(text):
        starts.append(t)
        t += (1 / wps) / 6 + (0.25 if ch in ".!?" and text[i + 1:i + 2] == " " else 0)
    audio = subprocess.run(["ffmpeg", "-loglevel", "error", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", f"{t + 1:.2f}",
                            "-f", "mp3", "-"], check=True, capture_output=True).stdout
    return audio, {"characters": list(text), "character_start_times_seconds": starts,
                   "character_end_times_seconds": starts[1:] + [t]}


def tts(text, voice_id, speed, stab=0.4, style=0.4):
    if os.environ.get("FAKE_TTS"):
        return fake_tts(text)
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}/with-timestamps",
        data=json.dumps({"text": text, "model_id": "eleven_multilingual_v2",
                         "voice_settings": {"stability": stab, "similarity_boost": 0.8, "style": style, "speed": speed}}).encode(),
        headers={"Content-Type": "application/json", "xi-api-key": os.environ.get("ELEVEN_API_KEY", "proxy")})
    r = json.load(urllib.request.urlopen(req, timeout=180))
    return base64.b64decode(r["audio_base64"]), r["alignment"]


def words_with_times(text, al):
    """(word, start, end, char_offset) for each word, from ElevenLabs character alignment."""
    starts, ends = al["character_start_times_seconds"], al["character_end_times_seconds"]
    assert "".join(al["characters"]) == text, "alignment does not match text"
    out, i = [], 0
    for w in text.split(" "):
        j = text.index(w, i)
        if w.strip():
            out.append((w, starts[j], ends[j + len(w) - 1], j))
        i = j + len(w)
    return out


def caption_chunks(words, total):
    chunks, cur = [], []
    for wd in words:  # max 2 words per chunk (a camera cut each), never across a sentence end
        cur.append(wd)
        if len(cur) == 2 or wd[0][-1] in ".!?":
            chunks.append(cur)
            cur = []
    chunks += [cur] if cur else []
    return [{"text": " ".join(w[0] for w in c).lower().replace("...", ""),
             "start": c[0][1], "words": [w[1] for w in c],
             "end": min(chunks[k + 1][0][1] if k + 1 < len(chunks) else total, c[-1][2] + 0.5)}
            for k, c in enumerate(chunks)]


def main(story_path, out_path, stills=None):
    story = json.load(open(story_path))
    scenes = story["scenes"]
    text = " ".join(s["text"] for s in scenes)

    work = os.path.splitext(out_path)[0]
    os.makedirs(os.path.dirname(out_path) or ".", exist_ok=True)
    speed = story.get("speed", 1.15)  # reference narrates ~3 words/s
    cache = work + ".tts.json"  # reuse paid TTS when only visuals change
    if os.path.exists(cache) and json.load(open(cache))["key"] == [text, story["voice_id"], speed, story.get("style", 0.4)]:
        c = json.load(open(cache)); audio, al = base64.b64decode(c["audio"]), c["al"]
    else:
        audio, al = tts(text, story["voice_id"], speed, story.get("stability", 0.4), story.get("style", 0.4))
        if not os.environ.get("FAKE_TTS"):
            json.dump({"key": [text, story["voice_id"], speed, story.get("style", 0.4)], "audio": base64.b64encode(audio).decode(), "al": al}, open(cache, "w"))
    open(work + ".mp3", "wb").write(audio)

    words = words_with_times(text, al)
    total = al["character_end_times_seconds"][-1] + 0.8
    pos, starts = 0, []
    for s in scenes:
        wds = [w for w in words if pos <= w[3] < pos + len(s["text"])]
        starts.append(0 if not starts else wds[0][1])
        for k in [k for k in s if k.endswith("_on")]:  # e.g. card_on: the card pops when that word is spoken
            s[k[:-3] + "_at"] = next(w[1] for w in wds if w[0].strip(".,!?").lower() == s[k].lower())
        pos += len(s["text"]) + 1
    for i, s in enumerate(scenes):
        s["start"], s["end"] = starts[i], starts[i + 1] if i + 1 < len(scenes) else total

    tl = {"total": total, "kits": story["kits"], "roster": story["roster"], "scenes": scenes,
          "chunks": caption_chunks(words, total)}
    json.dump(tl, open(work + ".timeline.json", "w"), indent=1)
    cmd = ["node", os.path.join(HERE, "render.js"), work + ".timeline.json", work + ".mp3", out_path]
    subprocess.run(cmd + ([stills] if stills else []), check=True)
    print(f"{out_path}  ({total:.1f}s)" if not stills else f"stills written next to {out_path}")


if __name__ == "__main__":
    a = sys.argv[1:]
    main(a[0], a[1], a[3] if len(a) > 3 and a[2] == "--stills" else None)
