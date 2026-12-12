"""Original music + synthesized sound effects under the voice, mixed to -14 LUFS.
usage: .venv/bin/python audio.py VOICE.wav EVENTS.json SECONDS OUT.wav
EVENTS.json: [{"t": seconds, "k": "whoosh|hit|cash|stamp|cheer|pop|riser|swoosh"}, ...]"""
import json, sys, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt
SR = 48000
voice_path, ev_path, dur, out = sys.argv[1], sys.argv[2], float(sys.argv[3]), sys.argv[4]
N = int(dur * SR); rng = np.random.default_rng(7)
t_ = lambda s: np.arange(int(s * SR)) / SR
def env(n, a=0.005, r=0.2):
    t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / r)
def filt(x, kind, f): return sosfilt(butter(2, f, kind, fs=SR, output="sos"), x)
def put(buf, x, at, g=1.0):
    i = int(at * SR); j = min(len(buf), i + len(x));
    if i < len(buf): buf[i:j] += x[: j - i] * g
# ---- music: original synthesized track, style from env MUSIC (dark|bouncy|chiptune|funky), see music.py
import os; from music import make_music
music = make_music(os.environ.get("MUSIC", "dark"), dur) * 0.55
# ---- sound effects
def sfx(k):
    if k == "whoosh":
        n = int(0.35 * SR); x = rng.standard_normal(n); f = np.linspace(400, 3500, n); y = np.zeros(n)
        for i in range(0, n, 960): y[i:i + 960] = filt(x[i:i + 960], "bandpass", [f[i] * 0.7, f[i] * 1.3])
        return y * np.sin(np.linspace(0, np.pi, n)) * 0.5
    if k == "hit":
        n = int(0.5 * SR); t = np.arange(n) / SR
        return np.sin(2 * np.pi * (45 + 90 * np.exp(-t * 25)) * t) * env(n, 0.001, 0.18) + filt(rng.standard_normal(n), "lowpass", 2500) * env(n, 0.001, 0.04) * 0.5
    if k == "cash":
        n = int(0.6 * SR); t = np.arange(n) / SR; y = sum(np.sin(2 * np.pi * f * t) * env(n, 0.001, 0.15) for f in (2093, 2637, 3136))
        return y * 0.25 + filt(rng.standard_normal(n), "highpass", 4000) * env(n, 0.001, 0.03) * 0.3
    if k == "stamp":
        n = int(0.4 * SR); t = np.arange(n) / SR
        return np.sin(2 * np.pi * 80 * t) * env(n, 0.001, 0.08) + filt(rng.standard_normal(n), "lowpass", 900) * env(n, 0.001, 0.05)
    if k == "cheer":
        n = int(2.2 * SR); x = filt(rng.standard_normal(n), "bandpass", [500, 3000]); a = np.minimum(1, np.arange(n) / (0.3 * SR)) * np.exp(-np.arange(n) / (1.2 * SR))
        return x * a * (1 + 0.3 * np.sin(2 * np.pi * 7 * np.arange(n) / SR)) * 0.4
    if k == "pop":
        n = int(0.12 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * (900 - 500 * t / 0.12) * t) * env(n, 0.001, 0.04) * 0.5
    if k == "riser":
        n = int(1.0 * SR); t = np.arange(n) / SR; return (filt(rng.standard_normal(n), "highpass", 2000) * 0.3 + np.sin(2 * np.pi * (200 + 600 * t) * t) * 0.2) * (t / t[-1]) ** 2
    if k == "swoosh":
        return sfx("whoosh")[::-1] * 0.8
    raise ValueError(k)
fx = np.zeros(N)
for e in json.load(open(ev_path)): put(fx, sfx(e["k"]), e["t"], e.get("g", 1.0))
# ---- voice + ducking + mix
v, vsr = sf.read(voice_path); v = v if v.ndim == 1 else v.mean(1)
assert vsr == SR, "voice must be 48 kHz"
voice = np.zeros(N); voice[: min(N, len(v))] = v[:N]
envv = np.convolve(np.abs(voice), np.ones(2400) / 2400, "same"); duck = 1 - 0.55 * np.clip(envv / (envv.max() * 0.25 + 1e-9), 0, 1)
mix = voice * 1.0 + music * 0.30 * duck + fx * 0.5
fade = int(0.15 * SR); mix[:fade] *= np.linspace(0, 1, fade); mix[-fade:] *= np.linspace(1, 0, fade)
meter = pyln.Meter(SR); mix = pyln.normalize.loudness(mix, meter.integrated_loudness(mix), -14.0)
mix = np.tanh(mix * 1.1) / np.tanh(1.1)  # gentle limiter so peaks stay under 0 dBFS
mix = pyln.normalize.loudness(mix, meter.integrated_loudness(mix), -14.0); mix = np.clip(mix, -0.98, 0.98)
mix *= 10 ** (-3.01 / 20)  # the file is stereo (two equal channels), which reads 3 dB louder than this mono measure
sf.write(out, np.stack([mix, mix], 1), SR, subtype="PCM_16"); print("LUFS", round(meter.integrated_loudness(mix), 2), "peak", round(float(np.abs(mix).max()), 3))
