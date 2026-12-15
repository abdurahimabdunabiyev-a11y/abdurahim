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
'8RCiFq44ec0':("16 konteyner quyosh paneli keldi: Jinko 620/625/715 Vt va EraSolar 625 ☀️ #shorts","Premium Solar omboriga 16 konteyner panel yetib keldi: Jinko 620, 625, 715 Vt va EraSolar 625 Vt.",['Jinko 715','Jinko 620','EraSolar 625','konteyner'],"#quyoshpaneli #jinko #shorts"),
'nZ0iZ4RtDU4':("16 fura panel yetib keldi: Jinko, EraSolar va Ronma 585 Vt ☀️ #shorts","16 furada yangi panellar: Jinko 620/625/715 Vt, EraSolar 625 Vt va Ronma 585 Vt. Optom va donaga.",['Ronma 585','Jinko','EraSolar','fura'],"#quyoshpaneli #optom #shorts"),
'f7H1AFp0XyI':("Yangi partiya: 16 konteyner quyosh paneli Premium Solar omborida 📦 #shorts","Omborimizga 16 konteyner yangi panel keldi. Modeli, quvvati va kafolati haqida to'liq ma'lumot olish uchun raqamingizni qoldiring.",['yangi partiya','konteyner','ombor'],"#quyoshpaneli #shorts"),
'oGD9wQt_Hkc':("Katta obyekt uchun quyosh paneli: Jinko 715 Vt va EraSolar 625 Vt ☀️ #shorts","Ustanovshiklar va katta hajmda panel o'rnatmoqchi bo'lgan tadbirkorlar uchun: Jinko 620/625/715 Vt va EraSolar 625 Vt panellari sotuvda.",['katta obyekt','tadbirkor','Jinko 715','EraSolar'],"#quyoshpaneli #biznes #shorts"),
'2nxvWO7TeX8':("Ronma Solar panellari — tok uzilishisiz barqaror energiya ☀️ #shorts","Ronma Solar quyosh panellari Premium Solar omborida. Narx, quvvat va kafolat haqida ma'lumot olish uchun raqamingizni qoldiring.",['Ronma Solar','Ronma'],"#quyoshpaneli #ronma #shorts"),
'_2RWKdY4Dfc':("Ustalar uchun yangilik: Jinko, EraSolar, Longi Hi-MO X10, Ronma bir omborda ☀️ #shorts","Quyosh paneli ustalari uchun: Jinko, EraSolar, Longi Hi-MO X10 va Ronma panellari — donaga ham, optomga ham. Optom olib sotuvchilar uchun alohida taklif.",['usta','Longi Hi-MO X10','EraSolar','Ronma','Jinko'],"#quyoshpaneli #ustanovshik #shorts"),
'CWgh4-KOzAg':("Siz kutgan kun keldi: Jinko 715, EraSolar 625, Ronma 585 Vt panellari 🚛 #shorts","16 konteyner panel yetib keldi: Jinko 620/625/715 Vt, EraSolar 625 Vt, Ronma 585 Vt. Har qanday partiyaga ulgurji.",['Jinko 715','EraSolar 625','Ronma 585','ulgurji'],"#quyoshpaneli #optom #shorts"),
}
ids=','.join(U)
cur={i['id']:i['snippet'] for i in api('videos?part=snippet&id='+ids)['items']}
for vid,(t,d,tags,hs) in U.items():
    s=cur[vid]
    body={'id':vid,'snippet':{'title':t or s['title'],'categoryId':s['categoryId'],'description':d+TAIL+'\n'+hs,'tags':tags+BASE,'defaultLanguage':'uz'}}
    r=api('videos?part=snippet',body,'PUT')
    print(vid,'ok' if 'error' not in r else r)
