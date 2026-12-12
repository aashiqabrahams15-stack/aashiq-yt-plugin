# True Quirks video factory: rules for every session

The cloud computer is wiped between sessions. On 11 Dec 2026 a whole project was lost because it lived only on disk.
1. All work lives in this repo under `truequirks/`. Never build anything only in /tmp, the scratchpad or another folder.
2. After every finished step (script, set, shot pass, render, post kit), run `./save.sh "what changed"`.
   It commits and pushes. Do not end a turn with unpushed work.
3. Finished videos (mp4/png, too big for git) go to the user's Google Drive AND are sent in chat; git keeps only the code, scripts and post kits.
4. Read `truequirks/rules/CHANNEL_RULES.md` and `truequirks/rules/voice.md` before writing any script.
5. The owner is a beginner in South Africa: simple English, click-by-click steps, never invent facts, halal content.
6. NO VIDEO IS SENT OR POSTED until every item in `truequirks/rules/PREFLIGHT_CHECKLIST.md` is ticked ✅ in
   `truequirks/videos/<name>/CHECKLIST.md` (hook, voice speed and pauses, bright colours, a new picture every second,
   0 glitches, coin, Quirk, badge, sound level, thumbnail, post kit). Show the owner the ticked list with the video.
