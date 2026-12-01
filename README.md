# J.A.R.V.I.S. — your free, local, British AI assistant

A personal assistant for your Windows PC with a calm, posh British butler voice. It costs **R0** to run.
- **Brains:** Google's free Gemini tier, or a local AI brain (Ollama) that works fully offline.
- **Voice, hearing and wake word:** run 100% on your PC.
- **Memory:** stays in a file on your PC.

Built for: Windows 10/11, Intel i7-7700, NVIDIA GTX 1650 (4 GB).

---

## 1. Setup (about 30–45 minutes, mostly waiting for downloads)

Do these once, in order. Each line says what the step does.

**Step 1: install Python.** JARVIS is written in Python.
Go to https://www.python.org/downloads/ and install **Python 3.12**. On the first screen, **tick "Add python.exe to PATH"**.

**Step 2: install Ollama.** This runs the offline brain.
Go to https://ollama.com/download/windows and install it. It runs quietly in the background afterwards.

**Step 3: download JARVIS.**
On the GitHub page, click **Code → Download ZIP**, then unzip it somewhere easy, such as `Documents\jarvis`.

**Step 4: open a terminal in that folder.**
Open the folder in File Explorer, click the address bar, type `cmd` and press Enter.

**Step 5: run setup.** It installs everything, downloads the models, and asks for your free Gemini key.
```bash
python setup.py
```
When it asks for the key:
1. Open https://aistudio.google.com/apikey and sign in with Google.
2. Click **Create API key** and copy it.
3. Right-click in the terminal to paste. The key stays hidden; press Enter. Or just press Enter to skip, and JARVIS uses the local brain.

You should finish on a green **██ READY ██**. If you get red text instead, it tells you exactly what to do.

**Step 6: start JARVIS.** The HUD opens at http://localhost:4719.
```bash
python main.py
```
Next time you can just double-click **`start_jarvis.bat`**.

Optional: to hear all four British voices again and choose a favourite, run:
```bash
python main.py --samples
```

---

## 2. Talking to JARVIS

- **Say "Hey Jarvis"** and talk. The core glows green while he listens.
- **Conversation mode:** after he answers, he keeps listening for 8 seconds, so you can reply without "Hey Jarvis". The screen shows *GO AHEAD, SIR*.
- **Interrupt him:** say "Hey Jarvis" while he's talking, press **■**, or type a new message. With headphones you can set *Settings → Interrupt by → just talking*.
- **Push-to-talk:** hold the 🎙 button while you speak.
- **Type:** the text box always works. Type `/` for commands.

### Every voice command

| Say | What happens |
|---|---|
| "Switch to your local brain" / "switch to local" | Uses the offline Qwen brain (nothing leaves your PC) |
| "Switch to Gemma" | Uses the local Gemma brain |
| "Switch back to Gemini" | Uses Google's free Gemini brain |
| "Switch your voice to Daniel" | George, Daniel, Lewis (default) or Fable. **British voices only.** |
| "Good morning" / "Brief me" | Morning brief |
| "Remember that my sister is called Amina" | Saves a fact |
| "What do you know about my sister?" | Recalls facts |
| "Forget my sister" | Deletes facts (asks you to confirm) |
| "What did we talk about regarding the robot?" | Searches every past conversation |
| "Work mode" | Runs your *work mode* routine (see section 5) |
| "Stop" / "Be quiet" | Stops talking |
| "Yes" / "No" | Answers a confirmation question |
| "What's the weather?" / "…in Cape Town tomorrow?" | Open-Meteo weather (home: Paarl) |
| "What's in the news?" | Headlines from your RSS feeds (News24 + BBC) |
| "Search the web for…" | DuckDuckGo search |
| "What time is it?" | Time and date |
| "Set a timer for 10 minutes" | Timer |
| "Remind me at 5pm to call Mum" / "…in 20 minutes…" | Reminder (stored locally) |
| "What reminders do I have?" / "Cancel reminder 3" | List or cancel (cancelling asks to confirm) |
| "I sold 3 hoodies for R750, log it" | Sales log |
| "How were sales today / this week / this month?" | Sales totals and best sellers |
| "Add a task to my Robot project: order servos, due Friday" | Project task |
| "What are my tasks?" / "Mark task 2 as done" | Tasks |
| "Write me a TikTok caption about my new hoodie and save it" | Saves a draft to `Documents\JARVIS\post_drafts.md` (never posts) |
| "Open Spotify" / "Open Notepad" | Opens apps (from your Start Menu) |
| "Open YouTube" / "Open bbc.co.uk" | Opens a website |
| "Open my Downloads folder" | Opens a folder |
| "Turn the volume up / down / to 30 / mute" | Volume |
| "Pause the music" / "Next song" | Media keys |
| "Take a screenshot" | Saves to `Pictures\JARVIS` |
| "Lock my PC" | Locks the screen (asks to confirm) |
| "Find my maths notes" / "Read my essay draft" | Searches and reads files in your allowed folders (read-only). The matching stars light up in the 3D galaxy. |
| "What's on my calendar today?" / "Add a meeting tomorrow at 10" | Google Calendar (after the Google setup; creating asks to confirm) |
| "Any important emails?" / "Draft a reply saying I'll be there" | Gmail (after the Google setup; drafts only, never sends) |

### Slash commands (text box)
`/new` starts a fresh conversation · `/brain` switches between Gemini and local (or `/brain gemma`) · `/voice` opens voice settings (or `/voice daniel`) · `/memory` shows what he remembers · `/brief` gives the morning brief.

---

## 3. What is safe and what asks first

- JARVIS **cannot run shell commands**. He can only use the fixed tools listed above.
- Anything that **deletes, sends or changes settings** asks you first, by voice ("yes"/"no") or with a pop-up button: forgetting facts, cancelling reminders, deleting sales, locking the PC, creating calendar events. If you don't answer within 60 seconds, the answer is *no*.
- Email is **drafts only**. Social media is **drafts only**. Nothing gets posted.
- File access is **read-only** and limited to your allowed folders (Documents and Desktop by default; change them in Settings).
- **Every tool call is logged** in `data\tool_log.jsonl`.
- Your Gemini key lives only in `.env`, which git ignores. It is never shown in the UI or written to a log.

---

## 4. Settings (⚙ button)

- **Gemini key:** paste a new key to replace it. It is never shown.
- **Voice:** George, Daniel, Lewis or Fable, each with a ▶ Preview button. All are British male voices using British pronunciation (`en-gb`).
- **Speaking speed:** default 0.9, slightly slower than normal so he sounds calm.
- **Humour:** 0 is strictly serious; 10 is cheeky.
- **Interrupt mode, home location, morning brief time:** blank brief time means the brief only plays when you say "good morning".
- **Allowed folders, news feeds, and local model names.**

---

## 5. Routines ("work mode" and your own)

Routines live in `routines.json`. Open it in Notepad to change or add one. A routine can only use existing tools, so it's safe:
```json
{
  "work mode": {
    "say": "Work mode engaged, sir.",
    "steps": [
      {"tool": "open_app", "args": {"name": "Visual Studio Code"}},
      {"tool": "open_folder", "args": {"name": "Documents"}},
      {"tool": "open_website", "args": {"url": "https://www.youtube.com/results?search_query=lofi+focus+music"}},
      {"tool": "list_tasks", "args": {}}
    ]
  },
  "content mode": {
    "say": "Content mode, sir. Lights, camera, caption.",
    "steps": [
      {"tool": "open_website", "args": {"url": "https://www.tiktok.com/upload"}},
      {"tool": "open_app", "args": {"name": "CapCut"}}
    ]
  }
}
```
Then say "content mode" or "start content mode".

---

## 6. The brains (all free)

| Brain | Speed on your PC | Notes |
|---|---|---|
| **Gemini** (default) | fastest (about 1–2 s) | Free AI Studio key. JARVIS picks the best free *Flash* model on your key. On a rate limit he retries twice, then answers with the local brain and tells you. On the free tier Google may use your prompts to improve its models, so use the local brain for private things. |
| **qwen3.5:4b** (local) | about 1–4 s to start replying | About 3.3 GB. Fits your 4 GB GPU. Fully offline. Good with tools. |
| **gemma4:e2b** (Gemma) | slower | About 4.6 GB, so part of it runs on the CPU. Download it with `ollama pull gemma4:e2b`. |
| 9B+ models (qwen3.5:9b, gemma4:e4b…) | **slow** | 6.6 GB+. Too big for a GTX 1650; expect long pauses. |

If a local model can't use tools, JARVIS tells you and carries on chatting without them.

**Measured speed** (local qwen3.5:4b on a CPU-only test machine with no graphics card, median of 9 replies):

| What you ask | Before | Now |
|---|---|---|
| Common commands (timers, volume, music, open apps/sites/folders, screenshot, lock, time/date) | about 4–11 s | **instant (1–5 ms)**: handled in code, no AI needed, works offline |
| Anything else (conversation, questions, tools) | 10.9 s to first words | **3.8 s to first words (about 65% faster)** |

Your GTX 1650 is many times faster than that test machine, so expect roughly 1–3 s on the local brain, and about 1–2 s on Gemini.
I also tested the smaller **qwen3.5:2b**. It was about 40% faster, but it picked the wrong tool in 4 of 8 tests (it once said "timer set" without setting one), so **4b stays the default**. Measure on your own PC with `tests.latency` (section 10).

**Speed tricks built in:**
- He speaks each sentence as soon as it's written, instead of waiting for the whole answer.
- The local model stays loaded in memory.
- The prompt is arranged, and history is replayed exactly as sent, so Ollama reuses its cache instead of re-reading everything.
- He starts speaking at a comma once a long first clause is ready.
- Live information (weather, news, sales, tasks, reminders, calendar, email) is fetched before the AI answers, all at once. This is faster, and the AI can't make it up.
- Speech-to-text uses `small.en`, which got all of my accent-style test phrases right. `WHISPER_MODEL=base.en` in `.env` is 2.4× faster but less accurate (it misheard "Amina").
- Ollama gets an 8,192-token memory window per request (its default of 4,096 cut long chats off).
- "Thinking mode" is off.
- Speech-to-text runs on your GPU when possible.

---

## 7. Google Calendar + Gmail (optional, free, no billing)

This takes about 10 minutes, once. Google doesn't charge for these APIs for personal use, and **you never need to enable billing**. Run:
```bash
python main.py --google-login
```
JARVIS opens each Google page for you, one at a time, and tells you exactly what to click. You press Enter after each step.

1. **Create a project** called `JARVIS`. If Google offers a card or "free trial", close that box.
2. **Turn on** the Calendar and Gmail APIs (one click).
3. **Set up the app screen.** Name it `JARVIS`. Under Audience choose **Personal** if it's offered: it only allows your own account and never logs you out. If Personal isn't offered, choose External.
4. **External only:** add your Gmail address as a test user, then click **Publish app**. Apps left in "Testing" log you out every 7 days.
5. **Create a Desktop app client** and click **Download JSON**. JARVIS finds the file in your Downloads folder himself; there's nothing to rename.

Then a Google sign-in page opens. If it says "Google hasn't verified this app", click **Advanced → Go to JARVIS**, since it's your own app, and allow access. JARVIS picks it up straight away; there's no restart. The morning brief then includes your calendar and important emails.

JARVIS asks for exactly these permissions: create and read calendar events, read email, and create drafts. He cannot send email.

## 8. Troubleshooting

**First, run the hardware check.** It tests your speakers, microphone, "Hey Jarvis", speech-to-text, your graphics card, the local brain's speed, and the Windows controls. It then tells you how to fix anything that failed:
```bash
python main.py --check
```

| Problem | Fix |
|---|---|
| `'python' is not recognized` | Reinstall Python and tick **Add python.exe to PATH**, then open a new terminal. |
| "JARVIS isn't installed yet" | Run `python setup.py`. |
| "Ollama isn't running" | Open the **Ollama** app from the Start Menu, then try again. |
| "I don't have qwen3.5:4b downloaded" | Run `ollama pull qwen3.5:4b`. |
| "Gemini rejected my API key" | Make a new key at https://aistudio.google.com/apikey and paste it in **Settings ⚙ → Gemini key**. |
| "I've used up today's free Gemini allowance" | Normal on the free tier. JARVIS uses the local brain until it resets (daily). |
| No internet | Say "switch to your local brain". Voice, memory, files, timers and the local brain all work offline. Weather, news, web search and Gmail need the internet. |
| "I can't find a microphone" | Plug in a mic or headset, check **Windows Settings → Privacy → Microphone → allow desktop apps**, then restart JARVIS. |
| He doesn't hear "Hey Jarvis" | Speak clearly at normal volume and pause briefly after "Hey Jarvis". Check the right mic is the Windows default (Sound settings → Input). |
| He interrupts himself | Use *Interrupt by → saying "Hey Jarvis"* (the default) or wear headphones. |
| Speech-to-text gets words wrong | Change `WHISPER_MODEL=medium.en` in `.env` (more accurate, slower), then restart. |
| He's slow on the local brain | Use `qwen3.5:4b` (not 9B), close games or other GPU-heavy apps, or switch to Gemini. |
| No sound | Check the Windows default output device. If JARVIS has no usable speaker, the browser plays his voice instead: click the page once to allow audio. |
| "My Google sign-in has expired" | Run `python main.py --google-login` again. |
| Speech-to-text is on the CPU, not the GPU | Update your NVIDIA driver from nvidia.com, then run `python setup.py` and `python main.py --check`. The CPU works, just a little slower. |
| Port 4719 in use | JARVIS is probably already running. Close the other window. |
| Something else | Copy the red text from the terminal. JARVIS also explains errors out loud in plain English. |

---

## 9. Adding a new tool

Tools are plain Python functions in `jarvis/tools.py`. Add one with the `@tool` decorator and restart:
```python
@tool("Tell sir a random fact about a number.", number="integer: the number")
async def number_fact(j, number):
    async with httpx.AsyncClient(timeout=10) as c:
        return (await c.get(f"http://numbersapi.com/{int(number)}")).text
```
- The first string tells the AI when to use the tool. Each parameter is written as `name="type: description"`. Put `_` in front of the name to make it optional (`_city=...`).
- Add `danger=True` if the tool deletes, sends or changes something; JARVIS will then ask before running it.
- The function receives `j` (JARVIS itself: `j.memory`, `j.s` settings, `j.emit(...)` for the activity panel). Return a short text result.
- Only use free services. Never give the AI a tool that runs arbitrary commands.

---

## 10. How it's built (the plan)

**Phases:** brain + text chat → voice → memory → tools → UI → morning brief. Each phase was run and tested before moving on (see `tests/`).

```
main.py              starts JARVIS (always inside .venv)        setup.py      one-time installer
start_jarvis.bat     double-click starter                        routines.json your routines
.env.example         settings template (copy: .env, git-ignored)
jarvis/brain.py      Gemini (OpenAI-compatible endpoint) + Ollama, rate-limit retry, fallback, streaming
jarvis/core.py       personality, commands, memory injection, tool loop, approvals, morning brief
jarvis/memory.py     SQLite: facts, all conversations (full-text search), reminders, sales, tasks
jarvis/tools.py      every tool (approval + logging)            jarvis/google_api.py  Calendar + Gmail
jarvis/voice.py      openWakeWord, faster-whisper, Kokoro (en-gb), Piper fallback, conversation mode
jarvis/check.py      hardware check (python main.py --check)
jarvis/server.py     FastAPI + WebSocket, scheduler (reminders, brief), settings, status, galaxy
web/                 HUD (plain HTML/CSS/JS, no build step), Three.js vendored for offline use
data/                your memory database, settings and tool log (git-ignored)
models/              downloaded voice and speech models (git-ignored)
```

**Libraries (pinned in `requirements.txt`):** fastapi 0.165, uvicorn 0.55, httpx 0.29, python-dotenv 1.2, ddgs 9.16, feedparser 6.0, kokoro-onnx 0.6.1, piper-tts 1.8, faster-whisper 1.2.1, openwakeword 0.6, sounddevice 0.5, numpy 2.4, pillow 13, google-api-python-client 2.202, google-auth-oauthlib 1.5. Three.js 0.170 is vendored for the UI.

**Self-checks:** each one runs without a mic or a key.
```bash
.venv\Scripts\python -m tests.selfcheck_brain
```
```bash
.venv\Scripts\python -m tests.selfcheck_memory
```
```bash
.venv\Scripts\python -m tests.selfcheck_tools
```
```bash
.venv\Scripts\python -m tests.selfcheck_voice
```
```bash
.venv\Scripts\python -m tests.selfcheck_google
```
```bash
.venv\Scripts\python -m tests.selfcheck_windows_sim
```
```bash
.venv\Scripts\python -m tests.selfcheck_hardware
```
With JARVIS running, measure speed:
```bash
.venv\Scripts\python -m tests.latency
```
