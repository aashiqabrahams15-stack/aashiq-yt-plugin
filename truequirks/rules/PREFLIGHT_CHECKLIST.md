# Pre-flight checklist: EVERY video, ticked in writing before it can air (owner's rule, 12 Dec 2026)
Copy this into videos/<name>/CHECKLIST.md. Part A before building, Part B after the render. Any ❌ = fix it, never post it.

## A. Before building (topic, script, voice)
## 00. SCRIPT GATE (owner rule, 23 Dec 2026): no voice, no pictures, nothing is made until the script passes
Score each line 0, 1 or 2 with a one-line reason, written in the scripts file, and show the owner the score. Needs 17 of 20 (owner, 23 Dec), and no 0 anywhere. Below that: rewrite or drop it. Never round up to be nice.
1. Hook: famous name in the first 3-5 words, and you NEED the answer
2. Snap in line 2: a second surprise, not an explanation
3. Seconds 4-6: a new surprise (this is where our weak videos lost people)
4. Relate: the viewer has done, felt or argued about this ("you")
5. Feeling: it makes them laugh, gasp, feel nostalgic or pick a side
6. Every line earns the next one: remove any line that can go without loss
7. Middle twist or fake-out, tension goes up AND down
8. Payoff: the answer is held back until the end and is worth the wait
9. Comment: a question anyone can answer in 3 words
10. Demand: the EXACT story has a Short with 100k+ views (checked, not guessed)
STICKMAN FIT (owner, 23 Dec 2026), pass or drop, checked before scoring: can stickmen ACT this story? It needs (1) a person who wants something, (2) someone or something against them, (3) a big feeling on their face (shock, rage, betrayal, pride), (4) at least 8 different places or actions, (5) a famous game anyone knows. If the story is only code, numbers or history facts: drop it.
Read it aloud: Liam, 3.8 words a second, 104-116 words, 28-31 s (changed 28 Dec 2026: every video over 10k is 29-32 s), full spoken lines of 7-10 words with only 1-2 short punches, no pause over 0.6 s except one beat before the payoff, changes of tone (fast, stop, fast). End on the "So be honest, ...?" question like the hits, not a cut-off "Because...".

## 000. STAY, LOOP, BRIGHT (owner rule, 23 Dec 2026): run `python3 engine/loopcheck.py VIDEO.mp4` on every finished video. Any FAIL = not sent.
- STAY: the script is judged on "stayed to watch" (target 75%+): hook in second 0-1, new surprise at 4-6, no slow set-up.
- LOOP: the last frame is the same picture as the first (same camera, same characters, same light; only text may differ) and the last word runs into the first.
- BRIGHT: colourful in every second, no dark scenes. Night scenes use bright blue/purple and a lit subject. Proof: Herobrine was dark and only 63.5% stayed.

## 0. BIG NAME GATE (owner rule 14 Dec 2026) - a topic that fails ANY of these is NOT made
- The game AND the character/sound/item are known by almost every gamer (Creeper, Mario, Roblox oof, Ultimate Team, Pac-Man ghosts). NOT side mobs (Ghast 63% stayed), NOT old/forgotten games.
- It is a hidden SECRET or MISTAKE about that famous thing ("only X really does Y", "X was an accident"), not a business or naming story.
- Frame 1 shows that famous thing big, doing something dramatic.
- Our proof: Creeper 22k, FIFA 26k, Mario 13.8k, Roblox oof 27k (all famous). Ghast 1k, Sonic 1.2k, Mario Kart 1.2k (failed the gate).

1. Famous game everyone knows, named in the first 2-3 words
2. Topic demand: other channels' videos on it have 100k+ views (search YouTube, sort by views)
3. "Mistake / accident / hidden secret" shape (like Creeper 22k, Mario 13.8k)
4. Facts proven, sources listed; no invented facts; halal
5. Hook: starts "What if", 12 words or fewer, makes you need the answer
6. Triple hook: context (line 1) + lean + SNAPBACK in line 2
7. Every line answers the last question and opens a new one (open/close loops)
7b. Story ladder (owner rule 14 Dec 2026): has a STAKES line for the viewer by ~6 s, at least 2 lean-then-snap hooks, tension goes up and down (a release beat between peaks, never flat), and one mini loop opened and closed inside (coin / spot-the-mistake / a question answered later)
8. Comment prompt (CTA) at about 60%
9. Seamless loop (owner rule 13 Dec 2026, like FIFA): the last line runs straight into line 1, the last frame matches frame 1 (same shot, no jump), the sound ends with the video (no silence, music level the same at both ends). Check it by watching the end-to-start join after the render.
10. Length 20-30 s
11. Voice: ElevenLabs Liam, about 3.8-4 words per second, no mistakes, no pause longer than 0.6 s
12. Series line: "Gaming myth #N — follow for #N+1"
12b. (OFF since 22 Dec 2026: add-on test failed, skip) Friend test: say "Did you know that...?" - a friend would ask "how?" (owner rule 14 Dec, scaling brief)
12c. (OFF since 22 Dec 2026: add-on test failed, skip) Timing: check for a holiday, game update or launch the topic can ride (only if the story is true)

## B. After the render (picture, sound, engagement)
13. 1080x1920, 30 frames per second
14. WOW visual hook: the famous character big and clear in frame 1, and something dramatic happens within the first 1 s (smash, explosion, transformation, fall) — never a calm opening; WHAT IF text on screen from 0.1 s
15. A new picture about every second (cuts + moving camera), camera never stops
16. Bright colours, the classic True Quirks look (ink lines, bean characters, boxed labels, 2-word captions)
17. 8-10+ props in view, something moving in the background
18. Labels with a joke line on each beat; captions match the voice
19. Quirk the raccoon reacts at the snapback and at the ending
20. Series badge "MYTH #N / 100 · FOLLOW FOR #N+1" in the last 2 s
21. Hidden TQ coin (1-2 s, easy to miss)
22. THREE spelling mistakes on signs inside the scenes (never in hook, captions, title or a fact)
23. Original music + sound effects, -14 LUFS, voice clear over music; NO whoosh/swoosh sounds at all (owner rule)
24. Glitch check (qa.py): 0 black/white frames, 0 jumps, 0 frozen, sound and picture same length
25. Every-10th-frame sheet looked at by eye: no cut-off text, no text over faces
26. Thumbnail: big face/object + 3-4 words, readable small
27. Post kit: title, description with sources, tags, pinned comment (coin + vote + Gold Quirker), post time 16:30
28. (OFF since 22 Dec 2026: add-on test failed, skip) Double payoff: a surprise picture in the last 1-2 s before the loop glide (owner rule 14 Dec, scaling brief)

## LOOK BY EYE (23 Dec 2026)
The automatic checks miss things. Before sending, look at out/<name>/qa/every10.jpg and the thumbnail for: people stuck inside props, signs or people cut off at the end of a zoom, scratchy black marks where two flat things touch, comment bar on two lines.

## BACK TO THE HIT FORMULA (28 Dec 2026, owner: "fix all the stuff you're doing to my videos")
- Topic: only Roblox, Minecraft, football or Mario for the next 5 videos (#23-#27).
- Story: something the viewer HAD was taken, by a big company, over money. Then "But here's the twist".
- Frame 1: one famous thing, big, whole, bright; smashed or taken at 1 s. "Stayed to watch" is the number that follows our views most closely (hits 76-80%, weak 55-66%). A stranger must name it in half a second.
- No spelling mistakes in #23-#27 (none of the hits had them; test, owner can turn them back on).
- Never upload a second copy of a video while the first is still up.
- 4K, wide scenes, real photos, Liam, chiptune, no whoosh: stay.

## CAMERA MOVES (owner, 31 Dec 2026, from the @karaki____ reel). In every new video
- Ready-made in `engine/cam.ts`: tiltUp, follow, pan, slide, pushIn, craneUp. Sample: composition `Moves`.
- One move per shot, picked for the story: tilt up = huge thing; follow = going somewhere; pan = two people, no cut; slide = something hides him, then he is back; push in = the line that suddenly matters; crane up = the big reveal.
- At least 5 of the 6 in each video, never the same move twice in a row. Old `cam()` slow zoom only on shots under 1 second or where a sign must be read.
- Frame 1 and the last shot keep the same camera, so the loop still works. Crane up goes on the twist, not on the last shot.
- Nothing cut off at the start, middle and end of each move: check 3 stills per shot. No empty middle in a pan.
