# Yunus & the Whale: 60s Short

Vertical 1080×1920 motion-graphics Short, built with Remotion. The pacing is modelled on Qabas Anime's
"The Sacrifice of Prophet Ibrahim": a cold open on the climax, rhetorical questions, a cut roughly every 4–5 s,
a slow push-in on every shot, and a closing "what is your ___?" challenge. Prophets are shown only as faceless glowing silhouettes.

## Narration script (read at about 150 words per minute, pause at each "…")

1. He was swallowed alive… and still, he prayed.
2. How does a prophet end up inside a whale? And why do we still repeat his words?
3. Yunus was sent to the city of Nineveh. For years, they refused to believe.
4. So he left them in anger, before Allah gave him permission.
5. He boarded a ship. Then the storm hit.
6. To lighten the ship, they cast lots. Three times, the lot fell on Yunus.
7. He was thrown into the sea, and a giant whale swallowed him whole.
8. Darkness of the night. Darkness of the sea. Darkness of the whale.
9. And from there, he called out: *Lā ilāha illā anta, subḥānaka, innī kuntu mina ẓ-ẓālimīn.* (slow)
10. Allah answered him. The whale cast him onto the shore, alive.
11. So what is your whale? The debt, the illness, the darkness you can't escape?
12. Say his words. The One who saved Yunus is the One who hears you.

## Adding the voice

```bash
python3 sync_voice.py path/to/voice.mp3
npx remotion render YunusShort out/yunus-short.mp4
```

`sync_voice.py` transcribes the voice with Groq Whisper and moves every scene cut and caption onto the real words.

## Commands

- Preview: `npx remotion studio`
- Render: `npx remotion render YunusShort out/yunus-short.mp4`

All sounds are synthesized with ffmpeg (`public/sfx/`), except `whoosh.wav` and `whip.wav`, which come from remotion.media.
