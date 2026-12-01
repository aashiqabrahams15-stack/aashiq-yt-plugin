"""Optional Google Calendar + Gmail via official APIs and OAuth (free for personal use, no billing needed).
Put google_credentials.json (OAuth desktop client) in the project folder, then run: python main.py --google-login"""
import base64
import datetime as dt
from email.mime.text import MIMEText

from .config import ROOT

CREDS = ROOT / "google_credentials.json"
TOKEN = ROOT / "google_token.json"
SCOPES = ["https://www.googleapis.com/auth/calendar.events",
          "https://www.googleapis.com/auth/gmail.readonly",
          "https://www.googleapis.com/auth/gmail.compose"]


def is_connected():
    return TOKEN.exists()


def login():
    from google_auth_oauthlib.flow import InstalledAppFlow
    if not CREDS.exists():
        raise SystemExit(f"Missing {CREDS.name}. Follow 'Google Calendar + Gmail setup' in README.md first.")
    creds = InstalledAppFlow.from_client_secrets_file(str(CREDS), SCOPES).run_local_server(port=0)
    TOKEN.write_text(creds.to_json(), encoding="utf-8")
    print("Google connected. Restart JARVIS.")


def _svc(name, version):
    from google.oauth2.credentials import Credentials
    from google.auth.transport.requests import Request
    from googleapiclient.discovery import build
    if not TOKEN.exists():
        raise RuntimeError("Google isn't connected yet. Run: python main.py --google-login")
    creds = Credentials.from_authorized_user_file(str(TOKEN), SCOPES)
    if not creds.valid and creds.refresh_token:
        creds.refresh(Request())
        TOKEN.write_text(creds.to_json(), encoding="utf-8")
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
