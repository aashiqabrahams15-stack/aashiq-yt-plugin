"""Tool self-check: runs every tool through the real registry (approval, logging, errors).
Network tools hit the real free services. Run: python -m tests.selfcheck_tools"""
import asyncio
import json
import os
import sys
import tempfile
from pathlib import Path

from jarvis.memory import Memory
from jarvis.tools import REGISTRY, Tools
import jarvis.tools as T


class FakeJ:
    def __init__(self, folder, approve=True):
        self.s = {"folders": [folder], "feeds": ["https://feeds.capi24.com/v1/Search/articles/news24/SouthAfrica/rss",
                                                 "https://feeds.bbci.co.uk/news/world/rss.xml"], "location": "Paarl, South Africa"}
        self.memory = Memory(os.path.join(tempfile.mkdtemp(), "t.db"))
        self.events, self.answer, self.asked = [], approve, []

    async def emit(self, t, **d):
        self.events.append((t, d))

    async def approve(self, desc):
        self.asked.append(desc)
        return self.answer


async def main():
    tmp = Path(tempfile.mkdtemp())
    (tmp / "Projects" / "Robot").mkdir(parents=True)
    (tmp / "Projects" / "Robot" / "notes.txt").write_text("Servo MG996R, budget R800")
    secret = Path(tempfile.mkdtemp()) / "secret.txt"
    secret.write_text("private")
    j = FakeJ(str(tmp))
    tools = Tools(j)
    tools.log_path = tmp / "log.jsonl"
    T.DATA = tmp
    run = tools.run

    assert len(tools.schemas()) == len(REGISTRY) - 4, "Google tools must be hidden until connected"
    r = await run("get_time", {}); assert "20" in r; print("ok  get_time:", r)
    r = await run("get_weather", {}); assert "Paarl" in r and "°C" in r; print("ok  weather:", r[:90])
    r = await run("get_weather", {"location": "Cape Town, South Africa"}); assert "Cape Town" in r
    r = await run("get_news", {"count": 4}); assert r.count("- ") >= 3; print("ok  news:\n   " + r.replace("\n", "\n   ")[:300])
    r = await run("web_search", {"query": "Paarl Rock"}); assert "http" in r; print("ok  web search:", r.splitlines()[0][:90])
    r = await run("search_files", {"query": "notes"}); assert "notes.txt" in r and any(t == "galaxy" for t, _ in j.events); print("ok  file search + galaxy event")
    r = await run("read_file", {"path": str(tmp / "Projects/Robot/notes.txt")}); assert "MG996R" in r
    r = await run("read_file", {"path": str(secret)}); assert "outside" in r
    r = await run("read_file", {"path": str(tmp / "Projects/Robot/../../" ) + "/../" + secret.parent.name + "/secret.txt"}); assert "outside" in r
    print("ok  read_file allowlist (outside + ../ tricks refused)")
    r = await run("set_timer", {"seconds": 90, "label": "Tea"}); assert "1 min 30" in r
    r = await run("set_reminder", {"text": "call mum", "minutes": 30}); assert "Reminder #2" in r
    r = await run("list_reminders", {}); assert "call mum" in r
    r = await run("cancel_reminder", {"id": 2}); assert j.asked and "cancelled" in r
    print("ok  timers/reminders (cancel asked for confirmation)")
    r = await run("log_sale", {"amount": 500, "item": "hoodie", "qty": 2}); assert "R500.00" in r
    await run("log_sale", {"amount": 120, "item": "cap"})
    r = await run("sales_summary", {"period": "today"}); assert "R620.00" in r and "hoodie" in r; print("ok  sales:", r.splitlines()[0])
    j.answer = False
    r = await run("delete_sale", {"id": 1}); assert "NOT performed" in r and len(j.memory.sales_since(0)) == 2
    print("ok  declined delete leaves the data alone")
    j.answer = True
    r = await run("add_task", {"project": "Robot", "task": "order servos", "due": "2026-12-05"})
    r = await run("list_tasks", {}); assert "order servos" in r
    r = await run("complete_task", {"id": 1}); assert "done" in r
    print("ok  projects/tasks")
    r = await run("remember", {"fact": "Sir's favourite drink is rooibos"}); assert r == "Saved."
    r = await run("recall", {"query": "drink"}); assert "rooibos" in r
    r = await run("forget", {"query": "rooibos"}); assert "Forgot 1" in r
    print("ok  memory tools")
    T.Path.home = staticmethod(lambda: tmp)
    r = await run("save_post_draft", {"platform": "TikTok", "text": "New robot arm reveal!"}); assert (tmp / "Documents/JARVIS/post_drafts.md").exists()
    print("ok  social post draft saved")
    r = await run("open_website", {"url": "javascript:alert(1)"}); assert "doesn't look" in r
    r = await run("open_folder", {"name": "/etc"}); assert "isn't one" in r
    print("ok  website/folder safety checks")
    r = await run("set_volume", {"action": "up"}); assert "Windows" in r or "Volume" in r
    r = await run("lock_screen", {}); assert "Windows" in r or "locked" in r
    r = await run("get_weather", {"location": "Xqzzyville Nowhere"}); assert "couldn't find" in r.lower() or "failed" in r.lower(); print("ok  bad place handled:", r[:70])
    r = await run("set_timer", {"wrong": 1}); assert "Bad arguments" in r
    r = await run("no_such_tool", {}); assert "Unknown" in r
    log = (tmp / "log.jsonl").read_text().splitlines()
    assert len(log) > 20 and json.loads(log[0])["tool"] == "get_time"
    print(f"ok  every call logged ({len(log)} lines)")
    print("TOOLS SELF-CHECK PASSED")

asyncio.run(main())


# ---- live-data routing: questions about live info are answered from freshly fetched data ----
from jarvis.core import live_calls
cases = {
    "What's the weather in Cape Town tomorrow?": [("get_weather", {"location": "Cape Town"})],
    "Is it going to rain in the morning?": [("get_weather", {})],
    "What's the news?": [("get_news", {})],
    "What time is it?": [("get_time", {})],
    "How were my sales this week?": [("sales_summary", {"period": "week"})],
    "I sold 3 hoodies for R750, log it": [],
    "Add a task to my robot project": [],
    "Set a reminder for 5pm": [],
    "What are my tasks?": [("list_tasks", {})],
    "Any emails?": [],  # Google not connected
    "Tell me a joke": [],
}
for q, want in cases.items():
    assert live_calls(q, google=False) == want, (q, live_calls(q, google=False))
assert live_calls("Any emails?", google=True) == [("gmail_unread", {})]
print("LIVE-DATA ROUTING CHECK PASSED")

# ---- time is answered in code (instant, can't be garbled by a small model) ----
import datetime as _dt
from jarvis.core import Jarvis
from jarvis.tools import spoken_time
_z = _dt.timezone(_dt.timedelta(hours=2))
assert spoken_time(_dt.datetime(2026, 12, 1, 15, 15, tzinfo=_z)) == "3:15 p.m."
assert spoken_time(_dt.datetime(2026, 12, 1, 0, 5, tzinfo=_z)) == "12:05 a.m."
_j = Jarvis.__new__(Jarvis)
assert asyncio.run(Jarvis.command(_j, "What time is it?")).startswith("It's ")
assert asyncio.run(Jarvis.command(_j, "what time is the match")) is None
print("TIME CHECK PASSED")

# ---- instant code-handled commands ----
from jarvis.core import quick_command
QC = {"set a timer for 3 minutes": ("set_timer", {"seconds": 180, "label": "Timer"}),
      "jarvis, set a timer for ten minutes for the kettle": ("set_timer", {"seconds": 600, "label": "Kettle"}),
      "set volume to 30": ("set_volume", {"action": "set", "level": 30}), "volume up": ("set_volume", {"action": "up"}),
      "pause the music": ("media_control", {"action": "play_pause"}), "next song": ("media_control", {"action": "next"}),
      "take a screenshot": ("take_screenshot", {}), "lock my pc": ("lock_screen", {}),
      "open youtube": ("open_website", {"url": "youtube.com"}), "open my downloads folder": ("open_folder", {"name": "Downloads"}),
      "open spotify": ("open_app", {"name": "spotify"})}
for q, want in QC.items():
    assert quick_command(q)[:2] == want, (q, quick_command(q))
for q in ["open my maths notes", "set a timer", "what's the weather", "play some jazz", "open the pod bay doors and tell me a long story about it"]:
    assert quick_command(q) is None, q
assert not any(__import__("jarvis.tools").tools.REGISTRY[v[0]]["danger"] for k, v in QC.items() if k != "lock my pc")
print("INSTANT COMMANDS CHECK PASSED")
