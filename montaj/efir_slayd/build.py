css = """@font-face{font-family:ID;src:url(IDMedium.otf);font-weight:500}
@font-face{font-family:ID;src:url(IDSemiBold.otf);font-weight:600}
@font-face{font-family:ID;src:url(IDBold.otf);font-weight:700}
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:960px;background:#0b0c0b;color:#f3f2ee;font-family:ID;overflow:hidden;position:relative}
.bg{position:absolute;inset:0;background-size:cover;background-position:center;filter:saturate(.85) contrast(1.05)}
.sh{position:absolute;inset:0;background:linear-gradient(90deg,rgba(8,9,8,.96) 0%,rgba(8,9,8,.88) 48%,rgba(8,9,8,.45) 100%),linear-gradient(0deg,rgba(8,9,8,.85),rgba(8,9,8,0) 45%)}
.top{position:absolute;left:72px;right:72px;top:60px;display:flex;justify-content:space-between;font-size:20px;font-weight:600;letter-spacing:.22em;text-transform:uppercase;color:rgba(243,242,238,.55)}
.top b{color:#f3f2ee;font-weight:600}
.k{font-size:20px;font-weight:600;letter-spacing:.22em;text-transform:uppercase;color:rgba(243,242,238,.55);margin-bottom:28px}
h1{font-size:96px;line-height:.98;font-weight:700;letter-spacing:-.045em}
h1 em{font-style:normal;color:#d9b45a}
.c{position:absolute;left:72px;right:72px;top:190px}
.rows{margin-top:48px;border-top:1px solid rgba(255,255,255,.16)}
.r{display:flex;gap:40px;align-items:baseline;padding:26px 0;border-bottom:1px solid rgba(255,255,255,.16);font-size:36px;font-weight:500;line-height:1.25;letter-spacing:-.01em}
.r i{font-style:normal;font-size:20px;font-weight:600;letter-spacing:.12em;color:rgba(243,242,238,.45);width:40px;flex:none}
.r .n{font-size:64px;font-weight:700;letter-spacing:-.04em;width:auto;color:#f3f2ee}
.foot{position:absolute;left:72px;right:72px;bottom:56px;display:flex;justify-content:space-between;font-size:18px;font-weight:500;letter-spacing:.14em;text-transform:uppercase;color:rgba(243,242,238,.4)}
"""
def page(img, body, n):
    return f"""<div class=bg style="background-image:url(p/{img})"></div><div class=sh></div>
<div class=top><b>Premium Solar</b><span>Jonli efir · {n:02d}</span></div>{body}
<div class=foot><span>Xitoy safari · yanvar 2027</span><span>@premiumsolar.uz</span></div>"""
S = {
"1_safar": page("1.jpg", """<div class=c><div class=k>Xitoy safari</div><h1>Xitoyga<br>10 kishi boradi</h1>
<div class=rows style="width:640px"><div class=r><i class=n>5</i><span>doimiy hamkorlarimiz</span></div>
<div class=r><i class=n>5</i><span>bugun barabandan tanlanadi</span></div></div></div>""", 1),
"2_qoidalar": page("2.jpg", """<div class=c><div class=k>O‘yin qoidalari</div>
<div class=rows style="width:820px"><div class=r><i>01</i><span>G‘olibning nomeri ikkinchi marta chiqsa, sharik qayta tortiladi</span></div>
<div class=r><i>02</i><span>Doimiy hamkorlardan birining nomeri chiqsa, sharik qayta tortiladi</span></div>
<div class=r><i>03</i><span>G‘oliblarni xolis mehmonlar tanlaydi. Efir Instagram, YouTube va Telegram’da</span></div></div></div>""", 2),
"3_goliblar": page("3.jpg", """<div class=c style="top:160px"><div class=k>Barabandan g‘oliblar</div>
<div class=rows style="width:760px;margin-top:0">""" + "".join(f"<div class=r style='padding:30px 0'><i>{i:02d}</i><span>&nbsp;</span></div>" for i in range(1,6)) + "</div></div>", 3),
"4_hujjatlar": page("4.jpg", """<div class=c><div class=k>G‘oliblar uchun</div><h1>27-dekabr —<br>hujjatlar</h1>
<div class=rows style="width:760px"><div class=r><i>01</i><span>Xorijga chiqish pasporti</span></div>
<div class=r><i>02</i><span>Xorijga chiqishga cheklov yo‘qligi haqida ma’lumotnoma</span></div></div></div>""", 4),
"5_aloqa": page("5.jpg", """<div class=c style="top:300px"><div class=k>Optom quyosh panellari va invertorlar</div>
<h1 style="font-size:104px">+998 78 113 88 33</h1></div>""", 5),
}
for n, body in S.items():
    open(f"{n}.html","w").write(f"<!DOCTYPE html><html><head><meta charset=utf-8><style>{css}</style></head><body>{body}</body></html>")
