"""Google module self-check with a simulated Google (no account needed). Run: python -m tests.selfcheck_google"""
import base64
import email
import json
import os
import sys
import tempfile
import time
import types
from pathlib import Path

import jarvis.google_api as g

tmp = Path(tempfile.mkdtemp())
g.CREDS, g.TOKEN = tmp / "google_credentials.json", tmp / "google_token.json"
(tmp / "Downloads").mkdir()
g.Path.home = staticmethod(lambda: tmp)

# ---- wizard: opens every page, finds the downloaded client file, signs in, saves the token ----
opened, asked = [], []


def ask(prompt):
    asked.append(prompt)
    if len(asked) == len(g.WIZARD):  # at step 5 the browser "downloads" the client file
        (tmp / "Downloads" / "client_secret_123-abc.apps.googleusercontent.com.json").write_text(
            json.dumps({"installed": {"client_id": "x", "client_secret": "y"}}))
    return ""


class FakeFlow:
    @classmethod
    def from_client_secrets_file(cls, path, scopes):
        assert Path(path) == g.CREDS and scopes == g.SCOPES
        return cls()

    def run_local_server(self, port, open_browser):
        return types.SimpleNamespace(to_json=lambda: '{"token": "t", "refresh_token": "r"}')


sys.modules["google_auth_oauthlib.flow"] = types.SimpleNamespace(InstalledAppFlow=FakeFlow)
g.login(ask=ask, open_url=opened.append)
assert len(opened) == 5 and all(u.startswith("https://console.") for u in opened)
assert "gmail.googleapis.com" in opened[1] and "calendar-json" in opened[1]
assert g.CREDS.exists() and g.TOKEN.exists() and g.is_connected()
print("ok  wizard: 5 pages opened, client file found in Downloads, signed in, token saved")

# ---- API calls against a simulated Google service ----
now = __import__("datetime").datetime.now().astimezone()
sent = {}


class Exec:
    def __init__(self, v):
        self.v = v

    def execute(self):
        return self.v


class Svc:
    def events(self):
        s = self

        class E:
            def list(self, **k):
                sent["list"] = k
                return Exec({"items": [{"summary": "Maths test", "start": {"dateTime": now.replace(hour=9, minute=0).isoformat()}},
                                       {"summary": "Mum's birthday", "start": {"date": now.date().isoformat()}}]})

            def insert(self, calendarId, body):
                sent["insert"] = body
                return Exec({"htmlLink": "https://calendar.google.com/x"})
        return E()

    def users(self):
        class U:
            def messages(self):
                class M:
                    def list(self, **k):
                        sent["q"] = k["q"]
                        return Exec({"messages": [{"id": "m1"}]})

                    def get(self, userId, id, format, metadataHeaders):
                        return Exec({"threadId": "t1", "payload": {"headers": [
                            {"name": "From", "value": "Coach <coach@club.co.za>"}, {"name": "Subject", "value": "Practice moved"},
                            {"name": "Message-ID", "value": "<abc@mail>"}]}})
                return M()

            def drafts(self):
                class D:
                    def create(self, userId, body):
                        sent["draft"] = body
                        return Exec({})
                return D()
        return U()


real_svc = g._svc
g._svc = lambda name, version: Svc()
out = g.list_events(1)
assert "09:00: Maths test" in out and "all day: Mum's birthday" in out, out
print("ok  calendar list:", out.replace("\n", " | "))
out = g.create_event("Dentist", "2026-12-02T10:00")
b = sent["insert"]
assert b["summary"] == "Dentist" and b["start"]["dateTime"].startswith("2026-12-02T10:00") and b["end"]["dateTime"].startswith("2026-12-02T11:00")
print("ok  create event (+1h default end, local timezone):", b["start"]["dateTime"], "->", b["end"]["dateTime"])
out = g.unread(5)
assert "[m1] From Coach" in out and "is:unread" in sent["q"]
out = g.draft_reply("m1", "Thanks coach, I'll be there.")
msg = email.message_from_bytes(base64.urlsafe_b64decode(sent["draft"]["message"]["raw"]))
assert msg["To"] == "Coach <coach@club.co.za>" and msg["Subject"] == "Re: Practice moved" and msg["In-Reply-To"] == "<abc@mail>"
assert sent["draft"]["message"]["threadId"] == "t1" and "not sent" in out
print("ok  unread + draft reply (threaded, Re:, never sent)")

# ---- expired / revoked sign-in gives a plain-English fix ----
g._svc = real_svc
g.TOKEN.write_text("not json")
try:
    g.list_events(1)
    raise AssertionError("should fail")
except RuntimeError as e:
    assert "--google-login" in str(e)
    print("ok  expired sign-in ->", e)
print("GOOGLE SELF-CHECK PASSED")
