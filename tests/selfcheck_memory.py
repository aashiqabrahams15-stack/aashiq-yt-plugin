"""Memory self-check. Run: python -m tests.selfcheck_memory"""
import os
import tempfile

from jarvis.memory import Memory

m = Memory(os.path.join(tempfile.mkdtemp(), "t.db"))
for i in range(45):
    m.add_message("user", f"msg {i}")
h = m.history(20)
assert len(h) == 25 and h[0]["content"] == "msg 20", (len(h), h[0])
m.add_message("assistant", "x")
assert m.history(20)[0]["content"] == "msg 20"  # window start stays put -> prompt cache reuse
m.add_message("user", "The robot arm uses MG996R servos")
for i in range(25):
    m.add_message("user", f"filler {i}")
r = m.search_messages("what servos does the robot use")
assert r and "MG996R" in r[0][1], r
assert m.remember("Sir likes rooibos tea") and not m.remember("Sir likes rooibos tea")
assert m.search('rooibos" OR *') and m.context_for("tea")  # FTS syntax can't be injected
m.new_conversation()
assert m.history() == []
m.add_message("user", "[context] Tue 01 Dec 15:10.\n\nhello", plain="hello")
assert m.history()[0]["content"].startswith("[context]")       # model sees exactly what it saw before (cache reuse)
assert m.display_history()[0]["content"] == "hello"            # the screen shows clean text
assert not m.search_messages("context Dec", skip_recent=0)      # search ignores the hidden context
sid = m.log_sale(500, "hoodie", 2)
assert m.sales_since(0)[0][2] == 500
m.delete_sale(sid)
assert not m.sales_since(0)
t = m.add_task("Robot", "order servos", "2026-12-05")
assert m.open_tasks("rob")[0][0] == t and m.complete_task(t) == 1 and not m.open_tasks()
print("MEMORY SELF-CHECK PASSED")
