"""Original synthesized background music (no samples, no copyright). make_music(style, seconds) -> mono float array at 48 kHz.
styles: dark (old moody beat), bouncy (128 bpm major, claps + square arps), chiptune (140 bpm 8-bit), funky (110 bpm swung bells + slap bass)"""
import numpy as np
from scipy.signal import butter, sosfilt
SR = 48000
rng = np.random.default_rng(11)
def t_(s): return np.arange(int(s * SR)) / SR
def env(n, a=0.005, r=0.2):
    t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / r)
def filt(x, kind, f): return sosfilt(butter(2, f, kind, fs=SR, output="sos"), x)
def put(buf, x, at, g=1.0):
    i = int(at * SR); j = min(len(buf), i + len(x))
    if 0 <= i < len(buf): buf[i:j] += x[: j - i] * g
def sq(f, n, duty=0.5): t = np.arange(n) / SR; return np.where((t * f) % 1 < duty, 1.0, -1.0)
def tri(f, n): t = np.arange(n) / SR; return 2 * np.abs(2 * ((t * f) % 1) - 1) - 1
def kick(): t = t_(0.3); return np.sin(2 * np.pi * (48 + 140 * np.exp(-t * 32)) * t) * env(len(t), 0.001, 0.11)
def clap():
    n = int(0.22 * SR); x = filt(rng.standard_normal(n), "bandpass", [900, 4000]); e = env(n, 0.001, 0.06)
    for d in (0.008, 0.016): e[int(d * SR):] += env(n - int(d * SR), 0.001, 0.02) * 0.6
    return x * e * 0.7
def hat(r=0.015): n = int(0.06 * SR); return filt(rng.standard_normal(n), "highpass", 7500) * env(n, 0.001, r) * 0.35
def note(m): return 440 * 2 ** ((m - 69) / 12)

def make_music(style, dur):
    N = int(dur * SR); out = np.zeros(N)
    if style == "bouncy":  # C - G - Am - F, 128 bpm
        bpm = 128; b = 60 / bpm; prog = [(48, [60, 64, 67]), (43, [55, 59, 62]), (45, [57, 60, 64]), (41, [53, 57, 60])]
        lead = [72, 76, 79, 76, 74, 79, 77, 74, 72, 76, 81, 79, 77, 76, 74, 72]
        for i in range(int(dur / b) + 1):
            at = i * b; root, ch = prog[(i // 4) % 4]
            put(out, kick(), at, 0.9)
            if i % 2: put(out, clap(), at, 0.5)
            put(out, hat(), at + b / 2, 0.45)
            for k, off in enumerate((0, 0.5)):  # bouncy octave bass
                n = int(b * 0.42 * SR); put(out, filt(sq(note(root + 12 * k), n, 0.3), "lowpass", 900) * env(n, 0.003, 0.12), at + off * b, 0.22)
            for k in range(4):  # square arpeggio 16ths
                n = int(b / 4 * 0.9 * SR); put(out, filt(sq(note(ch[k % 3] + 12), n, 0.25), "lowpass", 3500) * env(n, 0.002, 0.05), at + k * b / 4, 0.045)
            if (i // 8) % 2 == 1:  # lead melody every other phrase
                n = int(b * 0.5 * SR); put(out, sq(note(lead[i % 16]), n, 0.5) * env(n, 0.004, 0.12) * 0.6 + tri(note(lead[i % 16]), n) * env(n, 0.004, 0.12) * 0.4, at, 0.06)
    elif style == "chiptune":  # 8-bit, Am - F - C - G, 140 bpm
        bpm = 140; b = 60 / bpm; prog = [(45, [69, 72, 76]), (41, [65, 69, 72]), (48, [72, 76, 79]), (43, [67, 71, 74])]
        mel = [76, 0, 76, 79, 81, 79, 76, 74, 72, 0, 72, 74, 76, 74, 72, 71]
        for i in range(int(dur / b) + 1):
            at = i * b; root, ch = prog[(i // 4) % 4]
            n = int(0.12 * SR); tk = np.arange(n) / SR; put(out, np.sin(2 * np.pi * (60 + 200 * np.exp(-tk * 40)) * tk) * env(n, 0.001, 0.05), at, 0.6 if i % 2 == 0 else 0)
            if i % 2: put(out, filt(rng.standard_normal(int(0.1 * SR)), "highpass", 2000) * env(int(0.1 * SR), 0.001, 0.04), at, 0.35)
            put(out, hat(0.01), at + b / 2, 0.35)
            for k in range(2):
                n = int(b / 2 * 0.85 * SR); put(out, tri(note(root + (12 if k else 0)), n) * env(n, 0.002, 0.2), at + k * b / 2, 0.28)
            for k in range(4):
                n = int(b / 4 * 0.8 * SR); put(out, sq(note(ch[k % 3]), n, 0.125) * env(n, 0.001, 0.04), at + k * b / 4, 0.03)
            m = mel[i % 16]
            if m: n = int(b * 0.8 * SR); put(out, sq(note(m), n, 0.5) * env(n, 0.003, 0.25) * (1 + 0.03 * np.sin(2 * np.pi * 6 * np.arange(n) / SR)), at, 0.055)
    elif style == "funky":  # swung, curious: Dm7 - G7 - Cmaj7 - A7, 110 bpm, bells + slap bass
        bpm = 110; b = 60 / bpm; sw = 0.62; prog = [(38, [62, 65, 69, 72]), (43, [55, 59, 62, 65]), (36, [60, 64, 67, 71]), (45, [57, 61, 64, 67])]
        for i in range(int(dur / b) + 1):
            at = i * b; root, ch = prog[(i // 4) % 4]
            if i % 4 in (0, 2) or i % 8 == 7: put(out, kick(), at, 0.8)
            if i % 2: put(out, clap(), at, 0.4)
            for k, off in enumerate((0, sw)): put(out, hat(0.012), at + off * b, 0.25 + 0.15 * k)
            for off, m in ((0, root), (sw, root + 12), (0.75, root + 7)):
                n = int(b * 0.3 * SR); x = (filt(sq(note(m), n, 0.4), "lowpass", 1800) * np.exp(-np.arange(n) / SR * 30) + filt(sq(note(m), n, 0.4), "lowpass", 600)) * env(n, 0.002, 0.09); put(out, x, at + off * b, 0.25)
            if i % 2 == 0:  # bell chord stabs (FM-ish)
                n = int(b * 0.9 * SR); tt = np.arange(n) / SR
                bell = sum(np.sin(2 * np.pi * note(m + 12) * tt + 1.8 * np.sin(2 * np.pi * note(m + 12) * 3.5 * tt) * np.exp(-tt * 8)) for m in ch[:3])
                put(out, bell * env(n, 0.002, 0.3), at + (sw * b if i % 4 == 2 else 0), 0.03)
    else:  # dark (the original 104 bpm A minor beat)
        bpm = 104; b = 60 / bpm; roots = [55.0, 43.65, 65.41, 49.0]
        chords = [[220, 261.6, 329.6], [174.6, 220, 261.6], [261.6, 329.6, 392], [196, 246.9, 293.7]]
        for i in range(int(dur / b) + 1):
            at = i * b; bar = (i // 4) % 4
            if i % 4 in (0, 2) or i % 8 == 7: put(out, kick(), at, 0.9)
            if i % 4 in (1, 3): put(out, clap(), at, 0.5)
            put(out, hat(), at + b / 2, 0.5)
            n = int(b * 0.9 * SR); tb = np.arange(n) / SR; f0 = roots[bar]
            put(out, filt(np.sign(np.sin(2 * np.pi * f0 * tb)) * 0.5 + np.sin(2 * np.pi * f0 * tb), "lowpass", 400) * env(n, 0.005, 0.25), at, 0.35)
            if i % 2 == 0:
                n = int(b * 0.45 * SR); ts = np.arange(n) / SR
                put(out, filt(sum(np.sign(np.sin(2 * np.pi * f * ts)) * 0.3 for f in chords[bar]), "lowpass", 2500) * env(n, 0.003, 0.09), at, 0.10)
    return out / (np.abs(out).max() + 1e-9) * 0.9

if __name__ == "__main__":  # self-check: every style makes sound of the right length, no NaN
    for s in ("dark", "bouncy", "chiptune", "funky"):
        m = make_music(s, 3.0); assert len(m) == 3 * SR and np.isfinite(m).all() and np.abs(m).max() > 0.5, s
    print("music ok")
