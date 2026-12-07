# Reference Short: Brain Receipts, "Real Madrid lost to Barcelona… then their fans did THIS"

Source: user's screen recording (Drive "ScreenRecording_12-08-2026 00-03-12_1.mov", 63 MB, 30 s captured, starts at "15 minutes").
Story: 19 Nov 2005, Real Madrid 0-3 Barcelona at the Bernabéu; Madrid fans gave Ronaldinho a standing ovation
(only done once before: Maradona, 26 June 1983). 9 days later (28 Nov 2005) he won the Ballon d'Or.

## Story structure (copy this template, write our own words)
1. Hook: "Real Madrid lost to Barcelona at home…" + curiosity ("then their fans did THIS").
2. Match beats counting up by minute: "15 minutes. messi sets up the first goal. 1-0." / "58 minutes. the number 10 picks it up out wide. ramos… gone. 2-0." / "77 minutes. same wing, same defender… gone again. 3-0."
3. Twist: "and then… the thing they hadn't done in 22 years." (years flip 2004 → 1988 → 1983, "22 YEARS")
4. Build: "one madrid fan stands up. then a hundred. then thousands." (pill counter "STANDING: 1 → 100 → THE BERNABÉU")
5. Reveal: "clapping… for a barcelona player. for RONALDINHO."
6. History: "the last one they did that for? 1983. diego MARADONA."
7. Payoff: "9 days later (calendar NOV 2005 20 → 28), ronaldinho won the 2005 BALLON D'OR."
8. Callback ending: "all because real madrid… lost at home." (loops back to the hook)

## Pacing
- ~3 words/s narration, captions 1–3 words.
- New visual beat EVERY caption chunk (~1 s): cut, push-in, pan, or whip with motion blur. Never hold a shot > ~1.5 s.

## Visual style
- Captions: tall condensed font (Anton), lowercase, LAST word yellow, other words white, thick black outline, ~0.6 H.
- Top-centre scoreboard: [BARÇA maroon box][score yellow on black][MADRID white box]; top-right minute badge with clock icon.
- Pills: navy with white border ("STANDING: 1", "REAL MADRID v BARCELONA"), red name pill ("MESSI · 18").
- Big overlays: year top-left yellow ("1983" + small "22 YEARS"), "FOR / RONALDINHO", "DIEGO / MARADONA", calendar card.
- Stadium: huge deep crowd of tiny dots (navy/white/gold), rows shrinking with distance, blue ad boards
  "ESTADIO SANTIAGO BERNABÉU", perspective pitch, goal + net at side.
- Close-up fan shots: packed white-shirt fans, background blurred, navy banner at bottom "MADRID ¡HALA MADRID!" + yellow stripe.
- Characters: big slightly-tall oval heads, flat colours, thin dark outline, white eyes with black pupils, small nose line,
  stubble shading, thin dark stick arms/legs, small jersey with collar + crest; often shown from BEHIND (number + hair).
- Glow scenes (gold/brown radial + sparkles) for awards; sepia/dark tint for history (1983) scenes.

## Status
- DONE: renderer rebuilt to reference style (auto camera move + whip blur per caption chunk, scoreboard, clock badge,
  pills, big year/name text, deep stadium, fan close-ups with banner, back-view players, Anton captions w/ last word yellow).
- DONE: stories/remontada.json rewritten in the 8-step structure, voice speed 1.15.
- Render: python3 shorts/make_short.py shorts/stories/remontada.json out/v3/remontada.mp4  (add --stills 1,5,9 for preview)
- Anton font must be in ~/.fonts (https://fonts.gstatic.com/s/anton/v25/1Ptgg87LROyAm0K08i4gS7lu.ttf) then fc-cache -f.
- Voice is still placeholder Brian (free ElevenLabs plan cannot use library voices via API).
