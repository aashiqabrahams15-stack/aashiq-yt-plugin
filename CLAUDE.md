# True Quirks video factory: rules for every session

> New session? Read truequirks/EVERYTHING.md first (the full memory of the owner chat).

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

## Save usage (owner asked 13 Dec 2026; the weekly limit runs out fast)
7. Short answers in plain, simple English: answer first, no greeting, no recap, no filler. (Not caveman grammar: the owner is a beginner.)
   `/caveman` is installed in `.claude/skills/caveman` if the owner wants even shorter replies.
8. Keep tool output small: always pipe long commands through `tail`/`head`/`grep`, never print whole files, logs or JSON. Render stills only for frames you will look at.
9. One video per session: when a video is finished and saved, tell the owner to start a NEW session for the next one
   ("Read my aashiq-yt-plugin repo rules and make <day>'s video"). Long chats re-read everything on every message.
10. Never tell the owner to switch models mid-session: it re-reads the whole chat without cache (expensive). Small jobs = a NEW short session; long session = /compact between videos.
11. Memory = this repo (rules, scripts, checklists). No extra memory plugins needed.
12. The owner's PC: C: drive is FULL. Put everything on E: (repo in E:\TrueQuirks, renders, installs, temp files). Never ask, never use C:.
    Blender 5.3.1 portable: E:\fl studio\adlibs\blender-5.3.1-windows-x64\blender-5.3.1-windows-x64\blender.exe (run with TEMP, TMP and TQ_OUT set to E: folders).
13. MODEL: pick the model when a session STARTS (Sonnet for small jobs, Opus to build/fix videos). Never switch mid-session.
