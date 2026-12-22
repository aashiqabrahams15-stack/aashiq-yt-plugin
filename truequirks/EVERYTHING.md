# EVERYTHING (read this first in a NEW session; written 22 Dec 2026 from the owner's long chat)
A new session does not see the old chat. This file + CLAUDE.md + rules/*.md is the whole memory. Do not skip it.
Full record of every message the owner typed: truequirks/OWNER_MESSAGES.md (grep it when unsure what he wanted).

## 1. The owner and the goal
- Owner: beginner, South Africa, runs faceless YouTube Shorts channel TRUE QUIRKS (@truequirks), "What if" gaming myths. Simple English, click-by-click steps, short answers.
- Goal: monetization before end of 2026 and a 100k-view video. Gets very angry when quality drops, when something is lost, or when views are low. Wants honesty, no slop, no invented facts, halal/kid-safe.
- His PC: Windows, GTX 1650, C: drive FULL (use E: only). Repo on PC: E:\TrueQuirks\aashiq-yt-plugin. Blender installed, Claude in Chrome connected 22 Dec (Control Chrome is Mac-only, not needed).
- Weekly Claude limit runs out fast (was 94% on 18 Dec). Long chats cost a lot: one video per session, short answers, never switch models mid-session.
- On 11 Dec a whole project was lost (only lived on a wiped cloud disk). RULE: everything in this repo, ./save.sh after every step.

## 2. Results (views, subs, stayed-to-watch) - what actually worked
| Video | Views | Notes |
|---|---|---|
| FIFA "EA lost the name" (#10) | 26k+ (most viewed) | 1.1k on day 1, took off days later. Only 1 subscriber: business-facts middle, no stakes |
| Roblox oof (#11) | 27k in first 24 h | stayed 80.2%, avg viewed 99.4%, 27 subs. Famous sound + "wasn't Roblox's" twist |
| Creeper pig (#?) | 22k | 28 subs, avg viewed 99.5% |
| Mario mustache | 13.8k | 18 subs, avg viewed 113.9% (people rewatch: loop works) |
| GTA 6 | 4k | weaker |
| Ghast (#12, 13 Dec, built on PC) | ~1k | stayed 63.2%; side mob, not famous |
| Roblox school (#13) | under 4k early | scheduled 15 Dec |
| Herobrine (#14) | under 4k early | 16 Dec; viewer commented "not true, I saw him in a game" |
| Ultimate Team (#15) | under 4k early | 17 Dec; real player + club NAMES on cards, no badges |
| Sonic, Mario Kart | ~1.2k each | slow free voice, weak topic |
Lesson: judge after 3 days, not 3 hours (FIFA proved it). But hooks must also be strong in the first second.

## 3. The formula that worked (copy it)
- Hook: "What if <FAMOUS game/character/sound> ...?" 12 words or fewer, then a SNAPBACK in line 2 ("And ...").
- Famous = every gamer knows it (Creeper, Mario, Roblox oof, FIFA). Hidden SECRET or MISTAKE about it, not a business/naming story, not a side mob. (BIG NAME GATE in the checklist.)
- Stakes by ~6 s ("you", "sound familiar?"), a new surprise every line, tension up/down, one mini loop (coin / spot-the-mistake), twist ("But here's the twist."), ending "So be honest, <question>?" that loops word-for-word into line 1 AND the end frame equals frame 1 (like FIFA).
- Story Ladder (rules/CHANNEL_RULES.md): reporter -> magician (lean/snap hooks) -> fortune teller (stakes) -> architect (arcs + loops) -> maestro (own look).
- Visual: wow in frame 1, a new picture every ~1 s, bright colours, 8-10 props, big readable text (36% watch on TV), Quirk the raccoon (yellow TQ cap) reacts at snapback + ending, hidden gold TQ coin, badge "MYTH #N / 100 - FOLLOW FOR #N+1", CTA "COMMENT: ..." at ~60%.
- Sound: ElevenLabs Liam (voice TX3LPaxmHKxFdv7VOQHJ, eleven_multilingual_v2) at Creeper pace ~3.8 words/s, pauses <= 0.6 s; free chiptune music; NEVER whoosh/swoosh sounds; -14 LUFS.
- Post 16:30 SAST, one a day. Pinned comment: coin + vote + Gold Quirker line. Reply to every comment within the hour (owner approves the text first).

## 4. The FIFA hit script (26k views; copy its shape)
What if EA lost the name FIFA over a billion dollars?
You see, for thirty years, you didn't play football. You played FIFA.
And EA paid about one hundred and fifty million dollars a year, for four letters.
Then FIFA wanted more. A billion dollars, every four years.
For the same four letters.
EA looked at the bill, and said no.
So in twenty twenty-three, FIFA became EA Sports FC.
But here's the twist. The players stayed. The clubs stayed. Ultimate Team stayed.
The only thing EA lost, was four letters.
So be honest, do you still call it FIFA?
Roblox oof hit: see scripts/roblox_oof_and_gta_bug_SCRIPTS.md (section A). Creeper script was lost (only post kit posts/creeper_POST_partial.md).

## 5. Mistakes we made (do not repeat)
- Wrong topics: Ghast (side mob), Cave Game (well-known naming story), Sonic/Mario Kart (old/weak + slow voice). Always run the Big Name Gate.
- Last frame did not match first frame (Ut pack kept spinning, Herobrine fog/fire differed): fixed in code 18 Dec (animation time runs back to 0 in the last 25 frames). Always compare frame 0 and the last frame.
- Camera inside a character, empty shots, text over faces, cut-off ending: always look at the every-10th-frame sheet.
- Render jobs die after 2 h in the cloud: render in chunks of ~120 frames, nohup, one at a time.
- vidIQ free plan: 3 YouTube uploads a day, 0 credits until 27 Dec (cannot read comments or stats). YouTube blocks the cloud computer (no downloads/transcripts).

## 6. Rules files (all in this repo)
- CLAUDE.md (hard rules), rules/CHANNEL_RULES.md (all lessons, stats reviews, test rule, story ladder, drop-off review), rules/PREFLIGHT_CHECKLIST.md (28+ items, no video posted until every item is ticked in videos/<name>/CHECKLIST.md), rules/voice.md, rules/DROPOFF_LOG.md, rules/youtube-shorts-scaling-brief.md + SCALING_REVIEW.md.
- Test rule: the scaling-brief add-ons (friend test, double payoff, timing, stats targets) are a test; judge Herobrine + Ultimate Team after 3 days; if under ~5k views AND stayed-to-watch under 70%, switch the add-ons off.

## 7. Status on 22 Dec 2026
- Posted/scheduled: Ghast, Roblox school, Herobrine, Ultimate Team (all live by 17 Dec). Friday 18 Dec video was never made (planned "What if the Creeper's only fear is a cat?", true: creepers flee from cats/ocelots within ~6 blocks, phantoms too).
- Pinned comments must be pinned by the owner by hand (no tool can pin). Texts are in posts/*_POST.md.
- Related-video link on the FIFA Short -> Ultimate Team: owner to do in Studio.

## 8. Next jobs in order
1. DROP-OFF REVIEW of Herobrine + Ultimate Team + Ghast + Roblox school (Studio -> Analytics -> Engagement: stayed to watch + retention graph, find the second people leave, log it in rules/DROPOFF_LOG.md). Owner sends screenshots, or a PC session with Claude in Chrome reads Studio (READ ONLY).
2. From the log, write the next script with the formula above; get the owner's OK before building.
3. Build with the engine (engine/app, Remotion + three.js; videos/ut and videos/herobrine are the newest examples), run qa.py, the checklist, thumbnail, post kit; send to owner; only schedule after "approve".
4. Ideas: game-mechanic secrets are the biggest outlier type in the niche ("only one ghost in Pac-Man is really chasing you", 27M views). Stay in Minecraft/Roblox/Mario/football.
