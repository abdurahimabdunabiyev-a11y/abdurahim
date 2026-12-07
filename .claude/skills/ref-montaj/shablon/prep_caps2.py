import json,re
d=json.load(open('viral-reel/src/data_h.json')); W=json.load(open('viral_words.json'))
st=lambda i: 0.0 if i==0 else round(max(0,W[i]['s']-0.04),3)
fix=lambda x:re.sub(r"([oOgG])'",'\\1‘',x).replace("'",'’')
# (1-qator so'zlari, 2-qator so'zlari): har so'z (matn, whisper indeksi)
S=[([("Xitoyda",0),("nima",1),("qilasiz?",1)],[]),
([("Xitoyning",2),("eng",3),("yirik",4),("shaharlarini",5)],[("maza",6),("qilib",6),("aylanasiz",7)]),
([("Undan",8),("tashqari",9),("Xitoydagi",10)],[("LONGi,",11),("ERA,",12),("Deye",13),("zavodlariga",14),("tashrif",15),("buyurasiz",16)]),
([("Panel",17),("va",18),("invertorlarni",19)],[("noldan",20),("yuzgacha",21),("tayyorlanishini",22),("ko'rib",23)]),
([("malakangizni",24),("oshirasiz",25)],[]),
([("Aviabilet",26),("chiptasi,",28)],[("mehmonxona,",29),("yeb-ichish",30)]),
([("100%",32),("Premium",34),("Solar",35)],[("tomonidan",36),("qoplanadi",37)]),
([("Aynan",38),("mana",39),("shu",39),("barabandan",40)],[("omadli",41),("insonlar",42)]),
([("Xitoyga",43),("sayohatni",44),("yutib",45),("oladi",46)],[])]
T=d['total']; out=[]
for n,(l1,l2) in enumerate(S):
    s=st(l1[0][1]); nx=st(S[n+1][0][0][1]) if n+1<len(S) else T
    mk=lambda L:[dict(t=fix(w),at=round(max(st(i),s)-s,3)) for w,i in L]
    # bir indeksdagi ikkinchi so'z sal keyin chiqsin
    for L in (l1,l2): pass
    a1,a2=mk(l1),mk(l2)
    for arr in (a1,a2):
        for k in range(1,len(arr)):
            if arr[k]['at']<=arr[k-1]['at']: arr[k]['at']=round(arr[k-1]['at']+0.12,3)
    out.append(dict(start=s,end=round(nx,3),l1=a1,l2=a2))
d['caps2']=out
json.dump(d,open('viral-reel/src/data_h.json','w'),indent=1,ensure_ascii=False)
for o in out: print(o['start'],o['end'],' '.join(w['t'] for w in o['l1']),'|',' '.join(w['t'] for w in o['l2']))
