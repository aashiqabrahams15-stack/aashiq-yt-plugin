"""Send messages to a running JARVIS over the WebSocket and print the replies. Run: python -m tests.ws_client "hello" "..." """
import asyncio, json, sys
import websockets


async def main(msgs, timeout=240):
    async with websockets.connect("ws://127.0.0.1:4719/ws", max_size=None) as ws:
        await ws.recv()  # hello
        for m in msgs:
            await ws.send(json.dumps({"type": "text", "text": m}))
            print(f"\n>>> {m}")
            while True:
                e = json.loads(await asyncio.wait_for(ws.recv(), timeout))
                if e["type"] == "approval":
                    print("   [approval asked]", e["text"], "-> answering 'yes' like a spoken reply")
                    await ws.send(json.dumps({"type": "text", "text": "yes"}))
                elif e["type"] in ("step", "tool", "assistant", "galaxy", "memory"):
                    print(f"   [{e['type']}]", {k: v for k, v in e.items() if k not in ("type", "time")})
                if e["type"] == "status" and e["state"] == "idle":
                    break

asyncio.run(main(sys.argv[1:]))
