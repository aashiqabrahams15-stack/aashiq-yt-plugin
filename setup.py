"""JARVIS one-time setup. Run:  python setup.py
Checks Python, creates a private environment (.venv), installs everything, downloads the free local models,
asks for your free Gemini key, and ends with a green READY or a red error telling you exactly how to fix it."""
import getpass
import json
import os
import shutil
import subprocess
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent
VENV = ROOT / ".venv"
PY = VENV / ("Scripts/python.exe" if os.name == "nt" else "bin/python")
os.system("")  # turns on colours in the Windows terminal
G, R, Y, B, X = "\033[92m", "\033[91m", "\033[93m", "\033[1m", "\033[0m"


def step(msg):
    print(f"\n{B}» {msg}{X}")


def fail(msg, fix):
    print(f"\n{R}{B}✗ SETUP FAILED:{X}{R} {msg}{X}\n{Y}How to fix:{X} {fix}\n")
    sys.exit(1)


def run(*args, **kw):
    return subprocess.run([str(a) for a in args], check=True, **kw)


def ollama_models():
    try:
        with urllib.request.urlopen("http://localhost:11434/api/tags", timeout=3) as r:
            return [m["name"] for m in json.load(r)["models"]]
    except Exception:
        return None


def pull(model):
    req = urllib.request.Request("http://localhost:11434/api/pull", data=json.dumps({"model": model}).encode(),
                                 headers={"Content-Type": "application/json"})
    last = ""
    with urllib.request.urlopen(req, timeout=3600) as r:
        for line in r:
            d = json.loads(line)
            if d.get("total"):
                pct = f"{d['status']}: {100 * d.get('completed', 0) // d['total']}%"
                if pct != last:
                    print(f"\r   {pct}      ", end="", flush=True)
                    last = pct
            if d.get("error"):
                raise RuntimeError(d["error"])
    print()


def env_value(env, name):
    for line in env.read_text(encoding="utf-8").splitlines():
        if line.startswith(name + "="):
            return line.split("=", 1)[1].strip()
    return ""


def set_env(env, name, value):
    lines = env.read_text(encoding="utf-8").splitlines()
    lines = [f"{name}={value}" if l.startswith(name + "=") else l for l in lines]
    env.write_text("\n".join(lines) + "\n", encoding="utf-8")


def main():
    print(f"{B}J.A.R.V.I.S. setup{X} (everything here is free; nothing needs a card)")

    step("1/6 Checking Python")
    if sys.version_info < (3, 11):
        fail(f"You have Python {sys.version.split()[0]}; JARVIS needs 3.11 or newer.",
             "Install Python 3.12 from https://www.python.org/downloads/ and TICK 'Add python.exe to PATH', then run: python setup.py")
    if sys.version_info >= (3, 14):
        print(f"{Y}   Python {sys.version.split()[0]} is very new; if installs fail, install Python 3.12 instead.{X}")
    print(f"   Python {sys.version.split()[0]} ✓")

    step("2/6 Creating JARVIS's private Python environment (.venv) and installing packages (a few minutes)")
    try:
        if not PY.exists():
            run(sys.executable, "-m", "venv", VENV)
        run(PY, "-m", "pip", "install", "--quiet", "--upgrade", "pip")
        run(PY, "-m", "pip", "install", "--quiet", "-r", ROOT / "requirements.txt")
        if shutil.which("nvidia-smi"):  # NVIDIA GPU: libraries that let speech-to-text run on it (free)
            subprocess.run([str(PY), "-m", "pip", "install", "--quiet", "nvidia-cublas-cu12", "nvidia-cudnn-cu12==9.*"])
    except subprocess.CalledProcessError:
        fail("Installing the Python packages failed (see the red text above).",
             "Check your internet connection and run: python setup.py   (if it still fails, install Python 3.12)")
    print("   packages installed ✓")

    step("3/6 Your settings file (.env)")
    env = ROOT / ".env"
    if not env.exists():
        shutil.copy(ROOT / ".env.example", env)
    if not env_value(env, "GEMINI_API_KEY"):
        print("   Get a FREE Gemini key: open https://aistudio.google.com/apikey , sign in with Google, click 'Create API key', copy it.")
        key = getpass.getpass("   Paste it here and press Enter (it stays hidden; just press Enter to skip): ").strip()
        if key:
            set_env(env, "GEMINI_API_KEY", key)
            set_env(env, "JARVIS_BRAIN", "gemini")
            print("   key saved to .env ✓ (never shown or logged)")
        else:
            set_env(env, "JARVIS_BRAIN", "ollama")
            print(f"{Y}   skipped: JARVIS will use the local brain. Add a key later in Settings (⚙).{X}")
    else:
        print("   .env already set up ✓")

    step("4/6 Downloading the free local voice + hearing models (about 1 GB, once)")
    code = ("from jarvis.voice import ensure_models; ensure_models();"
            "import openwakeword; openwakeword.utils.download_models(['hey_jarvis']);"
            "from faster_whisper import WhisperModel; from jarvis.config import Settings, MODELS;"
            "WhisperModel(Settings()['whisper_model'], device='cpu', compute_type='int8', download_root=str(MODELS/'whisper'));"
            "print('   models ready ✓')")
    try:
        run(PY, "-c", code, cwd=ROOT)
    except subprocess.CalledProcessError:
        fail("Downloading the voice models failed.", "Check your internet connection, then run: python setup.py")

    if shutil.which("nvidia-smi"):
        print("   testing speech-to-text on your NVIDIA GPU (safe, separate process)…")
        subprocess.run([str(PY), "-c", "from jarvis.voice import gpu_works; from jarvis.config import Settings;"
                        "ok = gpu_works(); Settings().save(whisper_gpu=ok);"
                        "print('   speech-to-text on GPU ✓' if ok else '   speech-to-text will use the CPU (fine, a bit slower)')"], cwd=ROOT)

    step("5/6 Local brain (Ollama)")
    models = ollama_models()
    local = env_value(env, "OLLAMA_MODEL") or "qwen3.5:4b"
    ollama_ok = False
    if models is None:
        print(f"{Y}   Ollama isn't installed or running. JARVIS still works with Gemini, but for the offline brain:{X}")
        print("     1) Download and install: https://ollama.com/download/windows")
        print("     2) Run: python setup.py   again (it will download the brain for you)")
    elif not any(m in (local, local + ":latest") for m in models):
        print(f"   Downloading {local} (about 3.3 GB, once)…")
        try:
            pull(local)
            ollama_ok = True
        except Exception as e:
            print(f"{Y}   Couldn't download {local}: {e}. Try later: ollama pull {local}{X}")
    else:
        print(f"   {local} ready ✓")
        ollama_ok = True

    step("6/6 Self-test")
    test = """
from jarvis.voice import TTS
t = TTS()
a, sr = t.synth('Good evening, sir. All systems are online.', 'bm_lewis')
assert len(a) > sr
print('   British voice (' + t.engine + ') ✓')
try:
    import sounddevice as sd
    sd.query_devices(kind='input')
    print('   microphone found ✓')
except Exception:
    print('   \\033[93mno microphone found: plug one in for voice (text still works)\\033[0m')
"""
    try:
        run(PY, "-c", test, cwd=ROOT)
    except subprocess.CalledProcessError:
        fail("The voice self-test failed.", "Run: python setup.py   again. If it keeps failing, delete the 'models' folder and retry.")

    has_key = bool(env_value(env, "GEMINI_API_KEY"))
    if not has_key and not ollama_ok:
        fail("JARVIS has no brain yet: no Gemini key and no local Ollama model.",
             "Either add a free Gemini key (run setup again) or install Ollama from https://ollama.com/download/windows and run setup again.")
    print(f"\n{G}{B}██ READY ██{X}{G}  Start JARVIS with:  python main.py   (or double-click start_jarvis.bat){X}")
    print(f"   Then open http://localhost:4719 and say “Hey Jarvis”.{' (Gemini brain)' if has_key else ' (local brain)'}\n")
    try:
        want = input("   Test your microphone, speakers and graphics card now? (2 minutes) [y/n]: ")
    except EOFError:
        want = "n"
    if want.strip().lower().startswith("y"):
        subprocess.run([str(PY), "main.py", "--check"], cwd=ROOT)


if __name__ == "__main__":
    main()
