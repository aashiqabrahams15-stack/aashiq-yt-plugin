"""Start JARVIS:  python main.py   (then open http://localhost:4719)
Other options:  python main.py --google-login   |   python main.py --samples   |   python main.py --no-browser"""
import sys
import threading
import webbrowser

if sys.version_info < (3, 11):
    sys.exit("JARVIS needs Python 3.11 or newer. Run setup.py for help.")


def main():
    if "--google-login" in sys.argv:
        from jarvis.google_api import login
        return login()
    if "--samples" in sys.argv:
        from jarvis.voice import make_samples
        return make_samples()
    import uvicorn
    if "--no-browser" not in sys.argv:
        threading.Timer(2.5, lambda: webbrowser.open("http://localhost:4719")).start()
    print("JARVIS is starting at http://localhost:4719  (Ctrl+C to stop)")
    uvicorn.run("jarvis.server:app", host="127.0.0.1", port=4719, log_level="warning")


if __name__ == "__main__":
    main()
