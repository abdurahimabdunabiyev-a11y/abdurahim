#!/usr/bin/env python3
"""yuklangan.json dagi videolarning nashr vaqtini o'zgartiradi.
python3 yt_resched.py FAYL=VAQT ...   (VAQT: 2026-12-18T05:10:00Z yoki 'now' — darhol ochiq)"""
import json, sys, pathlib, urllib.request
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from yt_upload import token, OUT
at = token(); done = json.loads(OUT.read_text())
for arg in sys.argv[1:]:
    fayl, when = arg.split("=")
    vid = done[fayl]["id"]
    st = {"privacyStatus": "public", "selfDeclaredMadeForKids": False} if when == "now" else \
         {"privacyStatus": "private", "publishAt": when, "selfDeclaredMadeForKids": False}
    r = urllib.request.Request("https://www.googleapis.com/youtube/v3/videos?part=status", method="PUT",
                               data=json.dumps({"id": vid, "status": st}).encode(),
                               headers={"Authorization": "Bearer " + at, "Content-Type": "application/json"})
    try:
        s = json.load(urllib.request.urlopen(r))["status"]
        done[fayl]["publishAt"] = s.get("publishAt", "ochiq"); done[fayl]["holat"] = s["privacyStatus"]
        print(fayl, vid, s["privacyStatus"], s.get("publishAt", ""))
    except urllib.error.HTTPError as e:
        print(fayl, "XATO", e.code, e.read().decode()[:300])
OUT.write_text(json.dumps(done, ensure_ascii=False, indent=1))
