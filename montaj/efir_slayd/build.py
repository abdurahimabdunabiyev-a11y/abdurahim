css = """@font-face{font-family:ID;src:url(IDMedium.otf);font-weight:500}
@font-face{font-family:ID;src:url(IDSemiBold.otf);font-weight:600}
@font-face{font-family:ID;src:url(IDBold.otf);font-weight:700}
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:960px;background:#f3f1ea;color:#10231a;font-family:ID;overflow:hidden;position:relative}
.band{position:absolute;right:0;top:0;bottom:0;width:250px;background:#10231a;color:#f3f1ea;display:flex;flex-direction:column;justify-content:space-between;padding:56px 44px}
.band .no{font-size:150px;font-weight:700;letter-spacing:-.06em;line-height:.85}
.band .no small{display:block;font-size:20px;font-weight:600;letter-spacing:.2em;color:rgba(243,241,234,.45);margin-top:18px}
.live{font-size:17px;font-weight:600;letter-spacing:.2em;text-transform:uppercase;display:flex;align-items:center;gap:10px;color:rgba(243,241,234,.75)}
.live i{width:9px;height:9px;border-radius:50%;background:#e8452c}
.logo{position:absolute;left:72px;top:52px;height:66px}
.c{position:absolute;left:72px;right:322px;top:200px}
.k{font-size:20px;font-weight:600;letter-spacing:.2em;text-transform:uppercase;color:#c9821a;margin-bottom:24px}
h1{font-size:78px;line-height:1;font-weight:700;letter-spacing:-.045em}
.rows{margin-top:44px;border-top:1.5px solid rgba(16,35,26,.18)}
.r{display:flex;gap:28px;align-items:baseline;padding:22px 0;border-bottom:1.5px solid rgba(16,35,26,.18);font-size:32px;font-weight:500;line-height:1.25;letter-spacing:-.012em}
.r i{font-style:normal;font-size:18px;font-weight:600;letter-spacing:.1em;color:rgba(16,35,26,.4);width:30px;flex:none}
.r b{font-weight:700}
.foot{position:absolute;left:72px;bottom:52px;font-size:17px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:rgba(16,35,26,.4)}
"""
def page(n, total, k, h, rows=None, extra=""):
    rr = ""
    if rows is not None:
        rr = "<div class=rows>" + "".join(f"<div class=r><i>{i:02d}</i><span>{t}</span></div>" for i, t in enumerate(rows, 1)) + "</div>"
    return f"""<img class=logo src="logo.png"><div class=c><div class=k>{k}</div><h1>{h}</h1>{rr}{extra}</div>
<div class=foot>@premiumsolar.uz</div>
<div class=band><div class=live><i></i>Jonli efir</div><div class=no>{n:02d}<small>/ {total:02d}</small></div></div>"""
D = [
 ("salom", "Xush kelibsiz", "Bugun barabandan Xitoyga uchadiganlarni aniqlaymiz",
  ["Izohga qaysi shahardan ko‘rayotganingizni yozing", "Efirni oxirigacha kuzating"]),
 ("biz", "Premium Solar kim?", "Quyosh panellari va invertorlar ulgurji ombori",
  ["Xitoydan o‘zimiz olib kiramiz", "Optom narxda tarqatamiz", "Mijozlarimiz: ustalar, do‘konlar, dilerlar"]),
 ("brendlar", "Brendlar", "Dunyo brendlarining rasmiy hamkorimiz",
  ["<b>Panel:</b> Jinko, LONGi, ERA, Ronma, Trina", "<b>Invertor:</b> Deye, FoxESS, SolaX", "Hammasi original va kafolati bilan"]),
 ("nega", "Nega aynan biz?", "Kerakli panel omborda tayyor",
  ["Omborda doim nalichie bor", "Panelga 30 yil, invertorga 5 yil kafolat", "Biz o‘rnatmaymiz, ustalarni ta’minlaymiz"]),
 ("safar", "Xitoy safari", "Yanvar 2027, Xitoy",
  ["LONGi, Ronma va Deye zavodlari", "Samolyot, mehmonxona va ovqat bizdan", "7 kun: zavodlar va sayohat"]),
 ("10kishi", "Kim boradi?", "Xitoyga 10 kishi boradi",
  ["<b>5 kishi:</b> doimiy hamkorlarimiz", "<b>5 kishi:</b> bugun barabandan tanlanadi"]),
 ("qoidalar", "O‘yin qoidalari", "Hammasi ochiq va shaffof",
  ["G‘olib nomeri ikkinchi marta chiqsa, sharik qayta tortiladi", "Doimiy hamkor nomeri chiqsa ham qayta tortiladi", "Efir Instagram, YouTube va Telegram’da"]),
 ("mehmon", "Xolis mehmonlar", "G‘oliblarni mehmonlarimiz tanlaydi",
  ["Ism, yosh, qayerdan, kasbi", "Premium Solar’da ishlamaydi", "Har bir mehmon barabandan 1 ta g‘olib tortadi"]),
 ("goliblar", "Barabandan g‘oliblar", "Xitoyga ketayotganlar", ["&nbsp;"]*5),
 ("hujjat", "G‘oliblar uchun", "27-dekabrgacha hujjatlar",
  ["Xorijga chiqish pasporti", "Xorijga chiqishga cheklov yo‘qligi haqida ma’lumotnoma"]),
 ("rahmat", "Rahmat!", "+998 78 113 88 33",
  ["Optom quyosh panellari va invertorlar", "Safardan videolar shu sahifada — obuna bo‘ling"]),
]
names = []
for i, (n, k, h, rows) in enumerate(D, 1):
    name = f"{i:02d}_{n}"; names.append(name)
    body = page(i, len(D), k, h, rows)
    if n == "goliblar": body = body.replace("<div class=c>", "<div class=c style='top:170px'>").replace("<div class=r>", "<div class=r style='padding:18px 0'>")
    open(f"{name}.html", "w").write(f"<!DOCTYPE html><html><head><meta charset=utf-8><style>{css}</style></head><body>{body}</body></html>")
open("names.txt", "w").write("\n".join(names))
