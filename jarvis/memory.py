"""Long-term memory in SQLite: facts (full-text searchable) and conversation history."""
import re
import sqlite3
import time

STOP = set("a an the is are was were i me my you your of to in on for and or what who do does about know tell".split())


class Memory:
    def __init__(self, path):
        self.db = sqlite3.connect(path, check_same_thread=False)
        self.db.executescript("""
            CREATE VIRTUAL TABLE IF NOT EXISTS facts USING fts5(text, created UNINDEXED);
            CREATE TABLE IF NOT EXISTS messages(id INTEGER PRIMARY KEY, role TEXT, content TEXT, ts REAL);
            CREATE TABLE IF NOT EXISTS reminders(id INTEGER PRIMARY KEY, due REAL, text TEXT, done INTEGER DEFAULT 0);
        """)

    # ----- facts -----
    def remember(self, text):
        text = text.strip().rstrip(".")
        if any(text.lower() == f.lower() for _, f in self.search(text, 3)):
            return False  # already known
        self.db.execute("INSERT INTO facts(text, created) VALUES (?, ?)", (text, time.time()))
        self.db.commit()
        return True

    def search(self, query, limit=5):
        words = [w for w in re.findall(r"[\w']+", query.lower()) if w not in STOP and len(w) > 1]
        if not words:
            return []
        q = " OR ".join(f'"{w}"*' for w in words)  # quoted = no FTS syntax injection
        return self.db.execute("SELECT rowid, text FROM facts WHERE facts MATCH ? ORDER BY rank LIMIT ?",
                               (q, limit)).fetchall()

    def recent_facts(self, limit=5):
        return self.db.execute("SELECT rowid, text FROM facts ORDER BY rowid DESC LIMIT ?", (limit,)).fetchall()

    def all_facts(self):
        return self.db.execute("SELECT rowid, text FROM facts ORDER BY rowid").fetchall()

    def forget(self, ids):
        self.db.executemany("DELETE FROM facts WHERE rowid = ?", [(i,) for i in ids])
        self.db.commit()

    def context_for(self, text):
        """Facts worth injecting into the prompt: relevant matches plus a few recent ones."""
        seen, out = set(), []
        for rid, f in self.search(text, 6) + self.recent_facts(4):
            if rid not in seen:
                seen.add(rid)
                out.append(f)
        return out

    # ----- conversation history -----
    def add_message(self, role, content):
        self.db.execute("INSERT INTO messages(role, content, ts) VALUES (?, ?, ?)", (role, content, time.time()))
        self.db.commit()

    def new_conversation(self):
        self.db.execute("INSERT INTO messages(role, content, ts) VALUES ('divider', '', ?)", (time.time(),))
        self.db.commit()

    def history(self, limit=20):
        last = self.db.execute("SELECT COALESCE(MAX(id), 0) FROM messages WHERE role='divider'").fetchone()[0]
        rows = self.db.execute("SELECT role, content FROM messages WHERE id > ? ORDER BY id DESC LIMIT ?",
                               (last, limit)).fetchall()
        return [{"role": r, "content": c} for r, c in reversed(rows)]

    # ----- reminders -----
    def add_reminder(self, due, text):
        cur = self.db.execute("INSERT INTO reminders(due, text) VALUES (?, ?)", (due, text))
        self.db.commit()
        return cur.lastrowid

    def pending_reminders(self):
        return self.db.execute("SELECT id, due, text FROM reminders WHERE done = 0 ORDER BY due").fetchall()

    def due_reminders(self):
        rows = self.db.execute("SELECT id, text FROM reminders WHERE done = 0 AND due <= ?", (time.time(),)).fetchall()
        self.db.executemany("UPDATE reminders SET done = 1 WHERE id = ?", [(r[0],) for r in rows])
        self.db.commit()
        return rows

    def cancel_reminder(self, rid):
        self.db.execute("UPDATE reminders SET done = 1 WHERE id = ?", (rid,))
        self.db.commit()
