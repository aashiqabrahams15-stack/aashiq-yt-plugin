# Channel Guide — Islamic History Stories

Decisions made so far. Read this first in every new session.

## Niche
Stories of the Sahaba and Islamic history, faceless, with AI-generated art.
Reference style: TikTok @ilmneststudios (study the formula, never copy their look).

## Character rules (fixed)
- The Prophet ﷺ is never shown, not even as light. Use scenery, distant crowds or narration only. (Confirm with a scholar.)
- Sahaba always have covered faces, including scenes before they accepted Islam (e.g. Khalid ibn al-Walid at Uhud).
- Non-Muslims are shown normally. No dark or shadowed faces.
- Our own face-covering style and colours, not the reference channel's glowing eyes.

## Narrator voice (fixed)
- Engine: Kokoro (Apache-2.0, commercial use OK), via Voicebox on Aashiq's PC or kokoro-onnx here.
- Voice: `am_michael`, speed 1.15 (chosen 8 Dec 2026 after Thumamah felt slow). Pauses 0.15 s between lines, 0.45 s after the hook and key moment. Names need IPA fixes (see the Thumamah build).
- Pictures: made in the free Gemini app from the prompt file, Claude checks each one. Sahabi always from behind or faces covered.
- Build: `python3 -I scripts/render.py <scenes folder> out.mp4` (8 Mbps, YouTube's 1080p upload rate).
- Feel: deep, soft, calm, peaceful.
- Never use OmniVoice (non-commercial). Never clone another creator's voice.

## Video structure (from reference breakdown)
1. Hook (0–4s): why this person matters
2. Title card: name + "Part N"
3. Setup: build tension
4. Climax
5. Key moment: an authentic quote or hadith
6. Cliffhanger teasing the next part

Length 45–60 s, script 10–12 lines (~120 words). New shot every 2–3 s (two zooms per picture, so 10–12 Gemini pictures). Short captions, 2–4 words, bottom centre.

## Accuracy (strict)
- Only stories from Sahih al-Bukhari and/or Sahih Muslim for now. Other narrations only after checking they are graded sahih.
- Every script lists its source (collection + hadith number) in the video description.
- No invented dialogue or details. If the hadith doesn't say it, we don't say it. Scenery and mood are fine.
- Aashiq reviews every script before production. Anything uncertain goes to a scholar.

## Approved story list (Bukhari / Muslim)
1. Ka'b ibn Malik (3 parts, Quran 9:118)
2. Anas ibn al-Nadr at Uhud (Quran 33:23)
3. Thumamah ibn Uthal
4. Mus'ab ibn Umayr
5. Abu Dharr at the Kaaba
6. Abu Bakr in the cave of Thawr (Quran 9:40)
7. Umm Sulaym's patience
8. Abu Talha's garden (Quran 3:92)
9. The Ansari who fed his guest in the dark (Quran 59:9)
10. Julaybib (Muslim)

## Open items
- Done: #3 Thumamah (95 s, posted as-is; check retention after 48 h).
- Next story: Aashiq chooses from the approved list.
