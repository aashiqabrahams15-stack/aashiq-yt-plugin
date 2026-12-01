"""Start JARVIS:  python main.py   (then open http://localhost:4719)
Other options:  python main.py --check (test mic/speakers/GPU)  |  --google-login  |  --samples  |  --no-browser"""
import os
import subprocess
import sys
import threading
import webbrowser
from pathlib import Path

if sys.version_info < (3, 11):
    sys.exit("JARVIS needs Python 3.11 or newer. Run: python setup.py")

ROOT = Path(__file__).resolve().parent
VENV_PY = ROOT / ".venv" / ("Scripts/python.exe" if os.name == "nt" else "bin/python")
if VENV_PY.exists() and Path(sys.prefix).resolve() != (ROOT / ".venv").resolve():
    sys.exit(subprocess.call([str(VENV_PY), __file__, *sys.argv[1:]]))  # always run inside JARVIS's own environment


def main():
    if "--google-login" in sys.argv:
        from jarvis.google_api import login
        return login()
    if "--check" in sys.argv:
        from jarvis.check import run_check
        return run_check()
    if "--samples" in sys.argv:
        from jarvis.voice import make_samples
        return make_samples()
    try:
        import uvicorn
    except ImportError:
        sys.exit("JARVIS isn't installed yet. Run: python setup.py")
    if "--no-browser" not in sys.argv:
        threading.Timer(2.5, lambda: webbrowser.open("http://localhost:4719")).start()
    print("JARVIS is starting at http://localhost:4719  (Ctrl+C to stop)")
    uvicorn.run("jarvis.server:app", host="127.0.0.1", port=4719, log_level="warning")


if __name__ == "__main__":
    main()
