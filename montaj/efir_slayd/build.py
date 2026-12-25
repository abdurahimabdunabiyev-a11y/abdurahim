G="#123a2c"; Y="#f5ae28"
css = f"""@font-face{{font-family:ID;src:url(IDMedium.otf);font-weight:500}}
@font-face{{font-family:ID;src:url(IDSemiBold.otf);font-weight:600}}
@font-face{{font-family:ID;src:url(IDBold.otf);font-weight:700}}
*{{margin:0;padding:0;box-sizing:border-box}}
body{{width:1920px;height:1080px;background:#f7f6f1;color:{G};font-family:ID;overflow:hidden;position:relative}}
body.d{{background:{G};color:#f7f6f1}}
.logo{{position:absolute;left:140px;top:96px;height:88px}}
.top{{position:absolute;right:140px;top:124px;font-size:20px;font-weight:600;letter-spacing:.24em;text-transform:uppercase;opacity:.5}}
.c{{position:absolute;left:140px;right:140px;top:50%;transform:translateY(-42%)}}
.k{{display:flex;align-items:center;gap:20px;font-size:24px;font-weight:600;letter-spacing:.22em;text-transform:uppercase;color:#b9791a;margin-bottom:40px}}
.d .k{{color:{Y}}}
.k:before{{content:"";width:48px;height:3px;background:{Y}}}
h1{{font-size:150px;line-height:.98;font-weight:700;letter-spacing:-.05em}}
h1.q{{font-size:120px;max-width:1450px}}
.sub{{margin-top:44px;font-size:42px;font-weight:500;letter-spacing:-.015em;opacity:.6}}
.foot{{position:absolute;left:140px;right:140px;bottom:90px;display:flex;justify-content:space-between;padding-top:28px;border-top:1.5px solid currentColor;font-size:20px;font-weight:600;letter-spacing:.2em;text-transform:uppercase;opacity:.45}}
.opt{{display:flex;gap:120px;margin-top:80px}}
.opt div{{display:flex;align-items:center;gap:36px;font-size:52px;font-weight:600;letter-spacing:-.02em}}
.opt b{{font-size:170px;font-weight:700;letter-spacing:-.06em;color:{Y};line-height:.8}}
.rl{{margin-top:60px;max-width:1300px}}
.rl div{{display:flex;gap:44px;align-items:baseline;padding:30px 0;border-top:1.5px solid rgba(18,58,44,.15);font-size:46px;font-weight:600;letter-spacing:-.02em}}
.d .rl div{{border-color:rgba(247,246,241,.18)}}
.rl i{{font-style:normal;font-size:24px;color:#b9791a;width:40px;flex:none}}
.d .rl i{{color:{Y}}}
.big{{font-size:340px;font-weight:700;letter-spacing:-.07em;line-height:.8;color:{Y}}}
"""
S = []
def add(name, body, dark=False, kick=""): S.append((name, body, dark))
add("salom", "<div class=k>Jonli efir</div><h1>Assalomu<br>alaykum!</h1><div class=sub>Premium Solar jonli efiriga xush kelibsiz</div>")
add("chat", "<div class=k>Chatga yozing</div><h1>Qayerdan<br>kuzatyapsiz?</h1><div class=sub>Shahar yoki tumaningizni chatga yozing</div>", True)
add("taniysizmi", "<div class=k>Chatga yozing</div><h1 class=q>Premium Solar’ni taniysizmi?</h1><div class=opt><div><b>1</b>Taniyman</div><div><b>2</b>Tanimayman</div></div>")
add("tanishuv", "<div class=k>Qisqacha tanishuv</div><h1>Premium Solar</h1><div class=sub>Mehmonimiz — Aziz aka, Premium Solar vakili</div>", True)
Q = ["Premium Solar nima ish qiladi?", "Qaysi brendlar bilan ishlaysiz?", "Usta nega aynan sizdan oladi?", "O‘rnatib ham berasizlarmi?", "Nega aynan Xitoy?", "Safarga kim boradi va kim to‘laydi?"]
for i, q in enumerate(Q, 1):
    add(f"savol{i}", f"<div class=k>Savol {i:02d}</div><h1 class=q>{q}</h1><div class=sub>Javob beradi: Aziz aka</div>")
add("10kishi", "<div class=k>Xitoy safari · yanvar 2027</div><div class=big>10</div><h1 style='font-size:110px;margin-top:20px'>kishi Xitoyga boradi</h1><div class=sub>5 nafari doimiy hamkorlar, 5 nafari bugun barabandan</div>", True)
add("qoidalar", "<div class=k>O‘yin qoidalari</div><div class=rl style='margin-top:0'><div><i>01</i>G‘olib nomeri qayta chiqsa — sharik qayta tortiladi</div><div><i>02</i>Doimiy hamkor nomeri chiqsa — sharik qayta tortiladi</div><div><i>03</i>Efir Instagram, YouTube va Telegram’da jonli</div></div>")
add("mehmon", "<div class=k>Xolis mehmonlar</div><h1 class=q>G‘oliblarni mehmonlarimiz tanlaydi</h1><div class=sub>Ular Premium Solar’da ishlamaydi</div>", True)
add("goliblar", "<div class=k>Barabandan g‘oliblar</div><div class=rl style='margin-top:0'>" + "".join(f"<div><i>0{i}</i>&nbsp;</div>" for i in range(1,6)) + "</div>")
add("hujjat", "<div class=k>G‘oliblar uchun</div><h1>27-dekabrgacha</h1><div class=rl><div><i>01</i>Xorijga chiqish pasporti</div><div><i>02</i>Xorijga chiqishga cheklov yo‘qligi haqida ma’lumotnoma</div></div>")
add("rahmat", "<div class=k>Rahmat!</div><h1>+998 78 113 88 33</h1><div class=sub>Optom quyosh panellari va invertorlar · @premiumsolar.uz</div>", True)
names = []
for i, (n, body, dark) in enumerate(S, 1):
    name = f"{i:02d}_{n}"; names.append(name)
    logo = "logo_w.png" if dark else "logo.png"
    html = f"""<!DOCTYPE html><html><head><meta charset=utf-8><style>{css}</style></head><body class="{'d' if dark else ''}">
<img class=logo src="{logo}"><div class=top>Jonli efir</div><div class=c>{body}</div>
<div class=foot><span>Premium Solar · optom quyosh panellari</span><span>{i:02d} / {len(S):02d}</span></div></body></html>"""
    open(f"{name}.html", "w").write(html)
open("names.txt", "w").write("\n".join(names))
