#!/usr/bin/env python3
"""Premium Solar TG kanal avto-poster.

Navbat: avtomat/telegram/navbat/YYYY-MM-DD.json  ->  {"slots":[{"time":"09:00","type":"photo","text":"...","image":"kartalar/x.png"}, ...]}
Slot turlari:
  text   - matn (HTML: <b>..</b>)
  photo  - rasm + matn (image: avtomat/telegram/ ga nisbatan yo'l)
  poll   - so'rovnoma (question, options)
  inbox  - foydalanuvchi botga yuborgan dumaloq video/audio/video'dan navbatdagisini kanalga ko'chirish (+ ixtiyoriy text keyin)
Foydalanish:
  poster.py due        - vaqti kelgan (va hali chiqmagan) slotlarni joylaydi
  poster.py inbox      - botga kelgan yangi media'ni inbox.json ga yig'adi
  poster.py check      - token, kanal va bot huquqlarini tekshiradi
  poster.py due --dry  - joylamasdan nima chiqishini ko'rsatadi
Muhit: TG_BOT_TOKEN, TG_CHANNEL (default @premiumsolaruz), TG_OWNER_IDS (vergul bilan, inbox'ga faqat shulardan qabul qilinadi)
"""
import json, os, sys, datetime, urllib.request, urllib.parse, uuid, pathlib
from kiril import yoz, slot_yoz  # navbat/yozuv.txt = "kiril" bo'lsa kanalga kirillda chiqadi

BASE = pathlib.Path(__file__).resolve().parent
TOKEN = os.environ.get("TG_BOT_TOKEN", "")
CHANNEL = os.environ.get("TG_CHANNEL", "@premiumsolaruz")
OWNERS = {int(x) for x in os.environ.get("TG_OWNER_IDS", "").split(",") if x.strip()}
TZ = datetime.timezone(datetime.timedelta(hours=5))  # Toshkent
INBOX = BASE / "navbat" / "inbox.json"
POLLS = BASE / "navbat" / "sorovnomalar.json"
DRY = "--dry" in sys.argv


def api(method, data=None, files=None):
    url = f"https://api.telegram.org/bot{TOKEN}/{method}"
    if files:
        b = uuid.uuid4().hex
        body = b""
        for k, v in (data or {}).items():
            body += f"--{b}\r\nContent-Disposition: form-data; name=\"{k}\"\r\n\r\n{v}\r\n".encode()
        for k, p in files.items():
            body += f"--{b}\r\nContent-Disposition: form-data; name=\"{k}\"; filename=\"{pathlib.Path(p).name}\"\r\nContent-Type: application/octet-stream\r\n\r\n".encode()
            body += pathlib.Path(p).read_bytes() + b"\r\n"
        body += f"--{b}--\r\n".encode()
        req = urllib.request.Request(url, body, {"Content-Type": f"multipart/form-data; boundary={b}"})
    else:
        req = urllib.request.Request(url, json.dumps(data or {}).encode(), {"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        return json.loads(e.read() or b'{"ok":false}')


def load(p, default):
    return json.loads(p.read_text()) if p.exists() else default


def save(p, obj):
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(obj, ensure_ascii=False, indent=1))


def cmd_inbox():
    st = load(INBOX, {"offset": 0, "items": []})
    r = api("getUpdates", {"offset": st["offset"], "timeout": 0, "allowed_updates": ["message"]})
    if not r.get("ok"):
        print("getUpdates xato:", r); return
    new = 0
    for u in r["result"]:
        st["offset"] = u["update_id"] + 1
        m = u.get("message") or {}
        uid = (m.get("from") or {}).get("id")
        if OWNERS and uid not in OWNERS:
            print("begona foydalanuvchi, o'tkazildi:", uid); continue
        kind = next((k for k in ("video_note", "voice", "audio", "video", "photo") if k in m), None)
        if kind:
            st["items"].append({"chat_id": m["chat"]["id"], "message_id": m["message_id"], "kind": kind,
                                "caption": m.get("caption", ""), "date": m["date"], "used": False})
            new += 1
        elif m.get("text"):
            st.setdefault("notes", []).append({"from": uid, "text": m["text"], "date": m["date"]})
    save(INBOX, st)
    free = [i for i in st["items"] if not i["used"]]
    print(f"yangi media: {new}, navbatda ishlatilmagan: {len(free)}")
    for n in st.get("notes", [])[-10:]:
        print("izoh:", datetime.datetime.fromtimestamp(n["date"], TZ).strftime("%m-%d %H:%M"), n["text"][:300])


def channel_html():
    """Kanalning ochiq ko'rinishi (oxirgi ~20 post) — takror joylamaslik uchun."""
    try:
        req = urllib.request.Request(f"https://t.me/s/{CHANNEL.lstrip('@')}", headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=30) as r:
            import html
            return html.unescape(r.read().decode("utf-8", "ignore"))
    except Exception as e:
        print("kanalni o'qib bo'lmadi:", e); return ""


def already_posted(slot, page):
    """Slot matnining boshi kanalda bormi (push qila olmaydigan sessiyalar uchun himoya)."""
    import re
    src = slot.get("question") or slot.get("text") or ""
    first = re.sub(r"<[^>]+>", "", src).strip().split("\n")[0][:40]
    return bool(first) and first in re.sub(r"<[^>]+>", "", page)


def post(slot):
    t = slot["type"]
    if DRY:
        print("[DRY]", slot["time"], t, (slot.get("text") or slot.get("question") or "")[:120]); return True
    if t == "text":
        r = api("sendMessage", {"chat_id": CHANNEL, "text": slot["text"], "parse_mode": "HTML", "disable_web_page_preview": slot.get("no_preview", False)})
    elif t == "photo" and not (BASE / slot["image"]).exists():
        print("rasm topilmadi, matn sifatida:", slot["image"])
        r = api("sendMessage", {"chat_id": CHANNEL, "text": slot["text"], "parse_mode": "HTML"})
    elif t == "photo":
        import re, html as _h
        plain = _h.unescape(re.sub(r"<[^>]+>", "", slot["text"]))
        if len(plain) <= 1024:
            r = api("sendPhoto", {"chat_id": CHANNEL, "caption": slot["text"], "parse_mode": "HTML"}, {"photo": BASE / slot["image"]})
        else:  # caption limiti 1024: avval rasm, keyin to'liq matn
            r = api("sendPhoto", {"chat_id": CHANNEL}, {"photo": BASE / slot["image"]})
            if r.get("ok"):
                r = api("sendMessage", {"chat_id": CHANNEL, "text": slot["text"], "parse_mode": "HTML"})
    elif t == "poll":
        r = api("sendPoll", {"chat_id": CHANNEL, "question": slot["question"], "options": [{"text": o} for o in slot["options"]],
                             "is_anonymous": True, "allows_multiple_answers": slot.get("multi", False)})
        if r.get("ok"):  # natijasini keyin olish uchun message_id saqlanadi
            st = load(POLLS, {"items": []})
            st["items"].append({"message_id": r["result"]["message_id"], "question": slot["question"],
                                "sana": datetime.datetime.now(TZ).isoformat(timespec="minutes"), "natija": None})
            save(POLLS, st)
    elif t == "inbox":
        st = load(INBOX, {"items": []})
        want = slot.get("kind")  # masalan "video_note"
        item = next((i for i in st["items"] if not i["used"] and (not want or i["kind"] == want)), None)
        if not item:
            print("inbox bo'sh — dumaloq video yo'q, slot o'tkazildi:", slot["time"]); return False
        r = api("copyMessage", {"chat_id": CHANNEL, "from_chat_id": item["chat_id"], "message_id": item["message_id"]})
        if r.get("ok"):
            item["used"] = True; save(INBOX, st)
            if slot.get("text"):
                r = api("sendMessage", {"chat_id": CHANNEL, "text": slot["text"], "parse_mode": "HTML"})
    else:
        print("noma'lum tur", t); return False
    print(slot["time"], t, "->", "OK" if r.get("ok") else r)
    if r.get("ok") and isinstance(r.get("result"), dict):  # keyin tahrirlash uchun (taxmin qilib id qidirilmaydi)
        slot["mid"] = r["result"].get("message_id")
    return bool(r.get("ok"))


def wait_next(max_min=75):
    """Keyingi chiqmagan slot vaqtigacha kutadi (max_min daqiqadan uzoq bo'lsa kutmaydi)."""
    import time
    now = datetime.datetime.now(TZ)
    q = load(BASE / "navbat" / f"{now:%Y-%m-%d}.json", None)
    if not q:
        return
    times = []
    for s in q["slots"]:
        if s.get("done") or s.get("skip"):
            continue
        hh, mm = map(int, s["time"].split(":"))
        t = now.replace(hour=hh, minute=mm, second=5, microsecond=0)
        if t > now:
            times.append(t)
    if times:
        d = (min(times) - now).total_seconds()
        if d <= max_min * 60:
            print(f"{min(times):%H:%M} gacha kutilmoqda ({int(d//60)} daqiqa)", flush=True)
            time.sleep(d)


IZOH_GAP = "💬 Savolingiz bo'lsa — izohda yozing, javob beramiz 👇"
FUTER = "Premium Solar — quyosh paneli ulgurji ombori"


def izoh_chaqiruv(slot):
    """Matnli postga (oxirgi qator oldidan) izohga chorlov qo'shadi. Izohlarga lid avtomati javob beradi."""
    if slot.get("type") not in ("text", "photo") or not slot.get("text") or "izoh" in slot["text"].lower():
        return slot
    s = dict(slot)
    t = s["text"]
    s["text"] = t.replace(FUTER, IZOH_GAP + "\n\n" + FUTER, 1) if FUTER in t else t + "\n\n" + IZOH_GAP
    return s


def cmd_due():
    if "--wait" in sys.argv:
        wait_next()
    now = datetime.datetime.now(TZ)
    p = BASE / "navbat" / f"{now:%Y-%m-%d}.json"
    q = load(p, None)
    if not q:
        print("bugungi navbat yo'q:", p.name); return
    page = None
    for s in q["slots"]:
        if s.get("done") or s.get("skip"):
            continue
        hh, mm = map(int, s["time"].split(":"))
        if (now.hour, now.minute) >= (hh, mm) or "--all" in sys.argv:
            if page is None:
                page = channel_html()
            ks = slot_yoz(izoh_chaqiruv(s))  # izohga chorlov + kanal yozuvi (lotin yoki kirill)
            if s["type"] != "inbox" and (already_posted(ks, page) or already_posted(s, page)):
                print(s["time"], "kanalda allaqachon bor — o'tkazildi"); s["done"] = "kanalda bor"; continue
            ok = post(ks)
            if ks is not s and ks.get("mid"):
                s["mid"] = ks["mid"]
            if ok and not DRY:
                s["done"] = now.isoformat(timespec="minutes")
    if not DRY:
        save(p, q)


def cmd_check():
    if not TOKEN:
        print("TG_BOT_TOKEN yo'q"); return
    me = api("getMe"); print("bot:", me.get("result", me))
    if me.get("ok"):
        cm = api("getChatMember", {"chat_id": CHANNEL, "user_id": me["result"]["id"]})
        print("kanaldagi holati:", cm.get("result", cm))


def cmd_desc():
    """Kanal tavsifini brend/kanal_tavsif.txt dan o'rnatadi (bot 'Change info' huquqiga ega bo'lishi kerak)."""
    txt = (BASE / "brend" / "kanal_tavsif.txt").read_text().strip()
    r = api("setChatDescription", {"chat_id": CHANNEL, "description": txt})
    print("tavsif ->", "OK" if r.get("ok") else r)


def cmd_del():
    """poster.py del <message_id> — kanaldagi postni o'chiradi."""
    mid = int(sys.argv[2])
    r = api("deleteMessage", {"chat_id": CHANNEL, "message_id": mid})
    print("o'chirish", mid, "->", "OK" if r.get("ok") else r)


TEAM_CHAT = os.environ.get("TG_TEAM_CHAT", "-1003977481616")  # "Premium Solar + AR media", umumiy chat (General)
OYLAR = ["", "yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"]


VIDEO_TZ = {
    "baraban": ("Barabanga koptokcha tashlash 🎲",
                ["\"Bugun panel olgan mijozlarimiz: [ismlar] — ismlari barabanga tushdi.\"",
                 "\"Dekabr oxirida g'oliblarni aniqlaymiz, yanvarda birga Xitoyga uchamiz.\"",
                 "\"Bitta panel olsangiz ham, ismingiz shu yerda bo'ladi.\""],
                "Baraban yonida. G'olib aka koptokchani (ism yozilgan) kameraga ko'rsatib, barabanga tashlaydi va bir aylantiradi. Umid aka oladi."),
    "yuk": ("Yuk keldi / yuk ketdi 🚛",
            ["Keldi bo'lsa: \"Fura keldi — [brend], [nechta panel yoki palet].\"",
             "Ketdi bo'lsa: \"Yuk [qaysi viloyatga] ketdi.\" (mijoz ismi — faqat roziligi bilan)",
             "\"Nalichie bor — 📞 +998 78 113 88 33\""],
            "Fura eshigi ochilayotganda yoki yuklash jarayoni fonida, G'olib aka old planda. Bugun yuk bo'lmasa — bu videoni o'tkazib yuboring."),
}


BARABAN_OXIRI = datetime.date(2026, 12, 31)
TEL = "📞 +998 78 113 88 33"
PROGREV = [
    "<b>⏳ Dekabr tugashiga {n} kun qoldi</b>\n\nBaraban kun sayin to'lib boryapti 🎲 Bugun ham panel olgan mijozlarimizning ismini tashladik.\n\nBitta panel olsangiz ham — ismingiz barabanda. Dekabr oxirida g'oliblarni aniqlaymiz, yanvarda birga Xitoyga uchamiz ✈️",
    "<b>✈️ Xitoyga 7 kun. Chontagingizdan 1 tiyin ketmaydi.</b>\n\nLONGi, Ronma, Deye zavodlari. Yo'l, mehmonxona, ovqat — hammasi Premium Solar'dan.\n\nEndi 5 emas, <b>10 kishi</b> boradi: 5 tasi — eng ko'p panel olganlar, 5 tasi — barabandan.\n\nDekabr tugashiga <b>{n} kun</b> qoldi.",
    "<b>🎲 Bugun ham barabanga yangi ismlar tushdi</b>\n\nSizning ismingiz bormi? 👆\n\nYo'q bo'lsa — hali ulgurasiz. Bitta panel = barabanda bitta ism.\n\nDekabr tugashiga <b>{n} kun</b> qoldi. Keyin \"eh, ulgurmadim\" demang ❗️",
    "<b>Chamadoningiz tayyormi? 🧳</b>\n\nYanvarda 10 nafar mijozimiz biz bilan Xitoyga uchadi.\n\nKim bo'ladi — dekabr oxirida aniqlanadi. Ungacha <b>{n} kun</b> bor, baraban esa har kuni to'lyapti.\n\nPanel olgan har bir mijoz — ishtirokchi.",
    "<b>⏳ {n} kun.</b>\n\nShuncha vaqtdan keyin dekabr tugaydi va kim Xitoyga ketishi aniq bo'ladi.\n\nHozir barabanda ismingiz bo'lmasa — panel oling, ismingiz barabanga tushadi 🎲",
]

# Har kuni boshqa matn: "tasavvur qiling" — safarni his qildirish. Faqat tasdiqlangan faktlar:
# yanvar, 7 kun, 10 kishi (5 top + 5 baraban), LONGi/Ronma/Deye zavodlari, yo'l/mehmonxona/ovqat — Premium Solar'dan.
XITOY_KUN = {
    "12-17": "<b>✈️ Tasavvur qiling: yanvar, aeroport</b>\n\nQo'lingizda chamadon, yoningizda turli viloyatdan 9 ta usta va diler. Chipta, mehmonxona, ovqat — hammasi to'langan. Siz faqat pasportni olasiz.\n\nShu 10 kishidan biri siz bo'lasizmi?\n\nDekabr tugashiga <b>{n} kun</b> qoldi. Bitta panel olsangiz ham — ismingiz barabanda 🎲",
    "12-18": "<b>🏭 Panel qanday tug'iladi?</b>\n\nHar kuni qo'lingizdan o'nlab panel o'tadi. Lekin uning qanday yasalishini o'z ko'zingiz bilan ko'rganmisiz?\n\nYanvarda — LONGi zavodida. Keyin mijozga \"buni zavodda o'zim ko'rganman\" deysiz. Bu gapning kuchini o'zingiz bilasiz 😉\n\nDekabr tugashiga <b>{n} kun</b> qoldi.",
    "12-19": "<b>🥢 Xitoyda birinchi kechki ovqat</b>\n\nKun bo'yi zavodda yurdingiz. Kechqurun katta aylanma stol, stol aylanadi — har kim xohlagan taomini oladi. Atrofda boshqa viloyatlardan kelgan ustalar, gap — panel, mijoz, obyekt.\n\nHisobni so'ramaysiz — Premium Solar'dan 🙂\n\nDekabr tugashiga <b>{n} kun</b> qoldi. Barabanda ismingiz bormi?",
    "12-21": "<b>🌃 Kechki Xitoy</b>\n\nIsh tugadi. Shahar chiroqlari yonadi, osmono'par binolar, tunda ham qaynab turgan ko'chalar.\n\nOilangizga video yuborasiz: \"Qaranglar, qayerdaman!\" 📱\n\nShunday yanvar sizni kutyaptimi? Dekabr tugashiga <b>{n} kun</b> qoldi.",
    "12-22": "<b>❓ Savolingizni zavodga o'zingiz berasiz</b>\n\nNega bir panel 25 yil yuradi, boshqasi 3 yilda xiralashadi? Original qanday ajraladi? Yangi texnologiyalar qachon keladi?\n\nYanvarda bu savollarni Xitoyda, zavodning o'zida berasiz — Ronma, LONGi, Deye.\n\nQaysi savolni birinchi berardingiz? Izohga yozing 👇 Dekabr tugashiga <b>{n} kun</b>.",
    "12-23": "<b>📸 \"LONGi zavodida\"</b>\n\nShu yozuv bilan Instagram'ga bitta rasm qo'yasiz. Mijozlaringiz sizga boshqacha qaraydi: bu usta zavodning o'zida bo'lgan.\n\nBunday reklamani pulga ham sotib ololmaysiz.\n\nDekabr tugashiga <b>{n} kun</b> qoldi. Bitta panel = barabanda bitta ism 🎲",
    "12-24": "<b>🗓 7 kun — bir umrga esdalik</b>\n\nZavodlar, katta shaharlar, yangi do'stlar. Bu ish safari emas — mukofot sayohati. Yil bo'yi ishlagan ustaga yaxshi dam.\n\nYo'l, mehmonxona, ovqat — Premium Solar'dan.\n\nDekabr tugashiga <b>{n} kun</b> qoldi.",
    "12-25": "<b>🧳 Chamadonga nima solasiz?</b>\n\n• Issiq kurtka — yanvar 🧥\n• Qulay oyoq kiyim — zavodda ko'p yurasiz 👟\n• Powerbank — rasm ko'p bo'ladi 😄\n\nPul-chi? Yo'l, mehmonxona, ovqat — Premium Solar'dan.\n\nSiz birinchi nima solardingiz? Izohga yozing 👇 Dekabr tugashiga <b>{n} kun</b>.",
    "12-26": "<b>👥 Kimlar bilan borasiz?</b>\n\n10 kishi: dekabrda eng ko'p panel olgan 5 nafar va barabandan 5 nafar omadli. Turli viloyatlardan — bir hafta birga.\n\nBu tanishuvlar keyin hamkorlik va buyurtma bo'lib qaytadi 🤝\n\nDekabr tugashiga <b>{n} kun</b> qoldi.",
    "12-28": "<b>📞 Tasavvur qiling, telefon jiringladi</b>\n\n— Assalomu alaykum, Premium Solar'dan. Tabriklaymiz, siz Xitoyga ketyapsiz!\n\nShu qo'ng'iroqni olish uchun <b>{n} kun</b> qoldi. Barabanda ismingiz bo'lsin 🎲",
    "12-29": "<b>✈️ Bulutlar ustida</b>\n\nSamolyot oynasidan bulutlarga qarab ketyapsiz. Bir necha soatdan keyin — Xitoy, zavodlar, yangi taassurotlar.\n\nShu o'rindiq kimniki bo'ladi — dekabr oxirida aniq bo'ladi. <b>{n} kun</b> qoldi. Bugun panel olsangiz — siz ham barabandasiz.",
    "12-30": "<b>⏳ Ertaga — oxirgi kun</b>\n\nYanvarda 10 kishi Xitoyda bo'ladi, qolganlar kanaldan kuzatadi.\n\nSiz qaysi tomonda bo'lasiz? Barabanga ism tushishi uchun bugun va ertaga bor 🎲",
}


def cmd_progrev():
    """poster.py progrev — kanalga kunlik qisqa Xitoy/baraban progrevi (31-dekabrgacha, kuniga bir marta)."""
    today = datetime.datetime.now(TZ).date()
    n = (BARABAN_OXIRI - today).days
    if n < 0:
        print("baraban tugagan — progrev yo'q"); return
    sent_p = BASE / "navbat" / "progrev_yuborildi.json"
    sent = load(sent_p, [])
    if str(today) in sent:
        print("bugun progrev chiqqan"); return
    q = load(BASE / "navbat" / f"{today:%Y-%m-%d}.json", {"slots": []})
    if any("Xitoy safari" in (s.get("text") or "") for s in q["slots"]):
        print("bugun navbatda Xitoy safari posti bor — progrev o'tkazildi"); return
    # Egasi (16-dek): Xitoyni HAR KUNI qizdirish — lekin har kuni boshqa matn, safarni his qildiradigan.
    if f"{today:%m-%d}" in XITOY_KUN:
        body = XITOY_KUN[f"{today:%m-%d}"].format(n=n)
    elif n == 0:
        body = "<b>❗️ Bugun dekabrning oxirgi kuni</b>\n\nBarabanga ism tushishi uchun oxirgi imkoniyat. Bugun panel olgan mijoz ham ishtirokchi.\n\nTez orada g'oliblarni aniqlaymiz — kanalni kuzatib boring 🎲"
    elif n <= 3:
        body = f"<b>🔥 Oxirgi {n} kun!</b>\n\nDekabr tugayapti. Ulgurib qolganlar — yanvarda biz bilan Xitoyda ✈️\n\nBitta panel olsangiz ham — ismingiz barabanda."
    else:
        # yakshanba — ish kuni emas: "bugun ham ism tashladik" degan matnlar chiqmaydi
        pool = [1, 3, 4] if today.weekday() == 6 else range(len(PROGREV))
        pool = list(pool)
        body = PROGREV[pool[today.toordinal() % len(pool)]].format(n=n)

    text = yoz(f"{body}\n\n{TEL}\n\nPremium Solar — quyosh paneli ulgurji ombori")
    if DRY:
        print(text); return
    r = api("sendMessage", {"chat_id": CHANNEL, "text": text, "parse_mode": "HTML"})
    print("progrev", today, "->", "OK" if r.get("ok") else r)
    if r.get("ok"):
        sent.append(str(today)); save(sent_p, sent)


def cmd_videosoroq():
    """poster.py videosoroq [--bugun] — dumaloq video uchun TZ ni jamoa guruhiga yuboradi (default: ertangi kun).
    Faqat 2 tur: baraban (dush, chor, juma, yak; 31-dekabrgacha) va yuk keldi/ketdi (qolgan kunlar). Bir kunga bir marta."""
    day = datetime.datetime.now(TZ).date() + datetime.timedelta(days=0 if "--bugun" in sys.argv else 1)
    sent_p = BASE / "navbat" / "videosoroq_yuborildi.json"
    sent = load(sent_p, [])
    if str(day) in sent:
        print("allaqachon yuborilgan:", day); return
    if day.weekday() == 6:
        print("yakshanba — Premium Solar dam oladi, video so'ralmaydi"); return
    tur = "baraban" if day <= BARABAN_OXIRI else "yuk"
    mavzu, gaplar, qanday = VIDEO_TZ[tur]
    if tur == "baraban":
        qanday += "\n\n🚛 Bugun yuk kelsa yoki ketsa — alohida qisqa video ham oling: fura fonida bitta gap (qaysi brend keldi / qaysi viloyatga ketdi)."
    kun = "Bugun" if "--bugun" in sys.argv else "Ertaga"
    gap = gaplar[0].strip('"')
    text = (f"Umid aka, G'olib aka, assalomu alaykum 👋 @bro_umka @ashirov0414\n\n"
            f"{kun} kanalga dumaloq video kerak: <b>{mavzu}</b>\n\n"
            f"G'olib aka shunaqa bir-ikki gap aytsa bo'ldi: \"{gap}\"\n\n"
            f"20–40 soniya yetadi. 12:00 gacha shu yerga tashlab yuborsangiz 🙏")
    if DRY:
        print(text); return
    r = api("sendMessage", {"chat_id": TEAM_CHAT, "text": text, "parse_mode": "HTML"})
    print("videosoroq", day, "->", "OK" if r.get("ok") else r)
    if r.get("ok"):
        sent.append(str(day)); save(sent_p, sent)



JAMOA = {"bro_umka": "Umid aka", "ashirov0414": "G'olib aka"}


def _bugun_dumaloq_bor(today):
    """Kanalda bugun dumaloq video chiqqanmi (t.me/s sahifasidan)."""
    import re
    page = channel_html()
    for blk in page.split("tgme_widget_message_wrap")[1:]:
        t = re.search(r'datetime="([^"]+)"', blk)
        if t and ("video_note" in blk or "roundvideo" in blk):
            d = datetime.datetime.fromisoformat(t.group(1)).astimezone(TZ).date()
            if d == today:
                return True
    return False


def _ovoz(chat, nom):
    """ovoz/<nom>.ogg ni ovozli xabar qilib yuboradi (fayl bo'lmasa jim o'tadi)."""
    f = BASE / "ovoz" / f"{nom}.ogg"
    if f.exists():
        r = api("sendVoice", {"chat_id": chat}, {"voice": f})
        print("ovoz", nom, "OK" if r.get("ok") else r)


def cmd_videoeslat():
    """poster.py videoeslat 1|2 — dumaloq video kelmagan bo'lsa eslatadi.
    1: guruhda qisqa eslatma. 2: har biriga lichkada (bot bilan /start qilgan bo'lsa), bo'lmasa guruhda yana bir marta."""
    bosqich = sys.argv[2] if len(sys.argv) > 2 else "1"
    today = datetime.datetime.now(TZ).date()
    if today.weekday() == 6:
        print("yakshanba — eslatma yo'q"); return
    st_p = BASE / "navbat" / "videoeslat.json"
    st = load(st_p, {})
    done = st.setdefault(str(today), [])
    if bosqich in done:
        print("bu bosqich bugun bo'lgan"); return
    if _bugun_dumaloq_bor(today):
        print("bugun kanalda dumaloq video bor — eslatma kerak emas"); return
    ids_p = BASE / "navbat" / "jamoa_id.json"
    ids = load(ids_p, {})
    up = api("getUpdates", {"timeout": 0, "limit": 100})  # offset'siz — hech narsani tasdiqlamaydi
    for u in up.get("result", []):
        f = ((u.get("message") or u.get("edited_message") or {}).get("from") or {})
        if f.get("username") in JAMOA:
            ids[f["username"]] = f["id"]
    if DRY:
        print("[DRY] eslatma", bosqich, ids); return
    ok_dm = []
    if bosqich == "2":
        for un, nom in JAMOA.items():
            if un in ids:
                r = api("sendMessage", {"chat_id": ids[un], "text": f"{nom}, assalomu alaykum 🙂 Bugungi dumaloq video kerak edi. Guruhga tashlab bera olasizmi? 20 soniyalik bo'lsa ham yetadi 🙏"})
                if r.get("ok"):
                    ok_dm.append(un)
                    _ovoz(ids[un], f"lichka_{un}")
        print("lichka:", ok_dm or "hech kimga (bot bilan /start qilinmagan)")
    if bosqich == "1":
        text = "@bro_umka @ashirov0414 akalar, bugungi video hali yo'q 🙂 Iloji bo'lsa tashlab yuboringlar, kanalga qo'yamiz 🙏"
    else:
        qolgan = [un for un in JAMOA if un not in ok_dm]
        text = None if not qolgan else " ".join("@" + u for u in qolgan) + " akalar, video kutyapmiz 🙏 Qisqa bo'lsa ham bo'ladi."
    if text:
        r = api("sendMessage", {"chat_id": TEAM_CHAT, "text": text})
        print("guruh:", "OK" if r.get("ok") else r)
        _ovoz(TEAM_CHAT, "eslatma1" if bosqich == "1" else "eslatma2")
    done.append(bosqich); save(st_p, st); save(ids_p, ids)

def cmd_natija():
    """poster.py natija [message_id] — so'rovnomani yopadi (stopPoll) va ovozlarni chiqaradi.
    message_id berilmasa: 48 soatdan eski, hali yopilmagan hamma so'rovnomalar."""
    st = load(POLLS, {"items": []})
    now = datetime.datetime.now(TZ)
    want = sys.argv[2] if len(sys.argv) > 2 else None
    subs = api("getChatMemberCount", {"chat_id": CHANNEL}).get("result")
    for it in st["items"]:
        if want and str(it["message_id"]) != want:
            continue
        if not want and (it["natija"] or now - datetime.datetime.fromisoformat(it["sana"]) < datetime.timedelta(hours=48)):
            continue
        r = api("stopPoll", {"chat_id": CHANNEL, "message_id": it["message_id"]})
        if not r.get("ok"):
            print(it["message_id"], "xato:", r); continue
        p = r["result"]; jami = p["total_voter_count"]
        it["natija"] = {"jami": jami, "obunachi": subs,
                        "variantlar": {o["text"]: o["voter_count"] for o in p["options"]}}
        print(f"\n{it['question']}  ({it['sana']}) — {jami} ovoz, kanalda {subs} obunachi")
        for o in p["options"]:
            print(f"  {o['text']}: {o['voter_count']} ({o['voter_count'] * 100 // max(jami, 1)}%)")
    save(POLLS, st)


def _num(s):
    s = s.strip().replace(",", ".")
    m = 1000 if s.endswith("K") else 1000000 if s.endswith("M") else 1
    return int(float(s.rstrip("KM")) * m)


def cmd_statistika():
    """poster.py statistika [N] — kanalning ochiq sahifasidan oxirgi N (default 60) post:
    ko'rish, reaksiya, so'rovnoma natijasi. navbat/statistika.json ga yozadi va eng yaxshi/yomonini chiqaradi."""
    import re, html as _h
    n = int(sys.argv[2]) if len(sys.argv) > 2 else 60
    name = CHANNEL.lstrip("@")
    posts, before = {}, None
    while len(posts) < n:
        url = f"https://t.me/s/{name}" + (f"?before={before}" if before else "")
        page = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=30).read().decode()
        blocks = re.split(r'(?=<div class="tgme_widget_message_wrap)', page)[1:]
        if not blocks:
            break
        ids = []
        for b in blocks:
            m = re.search(rf'data-post="{name}/(\d+)"', b)
            if not m:
                continue
            pid = int(m.group(1)); ids.append(pid)
            txt = re.search(r'tgme_widget_message_text[^>]*>(.*?)</div>', b, re.S)
            poll = re.search(r'tgme_widget_message_poll_question">(.*?)</div>', b, re.S)
            first = _h.unescape(re.sub(r"<[^>]+>", " ", (poll or txt).group(1) if (poll or txt) else "")).strip()[:90]
            v = re.search(r'tgme_widget_message_views">([^<]+)<', b)
            d = re.search(r'datetime="([^"]+)"', b)
            reac = sum(_num(x) for x in re.findall(r'tgme_reaction[^>]*>.*?</i>([0-9.,KM]+)', b, re.S))
            it = {"id": pid, "sana": d.group(1)[:16] if d else "", "boshi": first,
                  "korish": _num(v.group(1)) if v else 0, "reaksiya": reac,
                  "tur": "poll" if poll else ("video" if "roundvideo" in b or "video_note" in b else "post")}
            if poll:
                it["poll"] = [(_h.unescape(re.sub(r"<[^>]+>", "", o)).strip(), p) for p, o in re.findall(
                    r'tgme_widget_message_poll_option_percent">(\d+)%</div>.*?tgme_widget_message_poll_option_text">(.*?)</div>', b, re.S)]
                vc = re.search(r'tgme_widget_message_voters">([^<]+)<', b)
                it["ovoz"] = _num(vc.group(1)) if vc else 0
            posts[pid] = it
        if not ids or min(ids) == before:
            break
        before = min(ids)
    rows = sorted(posts.values(), key=lambda x: x["id"], reverse=True)[:n]
    save(BASE / "navbat" / "statistika.json", {"olingan": datetime.datetime.now(TZ).isoformat(timespec="minutes"), "postlar": rows})
    yosh = [r for r in rows if r["sana"] and (datetime.datetime.now(datetime.timezone.utc) -
            datetime.datetime.fromisoformat(r["sana"] + ":00+00:00")).days >= 2]  # 2 kundan eski — ko'rish yig'ilgan
    top = sorted(yosh, key=lambda x: x["korish"], reverse=True)
    print(f"{len(rows)} post olindi; 2 kundan eskilar: {len(yosh)}")
    print("ENG KO'P KO'RILGAN:"); [print(f"  {r['korish']:>5} 👁 {r['reaksiya']:>3}❤ {r['sana'][:10]} {r['tur']}: {r['boshi']}") for r in top[:7]]
    print("ENG KAM:"); [print(f"  {r['korish']:>5} 👁 {r['reaksiya']:>3}❤ {r['sana'][:10]} {r['tur']}: {r['boshi']}") for r in top[-5:]]
    print("SO'ROVNOMALAR:")
    for r in rows:
        if r["tur"] == "poll":
            print(f"  {r['sana'][:10]} {r['boshi']} — {r.get('ovoz', 0)} ovoz: " + "; ".join(f"{o} {p}%" for o, p in r["poll"]))


if __name__ == "__main__":
    c = sys.argv[1] if len(sys.argv) > 1 else "due"
    if not TOKEN and not DRY:
        sys.exit("TG_BOT_TOKEN o'rnatilmagan")
    {"due": cmd_due, "inbox": cmd_inbox, "check": cmd_check, "desc": cmd_desc, "del": cmd_del,
     "videosoroq": cmd_videosoroq, "videoeslat": cmd_videoeslat, "progrev": cmd_progrev, "natija": cmd_natija,
     "statistika": cmd_statistika}[c]()
