"""One brain interface, two free backends. Both speak the OpenAI chat format:
Gemini via its OpenAI-compatible endpoint (free AI Studio key), Ollama via /v1."""
import asyncio
import os
import re
import time

import httpx

GEMINI_URL = os.getenv("GEMINI_BASE_URL", "https://generativelanguage.googleapis.com/v1beta/openai")
OLLAMA_URL = os.getenv("OLLAMA_URL", "http://localhost:11434").rstrip("/")
SKIP = ("image", "tts", "audio", "live", "embedding", "robotics", "computer", "learnlm", "nano")


class BrainError(Exception):
    """Carries a plain-English message JARVIS can say out loud."""


def rank_gemini(ids):
    """Best free-tier candidates first: Flash family, newest version, stable before preview, Lite last."""
    def key(i):
        v = re.search(r"gemini-(\d+(?:\.\d+)?)", i)
        return (("lite" in i), -float(v.group(1)) if v else 0, ("preview" in i or "exp" in i), len(i))
    ids = [i.removeprefix("models/") for i in ids]
    return sorted([i for i in ids if "flash" in i and not any(s in i for s in SKIP)], key=key)


class Brain:
    def __init__(self, settings, emit):
        self.s, self.emit = settings, emit
        self.http = httpx.AsyncClient(timeout=httpx.Timeout(120, connect=5))
        self.gemini_candidates, self.cooldown_until = [], 0.0
        self.no_tools = set()  # local models that refused tool calls

    @property
    def active_label(self):
        if self.s["brain"] == "gemini":
            return f"Gemini · {self.s['gemini_model'] if self.s['gemini_model'] != 'auto' else (self.gemini_candidates[:1] or ['auto'])[0]}"
        return f"Local · {self.s['ollama_model']}"

    async def chat(self, messages, tools=None):
        """Returns an OpenAI-style assistant message dict. Falls back Gemini -> local on limits/outages."""
        if self.s["brain"] == "gemini" and time.time() >= self.cooldown_until:
            try:
                return await self._gemini(messages, tools)
            except BrainError as e:
                await self.emit("step", text=f"{e} Falling back to the local brain.", level="warn")
                note = str(e)
            try:
                msg = await self._ollama(messages, tools)
                msg["notice"] = note + " I've answered with my local brain for now, sir."
                return msg
            except BrainError as e2:
                raise BrainError(f"{note} And my local brain is unavailable too: {e2}") from None
        if self.s["brain"] == "gemini":
            await self.emit("step", text="Gemini is cooling down after a rate limit; using the local brain.", level="warn")
        return await self._ollama(messages, tools)

    # ---------- Gemini ----------
    async def _gemini_models(self, key):
        if self.s["gemini_model"] != "auto":
            return [self.s["gemini_model"]]
        if not self.gemini_candidates:
            r = await self.http.get(f"{GEMINI_URL}/models", headers={"Authorization": f"Bearer {key}"})
            if r.status_code in (400, 401, 403):
                raise BrainError("Gemini rejected my API key. Please check GEMINI_API_KEY in settings.")
            r.raise_for_status()
            self.gemini_candidates = rank_gemini([m["id"] for m in r.json().get("data", [])])
            if not self.gemini_candidates:
                raise BrainError("I couldn't find a free Gemini Flash model on this key.")
            await self.emit("config")
        return list(self.gemini_candidates)

    async def _gemini(self, messages, tools):
        key = os.getenv("GEMINI_API_KEY", "").strip()
        if not key:
            raise BrainError("No Gemini API key is set.")
        try:
            models = await self._gemini_models(key)
            for model in models:
                for attempt, wait in enumerate((0, 3, 8)):
                    if wait:
                        await self.emit("step", text=f"Gemini is rate-limiting me; retrying in {wait} seconds…", level="warn")
                        await asyncio.sleep(wait)
                    body = {"model": model, "messages": messages}
                    if tools:
                        body["tools"] = tools
                    r = await self.http.post(f"{GEMINI_URL}/chat/completions", json=body,
                                             headers={"Authorization": f"Bearer {key}"})
                    if r.status_code == 200:
                        return r.json()["choices"][0]["message"]
                    text = r.text[:2000]
                    if r.status_code == 429:
                        if "limit: 0" in text or "limit\": 0" in text:  # model not on this free tier
                            break
                        if "PerDay" in text or "per day" in text.lower():
                            self.cooldown_until = time.time() + 3600
                            raise BrainError("I've used up today's free Gemini allowance.")
                        continue
                    if r.status_code in (401, 403) or (r.status_code == 400 and "API key" in text):
                        raise BrainError("Gemini rejected my API key. Please check GEMINI_API_KEY in settings.")
                    if r.status_code == 404:
                        break  # model gone; try the next candidate
                    raise BrainError(f"Gemini returned an error ({r.status_code}).")
                else:
                    self.cooldown_until = time.time() + 60
                    raise BrainError("Gemini's free-tier rate limit has been reached.")
            raise BrainError("None of the Gemini models are available on the free tier right now.")
        except httpx.TransportError:
            raise BrainError("I can't reach Gemini; the internet appears to be down.") from None

    # ---------- Ollama ----------
    async def _ollama(self, messages, tools):
        model = self.s["ollama_model"]
        body = {"model": model, "messages": messages, "reasoning_effort": "none"}  # no slow "thinking" on a GTX 1650
        if tools and model not in self.no_tools:
            body["tools"] = tools
        try:
            r = await self.http.post(f"{OLLAMA_URL}/v1/chat/completions", json=body)
        except httpx.TransportError:
            raise BrainError("Ollama isn't running. Start the Ollama app, then try again.") from None
        if r.status_code == 400 and "tools" in r.text and "tools" in body:
            self.no_tools.add(model)
            await self.emit("step", text=f"{model} can't use tools; chatting without them.", level="warn")
            msg = await self._ollama(messages, None)
            msg["notice"] = f"Note, sir: {model} can't operate my tools, so I can only chat on this brain."
            return msg
        if r.status_code == 404:
            raise BrainError(f"The local model {model} isn't downloaded. Run: ollama pull {model}")
        if r.status_code != 200:
            raise BrainError(f"Ollama returned an error ({r.status_code}): {r.text[:200]}")
        return r.json()["choices"][0]["message"]

    async def ollama_status(self):
        try:
            r = await self.http.get(f"{OLLAMA_URL}/api/tags", timeout=2)
            return [m["name"] for m in r.json().get("models", [])]
        except Exception:
            return None
