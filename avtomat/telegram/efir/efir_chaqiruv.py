"""Efir paytida har 5 daqiqada discussion guruhga 'efirga kiring' xabari. link.txt dagi havola ishlatiladi. 21:00 (Toshkent) da to'xtaydi."""
import os, time, json, urllib.request, urllib.parse, datetime
T = os.environ["TG_BOT_TOKEN"]; CHATS = ["-1003752105753", "-1003112759127"]
D = os.path.dirname(os.path.abspath(__file__))
MSG = [
 "🔴 Jonli efir boshlandi! Hozir Premium Solar haqida gaplashyapmiz — tezroq kiring 👇",
 "🔥 Efir qiziq bo‘lyapti! Kim Xitoyga ketishi hal bo‘lyapti — kirib qoling 👇",
 "⏳ Eng qiziq joyga yetib keldik! Hozir kiring, o‘tkazib yubormang 👇",
 "🎯 Doimiy hamkorlar e’lon qilinyapti! Efirga kiring 👇",
 "🎡 Baraban aylanyapti! Balki keyingi g‘olib sizsiz — tezroq kiring 👇",
 "📞 G‘oliblarga jonli qo‘ng‘iroq qilinyapti! Efirga kiring 👇",
 "🔥 Efir zo‘r bo‘lyapti! Hali g‘oliblar aniqlanmoqda — kiring 👇",
 "🇨🇳 Xitoyga uchadiganlar aniqlanyapti! Hozir kiring 👇",
 "⚡️ Eng qiziq nuqtaga yetib keldik! Tezroq kiring 👇",
 "🔴 Efir davom etyapti! Oxirgi g‘oliblar qoldi — kiring 👇",
]
def send(text, CHAT):
    q = urllib.parse.urlencode({"chat_id": CHAT, "text": text}).encode()
    with urllib.request.urlopen(f"https://api.telegram.org/bot{T}/sendMessage", q, timeout=30) as r:
        return json.load(r)["ok"]
i = 5
while True:
    now = datetime.datetime.utcnow() + datetime.timedelta(hours=5)
    if now.hour >= 21: break
    link = open(os.path.join(D, "link.txt")).read().strip()
    ok = []
    for c in CHATS:
        try: ok.append(send(f"{MSG[i % len(MSG)]}\n\n{link}", c))
        except Exception as e: ok.append(f"ERR {e}")
    print(now.strftime("%H:%M"), ok, flush=True); i += 1
    time.sleep(300)
