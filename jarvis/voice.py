"""100% local voice: openWakeWord ("Hey Jarvis") -> faster-whisper -> JARVIS -> Kokoro British TTS (Piper fallback).
Conversation mode: after JARVIS answers he keeps listening a few seconds, so you can reply without the wake word."""
import asyncio
import base64
import io
import logging
import queue
import re
import threading
import time
import wave

import numpy as np

from .config import MODELS, ROOT, Settings, BRITISH_VOICES

log = logging.getLogger("jarvis.voice")
RATE, FRAME = 16000, 1280  # openWakeWord wants 80 ms frames of 16 kHz int16
FOLLOW_UP_S = 8
KOKORO = MODELS / "kokoro-v1.0.onnx"
VOICES = MODELS / "voices-v1.0.bin"
PIPER = MODELS / "en_GB-alan-medium.onnx"
DOWNLOADS = {
    KOKORO: "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx",
    VOICES: "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin",
    PIPER: "https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_GB/alan/medium/en_GB-alan-medium.onnx",
    PIPER.with_suffix(".onnx.json"): "https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_GB/alan/medium/en_GB-alan-medium.onnx.json",
}
# Biases Whisper towards words a South African speaker is likely to use.
STT_PROMPT = "Hey Jarvis. Paarl, Cape Town, Stellenbosch, Johannesburg, rand, braai, lekker, sir."


def speakable(text):
    """What gets spoken: file paths become just the file name, links become 'the link'."""
    text = re.sub(r"https?://\S+", "the link", text)
    text = re.sub(r"(?:[A-Za-z]:)?(?:[\\/][^\\/\s]+)+[\\/]([^\\/\s]+)", r"\1", text)
    return text.replace("_", " ")


def ensure_models(progress=print):
    import httpx
    for path, url in DOWNLOADS.items():
        if path.exists() and path.stat().st_size > 1000:
            continue
        progress(f"Downloading {path.name} …")
        tmp = path.with_suffix(path.suffix + ".part")
        with httpx.stream("GET", url, follow_redirects=True, timeout=60) as r:
            r.raise_for_status()
            with tmp.open("wb") as f:
                for chunk in r.iter_bytes(1 << 20):
                    f.write(chunk)
        tmp.replace(path)


def _gpu_dlls():
    """Windows: make the free NVIDIA libraries setup.py installed findable, so Whisper can use the GPU."""
    import os
    import sys
    if sys.platform != "win32":
        return
    try:
        import nvidia.cublas
        import nvidia.cudnn
        for pkg in (nvidia.cublas, nvidia.cudnn):
            d = os.path.join(list(pkg.__path__)[0], "bin")
            if os.path.isdir(d):
                os.add_dll_directory(d)
                os.environ["PATH"] = d + os.pathsep + os.environ["PATH"]
    except Exception:
        pass  # no NVIDIA libraries: Whisper runs on the CPU instead


def load_whisper(name, use_gpu=False):
    """use_gpu only after gpu_works() proved it in a separate process: broken NVIDIA DLLs can hard-crash Python."""
    _gpu_dlls()
    from faster_whisper import WhisperModel
    for device, ctype in ((("cuda", "int8_float16"),) if use_gpu else ()) + (("cpu", "int8"),):
        try:
            m = WhisperModel(name, device=device, compute_type=ctype, download_root=str(MODELS / "whisper"))
            return m, f"{name} on {'GPU' if device == 'cuda' else 'CPU'}"
        except Exception as e:
            log.info("Whisper on %s failed: %s", device, e)
    return None, "failed to load"


def gpu_probe():
    """Run in a throwaway process: load Whisper on the GPU and transcribe one second of silence."""
    _gpu_dlls()
    from faster_whisper import WhisperModel
    m = WhisperModel(Settings()["whisper_model"], device="cuda", compute_type="int8_float16", download_root=str(MODELS / "whisper"))
    list(m.transcribe(np.zeros(RATE, np.float32), language="en")[0])
    print("GPU_OK")


def gpu_works(python=None):
    """True if Whisper runs on the NVIDIA GPU. Tested in a subprocess so a crash can't take JARVIS down."""
    import subprocess
    import sys
    try:
        r = subprocess.run([python or sys.executable, "-c", "from jarvis.voice import gpu_probe; gpu_probe()"],
                           cwd=ROOT, capture_output=True, text=True, timeout=600)
        return "GPU_OK" in r.stdout
    except Exception:
        return False


def to_wav(samples, sr):
    buf = io.BytesIO()
    with wave.open(buf, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes((np.clip(samples, -1, 1) * 32767).astype("<i2").tobytes())
    return buf.getvalue()


class TTS:
    """British voices only: Kokoro bm_* with en-gb pronunciation, or Piper en_GB-alan."""

    def __init__(self):
        self.engine, self.kokoro, self.piper = None, None, None
        try:
            from kokoro_onnx import Kokoro
            self.kokoro = Kokoro(str(KOKORO), str(VOICES))
            self.engine = "kokoro"
        except Exception as e:
            log.warning("Kokoro unavailable (%s); trying Piper.", e)
            from piper import PiperVoice
            self.piper = PiperVoice.load(str(PIPER))
            self.engine = "piper"

    def synth(self, text, voice, speed=0.9):
        if voice not in BRITISH_VOICES.values():
            voice = "bm_lewis"
        if self.kokoro:
            return self.kokoro.create(text, voice=voice, speed=speed, lang="en-gb")
        from piper import SynthesisConfig
        chunks = list(self.piper.synthesize(text, syn_config=SynthesisConfig(length_scale=1 / speed)))
        audio = np.concatenate([c.audio_float_array for c in chunks]) if chunks else np.zeros(1, np.float32)
        return audio, chunks[0].sample_rate if chunks else 22050


class Voice:
    def __init__(self, jarvis, loop):
        self.j, self.loop = jarvis, loop
        self.tts, self.tts_ok, self.engine = None, False, None
        self.stt, self.stt_status = None, "loading…"
        self.wake_status, self.mic_status = "loading…", "starting…"
        self.q, self.speaking, self.stop_flag = queue.Queue(), False, threading.Event()
        self.ptt_down, self.follow_up_until, self.running = False, 0.0, True
        self.out_ok = self._has_output()
        try:
            self.tts = TTS()
            self.tts_ok, self.engine = True, self.tts.engine
        except Exception as e:
            log.warning("No TTS: %s", e)

    @staticmethod
    def _has_output():
        try:
            import sounddevice as sd
            sd.query_devices(kind="output")
            return True
        except Exception:
            return False  # no speakers on this machine: audio is played by the browser instead

    def start(self):
        threading.Thread(target=self._speaker, daemon=True).start()
        threading.Thread(target=self._listener, daemon=True).start()

    def shutdown(self):
        self.running = False
        self.stop()

    def _emit(self, type, **data):
        try:
            asyncio.run_coroutine_threadsafe(self.j.emit(type, **data), self.loop)
        except RuntimeError:
            pass  # event loop already closed (shutting down)

    # ---------------- speaking ----------------
    def synth_wav(self, text, voice):
        return to_wav(*self.tts.synth(text, voice, self.j.s["tts_speed"]))

    def enqueue(self, text):
        self.stop_flag.clear()
        self.q.put(text)

    async def drain(self):
        while self.running and (self.speaking or not self.q.empty()):
            await asyncio.sleep(0.05)

    def stop(self):
        """Interrupt: drop queued sentences and cut the current one off."""
        self.stop_flag.set()
        while not self.q.empty():
            try:
                self.q.get_nowait()
            except queue.Empty:
                break
        try:
            import sounddevice as sd
            sd.stop()
        except Exception:
            pass
        self._emit("stop_audio")

    def _speaker(self):
        while self.running:
            text = self.q.get()
            if self.stop_flag.is_set():
                continue
            self.speaking = True
            self._emit("status", state="speaking")
            try:
                audio, sr = self.tts.synth(speakable(text), self.j.s["voice"], self.j.s["tts_speed"])
                if self.stop_flag.is_set():
                    continue
                if self.out_ok:
                    import sounddevice as sd
                    sd.play(audio, sr)
                    t0 = time.time()
                    while time.time() - t0 < len(audio) / sr and not self.stop_flag.is_set():
                        i = int((time.time() - t0) * sr)
                        level = float(np.abs(audio[i:i + 800]).mean()) if i < len(audio) else 0.0
                        self._emit("level", value=round(min(1.0, level * 6), 2))  # drives the glowing core
                        time.sleep(0.08)
                    sd.stop()
                else:
                    self._emit("audio", wav=base64.b64encode(to_wav(audio, sr)).decode())
                    end = time.time() + len(audio) / sr
                    while time.time() < end and not self.stop_flag.is_set():
                        time.sleep(0.05)
            except Exception as e:
                log.warning("TTS failed: %s", e)
                self._emit("step", text=f"Voice output failed: {e}", level="warn")
            finally:
                if self.q.empty():
                    self.speaking = False
                    self._emit("status", state="idle")

    # ---------------- listening ----------------
    def expect_reply(self, seconds=FOLLOW_UP_S):
        self.follow_up_until = time.time() + seconds

    def ptt(self, down):
        self.ptt_down = down
        if down:
            self.stop()

    def _load_stt(self):
        self.stt, self.stt_status = load_whisper(self.j.s["whisper_model"], self.j.s.get("whisper_gpu", False))

    def transcribe(self, pcm16):
        segs, _ = self.stt.transcribe(pcm16.astype(np.float32) / 32768, language="en", beam_size=5,
                                      initial_prompt=STT_PROMPT, vad_filter=True)
        return " ".join(s.text.strip() for s in segs).strip()

    def _load_wake(self):
        import openwakeword
        from openwakeword.model import Model
        openwakeword.utils.download_models(["hey_jarvis"])
        m = Model(wakeword_models=["hey_jarvis"], inference_framework="onnx")
        self.wake_status = "listening for “Hey Jarvis”"
        return m

    def _listener(self):
        threading.Thread(target=self._load_stt, daemon=True).start()
        try:
            wake = self._load_wake()
        except Exception as e:
            wake, self.wake_status = None, f"off ({e})"
        try:
            import sounddevice as sd
            stream = sd.InputStream(samplerate=RATE, channels=1, dtype="int16", blocksize=FRAME)
            stream.start()
            self.mic_status = "on"
        except Exception as e:
            self.mic_status = "no microphone found"
            self._emit("step", text="I can't find a microphone, sir. Text and push-to-talk buttons still work; "
                                    "plug in a mic and restart me for voice.", level="warn")
            self._emit("config")
            return
        self._emit("config")
        noise = self._calibrate(stream)
        while self.running:
            frame = stream.read(FRAME)[0][:, 0]
            rms = float(np.sqrt(np.mean(frame.astype(np.float32) ** 2)))
            triggered = self.ptt_down or time.time() < self.follow_up_until
            if wake is not None and not triggered:
                score = max(wake.predict(frame).values())
                if score > 0.5:
                    wake.reset()
                    triggered = True
            if not triggered and self.speaking and self.j.s["barge_in"] == "voice" and rms > noise * 6:
                triggered = True  # you started talking over him
            if triggered:
                if self.speaking:
                    self.stop()
                self.follow_up_until = 0
                self._record_and_send(stream, noise)

    def _calibrate(self, stream):
        levels = [np.sqrt(np.mean(stream.read(FRAME)[0].astype(np.float32) ** 2)) for _ in range(12)]
        return max(150.0, float(np.median(levels)))

    def _record_and_send(self, stream, noise):
        self._emit("status", state="listening")
        frames, heard, silent, start = [], False, 0, time.time()
        thresh = noise * 3
        while self.running:
            f = stream.read(FRAME)[0][:, 0]
            frames.append(f)
            loud = np.sqrt(np.mean(f.astype(np.float32) ** 2)) > thresh
            heard = heard or loud
            silent = 0 if loud else silent + 1
            if self.ptt_down:
                continue  # push-to-talk: record until the button is released
            if (heard and silent > 10) or (not heard and time.time() - start > 5) or time.time() - start > 20:
                break  # ~0.8 s of silence ends the sentence
        if not heard or self.stt is None:
            self._emit("status", state="idle")
            if heard:
                self._emit("step", text="Speech recognition is still loading…", level="warn")
            return
        self._emit("status", state="thinking")
        text = self.transcribe(np.concatenate(frames))
        if not text or len(text) < 2:
            self._emit("status", state="idle")
            return
        fut = asyncio.run_coroutine_threadsafe(self.j.handle(text, source="voice"), self.loop)
        try:
            fut.result(timeout=300)
        except Exception:
            pass
        while self.speaking or not self.q.empty():
            time.sleep(0.05)
        self.expect_reply()  # conversation mode: carry on without saying "Hey Jarvis" again
        self._emit("status", state="follow_up")


def make_samples():
    """Generate a sample of every British voice, play it, and save your favourite as the default."""
    ensure_models()
    tts = TTS()
    out = ROOT / "voice_samples"
    out.mkdir(exist_ok=True)
    names = list(BRITISH_VOICES)
    for i, n in enumerate(names, 1):
        audio, sr = tts.synth("Good evening, sir. All systems are online.", BRITISH_VOICES[n], 0.9)
        (out / f"{BRITISH_VOICES[n]}.wav").write_bytes(to_wav(audio, sr))
        print(f"{i}. {n.title()}  ->  voice_samples/{BRITISH_VOICES[n]}.wav")
        try:
            import sounddevice as sd
            sd.play(audio, sr)
            sd.wait()
        except Exception:
            pass
    pick = input(f"Which voice do you like best? (1-{len(names)}, Enter = keep current): ").strip()
    if pick.isdigit() and 1 <= int(pick) <= len(names):
        Settings().save(voice=BRITISH_VOICES[names[int(pick) - 1]])
        print(f"Saved {names[int(pick) - 1].title()} as JARVIS's voice.")
