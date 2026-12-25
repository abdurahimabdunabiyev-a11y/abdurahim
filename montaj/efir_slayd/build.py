G="#123a2c"; Y="#f5ae28"
css = f"""@font-face{{font-family:ID;src:url(IDMedium.otf);font-weight:500}}
@font-face{{font-family:ID;src:url(IDSemiBold.otf);font-weight:600}}
@font-face{{font-family:ID;src:url(IDBold.otf);font-weight:700}}
*{{margin:0;padding:0;box-sizing:border-box}}
body{{width:960px;height:1080px;background:#f7f6f1;color:{G};font-family:ID;overflow:hidden;position:relative}}
body.d{{background:{G};color:#f7f6f1}}
.logo{{position:absolute;left:80px;top:80px;height:70px}}
.top{{position:absolute;right:80px;top:104px;font-size:16px;font-weight:600;letter-spacing:.24em;text-transform:uppercase;opacity:.5}}
.c{{position:absolute;left:80px;right:80px;top:50%;transform:translateY(-42%)}}
.k{{display:flex;align-items:center;gap:16px;font-size:19px;font-weight:600;letter-spacing:.22em;text-transform:uppercase;color:#b9791a;margin-bottom:32px}}
.d .k{{color:{Y}}}
.k:before{{content:"";width:36px;height:3px;background:{Y}}}
h1{{font-size:100px;line-height:.98;font-weight:700;letter-spacing:-.05em}}
h1.q{{font-size:80px}}
.sub{{margin-top:32px;font-size:32px;line-height:1.25;font-weight:500;letter-spacing:-.015em;opacity:.6}}
.foot{{position:absolute;left:80px;right:80px;bottom:72px;display:flex;justify-content:space-between;padding-top:28px;border-top:1.5px solid currentColor;font-size:20px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;opacity:.45;font-size:15px}}
.opt{{display:flex;flex-direction:column;gap:30px;margin-top:60px}}
.opt div{{display:flex;align-items:center;gap:32px;font-size:48px;font-weight:600;letter-spacing:-.02em}}
.opt b{{font-size:130px;width:90px;font-weight:700;letter-spacing:-.06em;color:{Y};line-height:.8}}
.rl{{margin-top:44px}}
.rl div{{display:flex;gap:28px;align-items:baseline;padding:22px 0;border-top:1.5px solid rgba(18,58,44,.15);font-size:34px;font-weight:600;letter-spacing:-.02em;line-height:1.2}}
.d .rl div{{border-color:rgba(247,246,241,.18)}}
.rl i{{font-style:normal;font-size:18px;color:#b9791a;width:40px;flex:none}}
.d .rl i{{color:{Y}}}
.ph{{margin-top:40px;width:100%;height:430px;border-radius:24px;background-size:cover;background-position:center 35%}}
.big{{font-size:240px;font-weight:700;letter-spacing:-.07em;line-height:.8;color:{Y}}}
"""
S = []
def add(name, body, dark=False, notes=""): S.append((name, body, dark, notes))
B="Boshlovchi"; V="Aziz aka"
add("salom", "<div class=k>Jonli efir</div><h1>Assalomu<br>alaykum!</h1><div class=sub>Premium Solar jonli efiriga xush kelibsiz</div>",
 notes=f"{B}: Assalomu alaykum, aziz tomoshabinlar! Premium Solar'ning jonli efiridamiz. Bugun shu barabandan Xitoyga uchadiganlarni aniqlaymiz. Odamlar qo'shilyapti, bir daqiqa kutib turamiz.")
add("chat", "<div class=k>Chatga yozing</div><h1>Qayerdan<br>kuzatyapsiz?</h1><div class=sub>Shahar yoki tumaningizni chatga yozing</div>", True,
 f"{B}: Qani, chatga yozing: qaysi shahardan, qaysi tumandan kuzatyapsiz? (Chatdan 3-4 tasini ovoz chiqarib o'qiydi: 'Samarqanddan salom, Farg'onadan salom...')")
add("taniysizmi", "<div class=k>Chatga yozing</div><h1 class=q>Premium Solar’ni taniysizmi?</h1><div class=opt><div><b>1</b>Taniyman</div><div><b>2</b>Tanimayman</div></div>",
 notes=f"{B}: Endi bir savol. Premium Solar'ni taniydiganlar chatga 1 deb yozsin, birinchi marta eshitayotganlar 2 deb yozsin. (Javoblarga qarab:) Ko'pchilik taniydi ekan! / 2 yozganlar ham ko'p ekan — hozir tanishtiramiz.")
add("reja", "<div class=k>Bugun efirda</div><div class=rl style='margin-top:0'><div><i>01</i>Premium Solar bilan tanishuv</div><div><i>02</i>Xitoy safari</div><div><i>03</i>5 g‘olibni xolis mehmonlar tanlaydi</div><div><i>04</i>G‘oliblarga jonli qo‘ng‘iroq</div></div>",
 notes=f"{B}: Bugun efirda nima bo'ladi: avval Premium Solar bilan tanishamiz, keyin Xitoy safari haqida gaplashamiz, keyin mehmonlarimiz barabandan 5 ta g'olibni tanlaydi va g'oliblarga shu yerning o'zidan qo'ng'iroq qilamiz. Oxirigacha qoling!")
add("tanishuv", "<div class=k>Qisqacha tanishuv</div><h1>Premium Solar</h1><div class=sub>Mehmonimiz — Aziz aka, Premium Solar vakili</div>", True,
 f"{B}: Bugun Premium Solar ofisidamiz va men yolg'iz emasman. Yonimda Premium Solar'dan Aziz aka. Xush kelibsiz!\n{V}: Assalomu alaykum hammaga! Bugun ko'pchilik kutgan kun.")
QA=[("Premium Solar nima ish qiladi?", "Quyosh panellari va invertorlarni Xitoydan o'zimiz olib kiramiz va ulgurji narxda tarqatamiz. Mijozlarimiz: ustalar, do'konlar, dilerlar."),
 ("Qaysi brendlar bilan ishlaysiz?", "Panel: Jinko, LONGi, ERA, Ronma, Trina. Invertor: Deye, FoxESS, SolaX. Hammasi original va kafolati bilan."),
 ("Usta nega aynan sizdan oladi?", "Ustaning eng katta qo'rquvi: obyekt tayyor, lekin panel topilmaydi. Bizda omborda nalichie bor, kerakli partiyani darrov olib ketadi. Xitoydan o'zimiz olib kirganimiz uchun narx ham optom."),
 ("O‘rnatib ham berasizlarmi?", "Yo'q, biz ulgurji ombormiz. O'rnatish ustalarning ishi, biz ularning ta'minotchisimiz."),
 ("Nega aynan Xitoy?", "Mijozlarimiz panel va invertor qayerda, qanday ishlab chiqarilishini o'z ko'zi bilan ko'rsin. Xitoydagi 3 ta zavodga boramiz: LONGi, Deye va Ronma. Har bir zavodda 2 kundan bo'lamiz, ishlab chiqarishni to'liq o'rganamiz. Keyin 2 kun Xitoyni aylanib, dam olamiz."),
 ("Safarga kim boradi va kim to‘laydi?", "10 kishi boradi, yanvar boshida — 3-4-yanvar kunlari uchamiz. Hamma xarajatni Premium Solar 100% to'laydi: samolyot, mehmonxona, ovqat, hammasi.")]
for i,(q,a) in enumerate(QA,1):
    if i==6:
        add("dastur", "<div class=k>Xitoyda 8 kun · 3–4-yanvardan</div><div class=rl style='margin-top:0'><div><i style='width:64px'>1–2</i>LONGi zavodi</div><div><i style='width:64px'>3–4</i>Deye zavodi</div><div><i style='width:64px'>5–6</i>Ronma zavodi</div><div><i style='width:64px'>7–8</i>Xitoy bo‘ylab sayohat va dam olish</div></div><div class=sub>Hamma xarajat 100% Premium Solar hisobidan</div>", True,
            notes=f"{B}: Aziz aka, Xitoyda aynan nima qilamiz, kunma-kun aytib bering.\\n{V}: 3-4-yanvar kunlari uchamiz. Birinchi 2 kun — LONGi zavodi, keyingi 2 kun — Deye, keyin 2 kun — Ronma. Har bir zavodda ishlab chiqarish liniyasini, panel va invertor qanday yasalishini, qanday sinovdan o'tishini o'z ko'zimiz bilan ko'ramiz. Zavodlarni to'liq o'rganib bo'lgandan keyin 2 kun Xitoyni aylanamiz, dam olamiz, mazza qilamiz. Samolyot, mehmonxona, ovqat — hammasini Premium Solar 100% to'laydi.\\n{B}: Ana endi ko'rdingizmi, nima uchun bugungi baraban muhim!")
    if i==3:
        add("sertifikat", "<div class=k>Rasmiy diler</div><h1 style='font-size:88px'>Sertifikatlarimiz</h1><div class=sub>Rasmiy diler bo‘lganimiz uchun berilgan</div><div class=ph style=\"background-image:url(p/sertifikat.jpg)\"></div>",
            notes=f"{B}: Aziz aka, orqangizdagi javonda nimalar turibdi?\\n{V}: Bular bizning sertifikatlarimiz. Zavodlar ularni rasmiy diler bo'lganimiz uchun bergan. (Kamera javonni yaqindan ko'rsatadi; Aziz aka 1-2 ta sertifikatni qo'liga olib, qaysi brenddanligini aytadi.) Demak, bizdan olgan mahsulot original va zavod kafolati bilan.")
    add(f"savol{i}", f"<div class=k>Savol {i:02d}</div><h1 class=q>{q}</h1><div class=sub>Javob beradi: Aziz aka</div>", notes=f"{B}: {q.replace('‘', chr(39))}\n{V}: {a}")
add("10kishi", "<div class=k>Xitoy safari · yanvar 2027</div><div class=big>10</div><h1 style='font-size:76px;margin-top:16px'>kishi Xitoyga boradi</h1><div class=sub>5 nafari doimiy hamkorlar, 5 nafari bugun barabandan</div>", True,
 f"{V}: Premium Solar 2027-yil yanvar oyida mijozlari uchun Xitoyga sayohat tashkil qilyapti. 10 kishi boradi: 5 nafari kompaniyamizning doimiy hamkorlari, 5 nafari bugun shu barabandan tanlanadi.")
add("top5", "", True, f"{V}: Xitoyga ketadigan 10 kishidan 5 nafari — 2026-yilda bizdan eng ko'p xarid qilgan doimiy hamkorlarimiz. Ular kimlar? Hozir 5-o'rindan boshlab bittadan e'lon qilamiz va har biriga shu yerdan qo'ng'iroq qilamiz.\n{B}: Intriga! Kim birinchi o'rinda ekan? Qani, 5-o'rin!")
add("hamkor5", "", False, f"{B}: 5-o'rin...\n{V}: Xorazm viloyati Yashil energetika boshqarmasi — Xasanboy Roximov! Tabriklaymiz, siz Xitoyga ketyapsiz!\n(Qo'ng'iroq: +998 33 343 11 22. Karnay rejimida, efirda tabriklanadi. Javob bermasa — keyinroq qayta qo'ng'iroq.)\n{B}: Qarsak!")
add("hamkor4", "", False, f"{B}: 4-o'rin...\n{V}: Qarriboy Giper Stroy — Boburjon Xusayinov! Tabriklaymiz, siz Xitoyga ketyapsiz!\n(Qo'ng'iroq: +998 90 432 09 09. Karnay rejimida, efirda tabriklanadi. Javob bermasa — keyinroq qayta qo'ng'iroq.)\n{B}: Qarsak!")
add("hamkor3", "", False, f"{B}: 3-o'rin...\n{V}: Ipak Yo‘li S Service — Otabek Sotibov! Tabriklaymiz, siz Xitoyga ketyapsiz!\n(Qo'ng'iroq: +998 99 719 58 83. Karnay rejimida, efirda tabriklanadi. Javob bermasa — keyinroq qayta qo'ng'iroq.)\n{B}: Qarsak!")
add("hamkor2", "", False, f"{B}: 2-o'rin...\n{V}: Jinko Energy — Sultamurad Janabayev! Tabriklaymiz, siz Xitoyga ketyapsiz!\n(Qo'ng'iroq: +998 94 900 09 09. Karnay rejimida, efirda tabriklanadi. Javob bermasa — keyinroq qayta qo'ng'iroq.)\n{B}: Qarsak!")
add("hamkor1", "", True, f"{B}: 1-o'rin...\n{B}: Va nihoyat... 1-o'rin!\n{V}: Solar Box — Feruz Salomov! Tabriklaymiz, siz Xitoyga ketyapsiz!\n(Qo'ng'iroq: +998 90 607 00 80. Karnay rejimida, efirda tabriklanadi. Javob bermasa — keyinroq qayta qo'ng'iroq.)\n{B}: Qarsak!")
add("qoidalar", "<div class=k>O‘yin qoidalari</div><div class=rl style='margin-top:0'><div><i>01</i>5 g‘olibni xolis mehmonlarimiz tanlaydi</div><div><i>02</i>Bir odamning ismi qayta chiqsa — baraban qayta aylantiriladi</div><div><i>03</i>Doimiy hamkor chiqsa ham — qayta aylantiriladi</div><div><i>04</i>G‘olibga darhol qo‘ng‘iroq qilamiz</div></div>",
 notes=f"{V}: Qoidalar oddiy. Birinchi: 5 ta g'olibni biz emas, xolis mehmonlarimiz tanlaydi — ular Premium Solar'da ishlamaydi. Ikkinchi: agar bir odamning ismi qayta chiqsa, baraban qayta aylantiriladi — bitta odam bitta joy. Uchinchi: doimiy hamkorlarimizdan biri chiqsa ham qayta aylantiramiz. To'rtinchi: g'olibga shu yerning o'zidan qo'ng'iroq qilib, tabriklaymiz.\n{B}: Hammasi ochiq, jonli efirda. Kamera barabanni yaqindan ko'rsatsin!")
add("baraban", "<div class=k>Baraban</div><h1>400+ sharik</h1><div class=sub>Har birining ichida mijozning ismi va telefon raqami</div>", True,
 f"{V}: Barabanda hozir 400 tadan ko‘p sharik bor. Har birining ichida mijozimizning ismi va telefon raqami. (Barabanni bir-ikki marta aylantiradi.)")
for g in range(1,6):
    left = 5-g
    add(f"golib{g}", f"<div class=k>{g}-g‘olib</div><div class=big style='font-size:180px'>0{g}</div><div class=rl style='margin-top:32px'><div><i>01</i>Mehmon o‘zini tanishtiradi</div><div><i>02</i>Barabanni aylantirib, sharik oladi</div><div><i>03</i>G‘olibga jonli qo‘ng‘iroq</div></div>",
     notes=(f"{B}: {g}-mehmonimizni chaqiramiz! Marhamat, oldinga chiqing. O'zingizni tanishtiring: ismingiz, yoshingiz, qayerda yashaysiz, nima ish qilasiz? Premium Solar bilan aloqangiz bormi?\n"
            f"Mehmon: (tanishtiradi) Yo'q, oddiy tomoshabin sifatida keldim.\n"
            f"{B}: Qo'lingizni kameraga ko'rsating. Barabanni o'zingiz aylantiring! ... Shu daqiqada kimdir Xitoyga ketyapti... Qani, bitta sharik oling! Oching va ismni o'zingiz o'qing.\n"
            f"Mehmon: [Ism], telefon raqami oxiri [12-34]! (raqamni to'liq o'qimang)\n"
            f"(Ism avval chiqqan bo'lsa yoki doimiy hamkor bo'lsa: {B}: Bu ism allaqachon ro'yxatda — qoidaga ko'ra barabanni qayta aylantiramiz!)\n"
            f"{B}: Tabriklaymiz! [Ism] Xitoyga ketyapti!\n"
            f"{V}: Hoziroq qo'ng'iroq qilamiz! (Ko'tarsa:) Assalomu alaykum, [ism] aka! Premium Solar jonli efiridan qo'ng'iroq qilyapmiz. Tabriklaymiz, yanvarda biz bilan Xitoyga ketasiz! (Ko'tarmasa:) Ishda bo'lsa kerak, efirdan keyin menejerimiz o'zi bog'lanadi.\n"
            f"{B}: Rahmat, [mehmon ismi]! Siz bugun bir odamni Xitoyga jo'natdingiz. Qarsak! " + (f"Yana {left} ta joy qoldi. Keyingi mehmonni chaqiramiz!" if left else "Mana, 5 ta g'olibimiz ham aniqlandi!")))
add("goliblar", "<div class=k>Bugungi g‘oliblar</div><div class=rl style='margin-top:0'>" + "".join(f"<div><i>0{i}</i>&nbsp;</div>" for i in range(1,6)) + "</div>",
 notes=f"{B}: Mana, bugungi g'oliblarimiz! (5 ta ismni ketma-ket qayta o'qiydi.) Hammangizni tabriklaymiz!")
add("hujjat", "<div class=k>G‘oliblar uchun</div><h1 style='font-size:84px'>27-dekabrgacha</h1><div class=rl><div><i>01</i>Xorijga chiqish pasporti</div><div><i>02</i>Xorijga chiqishga cheklov yo‘qligi haqida ma’lumotnoma</div></div>",
 notes=f"{V}: G'oliblar 27-dekabr kuni Premium Solar xodimlariga hujjatlarini topshirishi kerak: xorijga chiqish pasporti va xorijga chiqishga cheklov yo'qligi haqida ma'lumotnoma. Menejerimiz ertagayoq har biringiz bilan bog'lanadi.")
add("rahmatmehmon", "<div class=k>Rahmat</div><h1 class=q>Xolis mehmonlarimizga katta rahmat!</h1>", True,
 f"{V}: G'oliblarni tanlab bergan mehmonlarimizga katta rahmat! (Mehmonlar kadrga chiqadi.)\n{B}: Qarsak!")
add("yakun", "<div class=k>Kuzatib boring</div><h1>Safardan videolar<br>shu sahifada</h1><div class=sub>Obuna bo‘ling · @premiumsolar.uz</div>",
 notes=f"{V}: Xitoydan videolarni shu sahifada ko'rsatamiz — obuna bo'lib qo'ying. Yutolmaganlar xafa bo'lmang, siz bilan ishlashda davom etamiz.\n{B}: Endi xayrlashamiz.")
add("rahmat", "", True,
 f"{B}: Aziz aka, sizga rahmat!\n{V}: Sizlarga ham rahmat. Efirga kirgan har bir insonga katta rahmat — chatga yozganlar, savol berganlar, oxirigacha kuzatganlar. G'oliblarni yana bir bor tabriklaymiz!\n{B}: Bugun biz bilan bo'lganingiz uchun rahmat. Xitoydan ko'rishguncha, xayr!")
D=[2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 2, 2, 1, 3, 3, 3, 3, 3, 1, 1, 1, 1, 1]
T=[];_m=0
for _d in D:
    T.append((f"{20+_m//60}:{_m%60:02d}",f"{20+(_m+_d)//60}:{(_m+_d)%60:02d}")); _m+=_d
assert len(T)==len(S)
def mins(a,b):
    h1,m1=map(int,a.split(":")); h2,m2=map(int,b.split(":")); return h2*60+m2-h1*60-m1
S=[(n,b,d,f"[{a}–{e} · {mins(a,e)} daqiqa]\n"+nt) for (n,b,d,nt),(a,e) in zip(S,T)]
names = []
for i, (n, body, dark, notes) in enumerate(S, 1):
    name = f"{i:02d}_{n}"; names.append(name)
    logo = "logo_w.png" if dark else "logo.png"
    html = f"""<!DOCTYPE html><html><head><meta charset=utf-8><style>{css}</style></head><body class="{'d' if dark else ''}">
<img class=logo src="{logo}"><div class=top>Jonli efir</div><div class=c>{body}</div>
<div class=foot><span>Premium Solar</span><span>{i:02d} / {len(S):02d}</span></div></body></html>"""
    open(f"{name}.html", "w").write(html)
open("names.txt", "w").write("\n".join(names))
import json; json.dump([x[3] for x in S], open("notes.json","w"), ensure_ascii=False)
