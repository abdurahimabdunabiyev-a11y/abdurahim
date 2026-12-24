"""25-dekabr efiri: kanaldagi "Келаман" tugmasi -> bot lichkada manzil yuboradi, ro'yxatni egasiga xabar qiladi.
Ishga tushirish: TG_BOT_TOKEN=... python3 efir_bot.py   (25-dek 20:00 gacha ishlaydi)
"""
import json, os, time, datetime, urllib.request, pathlib

TOKEN = os.environ["TG_BOT_TOKEN"]
BASE = pathlib.Path(__file__).parent
ROYXAT = BASE / "navbat" / "efir_royxat.json"
INBOX = BASE / "navbat" / "inbox.json"
OWNER = 6280381890  # Abdurahim
LAT, LON = 41.177709, 69.202446
TUGASH = datetime.datetime(2026, 12, 25, 15, 0, tzinfo=datetime.timezone.utc)  # 20:00 Toshkent
JAVOB = ("Ассалому алайкум! Эртага сизни кутамиз 🙌\n\n"
         "📅 25 декабрь, соат 19:30 дан келаверишингиз мумкин (эфир 20:00 да бошланади)\n"
         "📍 Манзил — пастдаги локацияда\n"
         "📞 +998 78-113-88-33")
RAQAM_SOROV = "Эслатма юборишимиз учун рақамингизни қолдиринг 👇"
TUGMA = {"keyboard": [[{"text": "📞 Рақамни юбориш", "request_contact": True}]], "resize_keyboard": True, "one_time_keyboard": True}
ESLATMA = ("Ассалому алайкум! Бугун соат 20:00 да барабандан Хитойга кетадиганларни аниқлаймиз 🎲\n"
           "19:30 дан келаверинг, сизни кутамиз 🙌\n"
           "📍 Манзил — пастда\n"
           "📞 +998 78-113-88-33")
ESLATMA_VAQT = datetime.datetime(2026, 12, 25, 12, 0, tzinfo=datetime.timezone.utc)  # 17:00 Toshkent


def api(m, p=None):
    req = urllib.request.Request(f"https://api.telegram.org/bot{TOKEN}/{m}", data=json.dumps(p or {}).encode(),
                                 headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=70) as r:
            return json.load(r)
    except Exception as e:
        return {"ok": False, "error": str(e)}


def load(p, d):
    try:
        return json.loads(p.read_text())
    except Exception:
        return d


def main():
    roy = load(ROYXAT, {"offset": 0, "odamlar": []})
    while datetime.datetime.now(datetime.timezone.utc) < TUGASH:
        if not roy.get("eslatildi") and datetime.datetime.now(datetime.timezone.utc) >= ESLATMA_VAQT:
            for o in roy["odamlar"]:
                api("sendMessage", {"chat_id": o["id"], "text": ESLATMA})
                api("sendLocation", {"chat_id": o["id"], "latitude": LAT, "longitude": LON})
            roy["eslatildi"] = True
            api("sendMessage", {"chat_id": OWNER, "text": f"🔔 Eslatma yuborildi: {len(roy['odamlar'])} kishi"})
            ROYXAT.write_text(json.dumps(roy, ensure_ascii=False, indent=1))
        r = api("getUpdates", {"offset": roy["offset"], "timeout": 50, "allowed_updates": ["message", "channel_post", "my_chat_member"]})
        if not r.get("ok"):
            time.sleep(5); continue
        for u in r["result"]:
            roy["offset"] = u["update_id"] + 1
            m = u.get("message") or u.get("channel_post") or {}
            if "my_chat_member" in u:
                c = u["my_chat_member"]["chat"]
                st = load(INBOX, {"items": []}); st.setdefault("kanallar", {})[str(c["id"])] = c.get("title"); INBOX.write_text(json.dumps(st, ensure_ascii=False, indent=1))
            f = m.get("from") or {}
            if m.get("chat", {}).get("type") == "private" and (m.get("text") or "").startswith("/start efir"):
                kun = "Бугун" if datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=5))).day == 25 else "Эртага"
                api("sendMessage", {"chat_id": f["id"], "text": JAVOB.replace("Эртага", kun)})
                api("sendLocation", {"chat_id": f["id"], "latitude": LAT, "longitude": LON})
                api("sendMessage", {"chat_id": f["id"], "text": RAQAM_SOROV, "reply_markup": TUGMA})
                if f["id"] not in [o["id"] for o in roy["odamlar"]]:
                    ism = " ".join(x for x in (f.get("first_name"), f.get("last_name")) if x)
                    roy["odamlar"].append({"id": f["id"], "ism": ism, "username": f.get("username"), "date": m["date"]})
                    un = f"@{f['username']}" if f.get("username") else "(username yo'q)"
                    api("sendMessage", {"chat_id": OWNER, "text": f"✅ Efirga keladi: {ism} {un}\nJami: {len(roy['odamlar'])} kishi"})
            elif m.get("chat", {}).get("type") == "private" and m.get("contact") and f.get("id") in [o["id"] for o in roy["odamlar"]]:
                c = m["contact"]
                o = next(o for o in roy["odamlar"] if o["id"] == f["id"])
                if c.get("user_id") == f["id"]:
                    o["tel"] = c.get("phone_number")
                    api("sendMessage", {"chat_id": f["id"], "text": "Раҳмат! Эфир куни эслатамиз 🙌", "reply_markup": {"remove_keyboard": True}})
                    un = f"@{f['username']}" if f.get("username") else ""
                    api("sendMessage", {"chat_id": OWNER, "text": f"📞 {o['ism']} {un}: +{o['tel'].lstrip('+')}"})
                else:
                    api("sendMessage", {"chat_id": f["id"], "text": "Пастдаги «📞 Рақамни юбориш» тугмасини босинг 🙏", "reply_markup": TUGMA})
            else:
                # boshqa xabarlar poster.py inbox'iga saqlanadi (yo'qolmasin)
                st = load(INBOX, {"offset": 0, "items": []})
                st["offset"] = max(st.get("offset", 0), u["update_id"] + 1)
                kind = next((k for k in ("video_note", "voice", "audio", "video", "photo", "document") if k in m), None)
                if kind:
                    st["items"].append({"chat_id": m["chat"]["id"], "message_id": m["message_id"], "kind": kind,
                                        "caption": m.get("caption", ""), "chat_title": m["chat"].get("title"), "file_name": (m.get("document") or m.get("video") or {}).get("file_name"), "date": m["date"], "used": False})
                elif m.get("text"):
                    st.setdefault("notes", []).append({"from": f.get("id"), "text": m["text"], "date": m["date"]})
                INBOX.write_text(json.dumps(st, ensure_ascii=False, indent=1))
        ROYXAT.write_text(json.dumps(roy, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
