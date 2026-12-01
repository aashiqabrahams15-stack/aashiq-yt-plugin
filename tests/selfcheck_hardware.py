"""Runs the real --check code with a FAKE sound card: the 'microphone' plays synthesised speech.
Run: python -m tests.selfcheck_hardware"""
import types

import numpy as np

from jarvis.check import run_check
from jarvis.voice import RATE, TTS

a, sr = TTS().synth("Hey Jarvis! What's the weather in Paarl?", "bm_george", 1.0)
speech = (np.interp(np.arange(0, len(a), sr / RATE), np.arange(len(a)), a) * 20000).astype(np.int16)
clip = np.concatenate([np.zeros(RATE // 2, np.int16), speech, np.zeros(5 * RATE, np.int16)])[:5 * RATE]
played = []
sd = types.SimpleNamespace(
    query_devices=lambda kind: {"name": f"Fake {kind}"},
    play=lambda audio, sr: played.append(len(audio) / sr), wait=lambda: None,
    rec=lambda n, samplerate, channels, dtype: clip[:n].reshape(-1, 1))
answers = []
res = run_check(ask=lambda q: answers.append(q) or "y", sd=sd)
names = {n: ok for n, ok, _ in res}
assert played and played[0] > 2, "JARVIS should have spoken through the speakers"
assert any(k.startswith("Microphone") and v for k, v in names.items())
assert any(k.startswith("Wake word") and v for k, v in names.items()), names
assert names.get("Speech-to-text understood you"), names
assert any(k.startswith("Local brain") and v for k, v in names.items()), names
print("HARDWARE CHECK SELF-CHECK PASSED")
