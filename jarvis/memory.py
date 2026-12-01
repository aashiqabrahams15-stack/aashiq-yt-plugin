"""Long-term memory in SQLite: facts (full-text searchable) and conversation history."""
import re
import sqlite3
import time

STOP = set("""a an the is are was were be i me my you your of to in on for and or what what's whats who how
do does did about know tell can could would please jarvis sir today now it its it's this that there any some
give show get have has had will just like""".split())


class Memory:
    def __init__(self, path):
        self.db = sqlite3.connect(path, check_same_thread=False)
        self.db.executescript("""
            CREATE VIRTUAL TABLE IF NOT EXISTS facts USING fts5(text, created UNINDEXED);
            CREATE TABLE IF NOT EXISTS messages(id INTEGER PRIMARY KEY, role TEXT, content TEXT, ts REAL);
            CREATE TABLE IF NOT EXISTS reminders(id INTEGER PRIMARY KEY, due REAL, text TEXT, done INTEGER DEFAULT 0);
            CREATE VIRTUAL TABLE IF NOT EXISTS messages_fts USING fts5(content, role UNINDEXED, ts UNINDEXED);
            CREATE TABLE IF NOT EXISTS sales(id INTEGER PRIMARY KEY, ts REAL, amount REAL, item TEXT, qty INTEGER);
            CREATE TABLE IF NOT EXISTS tasks(id INTEGER PRIMARY KEY, project TEXT, text TEXT, due TEXT, done INTEGER DEFAULT 0);
        """)

    # ----- facts -----
    @staticmethod
    def third_person(text):
        """'my sister is Amina' -> "sir's sister is Amina", so facts stay unambiguous when injected later."""
        for pat, rep in ((r"\bI am\b|\bI'm\b", "sir is"), (r"\bmy\b", "sir's"), (r"\bmine\b", "sir's"),
                         (r"\bI\b", "sir"), (r"\bme\b", "sir")):
            text = re.sub(pat, rep, text, flags=re.I)
        return text[:1].upper() + text[1:]

    def remember(self, text):
        text = self.third_person(text.strip().rstrip("."))
        if any(text.lower() == f.lower() for _, f in self.search(text, 3)):
            return False  # already known
        self.db.execute("INSERT INTO facts(text, created) VALUES (?, ?)", (text, time.time()))
        self.db.commit()
        return True

    @staticmethod
    def _fts(query):
        words = [w.replace('"', "") for w in re.findall(r"[\w']+", query.lower()) if w not in STOP and len(w) > 1]
        return " OR ".join(f'"{w}"*' for w in words)  # quoted terms = no FTS syntax injection

    def search(self, query, limit=5):
        q = self._fts(query)
        if not q:
            return []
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
        for rid, f in self.search(text, 5) + self.recent_facts(2):
            if rid not in seen:
                seen.add(rid)
                out.append(f)
        return out

    # ----- conversation history -----
    def add_message(self, role, content, plain=None):
        """content = exactly what the model saw (keeps the local model's cache valid); plain = clean text for search/display."""
        now = time.time()
        self.db.execute("INSERT INTO messages(role, content, ts) VALUES (?, ?, ?)", (role, content, now))
        self.db.execute("INSERT INTO messages_fts(content, role, ts) VALUES (?, ?, ?)", (plain or content, role, now))
        self.db.commit()

    def search_messages(self, query, limit=5, skip_recent=20):
        """Every past conversation is searchable, so JARVIS can recall what was said weeks ago."""
        q = self._fts(query)
        if not q:
            return []
        cutoff = (self.db.execute("SELECT ts FROM messages ORDER BY id DESC LIMIT 1 OFFSET ?", (skip_recent,)).fetchone() or [0])[0]
        rows = self.db.execute("SELECT ts, role, content FROM messages_fts WHERE messages_fts MATCH ? AND ts <= ? "
                               "ORDER BY rank LIMIT ?", (q, cutoff, limit)).fetchall()
        return [(time.strftime("%d %b %Y", time.localtime(t)), f"{'sir' if r == 'user' else 'you'} said: {c}") for t, r, c in rows]

    def new_conversation(self):
        self.db.execute("INSERT INTO messages(role, content, ts) VALUES ('divider', '', ?)", (time.time(),))
        self.db.commit()

    def history(self, limit=20):
        """Recent messages since the last /new. The window moves in steps of `limit` (not every turn),
        so the prompt prefix stays identical and the local model can reuse its cache."""
        last = self.db.execute("SELECT COALESCE(MAX(id), 0) FROM messages WHERE role='divider'").fetchone()[0]
        rows = self.db.execute("SELECT role, content FROM messages WHERE id > ? ORDER BY id DESC LIMIT 2000",
                               (last,)).fetchall()[::-1]
        rows = rows[(max(0, len(rows) - limit) // limit) * limit:]
        return [{"role": r, "content": c} for r, c in rows]

    def display_history(self, limit=30):
        return [{"role": m["role"], "content": re.sub(r"^\[context\].*?\n\n", "", m["content"], flags=re.S)}
                for m in self.history(limit)][-limit:]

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

    # ----- sales log -----
    def log_sale(self, amount, item, qty=1):
        cur = self.db.execute("INSERT INTO sales(ts, amount, item, qty) VALUES (?, ?, ?, ?)", (time.time(), amount, item, qty))
        self.db.commit()
        return cur.lastrowid

    def sales_since(self, since_ts):
        return self.db.execute("SELECT id, ts, amount, item, qty FROM sales WHERE ts >= ? ORDER BY ts", (since_ts,)).fetchall()

    def delete_sale(self, sid):
        self.db.execute("DELETE FROM sales WHERE id = ?", (sid,))
        self.db.commit()

    # ----- projects & tasks -----
    def add_task(self, project, text, due=None):
        cur = self.db.execute("INSERT INTO tasks(project, text, due) VALUES (?, ?, ?)", (project, text, due))
        self.db.commit()
        return cur.lastrowid

    def open_tasks(self, project=None):
        if project:
            return self.db.execute("SELECT id, project, text, due FROM tasks WHERE done = 0 AND project LIKE ? "
                                   "ORDER BY due IS NULL, due", (f"%{project}%",)).fetchall()
        return self.db.execute("SELECT id, project, text, due FROM tasks WHERE done = 0 ORDER BY due IS NULL, due").fetchall()

    def complete_task(self, tid):
        n = self.db.execute("UPDATE tasks SET done = 1 WHERE id = ? AND done = 0", (tid,)).rowcount
        self.db.commit()
        return n
