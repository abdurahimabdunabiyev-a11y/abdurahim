import json
W=json.load(open('xitoy_words.json')); d=json.load(open('xitoy-reel/src/data.json'))
B='big'
C=[(0,"aynan"),(1,"mana shu"),(3,"barabandan"),(4,"omadli"),(5,"insonlar"),(6,"Xitoyga"),(7,"sayohatni"),(8,"yutib oladi",B),
(10,"xabaringiz"),(11,"bor"),(13,"Premium Solar",B),(15,"kompaniyasi"),(16,"o'z"),(17,"mijozlaridan"),(18,"5 nafarini",B),
(20,"o'zlari bilan"),(22,"birgalikda"),(23,"Xitoyga"),(24,"sayohatga"),(25,"olib ketyapti"),
(27,"Xitoyda"),(28,"nima qilasiz?"),(29,"Xitoyning"),(30,"eng yirik"),(32,"shaharlarini"),(33,"maza qilib"),(34,"aylanasiz"),
(35,"undan"),(36,"tashqari"),(37,"Xitoydagi"),(41,"zavodlariga"),(42,"tashrif"),(43,"buyurasiz"),
(44,"zavodga"),(45,"tashrif"),(46,"buyurib"),(47,"panel va"),(49,"invertorlarni"),(50,"noldan"),(51,"yuzgacha"),(52,"tayyorlanishini"),(53,"ko'rib"),
(54,"malakangizni"),(55,"oshirasiz"),(56,"buning"),(57,"barchasi"),(58,"Premium Solar",B),(60,"tomonidan"),(61,"bo'ladi"),(62,"ya'ni"),
(63,"aviabilet"),(65,"chiptasi"),(66,"mehmonxona"),(67,"yeb-ichish"),(72,"tomonidan"),(73,"qoplanadi"),
(74,"sayohatni"),(75,"qo'lga"),(76,"kiritish uchun"),(77,"pastdagi"),(78,"tugma"),(79,"orqali"),(80,"ro'yxatdan o'ting",B)]
specials=[(c['start'],c['end']) for c in d['caps'] if c['ctx'] in('CHIPS','PERCENT')]
T=d['total']
def st(i): return max(0,W[i]['s']-0.04)
inspl=lambda t:any(a-0.02<=t<b for a,b in d['split'])
chunks=[];bigs=[]
for n,c in enumerate(C):
    s=st(c[0]); nxt=st(C[n+1][0]) if n+1<len(C) else T
    end=min([nxt,s+1.6]+[a for a,b in specials if a>s])  # 1.6 s dan ortiq osilib turmaydi
    if len(c)>2:
        bend=min([s+1.8 if n+1<len(C) else T]+[a for a,b in specials if a>s]+[st(x[0]) for x in C[n+1:] if len(x)>2]+[k for k in d['cuts'] if k>s+0.3])
        bigs.append(dict(text=c[1],start=round(s,3),end=round(bend,3)))
        continue
    chunks.append(dict(text=c[1],start=round(s,3),end=round(end,3),pill=inspl(s+0.05)))
d['chunks']=chunks; d['bigs']=bigs
import re
fix=lambda x:re.sub(r"([oOgG])'",'\\1‘',x).replace("'",'’')
for x in chunks+bigs: x['text']=fix(x['text'])
json.dump(d,open('xitoy-reel/src/data.json','w'),indent=1,ensure_ascii=False)
for x in chunks: print(x)
print(bigs)
