"""FastAPI + WebSocket server: the UI at http://localhost:4719 talks to JARVIS here."""
import asyncio
import datetime as dt
import json
import logging
import os
import time
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.responses import JSONResponse, Response
from fastapi.staticfiles import StaticFiles

from .config import BRITISH_VOICES, ROOT, SECRET_KEYS
from .core import Jarvis
from . import google_api

log = logging.getLogger("jarvis")
J = Jarvis()


async def scheduler():
    """Reminders, timers, the daily morning brief, and keeping the local model loaded."""
    last_warm = 0
    while True:
        try:
            if time.time() - last_warm > 240:  # keep the local brain in memory: no 10-second cold starts
                last_warm = time.time()
                asyncio.create_task(J.brain.keep_warm())
            for _, text in J.memory.due_reminders():
                await J.emit("step", text=f"Reminder: {text}", level="warn")
                await J.say(f"Pardon the interruption, sir. Reminder: {text}.")
            bt, today = J.s.get("brief_time") or "", dt.date.today().isoformat()
            if bt and dt.datetime.now().strftime("%H:%M") >= bt and J.s.get("last_brief") != today:
                J.s.save(last_brief=today)
                if dt.datetime.now().strftime("%H:%M") < f"{int(bt[:2]) + 3:02d}{bt[2:]}":  # skip if PC was off all morning
                    await J.handle("/brief", source="schedule")
        except Exception as e:
            log.exception("scheduler: %s", e)
        await asyncio.sleep(20)


def start_voice():
    if os.getenv("JARVIS_NO_VOICE"):
        return
    try:
        from .voice import Voice
        J.voice = Voice(J, asyncio.get_running_loop())
        J.voice.start()
    except Exception as e:  # missing audio libs must never stop text mode
        log.warning("Voice disabled: %s", e)
        J.voice = None


@asynccontextmanager
async def lifespan(app):
    start_voice()
    task = asyncio.create_task(scheduler())
    yield
    task.cancel()
    if J.voice:
        J.voice.shutdown()


app = FastAPI(lifespan=lifespan)


@app.websocket("/ws")
async def ws(sock: WebSocket):
    await sock.accept()
    J.clients.add(sock)
    await sock.send_text(json.dumps({"type": "hello", "config": J.config_info(), "events": J.events,
                                     "history": J.memory.display_history(30)}, default=str))
    try:
        while True:
            m = json.loads(await sock.receive_text())
            kind = m.get("type")
            if kind == "text":
                asyncio.create_task(J.handle(m.get("text", ""), source="text"))
            elif kind == "approve":
                J.resolve(m.get("id"), m.get("ok"))
            elif kind == "ptt" and J.voice:
                J.voice.ptt(bool(m.get("down")))
            elif kind == "stop" and J.voice:
                J.voice.stop()
    except WebSocketDisconnect:
        pass
    finally:
        J.clients.discard(sock)


@app.get("/api/settings")
def get_settings():
    return {**J.s.public(), "british_voices": BRITISH_VOICES}


EDITABLE = {"humor": int, "voice": str, "folders": list, "feeds": list, "location": str, "brief_time": str,
            "tts_speed": float, "barge_in": str, "local_model": str, "gemma_model": str, "gemini_model": str}


@app.post("/api/settings")
async def set_settings(body: dict):
    changes = {}
    for k, v in body.items():
        if k not in EDITABLE:
            continue
        if k == "voice" and v not in BRITISH_VOICES.values():
            return JSONResponse({"error": "British voices only."}, 400)
        changes[k] = [str(x).strip() for x in v if str(x).strip()] if EDITABLE[k] is list else EDITABLE[k](v)
    J.s.save(**changes)
    if "gemini_model" in changes:
        J.brain.gemini_candidates = []
    await J.emit("config")
    return {"ok": True}


@app.post("/api/key")
async def set_key(body: dict):
    if body.get("name") not in SECRET_KEYS:
        return JSONResponse({"error": "Unknown key"}, 400)
    J.s.set_secret(body["name"], body.get("value", ""))
    J.brain.gemini_candidates, J.brain.cooldown_until = [], 0
    await J.emit("config")
    return {"ok": True}


@app.get("/api/preview/{voice}")
async def preview(voice: str):
    if voice not in BRITISH_VOICES.values():
        return JSONResponse({"error": "British voices only."}, 400)
    if not (J.voice and J.voice.tts_ok):
        return JSONResponse({"error": "The voice engine isn't loaded."}, 503)
    wav = await asyncio.to_thread(J.voice.synth_wav, "Good evening, sir. All systems are online.", voice)
    return Response(wav, media_type="audio/wav")


@app.get("/api/status")
async def status():
    models = await J.brain.ollama_status()
    v = J.voice
    return {
        "Gemini": "key set" if J.s.secret("GEMINI_API_KEY") else "no key",
        "Ollama": (f"running · {len(models)} model(s)" if models is not None else "not running"),
        "Voice (Kokoro)": "ready" if v and v.tts_ok and v.engine == "kokoro" else ("Piper fallback" if v and v.tts_ok else "off"),
        "Speech-to-text": v.stt_status if v else "off",
        "Wake word": v.wake_status if v else "off",
        "Microphone": v.mic_status if v else "off",
        "Memory": f"{len(J.memory.all_facts())} facts",
        "Weather": "Open-Meteo",
        "Web search": "DuckDuckGo",
        "News": f"{len(J.s['feeds'])} feed(s)",
        "Files": f"{len(J.s['folders'])} folder(s)",
        "Google": "connected" if google_api.is_connected() else "not set up",
    }


@app.get("/api/galaxy")
def galaxy():
    """Allowlisted folders as a node tree for the 3D view (capped so a GTX 1650 stays smooth)."""
    nodes, links, cap = [], [], 600
    for folder in J.s["folders"]:
        root = Path(folder).expanduser()
        if not root.is_dir():
            continue
        nodes.append({"id": str(root), "name": root.name, "dir": True, "depth": 0})
        for dirpath, dirs, files in os.walk(root):
            dirs[:] = sorted(d for d in dirs if not d.startswith(".") and d not in ("node_modules", "__pycache__"))
            depth = len(Path(dirpath).relative_to(root).parts)
            if depth >= 3:
                dirs[:] = []
            for n in dirs + sorted(files)[:40]:
                p = Path(dirpath) / n
                nodes.append({"id": str(p), "name": n, "dir": n in dirs, "depth": depth + 1})
                links.append([str(dirpath), str(p)])
                if len(nodes) >= cap:
                    return {"nodes": nodes, "links": links}
    return {"nodes": nodes, "links": links}


app.mount("/", StaticFiles(directory=ROOT / "web", html=True), name="web")
