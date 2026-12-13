# HANDOFF: read this first in any new session (updated 13 Dec 2026)
The owner (True Quirks, faceless YouTube Shorts, beginner, South Africa) worked with Claude for weeks. A new session does NOT see
that chat. Everything it needs is in this repo:
- CLAUDE.md: hard rules (save after every step, checklist before posting, save-usage rules)
- truequirks/rules/CHANNEL_RULES.md: ALL lessons (start at "WHAT MAKES OUR VIDEOS BOOM")
- truequirks/rules/PREFLIGHT_CHECKLIST.md: 27 checks every video must pass
- truequirks/rules/voice.md: voice style
- truequirks/scripts/WEEK_14-18_DEC_SCRIPTS.md: this week's 5 approved scripts (with visual hook, CTA, end frame)
- truequirks/posts/: post kits (title, description, tags, pinned comment)

## Results so far (views)
FIFA "EA lost the name" 26k (only 1 subscriber) | Creeper 22k | Mario mustache 13.8k | Roblox oof 8k in 2 h |
GTA 6 GOTY 4.5k | Sonic 1.2k | Mario Kart blue shell 1.2k (both flops used the slow free voice).

## Owner's hard preferences (learned the hard way)
- Voice: ElevenLabs Liam (voice TX3LPaxmHKxFdv7VOQHJ, eleven_multilingual_v2), sped to Creeper pace 3.8 words/s, pauses <= 0.6 s.
- Music: free chiptune (engine/music.py, MUSIC=chiptune). NO whoosh/swoosh sounds ever.
- Wow visual hook in the first second; a new picture every second; bright colours; lots of props and background motion.
- Seamless loop: last line flows into line 1 AND the end frame = frame 1 (like FIFA).
- Mascot Quirk = raccoon with yellow TQ cap. Hidden TQ coin, "MYTH #N / 100" badge, spot-the-mistake, CTA at ~60%.
- Only proven facts with sources; never invent. Halal, kid-safe.
- Post at 16:30 SAST, one video a day. Never judge a video before 3 days.
- Owner wants "top 0.1%" graphics; plans to try Blender on their PC (GTX 1650, EEVEE). Build ONE test scene first.
- Never upload/publish/reply to comments without the owner's explicit approval of that exact thing.

## Where we stopped (13 Dec 2026, evening)
- Roblox oof (#11) live since 13 Dec 16:30.
- Week 14-18 Dec: scripts approved. Liam voices recorded for Mon Ghast (videos/ghast), Tue Roblox-school (videos/roblox2),
  Thu Ultimate Team (videos/ut), Wed Herobrine (videos/herobrine), Fri Cave Game (videos/cavegame): ALL 5 DONE, also sent to the owner in chat.
  liam_raw.mp3 files are NOT in git (too big): if missing, re-download from ElevenLabs history or regenerate.
- Voice timing: python3 truequirks/engine/make_voice.py <name>  (needs videos/<name>/script.txt + liam_raw.mp3).
- Engine: truequirks/engine/app (Remotion + three.js). Roblox.tsx is the best example of a finished video. Ink now has `glow`.
- Blender test scene (Ghast hook, 1 s, EEVEE, 1080x1920): truequirks/blender/ghast_test.py + run_ghast_test.bat.
  Written 13 Dec but NOT yet rendered (Blender not installed on the owner's PC yet). Renders go to videos/ghast/blender_test/ (not in git).
- Next: build Mon Ghast video (Nether, Ghast, composer's room, cat, ocelot), run the checklist, send to owner.
- Voice speed per video (checked 13 Dec with whisper, target 3.85 words/s like Creeper): run make_voice.py with
  ghast 1.24, roblox2 1.36, herobrine 1.29, ut 1.28, cavegame 1.16 (NOT the default 1.35: these takes are already fast).
- Pronunciation watch: "DynaBlocks" may sound like "Dino-blocks" (Tue); owner to listen and say if it needs a re-take.
