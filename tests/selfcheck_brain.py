"""Brain self-check with a fake Gemini/Ollama (no network, no key). Run: python -m tests.selfcheck_brain"""
import asyncio
import json
import os

import httpx

import jarvis.brain as b

OK = {"choices": [{"message": {"role": "assistant", "content": "Right away, sir."}}]}
OLLAMA_OK = '{"message": {"role": "assistant", "content": "Right away, sir."}, "done": true}\n'


def ollama(req):
    """Fake Ollama native /api/chat (NDJSON stream)."""
    assert req.url.path == "/api/chat", req.url
    body = json.loads(req.content)
    assert body["options"]["num_ctx"] >= 8192 and body["keep_alive"] == "1h" and body.get("think") is False
    return httpx.Response(200, text=OLLAMA_OK)
MODELS = {"data": [{"id": f"models/{m}"} for m in
                   ["gemini-3-flash", "gemini-3-flash-lite", "gemini-2.5-flash", "gemini-3-pro", "gemini-3-flash-image", "gemini-3.5-flash-preview"]]}


def run(handler, settings=None, key="dummy"):
    os.environ["GEMINI_API_KEY"] = key
    events = []

    async def emit(t, **d):
        events.append(d.get("text", t))
    s = {"brain": "gemini", "gemini_model": "auto", "ollama_model": "qwen3.5:4b", **(settings or {})}
    brain = b.Brain(s, emit)
    brain.http = httpx.AsyncClient(transport=httpx.MockTransport(handler))
    return brain, events


async def main():
    async def nosleep(_):
        pass
    b.asyncio.sleep = nosleep  # skip retry back-off waits in the test

    assert b.rank_gemini([m["id"] for m in MODELS["data"]]) == \
        ["gemini-3.5-flash-preview", "gemini-3-flash", "gemini-2.5-flash", "gemini-3-flash-lite"], b.rank_gemini([m["id"] for m in MODELS["data"]])

    calls = []

    def h1(req):  # newest model not on free tier -> next one works
        calls.append(req.url.path)
        if req.url.path.endswith("/models"):
            return httpx.Response(200, json=MODELS)
        model = json.loads(req.content)["model"]
        return httpx.Response(429, text='{"error": "quota exceeded, limit: 0"}') if model == "gemini-3.5-flash-preview" else httpx.Response(200, json=OK)
    brain, ev = run(h1)
    msg = await brain.chat([{"role": "user", "content": "hi"}])
    assert msg["content"] == "Right away, sir." and "notice" not in msg
    print("ok  free-tier model auto-pick skips models with limit 0")

    def h2(req):  # Gemini rate-limited -> retries -> local fallback
        if "11434" in str(req.url):
            return ollama(req)
        if req.url.path.endswith("/models"):
            return httpx.Response(200, json=MODELS)
        return httpx.Response(429, text="Resource exhausted, PerMinute")
    brain, ev = run(h2, {"gemini_model": "gemini-3-flash"})
    msg = await brain.chat([{"role": "user", "content": "hi"}])
    assert "local brain" in msg["notice"] and brain.cooldown_until > 0
    assert sum("retrying" in e for e in ev) == 2, ev
    print("ok  rate limit: 2 retries, then local fallback + cooldown:", msg["notice"])

    brain, _ = run(h2, key="")
    assert "No Gemini API key" in (await brain.chat([{"role": "user", "content": "hi"}]))["notice"]
    print("ok  missing key -> local fallback")

    def h3(req):
        if "11434" in str(req.url):
            return ollama(req)
        raise httpx.ConnectError("offline")
    brain, _ = run(h3)
    assert "internet" in (await brain.chat([{"role": "user", "content": "hi"}]))["notice"]
    print("ok  no internet -> local fallback")

    def h4(req):
        raise httpx.ConnectError("offline")
    brain, _ = run(h4)
    try:
        await brain.chat([{"role": "user", "content": "hi"}])
        raise AssertionError("should fail")
    except b.BrainError as e:
        assert "Ollama isn't running" in str(e)
        print("ok  everything down -> plain-English error:", e)

    def h5(req):
        body = json.loads(req.content)
        if "tools" in body:
            return httpx.Response(400, text='{"error":"registry.ollama.ai/library/gemma3:4b does not support tools"}')
        if "think" in body:
            return httpx.Response(400, text='{"error":"\\"gemma3:4b\\" does not support thinking"}')
        return httpx.Response(200, text=OLLAMA_OK)
    brain, _ = run(h5, {"brain": "ollama", "ollama_model": "gemma3:4b"})
    msg = await brain.chat([{"role": "user", "content": "hi"}], tools=[{"type": "function"}])
    assert "can't operate my tools" in msg["notice"] and "gemma3:4b" in brain.no_tools
    print("ok  local model without tool or thinking support -> chats without them and says so")

    from jarvis.brain import to_native
    native = to_native([{"role": "assistant", "content": "", "tool_calls": [{"id": "c1", "type": "function",
                         "function": {"name": "get_weather", "arguments": '{"location": "Paarl"}'}}]},
                        {"role": "tool", "tool_call_id": "c1", "content": "24C"}])
    assert native[0]["tool_calls"][0]["function"]["arguments"] == {"location": "Paarl"} and native[1]["tool_name"] == "get_weather"

    def h7(req):  # native streaming with a tool call
        lines = ['{"message":{"role":"assistant","content":"","tool_calls":[{"function":{"name":"get_time","arguments":{}}}]},"done":false}',
                 '{"message":{"role":"assistant","content":""},"done":true,"done_reason":"stop"}']
        return httpx.Response(200, text="\n".join(lines) + "\n")
    brain, _ = run(h7, {"brain": "ollama"})
    got = []
    async def on_text(t):
        got.append(t)
    msg = await brain.chat([{"role": "user", "content": "time?"}], tools=[{"type": "function"}], on_text=on_text)
    assert msg["tool_calls"][0]["function"]["name"] == "get_time" and json.loads(msg["tool_calls"][0]["function"]["arguments"]) == {}
    print("ok  Ollama native format: tool calls in, tool results out")

    def h6b(req):
        return ollama(req) if "11434" in str(req.url) else httpx.Response(400, text="API key not valid. Please pass a valid API key.")
    brain, _ = run(h6b, {"gemini_model": "gemini-3-flash"})
    assert "rejected my API key" in (await brain.chat([{"role": "user", "content": "hi"}]))["notice"]
    print("ok  bad key -> clear message")
    print("BRAIN SELF-CHECK PASSED")


asyncio.run(main())
