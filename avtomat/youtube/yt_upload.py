#!/usr/bin/env python3
"""yt-queue videolarini YouTube'ga yopiq yuklab, publishAt bilan rejalashtiradi.
Ishlatish: python3 yt_upload.py sarlavhalar.json   ({"2026-12-18-am.mp4": "sarlavha", ...})
Natija avtomat/youtube/yuklangan.json da (qayta ishga tushsa, yuklanganlarni o'tkazadi).
Kvota: bitta yuklash 1600 birlik, kuniga ~6 ta. quotaExceeded bo'lsa to'xtaydi."""
import json, os, sys, pathlib, urllib.request, urllib.parse, datetime
H = pathlib.Path.home() / ".premiumsolar"
OUT = pathlib.Path(__file__).with_name("yuklangan.json")
RAW = "https://raw.githubusercontent.com/abdurahimabdunabiyev-a11y/abdurahim/yt-queue/"
DESC = "Optom quyosh panellari\n+998 78-113-88-33"
UTC = {"am": "04:00:00Z", "pm": "15:00:00Z"}  # 09:00 va 20:00 Toshkent


def token():
    d = urllib.parse.urlencode(dict(refresh_token=(H / "yt_refresh_token").read_text().strip(), client_id=(H / "yt_client_id").read_text().strip(),
                                    client_secret=(H / "yt_client_secret").read_text().strip(), grant_type="refresh_token")).encode()
    return json.load(urllib.request.urlopen("https://oauth2.googleapis.com/token", d))["access_token"]


def upload(at, path, title, publish):
    meta = {"snippet": {"title": title[:100], "description": DESC, "categoryId": "22", "defaultLanguage": "uz"},
            "status": {"privacyStatus": "private", "publishAt": publish, "selfDeclaredMadeForKids": False}}
    size = path.stat().st_size
    r = urllib.request.Request("https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status",
                               data=json.dumps(meta).encode(), method="POST",
                               headers={"Authorization": "Bearer " + at, "Content-Type": "application/json; charset=UTF-8",
                                        "X-Upload-Content-Type": "video/mp4", "X-Upload-Content-Length": str(size)})
    loc = urllib.request.urlopen(r).headers["Location"]
    with open(path, "rb") as f:
        r = urllib.request.Request(loc, data=f.read(), method="PUT", headers={"Content-Type": "video/mp4", "Content-Length": str(size)})
    return json.load(urllib.request.urlopen(r, timeout=1800))


def main():
    titles = json.loads(pathlib.Path(sys.argv[1]).read_text())
    done = json.loads(OUT.read_text()) if OUT.exists() else {}
    work = pathlib.Path(os.environ.get("YT_WORK", "/tmp/ytup")); work.mkdir(parents=True, exist_ok=True)
    at = token()
    slot = None  # YT_SLOTS=halfhour: eng yaqin :10/:40 dan boshlab har 30 daqiqada
    for fayl, title in titles.items():
        if fayl in done:
            continue
        sana = fayl[:10]
        if os.environ.get("YT_SLOTS") == "halfhour":
            now = datetime.datetime.utcnow() + datetime.timedelta(minutes=10)
            nxt = now.replace(second=0, microsecond=0)
            while nxt.minute not in (10, 40) or nxt < now:
                nxt += datetime.timedelta(minutes=1)
            slot = max(nxt, slot + datetime.timedelta(minutes=30)) if slot else nxt
            publish = slot.strftime("%Y-%m-%dT%H:%M:%SZ")
        else:
            publish = f"{sana}T{UTC[fayl[11:13]]}"
        if publish <= datetime.datetime.utcnow().strftime("%Y-%m-%dT%H:%M:%SZ"):
            print(fayl, "vaqti o'tgan, o'tkazildi"); continue
        p = work / fayl
        if not p.exists():
            urllib.request.urlretrieve(RAW + fayl, p)
        try:
            v = upload(at, p, title, publish)
        except urllib.error.HTTPError as e:
            body = e.read().decode()[:400]
            print(fayl, "XATO", e.code, body)
            if "quota" in body.lower() or "uploadLimitExceeded" in body:
                break
            continue
        done[fayl] = {"id": v["id"], "sarlavha": title, "publishAt": publish, "holat": v["status"]["privacyStatus"]}
        OUT.write_text(json.dumps(done, ensure_ascii=False, indent=1))
        print(fayl, v["id"], publish, flush=True)
        p.unlink()
    print(f"jami yuklangan: {len(done)}/{len(titles)}")


if __name__ == "__main__":
    main()
