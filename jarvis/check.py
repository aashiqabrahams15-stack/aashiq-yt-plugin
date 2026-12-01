"""Hardware check for your real PC:  python main.py --check
Tests speakers, microphone, "Hey Jarvis", speech-to-text, the GPU, the local brain's speed and the Windows controls,
then prints a pass/fail list with the fix for anything that failed."""
import json
import shutil
import sys
import time

import numpy as np

from .config import Settings
from .voice import FRAME, RATE, TTS, gpu_works, load_whisper

G, R, Y, B, X = "\033[92m", "\033[91m", "\033[93m", "\033[1m", "\033[0m"


def yes(ask, q):
    return ask(f"   {q} [y/n]: ").strip().lower().startswith("y")


def run_check(ask=input, sd=None):
    import os
    os.system("")  # colours in the Windows terminal
    if sd is None:
        try:
            import sounddevice as sd
        except Exception:
            sd = None
    s, results = Settings(), []

    def result(name, ok, fix=""):
        results.append((name, ok, fix))
        print(f"   {G + '✓' if ok else R + '✗'} {name}{X}" + ("" if ok else f"\n     {Y}fix: {fix}{X}"))

    print(f"{B}JARVIS hardware check{X}\n")

    print(f"{B}1. Speakers{X}")
    tts = TTS()
    try:
        out = sd.query_devices(kind="output")
        print(f"   playing on: {out['name']}")
        audio, sr = tts.synth("Good evening, sir. If you can hear me, the speakers work.", s["voice"], s["tts_speed"])
        sd.play(audio, sr)
        sd.wait()
        result("Speakers + British voice", yes(ask, "Did you hear JARVIS speak?"),
               "Windows Settings > System > Sound > Output: pick your speakers/headphones and turn the volume up.")
    except Exception as e:
        result("Speakers + British voice", False, f"No usable speaker ({e}). Plug in speakers/headphones. "
               "JARVIS will play his voice through the browser meanwhile.")

    print(f"\n{B}2. Microphone, “Hey Jarvis” and speech-to-text{X}")
    rec = None
    try:
        mic = sd.query_devices(kind="input")
        print(f"   recording from: {mic['name']}")
        ask("   Press Enter, then say clearly:  “Hey Jarvis… what's the weather in Paarl?”  (5 seconds) ")
        rec = sd.rec(int(5 * RATE), samplerate=RATE, channels=1, dtype="int16")
        sd.wait()
        rec = rec[:, 0]
        level = float(np.sqrt(np.mean(rec.astype(np.float32) ** 2)))
        result(f"Microphone (loudness {level:.0f})", level > 120,
               "Too quiet: Windows Settings > Privacy & security > Microphone > allow desktop apps; "
               "Settings > System > Sound > Input: choose your mic and raise its volume.")
    except Exception as e:
        result("Microphone", False, f"No microphone found ({e}). Plug one in (a headset works best), "
               "then Windows Settings > Privacy & security > Microphone > allow desktop apps.")

    if rec is not None:
        try:
            import openwakeword
            from openwakeword.model import Model
            openwakeword.utils.download_models(["hey_jarvis"])
            wake = Model(wakeword_models=["hey_jarvis"], inference_framework="onnx")
            best = max(max(wake.predict(rec[i:i + FRAME]).values()) for i in range(0, len(rec) - FRAME, FRAME))
            result(f"Wake word “Hey Jarvis” (score {best:.2f}, needs 0.50)", best > 0.5,
                   "Say “Hey Jarvis” a bit slower and louder, with a short pause after it; move closer to the mic.")
        except Exception as e:
            result("Wake word", False, f"{e}. Run: python setup.py")

    print(f"\n{B}3. Graphics card (GTX 1650) for speech-to-text{X}")
    if shutil.which("nvidia-smi"):
        print("   testing Whisper on the GPU in a safe separate process (up to a minute)…")
        ok = gpu_works()
        s.save(whisper_gpu=ok)
        result("Speech-to-text on the GPU", ok, "Using the CPU instead (works, just slower). To retry: update your NVIDIA "
               "driver from nvidia.com, run  python setup.py , then  python main.py --check .")
    else:
        s.save(whisper_gpu=False)
        result("NVIDIA GPU detected", False, "nvidia-smi not found: install/update the NVIDIA driver from nvidia.com. "
               "Speech-to-text uses the CPU meanwhile.")

    if rec is not None:
        model, where = load_whisper(s["whisper_model"], s.get("whisper_gpu", False))
        if model:
            t = time.time()
            segs, _ = model.transcribe(rec.astype(np.float32) / 32768, language="en", beam_size=5, vad_filter=True,
                                       initial_prompt="Hey Jarvis. Paarl, Cape Town, Stellenbosch, sir.")
            text = " ".join(x.text.strip() for x in segs).strip()
            print(f"   heard ({where}, {time.time() - t:.1f}s): “{text}”")
            result("Speech-to-text understood you", yes(ask, "Is that what you said (roughly)?"),
                   "Set WHISPER_MODEL=medium.en in .env for better accent accuracy (slower), then run this check again.")

    print(f"\n{B}4. Local brain speed{X}")
    try:
        import httpx
        m = s["local_model"]
        t = time.time()
        from .brain import NUM_CTX
        with httpx.stream("POST", "http://localhost:11434/api/chat", timeout=300, json={
                "model": m, "stream": True, "think": False, "keep_alive": "1h", "options": {"num_ctx": NUM_CTX},
                "messages": [{"role": "user", "content": "Say: Good evening, sir."}]}) as r:
            first = None
            for line in r.iter_lines():
                if first is None and line.strip() and (json.loads(line).get("message") or {}).get("content"):
                    first = time.time() - t
        ps = httpx.get("http://localhost:11434/api/ps", timeout=5).json().get("models", [])
        gpu = next((p.get("size_vram", 0) / max(1, p.get("size", 1)) for p in ps if p["name"].startswith(m.split(":")[0])), 0)
        where = f"{gpu:.0%} of the model on the GPU" if shutil.which("nvidia-smi") else "running on the CPU (no NVIDIA driver found)"
        print(f"   {m}: first words after {first or 0:.1f}s (includes loading), {where}")
        result(f"Local brain {m}", first is not None, f"Run: ollama pull {m}")
    except Exception as e:
        result("Local brain (Ollama)", False, "Ollama isn't running: open the Ollama app (install from ollama.com/download/windows).")

    print(f"\n{B}5. Windows controls{X}")
    if sys.platform != "win32":
        print("   (skipped: not Windows)")
    else:
        from . import tools as T

        class J:
            s = Settings()
            async def emit(self, *a, **k): pass
            async def approve(self, d): return True
        j = J()
        if yes(ask, "Test volume? (goes up 10%, then back down)"):
            T.set_volume(j, "up"); time.sleep(1.5); T.set_volume(j, "down")
            result("Volume control", yes(ask, "Did you see the volume change?"), "Report this; media keys may be disabled on your keyboard driver.")
        if yes(ask, "Test opening an app? (opens Notepad)"):
            T.open_app(j, "notepad")
            result("Open apps", yes(ask, "Did Notepad open? (you can close it)"), "Report this.")
        out = T.take_screenshot(j)
        result("Screenshot", "Saved" in out, out)
        print("   (lock screen not tested here: say “lock my PC” to JARVIS; he'll ask you first)")

    bad = [r for r in results if not r[1]]
    print(f"\n{B}Summary{X}: {len(results) - len(bad)}/{len(results)} passed")
    for name, _, fix in bad:
        print(f"   {R}✗ {name}{X}: {fix}")
    print(f"\n{G}{B}All good — JARVIS is ready, sir.{X}" if not bad else f"\n{Y}Fix the items above, then run: python main.py --check{X}")
    return results
