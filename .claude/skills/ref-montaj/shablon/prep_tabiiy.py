import json, re
d=json.load(open('viral-reel/src/data.json')); W=json.load(open('viral_words.json'))
st=lambda i: 0.0 if i==0 else round(max(0,W[i]['s']-0.04),3)
P=[(0,"Xitoyda nima qilasiz?"),(2,"Xitoyning eng yirik"),(5,"shaharlarini"),(6,"maza qilib aylanasiz"),(8,"Undan tashqari"),(10,"Xitoydagi LONGi,"),
(12,"ERA, Deye"),(14,"zavodlariga"),(15,"tashrif buyurasiz"),(17,"Panel va invertorlarni"),(20,"noldan yuzgacha"),(22,"tayyorlanishini ko'rib"),
(24,"malakangizni oshirasiz"),(26,"Aviabilet chiptasi,"),(29,"mehmonxona,"),(30,"yeb-ichish"),(32,"100%"),(34,"Premium Solar"),(36,"tomonidan qoplanadi"),
(38,"Aynan mana shu"),(40,"barabandan"),(41,"omadli insonlar"),(43,"Xitoyga sayohatni"),(45,"yutib oladi")]
fix=lambda x:re.sub(r"([oOgG])'",'\\1‘',x).replace("'",'’')
T=d['total']; caps=[]
for n,(i,tx) in enumerate(P):
    s=st(i); nx=st(P[n+1][0]) if n+1<len(P) else T
    caps.append(dict(text=fix(tx),start=s,end=round(min(nx,s+2.2),3),big=tx=="100%"))
# To'liq ekranli qisqa kesmalar (J-cut: ovoz davom etadi)
cut=[dict(src="mixkit_31089.mp4",trim=1.0,start=1.39,end=2.55),dict(src="mixkit_31063.mp4",trim=1.6,start=2.55,end=3.45),
     dict(src="showroom.mp4",trim=0.0,start=st(12)-0.05,end=st(15)+0.1,show=True),
     dict(src="mixkit_47257.mp4",trim=2.0,start=st(20)-0.1,end=st(22)),dict(src="mixkit_14785.mp4",trim=3.0,start=st(22),end=st(24)-0.05),
     dict(src="mixkit_28000.mp4",trim=0.3,start=st(26),end=st(29)),dict(src="mixkit_4196.mp4",trim=0.0,start=st(29),end=st(30)),
     dict(src="mixkit_46789.mp4",trim=2.0,start=st(30),end=st(32)-0.05)]
# Kamera: segment ichida har xil tezlikda sekin yaqinlashish; ikki joyda keskin yaqin kadr (montajchi odatdagidek)
punch=[[st(24)-0.02,st(26)],[st(32)-0.02,st(38)-0.05]]
h=dict(total=T,cuts=d['cuts'],caps=caps,cutaways=cut,punch=punch,note=dict(start=st(38),l1="Kim ketadi?",l2="Baraban aylanishini shu sahifada ko‘rsatamiz"))
json.dump(h,open('viral-reel/src/data_h.json','w'),indent=1,ensure_ascii=False)
for c in cut: print(c)
