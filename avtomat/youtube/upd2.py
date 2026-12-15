import json,sys
sys.argv=['x','none']
exec(open('yt.py').read().split("cmd=sys.argv[1]")[0])
TAIL="""

📞 +998 78 113 88 33
✈️ Telegram: https://t.me/premiumsolaruz
📸 Instagram: https://www.instagram.com/premiumsolar.uz

Premium Solar — quyosh panellari, inverterlar va akkumulyatorlar ulgurji ombori.
"""
BASE=['quyosh paneli','quyosh panellari','solar panel','Premium Solar','quyosh stansiyasi','quyosh energiyasi','inverter','akkumulyator','солнечные панели','quyosh paneli narxi','Toshkent']
U={
'-0iZmpnV2ow':("Longi Hi-MO X9 yoki X10 — farqi bormi? Quyosh paneli tanlash ☀️ #shorts","Longi Hi-MO X9 va Hi-MO X10 panellarini solishtiramiz: ishlab berishi va sifati qanday, narxda qaysi biri yutadi.",['Longi Hi-MO X9','Longi Hi-MO X10','Longi'],"#quyoshpaneli #longi #shorts"),
'7kVUxSkMpQo':("Ustanovshiklar uchun quyosh paneli, inverter va kabel — bir joyda ☀️ #shorts","Quyosh stansiyasi uchun kerak bo'ladigan hamma narsa bir omborda: panellar, inverterlar, kabel va boshqa jihozlar. Ustanovshiklar uchun alohida shartlar — menejerimizdan so'rang.",['ustanovshik','inverter','kabel','optom'],"#quyoshpaneli #ustanovshik #shorts"),
'pcurdzQARh4':("Changda ham quvvat yo'qotmaydigan panel: Longi Hi-MO X10 Guardian ☀️ #shorts","Chang sababli panellar energiyaning katta qismini yo'qotadi. Longi Hi-MO X10 Guardian anti-dust panellari changli hududlarda ham yuqori quvvat berishda davom etadi.",['Longi Hi-MO X10','Guardian','anti dust','changli hudud'],"#quyoshpaneli #longi #shorts"),
'YgOzWeIZkRw':("Quyosh paneli bo'yicha hamkorlik: ustalar, optomchilar va biznes uchun 🤝 #shorts","Ustanovshiklar, optom sotuvchilar, biznes va xonadonlar uchun hamkorlik taklifi. Omborda Longi Hi-MO, Jinko, JA Solar, EraSolar va Ronma Solar panellari tayyor.",['hamkorlik','optom','Longi','Jinko','JA Solar','EraSolar'],"#quyoshpaneli #hamkorlik #shorts"),
'OhCcX6QGqlY':("Quyosh panellari ombori: narxni istalgan joy bilan solishtiring ☀️ #shorts","Premium Solar ombori qanday ko'rinishini o'z ko'zingiz bilan ko'ring. Jinko panellarini konteyner bilan ham olish mumkin.",['ombor','Jinko','konteyner','optom'],"#quyoshpaneli #ombor #shorts"),
'vFc050SVso4':("Quyosh paneli samara bermayaptimi? Qaysi tomonga o'rnatish kerak ☀️ #shorts","10 kVt panel o'rnatildi, lekin samarasi sezilmayapti — nima uchun? Panelni qaysi tomonga qaratish kerakligi va boshqa muhim omillar haqida.",['quyosh paneli samarasi','janub tomonga','10 kvt','o\'rnatish'],"#quyoshpaneli #maslahat #shorts"),
'gI32TMN1P7E':("Ustanovshiklarning eng katta muammosi — tovar kechikishi. Yechim bor ☀️ #shorts","To'lov qilinadi, tovar kechikadi — ustanovshiklarning eng katta muammosi. Premium Solar faqat omborda bor tovarni sotadi: yuklanadi, keyin to'lov.",['ustanovshik','omborda bor','optom'],"#quyoshpaneli #ustanovshik #shorts"),
'-PcBxov-Eq4':("Longi Hi-MO X10 645 Vt ikki tomonlama panel omborga keldi ☀️ #shorts","Longi Hi-MO X10 645 Vt ikki tomonlama (bifacial) panel: yuqori samaradorlik, soya tushadigan joylarda ham yaxshi ishlaydi. Omborda Longi, JA Solar, EraSolar va Jinko panellari.",['Longi Hi-MO X10','645W','ikki tomonlama panel','bifacial'],"#quyoshpaneli #longi #shorts"),
'5XSZK_QzVo0':("Quyosh paneli mavsumi: ustanovshiklar uchun ulgurji taklif ☀️ #shorts","Quyosh paneli mavsumi boshlandi. Panellar, inverterlar, metallokonstruksiya va elektrika — ulgurji. Qashqadaryolik hamkorimizga Jinko panellarini yuklayapmiz.",['ustanovshik','ulgurji','Jinko','Qashqadaryo','metallokonstruksiya'],"#quyoshpaneli #optom #shorts"),
'BtCdIX2rBGo':("Omborni ko'ramizmi? Jinko 715 Vt quyosh panellari ☀️ #shorts","Premium Solar omboridan lavha: Jinko 715 Vt panellar.",['Jinko 715','ombor'],"#quyoshpaneli #jinko #shorts"),
'QFgbuov9xpo':("Ortiqcha tokni davlatga soting: quyosh panelidan daromad ☀️ #shorts","Uyingizdagi quyosh panelidan ortgan elektrni tarmoqqa sotish mumkin — pul har oy kartangizga tushadi. Bepul maslahat uchun bog'laning.",['tarmoqqa sotish','elektr sotish','uy uchun quyosh paneli','daromad'],"#quyoshpaneli #daromad #shorts"),
'IzwV2ZRDMM4':("20 kVt stansiya: mijoz bilan panel tanlash va hisob-kitob ☀️ #shorts","Mijozimiz ofisga keldi: Longi, EraSolar, Ronma va Jinko panellarini ko'rib, 20 kVt stansiya uchun hisob-kitob qildik.",['20 kvt','Jinko','Longi','hisob-kitob'],"#quyoshpaneli #20kvt #shorts"),
'9ewhoGkx72M':("Quruvchi kompaniyalar uchun: quyosh paneli uyning qiymatini oshiradi 🏗️ #shorts","Ikki bir xil xonadon — birida quyosh paneli bor. Qaysi birini tanlaysiz? Quruvchi kompaniyalar uchun 10 kVt'dan 1 MVt'gacha panellar ulgurji narxda.",['quruvchi kompaniya','novostroyka','1 MVt','ulgurji'],"#quyoshpaneli #qurilish #shorts"),
'39lhDujT4ug':("Ustanovshiklar diqqatiga: avval tovarni ko'ring, keyin to'lang ⚡ #shorts","To'lov qilib tovar kutishdan charchadingizmi? Premium Solar'da tovar omborda — avval ko'rasiz, keyin to'laysiz. Panellar, inverterlar, kabellar ulgurji.",['ustanovshik','optom','inverter','kabel'],"#quyoshpaneli #ustanovshik #shorts"),
'c8E_yO0y97s':("EraSolar 625 Vt quyosh paneli — ustanovshiklar uchun ☀️ #shorts","EraSolar 625 Vt panellari. Ustanovka va optom kompaniyalar uchun alohida taklif — raqamingizni qoldiring.",['EraSolar','625W','ustanovshik'],"#quyoshpaneli #erasolar #shorts"),
}
ids=','.join(U)
cur={i['id']:i['snippet'] for i in api('videos?part=snippet&id='+ids)['items']}
for vid,(t,d,tags,hs) in U.items():
    s=cur[vid]
    body={'id':vid,'snippet':{'title':t or s['title'],'categoryId':s['categoryId'],'description':d+TAIL+'\n'+hs,'tags':tags+BASE,'defaultLanguage':'uz'}}
    r=api('videos?part=snippet',body,'PUT')
    print(vid,'ok' if 'error' not in r else r)
