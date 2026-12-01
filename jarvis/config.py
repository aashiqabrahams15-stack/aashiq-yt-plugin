"""Settings: secrets live in .env, user-editable preferences in data/settings.json."""
import json
import os
from pathlib import Path

from dotenv import load_dotenv, set_key

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
MODELS = ROOT / "models"
ENV_FILE = ROOT / ".env"
DATA.mkdir(exist_ok=True)
MODELS.mkdir(exist_ok=True)
load_dotenv(ENV_FILE)

BRITISH_VOICES = {  # Kokoro British male voices only; no American voices anywhere.
    "george": "bm_george", "daniel": "bm_daniel", "lewis": "bm_lewis", "fable": "bm_fable",
}
SECRET_KEYS = ["GEMINI_API_KEY"]


def _home(sub):
    return str(Path.home() / sub)


def _list(name, default):
    raw = os.getenv(name, "")
    return [x.strip() for x in raw.split(";") if x.strip()] or default


DEFAULTS = {
    "brain": os.getenv("JARVIS_BRAIN", "gemini"),          # gemini | ollama
    "gemini_model": os.getenv("GEMINI_MODEL", "auto"),
    "local_model": os.getenv("OLLAMA_MODEL", "qwen3.5:4b"),
    "ollama_model": os.getenv("OLLAMA_MODEL", "qwen3.5:4b"),  # the active local model (local or Gemma)
    "gemma_model": os.getenv("GEMMA_MODEL", "gemma4:e2b"),
    "voice": os.getenv("JARVIS_VOICE", "bm_lewis"),
    "tts_speed": float(os.getenv("TTS_SPEED", "0.9")),     # <1.0 = calmer than default
    "humor": int(os.getenv("HUMOR_LEVEL", "5")),           # 0 = serious, 10 = cheeky
    "folders": _list("ALLOWED_FOLDERS", [_home("Documents"), _home("Desktop")]),
    "feeds": _list("NEWS_FEEDS", ["https://feeds.capi24.com/v1/Search/articles/news24/SouthAfrica/rss",
                                  "https://feeds.bbci.co.uk/news/world/rss.xml"]),
    "location": os.getenv("DEFAULT_LOCATION", "Paarl, South Africa"),
    "brief_time": os.getenv("BRIEF_TIME", "07:00"),        # blank = no scheduled brief
    "whisper_model": os.getenv("WHISPER_MODEL", "small.en"),
    "barge_in": os.getenv("BARGE_IN", "wake"),             # wake | voice | off
}


class Settings(dict):
    path = DATA / "settings.json"

    def __init__(self):
        super().__init__(DEFAULTS)
        if self.path.exists():
            self.update(json.loads(self.path.read_text(encoding="utf-8")))

    def save(self, **changes):
        self.update(changes)
        self.path.write_text(json.dumps(self, indent=2), encoding="utf-8")

    @staticmethod
    def secret(name):
        return os.getenv(name, "").strip()

    @staticmethod
    def set_secret(name, value):
        if name not in SECRET_KEYS:
            raise ValueError(f"Unknown key {name}")
        ENV_FILE.touch(exist_ok=True)
        set_key(str(ENV_FILE), name, value.strip())
        os.environ[name] = value.strip()

    def public(self):
        """Settings safe to send to the browser: key values never leave the backend."""
        return {**self, "keys": {k: bool(self.secret(k)) for k in SECRET_KEYS}}
