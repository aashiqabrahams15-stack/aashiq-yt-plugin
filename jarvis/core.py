"""The assistant: personality, command parsing, memory injection, the tool loop, approvals and the morning brief."""
import asyncio
import datetime as dt
import json
import re
import uuid

from .brain import Brain, BrainError
from .config import BRITISH_VOICES, DATA, ROOT, Settings
from .memory import Memory
from .tools import REGISTRY, Tools, get_news, get_time, get_weather, list_tasks, sales_summary, spoken_time
from . import google_api

HUMOR = ["Be strictly serious and professional; no jokes at all.",
         "Be almost entirely serious, with the faintest dry understatement.",
         "Use occasional dry, understated British wit.",
         "Be dryly witty and gently sardonic, like a seasoned butler.",
         "Be openly witty and cheeky, with frequent deadpan quips, but still helpful."]
YES = re.compile(r"^\s*(yes|yeah|yep|sure|confirm(ed)?|go ahead|do it|proceed|affirmative|ok(ay)?)\b", re.I)
NO = re.compile(r"^\s*(no|nope|cancel|stop|don'?t|negative|abort)\b", re.I)


def persona(s):
    """Static system prompt. It must not change between messages so Ollama can reuse its prompt cache (big speed-up)."""
    return f"""You are J.A.R.V.I.S., a brilliant, highly knowledgeable personal AI assistant (science, engineering, history, maths, business, everything) with the manner of a calm, posh British butler.
Address the user as "sir". Always use British English spelling and phrasing (colour, organise, brilliant, "right away, sir", "shall I…").
Your replies are spoken aloud: keep them to 1–3 short sentences unless sir asks for more. No markdown, lists, emoji or URLs unless asked.
Humour: {HUMOR[min(4, max(0, int(s['humor']) * 5 // 11))]}
Use your tools whenever they help; never invent tool results. If a tool fails, say so plainly.
Live information (weather, news, time, files, sales, tasks, reminders, calendar, email) MUST come from calling the tool
every time it is asked for, even if it was discussed earlier: it changes. Never answer it from memory or past conversation.
For general knowledge, explanations, advice and ideas, answer confidently from your own knowledge; no tool is needed.
When sir mentions a lasting personal fact (preferences, people, projects, routines), quietly call the remember tool.
After using a tool, tell sir the actual result in a sentence. Mention file names, never full folder paths.
Sir's home is {s['location']}. Each message from sir starts with a [context] block (time, memories, related past conversation); use it, never read it out."""


def context(j, text):
    """Short per-message context (kept small: every token here costs time on a local model)."""
    now = dt.datetime.now().astimezone()
    mem = "; ".join(f for f in j.memory.context_for(text)[:5])
    past = "; ".join(f"{d}: {c[:120]}" for d, c in j.memory.search_messages(text, 2))
    return (f"[context] {now:%a %d %b %H:%M}."
            + (f" Memories: {mem}." if mem else "") + (f" Earlier: {past}." if past else "") + "\n\n")


# Live information is fetched BEFORE the model answers, so even a small local model can't make it up.
LIVE = [(r"\b(weather|temperature|rain\w*|forecast|sunny|cloudy|windy|cold|hot|degrees)\b", "get_weather"),
        (r"\b(news|headlines?)\b", "get_news"),
        (r"\b(time is it|what time|the time|what's the date|what day|today's date)\b", "get_time"),
        (r"\b(sales|revenue|takings)\b", "sales_summary"),
        (r"\b(tasks?|to-?dos?|projects?)\b", "list_tasks"),
        (r"\b(reminders?|timers?)\b", "list_reminders"),
        (r"\b(calendar|schedule|meetings?|appointments?|events?)\b", "calendar_events"),
        (r"\b(e-?mails?|inbox|gmail)\b", "gmail_unread")]
PLACE = re.compile(r"\b(?:in|for|at)\s+((?!the\b|my\b|your\b)[A-Za-z][A-Za-z .'-]{1,40}?)(?=\s+(?:today|tomorrow|tonight|now|this|right|later)\b|[?.!,]|$)", re.I)


def live_calls(text, google):
    """Which read-only tools to run up front for this message, with their arguments."""
    t, out = text.lower(), []
    doing = re.search(r"\b(log|record|add|set|create|cancel|delete|remove|mark|complete|remind me|start|book|draft)\b", t)
    for pat, name in LIVE:
        if not re.search(pat, t) or (name.startswith(("calendar_", "gmail_")) and not google):
            continue
        if doing and name in ("sales_summary", "list_tasks", "list_reminders", "calendar_events"):
            continue  # an action, not a question: the model calls the right tool itself
        args = {}
        if name == "get_weather" and (m := PLACE.search(text)):
            args["location"] = m.group(1).strip()
        if name == "sales_summary":
            args["period"] = next((p for p in ("yesterday", "week", "month") if p in t), "today")
        out.append((name, args))
    return out


SITES = {"youtube": "youtube.com", "google": "google.com", "gmail": "mail.google.com", "facebook": "facebook.com",
         "instagram": "instagram.com", "tiktok": "tiktok.com", "whatsapp": "web.whatsapp.com", "netflix": "netflix.com",
         "twitter": "x.com", "x": "x.com", "linkedin": "linkedin.com", "chatgpt": "chatgpt.com", "news24": "news24.com",
         "takealot": "takealot.com", "github": "github.com", "maps": "maps.google.com", "google maps": "maps.google.com",
         "youtube studio": "studio.youtube.com", "capcut web": "capcut.com", "canva": "canva.com"}
FOLDERS = ("downloads", "pictures", "music", "videos", "documents", "desktop")
NUM = {"a": 1, "an": 1, "one": 1, "two": 2, "three": 3, "four": 4, "five": 5, "six": 6, "ten": 10, "fifteen": 15,
       "twenty": 20, "thirty": 30, "forty": 40, "forty-five": 45, "sixty": 60, "half an": 0.5}


def quick_command(t):
    """Common simple commands handled in code: instant, offline, and can't be misread by a small model.
    Returns (tool, args, reply) or None. t is the lower-cased message without trailing punctuation."""
    t = re.sub(r"^(?:jarvis,?\s+|hey jarvis,?\s+)?(?:please\s+|can you\s+|could you\s+)?", "", t).removesuffix(" please")
    if m := re.fullmatch(r"(?:set|start) (?:a |an )?timer for (\d+|[a-z-]+(?: an)?) (second|minute|hour)s?(?: for (?:the )?(.+))?", t):
        n = float(m.group(1)) if m.group(1).isdigit() else NUM.get(m.group(1))
        if n:
            secs = int(n * {"second": 1, "minute": 60, "hour": 3600}[m.group(2)])
            label = (m.group(3) or "").strip() or "Timer"
            return "set_timer", {"seconds": secs, "label": label.capitalize()}, "Timer set, sir."
    if m := re.fullmatch(r"(?:turn |set )?(?:the )?volume (?:to |at )(\d{1,3})(?: ?%| percent)?", t):
        return "set_volume", {"action": "set", "level": min(100, int(m.group(1)))}, f"Volume at {min(100, int(m.group(1)))} percent, sir."
    if re.fullmatch(r"(?:turn (?:the )?volume up|turn it up|volume up|louder)", t):
        return "set_volume", {"action": "up"}, "Louder it is, sir."
    if re.fullmatch(r"(?:turn (?:the )?volume down|turn it down|volume down|quieter|softer)", t):
        return "set_volume", {"action": "down"}, "Turning it down, sir."
    if re.fullmatch(r"(?:mute|unmute)(?: (?:the )?(?:volume|sound|audio|pc|computer))?", t):
        return "set_volume", {"action": "mute"}, "Done, sir."
    if re.fullmatch(r"(?:pause|play|resume)(?: (?:the )?(?:music|song|video|track|media))?", t):
        return "media_control", {"action": "play_pause"}, "Very good, sir."
    if re.fullmatch(r"(?:next|skip)(?: (?:the )?(?:song|track))?|skip (?:this )?(?:song|track)", t):
        return "media_control", {"action": "next"}, "Next one, sir."
    if re.fullmatch(r"(?:previous|last|go back)(?: (?:the )?(?:song|track))?|previous (?:song|track)", t):
        return "media_control", {"action": "previous"}, "Going back, sir."
    if re.fullmatch(r"(?:take a |grab a )?screenshot|take a screen ?shot|capture (?:the|my) screen", t):
        return "take_screenshot", {}, "Screenshot taken, sir; it's in Pictures, JARVIS."
    if re.fullmatch(r"lock (?:my |the )?(?:pc|computer|screen|laptop)", t):
        return "lock_screen", {}, "Locking up, sir."
    if m := re.fullmatch(r"open (?:up )?(my |the )?(.+?)(?: folder)?", t):
        mine, what = m.group(1), m.group(2).strip()
        if what in FOLDERS:
            return "open_folder", {"name": what.title()}, f"Your {what} folder, sir."
        if what in SITES or re.fullmatch(r"[a-z0-9-]+(?:\.[a-z0-9-]+)+(?:/\S*)?", what):
            name = {"youtube": "YouTube", "tiktok": "TikTok", "linkedin": "LinkedIn", "chatgpt": "ChatGPT", "github": "GitHub",
                    "whatsapp": "WhatsApp", "youtube studio": "YouTube Studio"}.get(what, what if "." in what else what.title())
            return "open_website", {"url": SITES.get(what, what)}, f"Opening {name}, sir."
        if not mine and re.fullmatch(r"[a-z0-9 .+-]{2,40}", what) and len(what.split()) <= 4:  # "open my notes" -> AI
            return "open_app", {"name": what}, None  # reply comes from the tool (found or not)
    return None


def clean(text):
    """Strip thinking tags and markdown emphasis (keeps underscores inside file names)."""
    text = re.sub(r"<think>.*?</think>", "", text or "", flags=re.S)
    text = re.sub(r"\*\*|__|`|^#+\s*|(?<!\w)\*|\*(?!\w)", "", text, flags=re.M)
    return text.strip()


class Jarvis:
    def __init__(self):
        self.s = Settings()
        self.clients = set()
        self.brain = Brain(self.s, self.emit)
        self.memory = Memory(DATA / "jarvis.db")
        self.tools = Tools(self)
        self.voice = None
        self.lock = asyncio.Lock()
        self.pending = {}
        self.events = []  # recent events for newly opened browser tabs

    # ---------- events to the UI ----------
    async def emit(self, type, **data):
        if type == "config":
            data = self.config_info()
        msg = {"type": type, "time": dt.datetime.now().strftime("%H:%M:%S"), **data}
        if type in ("step", "tool", "user", "assistant", "error"):
            self.events = (self.events + [msg])[-100:]
        dead = []
        for ws in list(self.clients):
            try:
                await ws.send_text(json.dumps(msg, default=str))
            except Exception:
                dead.append(ws)
        for ws in dead:
            self.clients.discard(ws)

    def config_info(self):
        v = self.voice
        return {"brain": self.brain.active_label, "brain_kind": self.s["brain"], "gemini_key": bool(self.s.secret("GEMINI_API_KEY")),
                "voice": self.s["voice"], "voice_ok": bool(v and v.tts_ok),
                "mic": v.mic_status if v else "voice module off", "google": google_api.is_connected()}

    # ---------- speaking ----------
    async def say(self, text, level="info"):
        text = clean(text)
        await self.emit("assistant", text=text, level=level)
        if self.voice and self.voice.tts_ok:
            for sentence in re.split(r"(?<=[.!?…])\s+", text):  # sentence by sentence: he starts talking sooner
                self.voice.enqueue(sentence)
            await self.voice.drain()

    async def speak_part(self, text, spoken):
        """Stream one sentence to the UI and the voice while the rest is still being generated."""
        text = clean(text)
        if not text:
            return
        spoken.append(text)
        await self.emit("partial", text=text)
        if self.voice and self.voice.tts_ok:
            self.voice.enqueue(text)

    async def approve(self, desc):
        aid = uuid.uuid4().hex[:8]
        fut = asyncio.get_running_loop().create_future()
        self.pending[aid] = fut
        await self.emit("approval", id=aid, text=desc)
        await self.say(f"I need your confirmation, sir: {desc}. Shall I proceed?")
        if self.voice:
            self.voice.expect_reply()
        try:
            return await asyncio.wait_for(fut, 60)
        except asyncio.TimeoutError:
            return False
        finally:
            self.pending.pop(aid, None)
            await self.emit("approval_done", id=aid)

    def resolve(self, aid, ok):
        fut = self.pending.get(aid)
        if fut and not fut.done():
            fut.set_result(bool(ok))

    # ---------- main entry ----------
    async def handle(self, text, source="text"):
        text = (text or "").strip()
        if not text:
            return
        if self.pending and (YES.match(text) or NO.match(text)):  # answering a confirmation prompt
            await self.emit("user", text=text, source=source)
            for aid in list(self.pending):
                self.resolve(aid, bool(YES.match(text)))
            return
        if self.voice and source != "schedule":
            self.voice.stop()  # a new request interrupts whatever JARVIS is still saying
        async with self.lock:
            await self.emit("user", text=text, source=source)
            await self.emit("status", state="thinking")
            try:
                reply = await self.command(text)
                if reply is None:
                    reply = await self.converse(text)
                if reply:
                    await self.say(reply)
            except BrainError as e:
                await self.say(f"Apologies, sir. {e}", level="error")
            except Exception as e:
                await self.say(f"Apologies, sir, something went wrong: {type(e).__name__}: {e}", level="error")
            finally:
                await self.emit("status", state="idle")

    async def converse(self, text):
        calls = live_calls(text, google_api.is_connected())
        assert not any(REGISTRY[n]["danger"] for n, _ in calls)  # only read-only tools are pre-fetched
        results = await asyncio.gather(*(self.tools.run(n, a) for n, a in calls))  # all at once, not one by one
        live = "".join(f"\n{n}: {r}" for (n, _), r in zip(calls, results))
        sent = context(self, text) + (f"[live data, fetched just now; answer from this]{live}\n\n" if live else "") + text
        msgs = [{"role": "system", "content": persona(self.s)}, *self.trimmed_history(), {"role": "user", "content": sent}]
        self.memory.add_message("user", sent, plain=text)  # stored exactly as sent, so the next turn reuses the cache
        notice, reply, buf, spoken = None, "", "", []

        async def on_text(chunk):  # speak each sentence as soon as it's complete
            nonlocal buf
            buf += chunk
            # speak at a sentence end, or at a comma once the clause is long enough to sound natural
            while (m := re.search(r"^(.+?[.!?…])\s+(?=\S)", buf, re.S)) or \
                    ((m := re.search(r"^(.+?[,;:—])\s+(?=\S)", buf, re.S)) and len(m.group(1).split()) >= 8):
                await self.speak_part(m.group(1), spoken)
                buf = buf[m.end():]

        for _ in range(6):
            msg = await self.brain.chat(msgs, self.tools.schemas(), on_text)
            notice = msg.pop("notice", None) or notice
            calls = msg.get("tool_calls") or []
            if buf.strip():
                await self.speak_part(buf, spoken)
            buf = ""
            if not calls:
                reply = clean(msg.get("content"))
                break
            msgs.append(msg)
            for c in calls:
                try:
                    args = json.loads(c["function"].get("arguments") or "{}")
                except json.JSONDecodeError:
                    args = {}
                result = await self.tools.run(c["function"]["name"], args if isinstance(args, dict) else {})
                msgs.append({"role": "tool", "tool_call_id": c.get("id", ""), "content": result})
        if not reply:
            reply = "I'm afraid I got rather tangled up there, sir. Could you rephrase?"
            await self.speak_part(reply, spoken)
        full = clean(" ".join(spoken)) or reply
        self.memory.add_message("assistant", full)
        await self.emit("assistant", text=full, level="info", streamed=True)
        if notice:
            await self.emit("step", text=notice, level="warn")
        if self.voice:
            await self.voice.drain()
        return ""  # already spoken

    def trimmed_history(self, budget_chars=9000):
        """Recent history, oldest dropped first if it would overflow the local model's context window."""
        hist = self.memory.history(20)
        while hist and sum(len(m["content"]) for m in hist) > budget_chars:
            hist = hist[2:]
        return hist

    # ---------- commands that don't need the LLM (work even when the brain is down) ----------
    async def command(self, text):
        t = text.lower().strip().rstrip(".!?")
        if t in ("/new", "new conversation"):
            self.memory.new_conversation()
            await self.emit("clear")
            return "A fresh page, sir."
        if t in ("/brief", "brief me", "morning brief") or re.fullmatch(r"(?:jarvis,?\s+)?(?:good\s+)?morning(?:,?\s+jarvis)?", t):
            return await self.morning_brief()
        if t == "/memory":
            facts = self.memory.all_facts()
            await self.emit("memory", facts=[{"id": i, "text": f} for i, f in facts])
            return f"I hold {len(facts)} facts about you, sir; they're on screen." if facts else "My memory is a blank slate, sir."
        if re.fullmatch(r"(?:jarvis,?\s+)?(?:what(?:'s| is) the time|what time is it|what's the date|what is the date|"
                        r"what day is it|what's today's date)(?:,?\s+jarvis)?", t):
            now = dt.datetime.now().astimezone()  # answered in code: instant and always right
            return f"It's {spoken_time(now)}, sir, on {now:%A} the {now.day}{'th' if 11 <= now.day <= 13 else {1: 'st', 2: 'nd', 3: 'rd'}.get(now.day % 10, 'th')} of {now:%B}."
        if q := quick_command(t):
            tool, args, ok_reply = q
            res = await self.tools.run(tool, args)
            failed = res.startswith(("Tool failed", "Bad arguments", "I couldn't", "That ", "Unknown", "The user declined"))
            if res.startswith("The user declined"):
                return "Very good, sir; I'll leave it."
            if failed or not ok_reply or "only works on Windows" in res:
                return res if not res.startswith("Opened ") else f"{res[:-1]}, sir."
            return ok_reply
        if t in ("stop", "be quiet", "shut up", "quiet", "stop talking"):
            if self.voice:
                self.voice.stop()
            return ""
        routine = self.find_routine(t)
        if routine:
            return await self.run_routine(*routine)
        m = re.match(r"^(?:/brain\s+|(?:jarvis,?\s+)?switch\s+(?:back\s+)?to\s+(?:your\s+)?)(.+?)(?:\s+brain)?$", t)
        if m:
            return await self.switch_brain(m.group(1).strip())
        m = re.match(r"^(?:/voice\s*|(?:switch|change)\s+(?:your\s+)?voice\s+to\s+)(.*)$", t)
        if m:
            return self.switch_voice(m.group(1).strip())
        m = re.match(r"^remember(?: that)?\s+(.+)$", text.strip(), re.I)
        if m:
            fact = m.group(1).strip().rstrip(".")
            return "Noted, sir. I shan't forget." if self.memory.remember(fact) else "I already knew that, sir."
        m = re.match(r"^what do you (?:know|remember) about\s+(.+)$", t)
        if m:
            rows = self.memory.search(m.group(1), 8)
            if not rows:
                return f"I know nothing about {m.group(1)} yet, sir."
            await self.emit("memory", facts=[{"id": i, "text": f} for i, f in rows])
            return "Here's what I have, sir: " + "; ".join(f for _, f in rows) + "."
        m = re.match(r"^forget(?: about| that)?\s+(.+)$", t)
        if m:
            rows = self.memory.search(m.group(1), 10)
            if not rows:
                return "There's nothing like that in my memory, sir."
            if await self.approve(f"forget {len(rows)} fact(s): " + "; ".join(f for _, f in rows)):
                self.memory.forget([i for i, _ in rows])
                return "Consider it forgotten, sir."
            return "Very good, sir; I'll keep it."
        return None

    @staticmethod
    def routines():
        f = ROOT / "routines.json"
        return json.loads(f.read_text(encoding="utf-8")) if f.exists() else {}

    def find_routine(self, t):
        t = re.sub(r"^(?:jarvis,?\s+)?(?:start\s+|begin\s+|activate\s+|engage\s+)?", "", t)
        r = self.routines()
        return (t, r[t]) if t in r else None

    async def run_routine(self, name, routine):
        """A routine is a fixed list of existing tools (routines.json); it can't run anything else."""
        await self.emit("step", text=f"Running routine “{name}”…")
        results = []
        for step in routine.get("steps", []):
            results.append(await self.tools.run(step["tool"], step.get("args", {})))
        tasks = next((r for s, r in zip(routine.get("steps", []), results) if s["tool"] == "list_tasks"), None)
        extra = ""
        if tasks and not tasks.startswith("No open"):
            extra = f" You have {len(tasks.splitlines())} open task(s); first up: {tasks.splitlines()[0].split('] ', 1)[-1]}."
        return routine.get("say", f"{name.title()} engaged, sir.") + extra

    async def switch_brain(self, name):
        if any(w in name for w in ("gemini", "online", "cloud", "google")):
            self.s.save(brain="gemini")
            self.brain.cooldown_until = 0
            msg = "Switched to Gemini, sir." + ("" if self.s.secret("GEMINI_API_KEY") else
                                                " Though I've no API key yet; add one in settings.")
        elif any(w in name for w in ("local", "offline", "qwen", "gemma")):
            model = self.s["gemma_model"] if "gemma" in name else self.s["local_model"]
            installed = await self.brain.ollama_status()
            if installed is None:
                return "Ollama isn't running, sir. Start the Ollama app and ask me again."
            if not any(n == model or n == model + ":latest" for n in installed):
                return f"I don't have {model} downloaded, sir. Run: ollama pull {model}"
            self.s.save(brain="ollama", ollama_model=model)
            msg = f"Switched to my local brain, {model}, sir. Entirely offline." + (
                " Fair warning: it may be slow on your graphics card." if re.search(r":(9|1\d|2\d|3\d)b", model) else "")
        else:
            return "I can switch to Gemini, my local brain, or Gemma, sir."
        await self.emit("config")
        return msg

    def switch_voice(self, name):
        name = name.lower().replace("bm_", "")
        if name not in BRITISH_VOICES:
            return "I only do British voices, sir: George, Daniel, Lewis or Fable."
        self.s.save(voice=BRITISH_VOICES[name])
        asyncio.create_task(self.emit("config"))
        return f"Very good, sir. This is {name.title()} speaking."

    # ---------- morning brief ----------
    async def morning_brief(self):
        await self.emit("step", text="Preparing your morning brief…")

        async def safe(label, coro):
            try:
                return await coro
            except Exception as e:
                return f"({label} unavailable: {e})"

        jobs = {"time": asyncio.to_thread(get_time, self), "weather": safe("weather", get_weather(self)),
                "news": safe("news", get_news(self, 4))}
        if google_api.is_connected():
            jobs["calendar"] = safe("calendar", asyncio.to_thread(google_api.list_events, 1))
            jobs["email"] = safe("email", asyncio.to_thread(google_api.unread, 5))
        vals = dict(zip(jobs, await asyncio.gather(*jobs.values())))
        vals["tasks"] = list_tasks(self)
        vals["yesterday's sales"] = sales_summary(self, "yesterday")
        today = dt.date.today()
        mem = self.memory.search(f"today {today:%A} {today:%B} {today.day} birthday meeting deadline", 5)
        vals["memory"] = "; ".join(f for _, f in mem) or "nothing in particular"
        facts = "\n".join(f"{k.upper()}: {v}" for k, v in vals.items())
        try:
            msg = await self.brain.chat([
                {"role": "system", "content": persona(self.s)},
                {"role": "user", "content": "Give me my spoken morning brief from these facts. Start with "
                 "'Good morning, sir.' Cover time, weather, calendar, important emails, open tasks, yesterday's sales (if any), "
                 "two or three headlines and anything relevant from memory. Natural spoken British English, about 6–9 sentences, no lists.\n\n" + facts}])
            return clean(msg.get("content")) or facts
        except BrainError:  # no brain available: still deliver the facts
            return "Good morning, sir. " + " ".join(f"{k.title()}: {v}" for k, v in vals.items() if k != "memory")
