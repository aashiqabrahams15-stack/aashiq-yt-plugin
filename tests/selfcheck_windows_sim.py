"""Windows PC-control self-check on a SIMULATED Windows (works on any OS): verifies the exact Windows calls,
key codes and safety rules. On your real PC, run  python main.py --check  to try them for real.
Run: python -m tests.selfcheck_windows_sim"""
import asyncio
import ctypes
import os
import tempfile
import types
from pathlib import Path

import jarvis.tools as T

calls = []
user32 = types.SimpleNamespace(keybd_event=lambda vk, scan, flags, extra: calls.append(("key", vk, flags)),
                               LockWorkStation=lambda: calls.append(("lock",)))
ctypes.windll = types.SimpleNamespace(user32=user32)
os.startfile = lambda p: calls.append(("start", str(p)))
T.WIN = True

tmp = Path(tempfile.mkdtemp())
pd, ad = tmp / "ProgramData", tmp / "AppData"
for root, names in ((pd, ["Spotify.lnk", "Google Chrome.lnk", "Uninstall Spotify.lnk", "Microsoft Edge.lnk"]),
                    (ad, ["CapCut/CapCut.lnk", "Visual Studio Code/Visual Studio Code.lnk"])):
    for n in names:
        f = root / "Microsoft/Windows/Start Menu/Programs" / n
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_text("")
os.environ["ProgramData"], os.environ["APPDATA"] = str(pd), str(ad)
(tmp / "Documents").mkdir()
(tmp / "Pictures").mkdir()
T.Path.home = staticmethod(lambda: tmp)


class J:
    s = {"folders": [str(tmp / "Documents")]}
    asked = []

    async def emit(self, *a, **k):
        pass

    async def approve(self, desc):
        self.asked.append(desc)
        return True


def keys(vk):
    """Key PRESSES of vk (key-down events; every press must also have its key-up)."""
    downs = [c for c in calls if c[0] == "key" and c[1] == vk and c[2] == 0]
    assert len(downs) == len([c for c in calls if c[0] == "key" and c[1] == vk and c[2] == 2]), "key left stuck down"
    return downs


async def main():
    j = J()
    tools = T.Tools(j)
    tools.log_path = tmp / "log.jsonl"
    run = tools.run

    calls.clear(); await run("set_volume", {"action": "up"})
    assert len(keys(0xAF)) == 5 and [c[2] for c in calls] == [0, 2] * 5, calls  # key down (0) then key up (2), +10%
    calls.clear(); await run("set_volume", {"action": "down"}); assert len(keys(0xAE)) == 5
    calls.clear(); await run("set_volume", {"action": "mute"}); assert len(keys(0xAD)) == 1
    calls.clear(); r = await run("set_volume", {"action": "set", "level": 30})
    assert len(keys(0xAE)) == 50 and len(keys(0xAF)) == 15 and calls.index(keys(0xAF)[0]) > calls.index(keys(0xAE)[-1]), r
    print("ok  volume: up/down = 5 presses (10%), mute, set 30% = 50 down then 15 up (2% each)")
    for action, vk in (("play_pause", 0xB3), ("next", 0xB0), ("previous", 0xB1), ("stop", 0xB2)):
        calls.clear(); await run("media_control", {"action": action}); assert keys(vk) and len(calls) == 2, action
    print("ok  media keys: play/pause, next, previous, stop")
    calls.clear(); r = await run("lock_screen", {})
    assert calls == [("lock",)] and j.asked and "lock screen" in j.asked[-1], (calls, j.asked)
    print("ok  lock screen calls LockWorkStation, only after confirmation")
    for name, expect in (("spotify", "Spotify.lnk"), ("CapCut", "CapCut.lnk"), ("chrome", "Google Chrome.lnk"),
                         ("visual studio code", "Visual Studio Code.lnk")):
        calls.clear(); r = await run("open_app", {"name": name})
        assert calls and calls[0][1].endswith(expect) and "Uninstall" not in calls[0][1], (name, calls, r)
    calls.clear(); r = await run("open_app", {"name": "notepad"}); assert calls == [("start", "notepad.exe")]
    calls.clear(); r = await run("open_app", {"name": "photoshop"}); assert not calls and "couldn't find" in r
    calls.clear(); r = await run("open_app", {"name": "& del C:\\"}); assert not calls
    print("ok  open apps via Start Menu shortcuts (never 'Uninstall', unknown apps refused, no command injection)")
    calls.clear(); r = await run("open_folder", {"name": "Downloads"}); assert not calls and "isn't one" in r  # Downloads doesn't exist in this fake home
    (tmp / "Downloads").mkdir()
    calls.clear(); await run("open_folder", {"name": "downloads"}); assert calls == [("start", str(tmp / "Downloads"))]
    calls.clear(); r = await run("open_folder", {"name": "C:\\Windows\\System32"}); assert not calls
    print("ok  open folders: known/allowed only")
    shots = []
    import PIL.ImageGrab
    PIL.ImageGrab.grab = lambda **k: types.SimpleNamespace(save=lambda f: shots.append(Path(f)))
    r = await run("take_screenshot", {})
    assert shots and shots[0].parent == tmp / "Pictures" / "JARVIS" and shots[0].suffix == ".png", r
    print("ok  screenshot saved to Pictures\\JARVIS")
    import webbrowser
    opened = []
    webbrowser.open = opened.append
    await run("open_website", {"url": "youtube.com"}); assert opened == ["https://youtube.com"]
    print("WINDOWS (SIMULATED) SELF-CHECK PASSED")

asyncio.run(main())
