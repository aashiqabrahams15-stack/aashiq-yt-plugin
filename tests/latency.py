"""Measure JARVIS latency over the WebSocket: time to first spoken text and to the full reply.
Run with JARVIS running:  python -m tests.latency"""
import asyncio, json, statistics, sys, time
import websockets

PROMPTS = ["Good evening Jarvis, how are you?", "Give me one tip for staying focused.", "What's the capital of Kenya?"]


async def main():
    firsts, fulls = [], []
    async with websockets.connect("ws://127.0.0.1:4719/ws", max_size=None) as ws:
        await ws.recv()
        await ws.send(json.dumps({"type": "text", "text": "hi"}))  # warm-up (model load)
        while json.loads(await ws.recv()).get("state") != "idle":
            pass
        for p in PROMPTS:
            t0, first = time.time(), None
            await ws.send(json.dumps({"type": "text", "text": p}))
            while True:
                e = json.loads(await asyncio.wait_for(ws.recv(), 300))
                if e["type"] in ("partial", "assistant") and first is None:
                    first = time.time() - t0
                if e["type"] == "status" and e["state"] == "idle":
                    break
            full = time.time() - t0
            firsts.append(first); fulls.append(full)
            print(f"{p[:40]:42s} first words {first:5.1f}s   full reply {full:5.1f}s")
    print(f"MEDIAN first words {statistics.median(firsts):.1f}s, full {statistics.median(fulls):.1f}s")

asyncio.run(main())
