import json
S=[
 ("5.png","Jonli efir · 25-dekabr, 20:00","Xitoyga<br>kim ketadi?","Ertaga barabandan 10 kishini aniqlaymiz. Ular yanvarda biz bilan Xitoyga uchadi."),
 ("2.png","Qatnashish sharti","Har bir xarid —<br>bitta sharik","25-dekabr soat 18:00 gacha panel olganlarning ismi barabanda. Bitta panel olgan ham."),
 ("3.png","Safar dasturi","Zavodlarni o‘z<br>ko‘zingiz bilan","LONGi, Ronma va Deye zavodlariga boramiz: panel va invertor qanday yasalishini ko‘rasiz."),
 ("4.png","Xarajatlar","Hammasi<br>bizdan","Samolyot, mehmonxona va ovqat — Premium Solar hisobidan."),
 ("1.png","Qachon","Yanvar<br>boshida","G‘oliblarning hujjatlari tayyor bo‘lishi bilan yo‘lga chiqamiz."),
 ("6.png","Ertaga, 20:00","Instagram’da<br>jonli efir","G‘oliblarni barabandan begona mehmonlar o‘z qo‘li bilan tortadi. Kuzatib boring."),
]
css="""@font-face{font-family:ID;src:url(IDMedium.otf);font-weight:500}
@font-face{font-family:ID;src:url(IDSemiBold.otf);font-weight:600}
@font-face{font-family:ID;src:url(IDBold.otf);font-weight:700}
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1350px;background:#0c0d0c;color:#f4f4f2;font-family:ID;overflow:hidden;position:relative}
.top{position:absolute;left:72px;right:72px;top:64px;display:flex;justify-content:space-between;align-items:center;font-size:22px;font-weight:600;letter-spacing:.18em;text-transform:uppercase;color:rgba(244,244,242,.55)}
.brand{display:flex;align-items:center;gap:14px;color:#f4f4f2}
.dot{width:10px;height:10px;border-radius:50%;background:#2fb24c}
.ph{position:absolute;left:72px;top:132px;width:936px;height:624px;border-radius:28px;overflow:hidden;background:#222}
.ph img{width:100%;height:100%;object-fit:cover;display:block}
.ph:after{content:"";position:absolute;inset:0;border-radius:28px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.08)}
.k{position:absolute;left:72px;top:812px;font-size:24px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:#2fb24c}
h1{position:absolute;left:68px;top:858px;font-size:104px;line-height:.98;font-weight:700;letter-spacing:-.045em}
p{position:absolute;left:72px;width:800px;bottom:128px;font-size:32px;line-height:1.32;font-weight:500;color:rgba(244,244,242,.62);letter-spacing:-.01em}
.foot{position:absolute;left:72px;right:72px;bottom:60px;display:flex;justify-content:space-between;font-size:20px;font-weight:500;letter-spacing:.08em;color:rgba(244,244,242,.4);border-top:1px solid rgba(255,255,255,.12);padding-top:22px}
"""
for i,(img,k,h,p) in enumerate(S,1):
    nxt = "Davomi →" if i<len(S) else "@premiumsolar.uz"
    html=f"""<!DOCTYPE html><html><head><meta charset=utf-8><style>{css}</style></head><body>
<div class=top><div class=brand><span class=dot></span>Premium Solar</div><div>{i:02d} / {len(S):02d}</div></div>
<div class=ph><img src="p/{img}"></div>
<div class=k>{k}</div><h1>{h}</h1><p>{p}</p>
<div class=foot><span>Xitoy safari · 2027</span><span>{nxt}</span></div></body></html>"""
    open(f"s{i}.html","w").write(html)
