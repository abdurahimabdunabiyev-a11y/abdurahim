# Uysot PRO — 3 paket (har biri bitta referensdan): P1 Dgc5s0stUIF, P2 DhVfxJnooy9, P3 DhQlvR9oFrl
import json, subprocess
U='/tmp/claude-0/s/172612407861/scratchpad/uysot/'; P=U+'reel/'
D2=json.load(open(P+'src/data2.json')); total=D2['total']
cam=[[0,1.0],[4.1,1.3],[5.28,1.0],[14.45,1.0],[15.6,1.24],[16.64,1.0],[18.27,1.3],[19.8,1.05],[21.32,1.0],[24.15,1.28],[26.1,1.04],
     [34.87,1.3],[36.73,1.0],[38.6,1.28],[39.82,1.0],[42.62,1.22]]
# umumiy B-roll vaqtlari (o'tish turi: push / whip navbatma-navbat)
def br(s,e,src,trim,**k): return dict(k="br",s=s,e=e,src=src,trim=trim,**k)
base=[br(5.28,7.75,"mixkit_45703.mp4",2.0), None, br(11.75,14.45,"mixkit_49877.mp4",1.0), br(16.64,18.27,"mixkit_31454.mp4",3.0),
      br(21.32,24.15,"mixkit_31456.mp4",1.0), br(27.0,30.73,"mixkit_37049.mp4",0.5), br(30.73,32.99,"mixkit_33203.mp4",2.5),
      dict(k="arrow",s=32.99,e=34.87,src="mixkit_9653.mp4",trim=20.0), br(36.73,38.6,"mixkit_15064.mp4",3.0)]
mid={1:br(7.75,11.75,"mixkit_23168.mp4",0.3)}
def scenes(pk):
    out=[]
    for i,x in enumerate(base):
        x=dict(x) if x else dict(mid[1])
        out.append(x)
    if pk==1:
        out[1]=dict(k="serif",s=7.75,e=11.75)
        out[5]=dict(k="list",s=27.0,e=30.73,src="mixkit_37049.mp4",trim=0.5,n="1",title="«Ijarada turgan»",desc="10 yildan keyin ham ijarada, o‘z uyi yo‘q",at=27.14)
        out[6]=dict(k="list",s=30.73,e=32.99,src="mixkit_33203.mp4",trim=2.5,n="2",title="«Bo‘lib to‘lagan»",desc="o‘z uyida yashaydi",at=30.86)
        out[0]["big"]=dict(top="oyiga ijara",num="800$",bot="",at=5.87); out[2]["big"]=dict(top="96 000$ ga Toshkentda",num="1 ta uy",bot="olsa bo‘ladi",at=13.47)
        out[3]["big"]=dict(top="bitta",num="0",bot="g‘isht ham sizniki emas",at=16.68); out[4]["big"]=dict(top="ko‘p quruvchilar",num="bo‘lib to‘lash",bot="berishyapti",at=22.74,small=True)
        out[8]["big"]=dict(top="o‘z uyingizga bergan pul",num="investitsiya",bot="",at=37.1,small=True)
    if pk==3:
        out.insert(0,br(0,4.1,"mixkit_42343s.mp4",1.0)); out[5]=dict(k="card",s=21.32,e=24.15,src="mixkit_31456.mp4",trim=1.0,words=[["ko‘p",21.32],["quruvchilar",21.54]],tag=["bo‘lib to‘lashga",22.74],sub=["berishyapti",23.70])
    for i,x in enumerate(out): x["tr"]="whip" if i%3==2 else "push"
    return out
W=lambda w,t:[w,t]
G2=[dict(s=4.05,e=5.28,big=W("hisoblaymiz",4.91),pre=[W("keling,",4.05),W("birga",4.65)]),
 dict(s=5.28,e=7.75,big=W("800$",5.87),pre=[W("oyiga",5.4)],small=[W("ijaraga",6.67),W("to‘laysiz",7.23)]),
 dict(s=7.75,e=9.45,big=W("9 600$",8.21),pre=[W("bir",7.79),W("yilda",7.93)]),
 dict(s=9.45,e=11.75,big=W("96 000$",10.47),pre=[W("10",9.47),W("yilda",9.61)],kind="hud"),
 dict(s=11.75,e=14.45,big=W("BITTA UY",13.47),pre=[W("shu",12.27),W("pulga",12.39),W("Toshkentdan",12.69)],small=[W("olsa",13.77),W("bo‘ladi",14.25)],kind="box"),
 dict(s=14.45,e=16.64,big=W("lekin",14.55),small=[W("ijaraga",15.21),W("to‘lagan",15.63),W("pulingizdan",16.05)]),
 dict(s=16.64,e=18.27,big=W("G‘ISHT",16.9),pre=[W("bitta",16.68)],small=[W("ham",17.42),W("sizniki",17.55),W("bo‘lmaydi",17.9)],kind="letters"),
 dict(s=18.27,e=21.32,big=W("qiyin",20.38),pre=[W("shuncha",18.75),W("pulni",19.1),W("bittada",19.4),W("berish",19.8),W("juda",20.1)]),
 dict(s=21.32,e=24.15,big=W("bo‘lib to‘lash",22.74),pre=[W("ko‘p",21.32),W("quruvchilar",21.54)],small=[W("berishyapti",23.7)],kind="box"),
 dict(s=24.15,e=26.05,big=W("oson emas",24.38),small=[W("boshida",25.30),W("qiyin",25.68)]),
 dict(s=26.05,e=27.0,big=W("o‘ylab ko‘ring",26.46),pre=[W("lekin",26.1),W("bir",26.34)]),
 dict(s=27.0,e=30.73,big=W("10 yildan keyin",27.14),small=[W("ham",28.2),W("ijarada",29.14),W("o‘z",29.86),W("uyi",30.04),W("yo‘q",30.36)],tag=W("YANA IJARADA",29.14)),
 dict(s=30.73,e=32.99,big=W("O‘Z UYIDA",32.52),pre=[W("bo‘lib",30.86),W("to‘lab",31.14),W("uy",31.6),W("olgan",31.82),W("odam",32.02)],kind="box"),
 dict(s=34.87,e=36.73,big=W("ketadi",36.38),pre=[W("ijaraga",34.95),W("bergan",35.40),W("pulingiz",35.75)]),
 dict(s=36.73,e=39.82,big=W("INVESTITSIYA",38.76),pre=[W("o‘z",36.80),W("uyingizga",37.10),W("bergan",37.56),W("pulingiz",37.84)],small=[W("bo‘ladi",39.42)],kind="box"),
 dict(s=39.82,e=42.62,big=W("izohlarda",41.58),pre=[W("o‘z",41.0),W("fikringizni",41.18)],small=[W("yozib",42.02),W("qoldiring",42.3)]),
 dict(s=42.62,e=total,big=W("jo‘nating",44.56),pre=[W("videoni",42.88),W("ijarada",43.28),W("turadigan",43.68)],small=[W("tanishingizga",44.16)])]
G3=[g for g in json.loads(json.dumps(G2)) if g['s']!=21.32]
for g in G3:
    if g.get('kind')=='hud': g['kind']='ocolor'
    if g['big'][0]=='10 yildan keyin': g.pop('tag'); g['otag']=W("deylik",27.14)
    if g['big'][0]=='lekin': g['otag']=W("lekin",14.55); g['big']=W("pulingizdan",16.05); g['small']=[W("bitta",16.4)] ; g['pre']=[W("ijaraga",15.21),W("to‘lagan",15.63)]
    if g['big'][0]=='G‘ISHT': g['kind']='outline'
# P1: bitta so'zli subtitr faqat spiker joylarida (+CTA 2 qator)
spk=[(4.1,5.28),(14.45,16.64),(18.27,21.32),(24.15,27.0),(34.87,36.73),(38.6,39.82)]
w1=[w for w in D2['words'] if any(a-0.1<=w['s']<b for a,b in spk)]
P1W=[]
for i,w in enumerate(w1):
    e=min(w1[i+1]['s'] if i+1<len(w1) else w['s']+0.6, w['s']+0.7)
    e=min(e,min([b for a,b in spk if a-0.1<=w['s']<b]))
    P1W.append(dict(t=w['t'],s=w['s'],e=round(e,2)))
pk={1:dict(scenes=scenes(1),words=P1W,cta=D2['cta']),2:dict(scenes=scenes(2),groups=G2,hook=dict(l1="IJARA YOKI UY?",l2="10 YILDAN KEYIN HAM IJARADAMI?")),
    3:dict(scenes=scenes(3),groups=G3,hook=dict(l1="10 YILDAN KEYIN HAM",l2="IJARADAMISIZ?"))}
json.dump(dict(total=total,cam=cam,serif=D2['serif'],avatar=42.75,pk=pk),open(P+'src/data_pro.json','w'),ensure_ascii=False,indent=1)
SF='/home/user/abdurahim/.claude/skills/ref-montaj/shablon/sfx_real/'
for n,v in pk.items():
    cues=[('3120',0.0,0.05,-20)]
    for x in v['scenes']:
        if x['s']>0.1: cues.append(('3115' if x['tr']=='whip' else '175',x['s'],0.12,-20))
    for g in v.get('groups',[]):
        if g.get('kind') in ('box','hud','letters','outline','ocolor') or g.get('tag') or g.get('otag'): cues.append(('2356',g['big'][1],0.035,-17))
    if n==1:
        for x in D2['serif'][1:]: cues.append(('2356',x['at'],0.035,-18))
        for x in v['scenes']:
            if 'at' in x or 'big' in x: cues.append(('2356',x.get('at',x.get('big',{}).get('at',x['s'])),0.035,-18))
    cues.append(('2357',42.75,0.03,-15))
    ins=['-i',U+'voice2.wav']
    fc="[0:a]pan=mono|c0=0.5*c0+0.5*c1,highpass=f=80,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120,loudnorm=I=-16:TP=-2:LRA=7,aresample=48000,pan=stereo|c0=c0|c1=c0[voice];"
    mix=['[voice]']
    for i,(sid,t,on,db) in enumerate(cues,1):
        st=max(0,t-on); ins+=['-i',f'{SF}{sid}.mp3']
        fc+=f"[{i}:a]aresample=48000,lowpass=f=11000,volume={db}dB,adelay={int(st*1000)}|{int(st*1000)}[s{i}];"; mix.append(f'[s{i}]')
    fc+=f"{''.join(mix)}amix=inputs={len(mix)}:normalize=0,atrim=0:{total},alimiter=limit=0.89,loudnorm=I=-14:TP=-1:LRA=7,aresample=48000[a]"
    subprocess.run(['ffmpeg','-v','error','-y',*ins,'-filter_complex',fc,'-map','[a]','-c:a','pcm_s16le',P+f'public/audio_p{n}.wav'],check=True)
print('ok', {n:len(v['scenes']) for n,v in pk.items()})
