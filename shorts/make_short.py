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


def edge_tts(text, voice, speed, say=None, pitch="+0Hz", volume="+0%"):
    """Free Microsoft neural voice (voice_id "edge:<name>"); word boundaries -> per-character alignment.
    say: {"Barça": "Barsa"} phonetic respellings spoken instead (one word for one word), captions keep the real spelling."""
    if say or any(x in text for x in ("...", ". ", "! ", "? ")):
        import re
        spoken = re.sub("|".join(r"(?<!\w)" + re.escape(k) + r"(?!\w)" for k in say), lambda m: say[m.group(0)], text) if say else text
        spoken = spoken.replace("...", ",").replace(". ", ", ").replace("! ", ", ").replace("? ", ", ")  # reference narrator never stops between beats
        assert len(spoken.split(" ")) == len(text.split(" ")), "respellings must not add spaces"
        audio, al = edge_tts(spoken, voice, speed, None, pitch, volume)
        st, en, out_s, out_e = al["character_start_times_seconds"], al["character_end_times_seconds"], [], []
        for dw, sw, j in zip(text.split(" "), spoken.split(" "), [m.start() for m in re.finditer(r"[^ ]+", spoken)]):
            a, b = st[j], en[j + len(sw) - 1]  # spoken word's span, spread over the displayed word
            out_s += [a + (b - a) * k / len(dw) for k in range(len(dw))] + [b]
            out_e += [a + (b - a) * (k + 1) / len(dw) for k in range(len(dw))] + [b]
        return audio, {"characters": list(text), "character_start_times_seconds": out_s[:len(text)], "character_end_times_seconds": out_e[:len(text)]}
    import asyncio, ssl, edge_tts as E, edge_tts.communicate as C
    if os.path.exists("/root/.ccr/ca-bundle.crt"):  # cloud sandbox proxy re-signs TLS
        C.SSL_CTX = ssl.create_default_context(cafile="/root/.ccr/ca-bundle.crt")
    audio, bounds = bytearray(), []
    async def go():
        async for m in E.Communicate(text, voice, rate=f"{round((speed - 1) * 100):+d}%", pitch=pitch, volume=volume, boundary="WordBoundary").stream():
            if m["type"] == "audio": audio.extend(m["data"])
            elif m["type"] == "WordBoundary": bounds.append((m["text"], m["offset"] / 1e7, (m["offset"] + m["duration"]) / 1e7))
    asyncio.run(go())
    starts, ends, i, last = [None] * len(text), [None] * len(text), 0, 0.0
    for w, a, b in bounds:  # place each spoken word in the text, spread its time over its letters
        j = text.find(w, i)
        if j < 0: continue
        for k in range(len(w)): starts[j + k], ends[j + k] = a + (b - a) * k / len(w), a + (b - a) * (k + 1) / len(w)
        i = j + len(w)
    for k in range(len(text)):  # spaces/punctuation inherit the previous letter's time
        if starts[k] is None: starts[k] = ends[k] = last
        last = ends[k]
    return bytes(audio), {"characters": list(text), "character_start_times_seconds": starts, "character_end_times_seconds": ends}


# mood -> (speed multiplier, pitch, volume): free voices can't act, so vary delivery line by line
HYPE = (1.0, "+10Hz", "+15%")  # high and loud on every line: mixing moods sounded like two different narrators
MOODS = {m: HYPE for m in ("hype", "shock", "story", "build", "mystery")}


def edge_scenes(scenes, voice, speed, say, gap=0.04):
    """One edge clip per scene in its mood, dead air trimmed to `gap`, stitched into one track + one alignment."""
    pcm, chars, st, en = b"", [], [], []
    for i, sc in enumerate(scenes):
        m, pitch, vol = MOODS[sc.get("mood", "story")]
        a, al = edge_tts(sc["text"], voice, speed * m, say, pitch, vol)
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", "-", "-f", "s16le", "-ac", "1", "-ar", "24000", "-"], input=a, capture_output=True, check=True).stdout
        a0 = max(al["character_start_times_seconds"][0] - 0.03, 0); a1 = min(al["character_end_times_seconds"][-1] + gap, len(raw) / 48000)
        off = len(pcm) / 48000 - a0
        if i: chars.append(" "); st.append(len(pcm) / 48000); en.append(len(pcm) / 48000)
        chars += al["characters"]; st += [x + off for x in al["character_start_times_seconds"]]; en += [x + off for x in al["character_end_times_seconds"]]
        pcm += raw[int(a0 * 24000) * 2:int(a1 * 24000) * 2]
    audio = subprocess.run(["ffmpeg", "-v", "error", "-f", "s16le", "-ac", "1", "-ar", "24000", "-i", "-", "-f", "mp3", "-b:a", "128k", "-"], input=pcm, capture_output=True, check=True).stdout
    return audio, {"characters": chars, "character_start_times_seconds": st, "character_end_times_seconds": en}


def tts(text, voice_id, speed, stab=0.4, style=0.4, say=None):
    if os.environ.get("FAKE_TTS"):
        return fake_tts(text)
    if voice_id.startswith("edge:"):
        return edge_tts(text, voice_id[5:], speed, say)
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


def sfx_events(tl):
    """(time, sound, volume) for every cut, pop-in and hit, so the edit is never silent between words."""
    ev = []
    if tl.get("subscribe"): ev += [(tl["subscribe"][0], "pop", 0.8), (tl["subscribe"][0] + 0.9, "ding", 0.9)]  # button pops, click dings
    for i, s in enumerate(tl["scenes"]):
        st = s["start"]
        if i and i % 2 == 0: ev.append((st, "whoosh", 0.5))  # every other scene change only; more gets annoying
        for n, o, v in s.get("sounds", []): ev.append((st + o, n, v))  # story-placed sounds, e.g. ["heartbeat", 0, 0.9]
        if s.get("stamp"): ev.append((s.get("stamp_at", st + 0.4), "stamp", 0.9))
        if s.get("big"): ev.append((s.get("big_at", st), "boom", 0.55))
        if s.get("bubble"): ev.append((s.get("bubble_at", st + 0.3), "pop", 0.9))
        if s.get("photo"): ev.append((st + 0.1, "ding", 0.8))
        if s.get("tub"): ev.append((st, "splash", 0.35))
        if s.get("bg") == "stadium": ev.append((st, "crowd_bed", 0.12))
        if s.get("score") and (i == 0 or s["score"] != tl["scenes"][i - 1].get("score")): ev.append((st + 0.3, "ding", 0.6))
        if "card_at" in s: ev += [(s["card_at"], "boom", 0.8), (s["card_at"], "crowd", 0.35 if s.get("bg") == "stadium" else 0.3)]
        elif s.get("confetti"): ev.append((st + 0.1, "airhorn", 0.45))
        if "flash_at" in s and s.get("flash_at") != s.get("card_at"): ev.append((s["flash_at"], "shutter" if s.get("bg") == "room" else "boom", 1.0))
        at = s.get("ball", {}).get("at")
        if at is not None:  # "c-0.8" means 0.8s before the card, as in renderer.html
            ev.append((s.get("card_at", st) + float(at[1:] or 0) if isinstance(at, str) else st + at, "whoosh", 1.0))
        ev += [(pr.get("at", st + 0.2), "pop", 0.6) for pr in s.get("props", []) if pr.get("at", st) >= st]  # props already up at frame 0 make no sound
    return ev


def mix_sfx(tl, voice, sfx_dir, work):
    if not os.path.isdir(sfx_dir): return voice  # shortcut: no sfx folder -> voice only
    files = {n: os.path.join(sfx_dir, f) for f in os.listdir(sfx_dir) for n in [os.path.splitext(f)[0]]}
    files["crowd_bed"] = files.get("crowd")
    gain = float(tl.get("sfx", 1))  # story "sfx": false = off, 0.35 = softer
    ev = [(t, n, v * gain) for t, n, v in sfx_events(tl) if files.get(n) and t >= 0] if gain else []  # t < 0: already on screen at frame 0, no sound
    ins, fx = ["-i", voice], []
    for k, (t, n, v) in enumerate(ev):
        ins += ["-i", files[n]]
        trim = {"shutter": "atrim=0:0.6,", "crowd": "atrim=0:4,afade=t=out:st=2.5:d=1.5,", "crowd_bed": "atrim=8:20,afade=t=in:d=0.5,afade=t=out:st=10:d=2,", "heartbeat": "atrim=0:3.5,afade=t=out:st=2.5:d=1,", "monitor": "atrim=0:3,afade=t=out:st=2:d=1,"}.get(n, "")
        fx.append(f"[{k+1}]{trim}volume={v},adelay={int(t*1000)}:all=1[e{k}]")
    def when(x):  # "s8" scene 8 start, "c9-4" 4s before scene 9's card, "end"
        if x == "end": return tl["total"]
        import re; k, i, o = re.match(r"([sc])(\d+)([+-][\d.]+)?", x).groups(); sc = tl["scenes"][int(i)]
        return (sc["start"] if k == "s" else sc["card_at"]) + float(o or 0)
    for m in tl.get("music", []):
        a, b, f = when(m["from"]), when(m["to"]), os.path.join(sfx_dir, "..", "music", m["f"] + ".mp3")
        if not os.path.exists(f): continue
        ins += (["-stream_loop", "-1"] if m.get("loop") else []) + ["-i", f]
        k = len(ev); ev.append(None); ss = float(m.get("ss", 0))  # ss: start inside the track (skip a quiet intro)
        # tracks are mastered at very different levels: level each to -20 LUFS so "vol" means the same for every track
        fx.append(f"[{k+1}]atrim={ss}:{ss + b - a:.2f},asetpts=PTS-STARTPTS,loudnorm=I=-20:TP=-2,afade=t=in:d=0.3,afade=t=out:st={max(b - a - 0.6, 0):.2f}:d=0.6,volume={m.get('vol', 1)},adelay={int(a*1000)}:all=1[m{k}]")
    mus = [f"[m{k}]" for k, e in enumerate(ev) if e is None]
    sfx = [f"[e{k}]" for k, e in enumerate(ev) if e is not None]
    fx.insert(0, "[0]apad=pad_dur=3,loudnorm=I=-14:TP=-1.5:LRA=11,asplit=2[v][vk]")  # pad: loudnorm holds back its last ~3s, amix dropped it
    bed = mus + sfx
    if bed:  # music AND sound effects duck under the voice (never louder than the narrator), swell back between lines
        fx.append("".join(bed) + f"amix=inputs={len(bed)}:normalize=0:duration=longest,aformat=channel_layouts=stereo[ball]")
        fx.append("[ball][vk]sidechaincompress=threshold=0.03:ratio=8:attack=5:release=250[bduck]")
        fx.append("[v][bduck]amix=inputs=2:normalize=0:duration=longest,alimiter=limit=0.95[out]")
    else: fx.append("[vk]anullsink"); fx.append("[v]alimiter=limit=0.95[out]")
    out = work + ".mix.m4a"
    subprocess.run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", ";".join(fx), "-map", "[out]", "-c:a", "aac", "-b:a", "192k", out], check=True)
    return out


def main(story_path, out_path, stills=None):
    story = json.load(open(story_path))
    scenes = story["scenes"]
    text = " ".join(s["text"] for s in scenes)

    work = os.path.splitext(out_path)[0]
    os.makedirs(os.path.dirname(out_path) or ".", exist_ok=True)
    speed = story.get("speed", 1.15)  # reference narrates ~3 words/s
    cache = work + ".tts.json"  # reuse paid TTS when only visuals change
    if os.path.exists(cache) and json.load(open(cache))["key"] == [text, story["voice_id"], speed, story.get("style", 0.4), story.get("say"), [sc.get("mood") for sc in scenes]]:
        c = json.load(open(cache)); audio, al = base64.b64decode(c["audio"]), c["al"]
    else:
        if story["voice_id"].startswith("edge:") and not os.environ.get("FAKE_TTS"):
            audio, al = edge_scenes(scenes, story["voice_id"][5:], speed, story.get("say"))
        else:
            audio, al = tts(text, story["voice_id"], speed, story.get("stability", 0.4), story.get("style", 0.4), story.get("say"))
        if not os.environ.get("FAKE_TTS"):
            json.dump({"key": [text, story["voice_id"], speed, story.get("style", 0.4), story.get("say"), [sc.get("mood") for sc in scenes]], "audio": base64.b64encode(audio).decode(), "al": al}, open(cache, "w"))
    open(work + ".mp3", "wb").write(audio)

    words = words_with_times(text, al)
    total = al["character_end_times_seconds"][-1] + 0.8
    pos, starts = 0, []
    for s in scenes:
        wds = [w for w in words if pos <= w[3] < pos + len(s["text"])]
        starts.append(0 if not starts else wds[0][1])
        for k in [k for k in s if k.endswith("_on")]:  # e.g. card_on: the card pops when that word is spoken
            s[k[:-3] + "_at"] = next(w[1] for w in wds if w[0].strip(".,!?").lower() == s[k].strip(".,!?").lower())
        for pr in s.get("props", []):  # props pop in on a word too
            if "on" in pr: pr["at"] = next(w[1] for w in wds if w[0].strip(".,!?").lower() == pr["on"].strip(".,!?").lower())
        pos += len(s["text"]) + 1
    for i, s in enumerate(scenes):
        s["start"], s["end"] = starts[i], starts[i + 1] if i + 1 < len(scenes) else total

    tl = {"total": total, "kits": story["kits"], "roster": story["roster"], "scenes": scenes, "music": story.get("music", []), "sfx": story.get("sfx", True),
          "chunks": caption_chunks(words, total)}
    # CTA goes ~55% in, after the story has earned it: nobody is left at the end (reference reels, Dec 2026)
    mid = max(1, round(len(scenes) * 0.55))
    a, b = story.get("subscribe", [mid, min(mid + 1, len(scenes) - 1)])
    if story.get("subscribe", True) is not False: tl["subscribe"] = [scenes[a]["start"], scenes[b]["end"]]
    json.dump(tl, open(work + ".timeline.json", "w"), indent=1)
    audio_path = mix_sfx(tl, work + ".mp3", os.path.join(os.path.dirname(out_path) or ".", "sfx"), work)
    cmd = ["node", os.path.join(HERE, "render.js"), work + ".timeline.json", audio_path, out_path]
    subprocess.run(cmd + ([stills] if stills else []), check=True)
    print(f"{out_path}  ({total:.1f}s)" if not stills else f"stills written next to {out_path}")


if __name__ == "__main__":
    a = sys.argv[1:]
    main(a[0], a[1], a[3] if len(a) > 3 and a[2] == "--stills" else None)
