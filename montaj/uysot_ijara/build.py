import json, subprocess, os
U='/tmp/claude-0/s/172612407861/scratchpad/uysot/'; P=U+'reel/'
S=json.load(open(U+'segs.json'))
segf=[f"{U}seg/{f}_{a:.2f}_{b:.2f}.mp4" for f,a,b in S]
offs=[0]
for f,a,b in S: offs.append(round(offs[-1]+b-a,3))
total=offs[-1]
CTA0=41.53                       # CTA start in base timeline
ins=sum(b-a for f,a,b in S if f=='A0331')
X=lambda t,end=False: round(t+ins if (t>CTA0+0.001 or (abs(t-CTA0)<=0.001 and not end)) else t,3)
EXTRA=json.load(open(U+'extra.json')) if os.path.exists(U+'extra.json') else {"caps":[],"labels":[]}

def cap(s,e,l1,l2=()):
    return dict(start=X(s),end=X(e,True),l1=[dict(t=w,at=round(X(t)-X(s),2)) for w,t in l1],l2=[dict(t=w,at=round(X(t)-X(s),2)) for w,t in l2])
C=[
 cap(0.0,2.75,[("10",0.05),("yildan",0.45),("keyin",0.95),("ham",1.18)],[("ijarada",1.44),("yashashni",1.92),("xohlamasangiz",2.20)]),
 cap(2.75,4.10,[("bu",2.98),("videoni",3.08)],[("oxirigacha",3.46),("ko‘ring",3.92)]),
 cap(4.10,5.50,[("ijarada",4.23),("turgan",4.77),("yaxshimi",5.09)]),
 cap(5.50,6.94,[("yoki",5.55),("bo‘lib",5.85),("to‘lab",6.13)],[("uy",6.49),("olgan?",6.63)]),
 cap(6.94,8.12,[("keling,",6.97),("birga",7.49),("hisoblaymiz",7.75)]),
 cap(8.12,10.55,[("oyiga",8.21),("800",8.71),("dollar",9.01)],[("ijaraga",9.51),("pul",9.89),("to‘laysiz",10.07)]),
 cap(10.55,12.20,[("bir",10.63),("yilda",10.77),("9 600",11.05),("dollar",11.63)]),
 cap(12.20,14.59,[("10",12.31),("yilda",12.45),("96 000",13.31),("dollar",13.91)]),
 cap(14.59,17.40,[("xuddi",14.67),("shu",15.11),("pulga",15.23)],[("Toshkentdan",15.53),("bitta",16.31),("uy",16.49),("olsangiz",16.61),("bo‘ladi",17.09)]),
 cap(17.40,19.48,[("lekin",17.47),("ijaraga",18.05),("to‘lagan",18.47)],[("pulingizdan",18.89)]),
 cap(19.48,21.11,[("bitta",19.52),("g‘isht",20.06),("ham",20.26)],[("sizniki",20.40),("bo‘lmaydi",20.74)]),
 cap(21.11,24.93,[("to‘g‘ri,",21.35),("shuncha",22.0),("pulni",22.55)],[("bittada",23.25),("berish",24.2)]),
 cap(24.93,27.40,[("juda",25.0),("qiyin",26.6)]),
 cap(27.40,30.81,[("shuning",27.44),("uchun",27.70),("ko‘p",27.98),("quruvchilar",28.20)],[("odamlarni",28.58),("o‘ylab,",29.10),("bo‘lib",29.40),("to‘lashga",29.70),("berishyapti",30.36)]),
 cap(30.81,32.70,[("oson",31.04),("emas,",31.52)],[("boshida",31.96),("qiyin",32.34)]),
 cap(32.70,33.75,[("lekin",32.76),("bir",33.0),("o‘ylab",33.12),("ko‘ring",33.40)]),
 cap(33.75,35.50,[("10",33.80),("yildan",33.90),("keyin",34.10)],[("ijarada",34.32),("turgan",34.86),("odam",35.20)]),
 cap(35.50,37.39,[("yana",35.56),("ijarada",35.80)],[("va",36.32),("o‘z",36.52),("uyi",36.70),("yo‘q",37.02)]),
 cap(37.39,39.65,[("bo‘lib",37.52),("to‘lab",37.80),("uy",38.26),("olgan",38.48)],[("odam",38.68),("esa",38.90),("o‘z",39.18),("uyida",39.36)]),
 cap(39.65,41.53,[("uy",39.81),("narxlari",40.29)],[("kundan-kunga",40.53),("oshyapti",41.21)]),
 cap(41.53,44.40,[("siz",41.60),("nima",41.85),("deysiz?",42.09)],[("fikringizni",42.71),("izohlarda",43.29),("yozib",43.73),("qoldiring",43.95)]),
 cap(44.40,46.64,[("bu",44.45),("videoni",44.59),("ijarada",44.99),("turadigan",45.39)],[("tanishingizga",45.87),("jo‘natib",46.27),("qo‘ying",46.51)]),
]
C+= EXTRA["caps"]
C.sort(key=lambda c:c['start'])
cut=lambda s,a,b,tr: dict(src=s,start=X(a),end=X(b,True),trim=tr)
CW=[cut("mixkit_24354.mp4",8.70,10.55,0.5), cut("mixkit_18296.mp4",12.30,14.59,1.0), cut("mixkit_28071.mp4",15.50,17.40,2.0),
    cut("mixkit_20874.mp4",19.48,21.11,1.0), cut("mixkit_29465.mp4",27.44,29.35,1.0), cut("mixkit_6518.mp4",38.65,39.65,1.0),
    cut("mixkit_28071.mp4",40.40,41.53,8.0)]
D=dict(total=round(total,3), cuts=offs[:-1], punch=[[X(12.31),X(14.59)],[X(19.48),X(21.11)],[X(33.75),X(35.5)]],
  cutaways=CW, caps=C,
  hook=dict(small="10 YILDA 96 000$ KETADI",big="IJARA YOKI UY?",end=X(6.94)),
  cards=[dict(t="800$",sub="oyiga",at=X(8.71)),dict(t="9 600$",sub="1 yilda",at=X(11.05)),dict(t="96 000$",sub="10 yilda",at=X(13.31))],
  cardsEnd=X(17.40), chip=dict(t="BO‘LIB TO‘LASH",at=X(29.40),end=X(30.81)),
  labels=EXTRA["labels"], labelsEnd=EXTRA.get("labelsEnd",0), badge=X(41.53))
json.dump(D,open(P+'src/data.json','w'),ensure_ascii=False,indent=1)
# speaker video + voice
lst=U+'concat.txt'; open(lst,'w').write(''.join(f"file '{f}'\n" for f in segf))
subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',lst,'-map','0:v','-c:v','copy',P+'public/speaker.mp4'],check=True)
subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',lst,'-map','0:a','-c:a','pcm_s16le',U+'voice.wav'],check=True)
json.dump(D,open(U+'d.json','w'))
print('total',total,'caps',len(C))
