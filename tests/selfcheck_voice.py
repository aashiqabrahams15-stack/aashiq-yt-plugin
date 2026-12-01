"""Voice pipeline self-check with a FAKE microphone fed by synthesised speech (works without a mic).
Checks: wake word fires on "Hey Jarvis", Whisper transcribes the command, JARVIS gets it, follow-up mode opens.
Run: python -m tests.selfcheck_voice"""
import asyncio
import sys
import time
import types

import numpy as np

from jarvis.voice import TTS, Voice, RATE, FRAME


def speech16k(tts, text, voice):
    a, sr = tts.synth(text, voice, 1.0)
    idx = np.arange(0, len(a), sr / RATE)  # resample to 16 kHz
    return (np.interp(idx, np.arange(len(a)), a) * 20000).astype(np.int16)


class FakeStream:
    def __init__(self, audio):
        self.audio, self.pos = audio, 0

    def start(self):
        pass

    def read(self, n):
        chunk = self.audio[self.pos:self.pos + n]
        self.pos += n
        if len(chunk) < n:
            chunk = np.concatenate([chunk, (np.random.randn(n - len(chunk)) * 30).astype(np.int16)])
            time.sleep(n / RATE)  # after the clip: real-time silence
        return chunk.reshape(-1, 1), False


async def main():
    tts = TTS()
    noise = lambda s: (np.random.randn(int(RATE * s)) * 30).astype(np.int16)
    audio = np.concatenate([noise(1.5), speech16k(tts, "Hey Jarvis!", "bm_george"), noise(0.3),
                            speech16k(tts, "What's the weather like in Paarl today?", "bm_george"), noise(2)])
    fake_sd = types.SimpleNamespace(InputStream=lambda **k: FakeStream(audio), query_devices=lambda **k: (_ for _ in ()).throw(RuntimeError()),
                                    stop=lambda: None)
    sys.modules["sounddevice"] = fake_sd
    got, events = [], []

    class FakeJarvis:
        s = {"whisper_model": "small.en", "barge_in": "wake", "voice": "bm_lewis", "tts_speed": 0.9}

        async def emit(self, t, **d):
            events.append((t, d))

        async def handle(self, text, source):
            got.append((text, source))

    v = Voice(FakeJarvis(), asyncio.get_running_loop())
    v._load_stt()
    print("STT:", v.stt_status)
    v.start()
    t0 = time.time()
    while not got and time.time() - t0 < 120:
        await asyncio.sleep(0.2)
    print("heard:", got)
    assert got and got[0][1] == "voice", "no command received"
    assert "weather" in got[0][0].lower() and "paarl" in got[0][0].lower(), got
    await asyncio.sleep(0.5)
    assert any(t == "status" and d.get("state") == "follow_up" for t, d in events), "follow-up mode not entered"
    assert v.wake_status.startswith("listening"), v.wake_status
    print("VOICE SELF-CHECK PASSED (wake word -> Whisper -> JARVIS -> follow-up mode)")
    v.running = False


from jarvis.voice import speakable
assert speakable("at C:\\Users\\A\\Documents\\Maths_notes.txt. See https://x.co/a") == "at Maths notes.txt. See the link"
assert speakable("It is 24.5 degrees. R1/2 price.") == "It is 24.5 degrees. R1/2 price."
print("SPEAKABLE CHECK PASSED (paths -> file names, links -> 'the link')")

asyncio.run(main())


async def interrupt_check():
    """Interrupting: stop() must cut JARVIS off mid-sentence and drop queued sentences."""
    events = []

    class J:
        s = {"voice": "bm_lewis", "tts_speed": 0.9}

        async def emit(self, t, **d):
            events.append(t)
    v = Voice(J(), asyncio.get_running_loop())
    v.out_ok = False
    import threading
    threading.Thread(target=v._speaker, daemon=True).start()
    v.enqueue("This is a rather long sentence that JARVIS would normally take several seconds to say, sir.")
    v.enqueue("And this second sentence should never be spoken.")
    t0 = time.time()
    while "audio" not in events:  # wait until he is actually talking
        await asyncio.sleep(0.02)
    t0 = time.time()
    await asyncio.sleep(0.3)
    v.stop()
    await v.drain()
    took = time.time() - t0
    assert took < 1 and "stop_audio" in events and events.count("audio") == 1, (took, events)
    print(f"INTERRUPT CHECK PASSED (stopped after {took:.1f}s, second sentence dropped)")

asyncio.run(interrupt_check())
