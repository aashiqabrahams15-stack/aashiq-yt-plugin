"""Does the active brain pick the right tool? Run with JARVIS running: python -m tests.tool_accuracy"""
import asyncio, json, time
import websockets

CASES = [("I sold 2 caps for R240, log it", "log_sale"), ("My favourite colour is green, by the way", "remember"),
         ("Set a timer for 3 minutes", "set_timer"), ("Search my files for robot notes", "search_files"),
         ("Open YouTube", "open_website"), ("Add a task to my Website project: fix the header", "add_task"),
         ("Why is the sky blue?", None), ("Search the web for Paarl Rock", "web_search")]


async def main():
    ok, t0 = 0, time.time()
    async with websockets.connect("ws://127.0.0.1:4719/ws", max_size=None) as ws:
        await ws.recv()
        for q, want in CASES:
            await ws.send(json.dumps({"type": "text", "text": q}))
            used = []
            while True:
                e = json.loads(await asyncio.wait_for(ws.recv(), 300))
                if e["type"] == "approval":
                    await ws.send(json.dumps({"type": "approve", "id": e["id"], "ok": False}))
                if e["type"] == "tool" and e.get("status") == "running":
                    used.append(e["name"])
                if e["type"] == "status" and e["state"] == "idle":
                    break
            good = (want in used) if want else not used
            ok += good
            print(f"{'✓' if good else '✗'} {q[:45]:45s} wanted {want}, used {used}")
    print(f"TOOL ACCURACY {ok}/{len(CASES)} in {time.time() - t0:.0f}s")

asyncio.run(main())
