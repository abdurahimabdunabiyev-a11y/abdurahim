css = """@font-face{font-family:ID;src:url(IDMedium.otf);font-weight:500}
@font-face{font-family:ID;src:url(IDSemiBold.otf);font-weight:600}
@font-face{font-family:ID;src:url(IDBold.otf);font-weight:700}
*{margin:0;padding:0;box-sizing:border-box}
body{width:1920px;height:1080px;background:#0a0d0b;color:#fff;font-family:ID;overflow:hidden;position:relative}
.bg{position:absolute;left:auto;right:0;top:0;bottom:0;width:46%;background-size:cover;background-position:center}
.sh{position:absolute;right:0;top:0;bottom:0;width:46%;background:linear-gradient(90deg,#0a0d0b 0%,rgba(10,13,11,.35) 30%,rgba(10,13,11,0) 60%);margin-right:-1px}
.logo{position:absolute;left:110px;top:80px;height:84px}
.cnt{position:absolute;left:110px;bottom:80px;font-size:18px;font-weight:600;letter-spacing:.2em;color:rgba(255,255,255,.6)}
.c{position:absolute;left:110px;width:960px;top:50%;transform:translateY(-44%)}
.k{font-size:22px;font-weight:600;letter-spacing:.22em;text-transform:uppercase;color:#f0b43c;margin-bottom:22px}
h1{font-size:104px;line-height:.95;font-weight:700;letter-spacing:-.05em}
.sub{margin-top:26px;font-size:36px;font-weight:500;color:rgba(255,255,255,.72);letter-spacing:-.01em;line-height:1.25}
.cols{display:flex;margin-top:40px;border-top:1px solid rgba(255,255,255,.22)}
.col{flex:1;padding-top:26px;padding-right:20px}
.col b{display:block;font-size:60px;font-weight:700;letter-spacing:-.05em;line-height:1}
.col span{display:block;margin-top:10px;font-size:26px;font-weight:500;color:rgba(255,255,255,.65)}
.brands{margin-top:34px;display:flex;flex-wrap:wrap;gap:14px 40px;font-size:58px;font-weight:700;letter-spacing:-.04em}
.brands.s{font-size:40px;color:rgba(255,255,255,.7);margin-top:18px}
.rl{margin-top:20px}
.rl div{display:flex;gap:30px;align-items:baseline;padding:22px 0;border-top:1px solid rgba(255,255,255,.2);font-size:38px;font-weight:600;letter-spacing:-.02em;line-height:1.2}
.rl i{font-style:normal;font-size:22px;color:#f0b43c;width:34px;flex:none}
.big{font-size:360px;font-weight:700;letter-spacing:-.07em;line-height:.8;color:#f0b43c}
"""
N = 12
def page(i, img, k, inner, sh=True):
    bg = f'<div class=bg style="background-image:url(p/{img})"></div>' if img else '<div class=bg style="inset:0;width:auto;left:0;background:radial-gradient(70% 90% at 85% 20%,#17392a,#0a0d0b 70%)"></div>'
    return f'{bg}{"<div class=sh></div>" if img else ""}<img class=logo src="logo_w.png"><div class=cnt>{i:02d} / {N}</div><div class=c><div class=k>{k}</div>{inner}</div>'
S = [
 ("salom", "m31089.jpg", "Jonli efir", "<h1>Bugun Xitoyga<br>uchadiganlar<br>aniqlanadi</h1>"),
 ("biz", "ombor.jpg", "Premium Solar", "<h1>Quyosh panellari<br>va invertorlar</h1><div class=sub>Xitoydan o‘zimiz olib kiramiz, optom narxda tarqatamiz</div>"),
 ("brendlar", "fura.jpg", "Rasmiy hamkor", "<div class=brands>LONGi<span>Jinko</span><span>ERA</span><span>Ronma</span><span>Trina</span></div><div class='brands s'>Deye<span>FoxESS</span><span>SolaX</span></div>"),
 ("nega", "show.jpg", "Nega aynan biz", "<h1>Usta uchun<br>ishonchli ombor</h1><div class=cols><div class=col><b>Nalichie</b><span>doim omborda</span></div><div class=col><b>30 yil</b><span>panel kafolati</span></div><div class=col><b>5 yil</b><span>invertor kafolati</span></div></div>"),
 ("zavod", "m46623.jpg", "Xitoy safari · yanvar 2027", "<h1>Zavodlarni<br>o‘z ko‘zingiz bilan</h1><div class=sub>LONGi, Ronma va Deye zavodlari</div>"),
 ("xarajat", "m28000.jpg", "Xarajatlar", "<h1>Hammasi<br>Premium Solar’dan</h1><div class=cols><div class=col><b>Samolyot</b></div><div class=col><b>Mehmonxona</b></div><div class=col><b>Ovqat</b></div></div>"),
 ("10kishi", None, "Xitoyga boradi", "<div class=big>10</div><h1 style='margin-top:10px'>kishi</h1><div class=cols><div class=col><b>5</b><span>doimiy hamkorlarimiz</span></div><div class=col><b>5</b><span>bugun barabandan</span></div></div>"),
 ("qoidalar", None, "O‘yin qoidalari", "<h1>Hammasi ochiq</h1><div class=rl><div><i>01</i>G‘olib nomeri qayta chiqsa — qayta tortiladi</div><div><i>02</i>Doimiy hamkor nomeri chiqsa — qayta tortiladi</div><div><i>03</i>Efir Instagram, YouTube va Telegram’da</div></div>"),
 ("mehmon", None, "Xolis mehmonlar", "<h1>G‘oliblarni<br>mehmonlarimiz<br>tanlaydi</h1><div class=sub>Ular Premium Solar’da ishlamaydi</div>"),
 ("goliblar", None, "Barabandan g‘oliblar", "<div class=rl>" + "".join(f"<div style='padding:30px 0'><i>0{i}</i>&nbsp;</div>" for i in range(1,6)) + "</div>"),
 ("hujjat", None, "G‘oliblar uchun", "<div class=big style='font-size:200px;line-height:.9'>27-dekabr</div><div class=rl style='margin-top:40px'><div><i>01</i>Xorijga chiqish pasporti</div><div><i>02</i>Cheklov yo‘qligi haqida ma’lumotnoma</div></div>"),
 ("rahmat", "ombor.jpg", "Rahmat!", "<h1>+998 78 113 88 33</h1><div class=sub>Optom quyosh panellari va invertorlar · @premiumsolar.uz</div>"),
]
names = []
for i, (n, img, k, inner) in enumerate(S, 1):
    name = f"{i:02d}_{n}"; names.append(name)
    open(f"{name}.html", "w").write(f"<!DOCTYPE html><html><head><meta charset=utf-8><style>{css}</style></head><body>{page(i, img, k, inner)}</body></html>")
open("names.txt", "w").write("\n".join(names))
