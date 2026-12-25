css = """@font-face{font-family:ID;src:url(IDMedium.otf);font-weight:500}
@font-face{font-family:ID;src:url(IDSemiBold.otf);font-weight:600}
@font-face{font-family:ID;src:url(IDBold.otf);font-weight:700}
@font-face{font-family:AN;src:url(Anton.ttf)}
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:960px;background:radial-gradient(120% 90% at 20% 0%,#16352a 0%,#0a1410 55%,#070b09 100%);color:#f4f4f2;font-family:ID;overflow:hidden;position:relative}
.top{position:absolute;left:64px;right:64px;top:48px;display:flex;justify-content:space-between;align-items:center}
.top img{height:84px}
.live{display:flex;align-items:center;gap:12px;font-size:24px;font-weight:700;letter-spacing:.16em;color:#fff;background:rgba(255,255,255,.08);padding:12px 22px;border-radius:999px;border:1px solid rgba(255,255,255,.14)}
.live i{width:12px;height:12px;border-radius:50%;background:#ff3b3b;box-shadow:0 0 12px #ff3b3b}
.k{font-size:26px;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:#F2B632;display:flex;align-items:center;gap:16px}
.k:before{content:"";width:56px;height:3px;background:#F2B632;border-radius:2px}
h1{font-family:AN;font-weight:400;font-size:120px;line-height:1;letter-spacing:.005em;text-transform:uppercase}
.gold{color:#F2B632}
.wrap{position:absolute;left:64px;right:64px;top:170px;display:flex;flex-direction:column;gap:26px}
.foot{position:absolute;left:64px;right:64px;bottom:40px;display:flex;justify-content:space-between;font-size:24px;font-weight:600;color:rgba(244,244,242,.5);border-top:1px solid rgba(255,255,255,.12);padding-top:20px}
.row{display:flex;gap:24px}
.card{flex:1;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);border-radius:28px;padding:30px 34px}
.num{font-family:AN;font-size:150px;line-height:1;color:#F2B632}
.cap{font-size:34px;font-weight:600;line-height:1.2;margin-top:6px}
.li{display:flex;gap:26px;align-items:flex-start;font-size:46px;font-weight:600;line-height:1.25}
.li b{font-family:AN;font-weight:400;font-size:46px;color:#0a1410;background:#F2B632;min-width:64px;height:64px;border-radius:18px;display:flex;align-items:center;justify-content:center}
.slot{display:flex;align-items:center;gap:26px;height:92px;border-radius:22px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);padding:0 30px;font-size:38px;font-weight:600}
.slot b{font-family:AN;font-weight:400;font-size:52px;color:#F2B632;width:44px}
.slot span{flex:1;border-bottom:2px dashed rgba(255,255,255,.25);height:44px}
"""
foot = '<div class=foot><span>Premium Solar · optom quyosh panellari</span><span>@premiumsolar.uz</span></div>'
top = '<div class=top><img src="logo.png"><div class=live><i></i>JONLI EFIR</div></div>'
S = {
"1_safar": f"""{top}<div class=wrap><div class=k>Xitoy safari · yanvar 2027</div>
<h1>Xitoyga <span class=gold>10 kishi</span> boradi</h1>
<div class=row><div class=card><div class=num>5</div><div class=cap>doimiy hamkorlarimiz</div></div>
<div class=card><div class=num>5</div><div class=cap>bugun barabandan tanlanadi</div></div></div></div>{foot}""",
"2_qoidalar": f"""{top}<div class=wrap style=\"gap:44px\"><div class=k>O‘yin qoidalari</div>
<div class=li><b>1</b><div>G‘olibning nomeri ikkinchi marta chiqsa — sharik qayta tortiladi</div></div>
<div class=li><b>2</b><div>Doimiy hamkorlarimizdan birining nomeri chiqsa — sharik qayta tortiladi</div></div>
<div class=li><b>3</b><div>G‘oliblarni xolis mehmonlar tanlaydi. Efir Instagram, YouTube va Telegram’da</div></div></div>{foot}""",
"3_goliblar": f"""{top}<div class=wrap style="top:150px;gap:16px"><div class=k>Barabandan g‘oliblar</div>
""" + "".join(f"<div class=slot><b>{i}</b><span></span></div>" for i in range(1,6)) + f"""</div>{foot}""",
"4_hujjatlar": f"""{top}<div class=wrap><div class=k>G‘oliblar uchun</div>
<h1><span class=gold>27-dekabr</span><br>hujjat topshirish</h1>
<div class=li><b>1</b><div>Xorijga chiqish pasporti (zagranpasport)</div></div>
<div class=li><b>2</b><div>Xorijga chiqishga cheklov yo‘qligi haqida ma’lumotnoma</div></div></div>{foot}""",
"5_aloqa": f"""<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:34px">
<img src="logo.png" style="width:560px"><div class=k style="justify-content:center">Optom quyosh panellari va invertorlar</div>
<div style="font-family:AN;font-size:110px;line-height:1">+998 78-113-88-33</div>
<div style="font-size:40px;font-weight:600;color:rgba(244,244,242,.75)">@premiumsolar.uz</div></div>""",
}
for n, body in S.items():
    open(f"{n}.html","w").write(f"<!DOCTYPE html><html><head><meta charset=utf-8><style>{css}</style></head><body>{body}</body></html>")
