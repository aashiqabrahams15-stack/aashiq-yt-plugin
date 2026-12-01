"""Optional Google Calendar + Gmail via official APIs and OAuth (free for personal use, no billing needed).
Run the guided setup:  python main.py --google-login"""
import base64
import datetime as dt
import shutil
import time
import webbrowser
from email.mime.text import MIMEText
from pathlib import Path

from .config import ROOT

CREDS = ROOT / "google_credentials.json"
TOKEN = ROOT / "google_token.json"
SCOPES = ["https://www.googleapis.com/auth/calendar.events",
          "https://www.googleapis.com/auth/gmail.readonly",
          "https://www.googleapis.com/auth/gmail.compose"]


def is_connected():
    return TOKEN.exists()


WIZARD = [  # Links and steps from Google's own Calendar/Gmail Python quickstarts. All free; never enable billing.
    ("https://console.cloud.google.com/projectcreate",
     "Sign in. Accept the terms if asked. If it offers a card or a 'free trial', CLOSE that box (not needed).\n"
     "   Project name: JARVIS  ->  CREATE. Wait a moment, then make sure 'JARVIS' is selected at the top of the page."),
    ("https://console.cloud.google.com/flows/enableapi?apiid=calendar-json.googleapis.com,gmail.googleapis.com",
     "Check the project at the top says JARVIS, then click NEXT / ENABLE (this turns on Calendar + Gmail)."),
    ("https://console.developers.google.com/auth/branding",
     "Click GET STARTED. App name: JARVIS. User support email: yours. NEXT.\n"
     "   Audience: choose PERSONAL if it is offered (best: only your account, never logs you out).\n"
     "   If there's no Personal option, choose EXTERNAL. NEXT. Contact email: yours. NEXT.\n"
     "   Tick 'I agree to the Google API Services: User Data Policy'. CONTINUE, then CREATE."),
    ("https://console.developers.google.com/auth/audience",
     "Only if you chose EXTERNAL: under 'Test users' click ADD USERS, add your own Gmail address, SAVE.\n"
     "   Then click PUBLISH APP -> CONFIRM. (Apps left in 'Testing' log you out every 7 days.)\n"
     "   If you chose PERSONAL, just press Enter."),
    ("https://console.developers.google.com/auth/clients",
     "Click CREATE CLIENT. Application type: Desktop app. Name: JARVIS. CREATE.\n"
     "   In the box that appears, click DOWNLOAD JSON. (I'll find it in your Downloads folder myself.)"),
]


def find_client_file(since=0.0):
    """The newest client_secret*.json in Downloads (Google's default download name)."""
    files = [f for f in (Path.home() / "Downloads").glob("client_secret*.json") if f.stat().st_mtime >= since]
    return max(files, key=lambda f: f.stat().st_mtime, default=None)


def login(ask=input, open_url=webbrowser.open):
    """Guided Google setup: opens each Google page, waits for you, grabs the downloaded file, then signs in."""
    from google_auth_oauthlib.flow import InstalledAppFlow
    if not CREDS.exists():
        print("Google Calendar + Gmail setup: 5 short steps in your browser. Free; no billing needed.\n")
        start = time.time()
        for i, (url, what) in enumerate(WIZARD, 1):
            open_url(url)
            print(f"Step {i}/{len(WIZARD)}  (opened {url})\n   {what}")
            ask("   Press Enter when done… ")
        found = find_client_file(start - 3600)
        while not found:
            path = ask("I can't see the downloaded file in Downloads. Drag it into this window (or paste its path), then press Enter: ").strip().strip('"')
            found = Path(path) if path and Path(path).is_file() else None
        shutil.copy(found, CREDS)
        print(f"Got it: {found.name} -> {CREDS.name}")
    print("\nA Google sign-in page will open. Choose your account. If it says 'Google hasn't verified this app',\n"
          "click Advanced -> Go to JARVIS (it's your own app). Then allow access.")
    try:
        creds = InstalledAppFlow.from_client_secrets_file(str(CREDS), SCOPES).run_local_server(port=0, open_browser=True)
    except ValueError:
        CREDS.unlink(missing_ok=True)
        raise SystemExit("That file isn't a Desktop-app client file. Run: python main.py --google-login  and redo step 5.")
    TOKEN.write_text(creds.to_json(), encoding="utf-8")
    print("\nGoogle connected ✓  JARVIS picks it up automatically (no restart needed).")


def _svc(name, version):
    from google.oauth2.credentials import Credentials
    from google.auth.transport.requests import Request
    from googleapiclient.discovery import build
    if not TOKEN.exists():
        raise RuntimeError("Google isn't connected yet. Run: python main.py --google-login")
    try:
        creds = Credentials.from_authorized_user_file(str(TOKEN), SCOPES)
        if not creds.valid and creds.refresh_token:
            creds.refresh(Request())
            TOKEN.write_text(creds.to_json(), encoding="utf-8")
    except Exception:  # revoked / expired / corrupt sign-in
        raise RuntimeError("My Google sign-in has expired. Please run: python main.py --google-login") from None
    return build(name, version, credentials=creds, cache_discovery=False)


def _iso(s):
    d = dt.datetime.fromisoformat(s)
    return (d if d.tzinfo else d.astimezone()).isoformat()


def list_events(days=1):
    now = dt.datetime.now().astimezone()
    start = now.replace(hour=0, minute=0, second=0, microsecond=0)
    items = _svc("calendar", "v3").events().list(
        calendarId="primary", timeMin=start.isoformat(), timeMax=(start + dt.timedelta(days=days)).isoformat(),
        singleEvents=True, orderBy="startTime", maxResults=20).execute().get("items", [])
    out = []
    for e in items:
        s = e["start"].get("dateTime", e["start"].get("date"))
        when = dt.datetime.fromisoformat(s).strftime("%a %H:%M") if "T" in s else "all day"
        out.append(f"- {when}: {e.get('summary', '(no title)')}")
    return "\n".join(out) or "Nothing on the calendar."


def create_event(title, start, end=None):
    s = dt.datetime.fromisoformat(_iso(start))
    e = dt.datetime.fromisoformat(_iso(end)) if end else s + dt.timedelta(hours=1)
    ev = _svc("calendar", "v3").events().insert(calendarId="primary", body={
        "summary": title, "start": {"dateTime": s.isoformat()}, "end": {"dateTime": e.isoformat()}}).execute()
    return f"Created '{title}' on {s:%a %d %b %H:%M}. {ev.get('htmlLink', '')}"


def unread(count=5):
    g = _svc("gmail", "v1")
    msgs = g.users().messages().list(userId="me", q="is:unread is:important newer_than:2d",
                                     maxResults=count).execute().get("messages", [])
    out = []
    for m in msgs:
        h = {x["name"]: x["value"] for x in g.users().messages().get(
            userId="me", id=m["id"], format="metadata", metadataHeaders=["From", "Subject"]).execute()["payload"]["headers"]}
        out.append(f"- [{m['id']}] From {h.get('From', '?')}: {h.get('Subject', '(no subject)')}")
    return "\n".join(out) or "No important unread emails."


def draft_reply(message_id, body):
    g = _svc("gmail", "v1")
    orig = g.users().messages().get(userId="me", id=message_id, format="metadata",
                                    metadataHeaders=["From", "Subject", "Message-ID"]).execute()
    h = {x["name"]: x["value"] for x in orig["payload"]["headers"]}
    msg = MIMEText(body)
    msg["To"] = h.get("From", "")
    msg["Subject"] = h.get("Subject", "") if h.get("Subject", "").lower().startswith("re:") else "Re: " + h.get("Subject", "")
    if h.get("Message-ID"):
        msg["In-Reply-To"] = msg["References"] = h["Message-ID"]
    raw = base64.urlsafe_b64encode(msg.as_bytes()).decode()
    g.users().drafts().create(userId="me", body={"message": {"raw": raw, "threadId": orig["threadId"]}}).execute()
    return f"Draft reply to {msg['To']} saved in Gmail Drafts (not sent)."
