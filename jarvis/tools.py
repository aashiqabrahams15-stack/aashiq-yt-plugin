"""Tools JARVIS can call. Fixed functions only: the LLM never gets a shell.
Tools marked danger=True ask for a spoken or clicked confirmation first. Every call is logged."""
import asyncio
import datetime as dt
import json
import os
import re
import sys
import time
import webbrowser
from pathlib import Path

import httpx

from .config import DATA
from . import google_api

WIN = sys.platform == "win32"
REGISTRY = {}
TEXT_EXT = {".txt", ".md", ".csv", ".json", ".py", ".js", ".html", ".css", ".log", ".ini", ".yaml", ".yml", ".xml"}
WMO = {0: "clear skies", 1: "mostly clear", 2: "partly cloudy", 3: "overcast", 45: "fog", 48: "fog",
       51: "light drizzle", 53: "drizzle", 55: "heavy drizzle", 61: "light rain", 63: "rain", 65: "heavy rain",
       71: "light snow", 73: "snow", 75: "heavy snow", 80: "showers", 81: "showers", 82: "violent showers",
       95: "thunderstorms", 96: "thunderstorms with hail", 99: "thunderstorms with hail"}


def tool(desc, danger=False, **params):
    """params: name="type: description" (prefix name with _ to make it optional, e.g. _location)."""
    def wrap(fn):
        props, req = {}, []
        for k, v in params.items():
            typ, d = v.split(":", 1)
            name = k.lstrip("_")
            props[name] = {"type": typ.strip(), "description": d.strip()}
            if not k.startswith("_"):
                req.append(name)
        REGISTRY[fn.__name__] = {"fn": fn, "danger": danger, "schema": {"type": "function", "function": {
            "name": fn.__name__, "description": desc,
            "parameters": {"type": "object", "properties": props, "required": req}}}}
        return fn
    return wrap


class Tools:
    def __init__(self, jarvis):
        self.j = jarvis
        self.log_path = DATA / "tool_log.jsonl"

    def schemas(self):
        return [t["schema"] for name, t in REGISTRY.items()
                if not name.startswith(("calendar_", "gmail_")) or google_api.is_connected()]

    async def run(self, name, args):
        t = REGISTRY.get(name)
        if not t:
            return f"Unknown tool {name}."
        await self.j.emit("tool", name=name, args=args, status="running")
        if t["danger"]:
            desc = f"{name.replace('_', ' ')} {json.dumps(args, ensure_ascii=False) if args else ''}".strip()
            if not await self.j.approve(desc):
                self._log(name, args, "DECLINED by user")
                await self.j.emit("tool", name=name, status="declined")
                return "The user declined; the action was NOT performed."
        try:
            res = t["fn"](self.j, **args)
            res = await res if asyncio.iscoroutine(res) else res
            status = "ok"
        except TypeError as e:
            res, status = f"Bad arguments: {e}", "error"
        except Exception as e:  # tools must never crash JARVIS
            res, status = f"Tool failed: {type(e).__name__}: {e}", "error"
        res = str(res)[:6000]
        self._log(name, args, res)
        await self.j.emit("tool", name=name, status=status, result=res[:300])
        return res

    def _log(self, name, args, result):
        with self.log_path.open("a", encoding="utf-8") as f:
            f.write(json.dumps({"t": dt.datetime.now().isoformat(timespec="seconds"), "tool": name,
                                "args": args, "result": str(result)[:500]}, ensure_ascii=False) + "\n")


def _step(j, text):
    return j.emit("step", text=text)


def _allowed(j, path):
    p = Path(path).expanduser().resolve()
    for folder in j.s["folders"]:
        f = Path(folder).expanduser().resolve()
        if p == f or f in p.parents:
            return p
    return None


# ---------------- information ----------------
def spoken_time(now=None):
    now = now or dt.datetime.now().astimezone()
    return f"{now.strftime('%I:%M').lstrip('0')} {'a.m.' if now.hour < 12 else 'p.m.'}"


@tool("Current local date and time.")
def get_time(j):
    now = dt.datetime.now().astimezone()
    return f"{now:%A %d %B %Y}, {spoken_time(now)} ({now:%H:%M} {now.tzname()})"


async def _get_json(url, params):
    """GET with one retry: free weather APIs occasionally time out."""
    for attempt in (1, 2):
        try:
            async with httpx.AsyncClient(timeout=10) as c:
                r = await c.get(url, params=params)
                r.raise_for_status()
                return r.json()
        except (httpx.TransportError, httpx.HTTPStatusError):
            if attempt == 2:
                raise
            await asyncio.sleep(1)


async def geocode(place):
    name, _, country = place.partition(",")
    res = (await _get_json("https://geocoding-api.open-meteo.com/v1/search",
                           {"name": name.strip(), "count": 10, "language": "en"})).get("results") or []
    if country.strip():
        res = [x for x in res if country.strip().lower() in (x.get("country") or "").lower()] or res
    if not res:
        raise ValueError(f"I couldn't find a place called {place}.")
    return res[0]


@tool("Weather now and forecast for today/tomorrow (Open-Meteo). Defaults to the user's home town.",
      _location="string: town or city, e.g. 'Cape Town, South Africa'")
async def get_weather(j, location=None):
    loc = location or j.s["location"]
    await _step(j, f"Checking the weather for {loc}…")
    g = await geocode(loc)
    w = await _get_json("https://api.open-meteo.com/v1/forecast", {
        "latitude": g["latitude"], "longitude": g["longitude"], "timezone": "auto", "forecast_days": 2,
        "current": "temperature_2m,apparent_temperature,weather_code,wind_speed_10m",
        "daily": "temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code"})
    cur, d = w["current"], w["daily"]
    days = [f"{lbl}: {WMO.get(d['weather_code'][i], 'mixed')}, {d['temperature_2m_min'][i]:.0f}–{d['temperature_2m_max'][i]:.0f}°C, "
            f"{d['precipitation_probability_max'][i]}% chance of rain" for i, lbl in enumerate(["Today", "Tomorrow"])]
    return (f"{g['name']}, {g.get('country', '')}: now {cur['temperature_2m']:.0f}°C (feels {cur['apparent_temperature']:.0f}°C), "
            f"{WMO.get(cur['weather_code'], 'mixed')}, wind {cur['wind_speed_10m']:.0f} km/h. " + " ".join(days))


@tool("Search the web with DuckDuckGo.", query="string: what to search for")
async def web_search(j, query):
    await _step(j, f"Searching the web for “{query}”…")
    from ddgs import DDGS
    res = []
    for backend in ("auto", "duckduckgo"):  # DDGS "auto" mixes free engines incl. DuckDuckGo: fastest in tests
        try:
            res = await asyncio.to_thread(lambda: list(DDGS().text(query, max_results=5, backend=backend)))
            if res:
                break
        except Exception:
            await asyncio.sleep(1)
    return "\n".join(f"- {r['title']}: {r['body']} ({r['href']})" for r in res) or "No results."


@tool("Top news headlines from the user's RSS feeds.", _count="integer: how many headlines (default 5)")
async def get_news(j, count=5):
    await _step(j, "Fetching the headlines…")
    import feedparser
    count, per_feed, failed = int(count), [], []
    async with httpx.AsyncClient(timeout=10, follow_redirects=True, headers={"User-Agent": "Mozilla/5.0 JARVIS"}) as c:
        for url in j.s["feeds"]:
            try:
                feed = feedparser.parse((await c.get(url)).content)
                src = feed.feed.get("title", url)
                per_feed.append([f"{e.title} ({src})" for e in feed.entries[:count]])
            except Exception:
                failed.append(url)
    mixed = [h for row in zip(*[f + [None] * count for f in per_feed]) for h in row if h][:count]  # interleave sources
    out = "\n".join(f"- {h}" for h in mixed) or "No headlines."
    return out + (f"\n(couldn't load: {', '.join(failed)})" if failed else "")


# ---------------- timers & reminders ----------------
@tool("Start a countdown timer.", seconds="integer: duration in seconds", _label="string: what it's for")
def set_timer(j, seconds, label="Timer"):
    j.memory.add_reminder(time.time() + int(seconds), f"{label} timer is done")
    m, s = divmod(int(seconds), 60)
    return f"Timer set for {m} min {s} s."


@tool("Set a reminder. Give either 'at' (local ISO time like 2026-12-01T17:30) or 'minutes' from now.",
      text="string: what to remind about", _at="string: local ISO date-time", _minutes="number: minutes from now")
def set_reminder(j, text, at=None, minutes=None):
    if minutes is not None:
        due = time.time() + float(minutes) * 60
    elif at:
        due = dt.datetime.fromisoformat(at).timestamp()
    else:
        return "I need a time: either 'at' or 'minutes'."
    rid = j.memory.add_reminder(due, text)
    return f"Reminder #{rid} set for {dt.datetime.fromtimestamp(due).strftime('%a %d %b %H:%M')}: {text}"


@tool("List upcoming reminders and timers.")
def list_reminders(j):
    rows = j.memory.pending_reminders()
    return "\n".join(f"#{i} {dt.datetime.fromtimestamp(d).strftime('%a %d %b %H:%M')}: {t}" for i, d, t in rows) or "No reminders."


@tool("Cancel (delete) a reminder by its number.", danger=True, id="integer: reminder number")
def cancel_reminder(j, id):
    j.memory.cancel_reminder(int(id))
    return f"Reminder #{id} cancelled."


# ---------------- memory ----------------
@tool("Save an important lasting fact about the user (preferences, people, projects, routines). Use proactively.",
      fact="string: the fact, written in third person, e.g. 'Sir's sister is called Amina'")
async def remember(j, fact):
    await _step(j, "Committing that to memory…")
    return "Saved." if j.memory.remember(fact) else "I already knew that."


@tool("Look up what JARVIS remembers about a topic.", query="string: topic")
def recall(j, query):
    rows = j.memory.search(query, 8)
    return "\n".join(f"- {t}" for _, t in rows) or "Nothing stored about that."


@tool("Forget (delete) stored facts matching a topic.", danger=True, query="string: topic to forget")
def forget(j, query):
    rows = j.memory.search(query, 10)
    j.memory.forget([r for r, _ in rows])
    return f"Forgot {len(rows)} fact(s)." if rows else "Nothing matched."


@tool("Search ALL past conversations with sir (weeks or months back).", query="string: what to look for")
def search_conversations(j, query):
    rows = j.memory.search_messages(query, 8, skip_recent=0)
    return "\n".join(f"- {d}: {c[:300]}" for d, c in rows) or "Nothing like that in past conversations."


# ---------------- sales log ----------------
@tool("Log a sale sir made.", amount="number: total amount in rand", item="string: what was sold", _qty="integer: quantity, default 1")
def log_sale(j, amount, item, qty=1):
    sid = j.memory.log_sale(float(amount), item, int(qty))
    today = sum(r[2] for r in j.memory.sales_since(_day_start(0)))
    return f"Sale #{sid} logged: {qty} × {item}, R{float(amount):,.2f}. Today's total: R{today:,.2f}."


def _day_start(days_ago):
    d = dt.datetime.now().replace(hour=0, minute=0, second=0, microsecond=0) - dt.timedelta(days=days_ago)
    return d.timestamp()


@tool("Sales totals and best sellers.", _period="string: today, yesterday, week, month or all (default today)")
def sales_summary(j, period="today"):
    start, end = {"today": (_day_start(0), None), "yesterday": (_day_start(1), _day_start(0)), "week": (_day_start(6), None),
                  "month": (_day_start(29), None), "all": (0, None)}.get(period, (_day_start(0), None))
    rows = [r for r in j.memory.sales_since(start) if end is None or r[1] < end]
    if not rows:
        return f"No sales logged for {period}."
    items = {}
    for _, _, amt, item, qty in rows:
        items[item] = items.get(item, 0) + amt
    best = sorted(items.items(), key=lambda x: -x[1])[:3]
    return (f"{period.title()}: {len(rows)} sale(s), R{sum(r[2] for r in rows):,.2f} total. "
            f"Best sellers: " + ", ".join(f"{i} (R{a:,.2f})" for i, a in best) +
            "\nRecent: " + "; ".join(f"#{r[0]} {r[4]}× {r[3]} R{r[2]:,.2f}" for r in rows[-5:]))


@tool("Delete a logged sale by number.", danger=True, id="integer: sale number")
def delete_sale(j, id):
    j.memory.delete_sale(int(id))
    return f"Sale #{id} deleted."


# ---------------- projects ----------------
@tool("Add a task to one of sir's projects.", project="string: project name", task="string: the task",
      _due="string: due date YYYY-MM-DD")
def add_task(j, project, task, due=None):
    return f"Task #{j.memory.add_task(project, task, due)} added to {project}."


@tool("List open project tasks (optionally for one project).", _project="string: project name")
def list_tasks(j, project=None):
    rows = j.memory.open_tasks(project)
    return "\n".join(f"#{i} [{p}] {t}" + (f" (due {d})" if d else "") for i, p, t, d in rows) or "No open tasks."


@tool("Mark a project task as done.", id="integer: task number")
def complete_task(j, id):
    return f"Task #{id} done. Splendid." if j.memory.complete_task(int(id)) else f"No open task #{id}."


# ---------------- social media drafts ----------------
@tool("Save a social media post draft (caption you wrote for sir) to Documents/JARVIS/post_drafts.md. Never posts.",
      platform="string: e.g. TikTok, Instagram, YouTube", text="string: the full draft caption/script")
def save_post_draft(j, platform, text):
    f = Path.home() / "Documents" / "JARVIS" / "post_drafts.md"
    f.parent.mkdir(parents=True, exist_ok=True)
    with f.open("a", encoding="utf-8") as fh:
        fh.write(f"\n## {platform} · {dt.datetime.now():%d %b %Y %H:%M}\n{text}\n")
    return f"Draft saved to {f}."


# ---------------- files (read-only, allowlist) ----------------
@tool("Search file and folder names inside the user's allowed folders.", query="string: words in the file name")
async def search_files(j, query):
    await _step(j, f"Searching your files for “{query}”…")
    words, hits, start = query.lower().split(), [], time.time()
    for folder in j.s["folders"]:
        for root, dirs, files in os.walk(Path(folder).expanduser()):
            dirs[:] = [d for d in dirs if not d.startswith(".") and d not in ("node_modules", "__pycache__")]
            for n in dirs + files:
                if all(w in n.lower() for w in words):
                    hits.append(str(Path(root) / n))
            if len(hits) >= 25 or time.time() - start > 8:
                break
    await j.emit("galaxy", paths=hits[:25])
    return "\n".join(hits[:25]) or "No matching files in your allowed folders."


@tool("Read a text file inside the allowed folders (read-only).", path="string: full file path")
async def read_file(j, path):
    p = _allowed(j, path)
    if not p:
        return "That file is outside the folders I'm allowed to read."
    if not p.is_file():
        return "No such file."
    await _step(j, f"Reading {p.name}…")
    await j.emit("galaxy", paths=[str(p)])
    if p.suffix.lower() not in TEXT_EXT:
        return f"{p.name} is not a plain-text file ({p.stat().st_size} bytes); I can only read text files."
    return p.read_text(encoding="utf-8", errors="replace")[:6000]


# ---------------- PC control (Windows) ----------------
def _keys(vk, times=1):
    import ctypes
    for _ in range(times):
        ctypes.windll.user32.keybd_event(vk, 0, 0, 0)
        ctypes.windll.user32.keybd_event(vk, 0, 2, 0)


@tool("Change system volume.", action="string: one of up, down, mute, set", _level="integer: 0-100, only for set")
def set_volume(j, action, level=None):
    if not WIN:
        return "Volume control only works on Windows."
    up, down, mute = 0xAF, 0xAE, 0xAD
    if action == "up":
        _keys(up, 5)
    elif action == "down":
        _keys(down, 5)
    elif action == "mute":
        _keys(mute)
    elif action == "set" and level is not None:
        _keys(down, 50)            # each key press = 2%; go to zero, then up
        _keys(up, round(int(level) / 2))
    else:
        return "Unknown volume action."
    return f"Volume {action}{' to ' + str(level) + '%' if level is not None else ''}."


@tool("Media keys.", action="string: one of play_pause, next, previous, stop")
def media_control(j, action):
    if not WIN:
        return "Media control only works on Windows."
    vk = {"play_pause": 0xB3, "next": 0xB0, "previous": 0xB1, "stop": 0xB2}.get(action)
    if not vk:
        return "Unknown media action."
    _keys(vk)
    return f"Media {action}."


@tool("Lock the computer screen.", danger=True)
def lock_screen(j):
    if not WIN:
        return "Locking only works on Windows."
    import ctypes
    ctypes.windll.user32.LockWorkStation()
    return "Screen locked."


@tool("Take a screenshot and save it to Pictures/JARVIS.")
def take_screenshot(j):
    from PIL import ImageGrab
    out = Path.home() / "Pictures" / "JARVIS"
    out.mkdir(parents=True, exist_ok=True)
    f = out / f"screenshot_{dt.datetime.now():%Y%m%d_%H%M%S}.png"
    ImageGrab.grab(all_screens=True).save(f)  # every monitor
    return f"Saved {f}"


BUILTIN_APPS = {"notepad": "notepad.exe", "calculator": "calc.exe", "calc": "calc.exe", "paint": "mspaint.exe",
                "explorer": "explorer.exe", "file explorer": "explorer.exe", "task manager": "taskmgr.exe",
                "settings": "ms-settings:", "command prompt": "cmd.exe"}


def _start_menu():
    roots = [Path(os.getenv("ProgramData", "C:/ProgramData")) / "Microsoft/Windows/Start Menu/Programs",
             Path(os.getenv("APPDATA", "")) / "Microsoft/Windows/Start Menu/Programs"]
    return [p for r in roots if r.exists() for p in r.rglob("*.lnk")]


@tool("Open an installed application by name (uses Start Menu shortcuts).", name="string: app name, e.g. 'Spotify'")
def open_app(j, name):
    if not WIN:
        return "Opening apps only works on Windows."
    n = name.lower().strip()
    if n in BUILTIN_APPS:
        os.startfile(BUILTIN_APPS[n])
        return f"Opened {name}."
    links = sorted((p for p in _start_menu() if n in p.stem.lower() and "uninstall" not in p.stem.lower()),
                   key=lambda p: len(p.stem))
    if not links:
        return f"I couldn't find an app called {name} in the Start Menu."
    os.startfile(str(links[0]))  # launching a shortcut, never an arbitrary command
    return f"Opened {links[0].stem}."


@tool("Open a website in the default browser.", url="string: web address, e.g. youtube.com")
def open_website(j, url):
    if not re.match(r"^https?://", url):
        url = "https://" + url
    if not re.match(r"^https?://[\w.-]+(:\d+)?(/\S*)?$", url):
        return "That doesn't look like a web address."
    webbrowser.open(url)
    return f"Opened {url}."


@tool("Open a folder in Explorer: one of the allowed folders, or Downloads/Pictures/Music/Videos/Documents/Desktop.",
      name="string: folder name or full path")
def open_folder(j, name):
    known = {k.lower(): Path.home() / k for k in ("Downloads", "Pictures", "Music", "Videos", "Documents", "Desktop")}
    p = known.get(name.lower().strip()) or _allowed(j, name)
    if not p:
        p = next((Path(f) for f in j.s["folders"] if Path(f).name.lower() == name.lower().strip()), None)
    if not p or not Path(p).is_dir():
        return "That folder isn't one I'm allowed to open."
    if WIN:
        os.startfile(str(p))
    return f"Opened {p}."


# ---------------- Google (optional) ----------------
@tool("List Google Calendar events.", _days="integer: how many days ahead, default 1 (today)")
async def calendar_events(j, days=1):
    await _step(j, "Checking your calendar…")
    return await asyncio.to_thread(google_api.list_events, int(days))


@tool("Create a Google Calendar event.", danger=True, title="string: event title",
      start="string: local ISO start, e.g. 2026-12-02T10:00", _end="string: local ISO end (default +1h)")
async def calendar_create_event(j, title, start, end=None):
    return await asyncio.to_thread(google_api.create_event, title, start, end)


@tool("List important unread Gmail messages.", _count="integer: max messages, default 5")
async def gmail_unread(j, count=5):
    await _step(j, "Checking your inbox…")
    return await asyncio.to_thread(google_api.unread, int(count))


@tool("Create a Gmail draft reply (does NOT send it).", message_id="string: id from gmail_unread", body="string: reply text")
async def gmail_draft_reply(j, message_id, body):
    return await asyncio.to_thread(google_api.draft_reply, message_id, body)
