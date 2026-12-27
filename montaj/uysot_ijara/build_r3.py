# Uysot — DhA4Ujuogfb uslubi 1:1 (2006 boshlanishisiz) + foydalanuvchi B-roll joylashuvi (IMG_9546) + oq karta hook
import json, subprocess
U='/tmp/claude-0/s/172612407861/scratchpad/uysot/'; P=U+'reel/'
total=json.load(open(P+'src/data2.json'))['total']
cam0=[[0,1.0],[4.1,1.22],[5.28,1.0],[7.75,1.25],[9.45,1.06],[14.7,1.25],[16.64,1.0],[18.27,1.04],[19.95,1.28],[21.3,1.06],
     [29.29,1.25],[34.04,1.06],[34.87,1.28],[36.73,1.04],[39.82,1.2],[42.62,1.02]]
# kamera: har ~1.5 s da navbatma-navbat keng/yaqin (silliq), kesimlarda ham
keys=sorted(set([4.1,5.28,7.75,9.45,11.75,14.7,16.64,18.27,19.95,21.3,24.15,26.1,29.29,30.73,32.99,34.04,34.87,36.73,38.6,39.82,41.0,42.62,43.7]))
cam=[[0,1.0]]; z=[1.0,1.24,1.08,1.3]
for i,k in enumerate(keys): cam.append([k,z[i%4]])
br=[("u_hook.mp4",0,4.1,0),("u_city.mp4",11.9,14.7,0.05),("u_drone.mp4",16.64,18.27,1.0),("u_build.mp4",22.04,24.39,0.05),
    ("u_guy.mp4",24.39,25.24,0),("u_girl.mp4",25.24,26.14,0),("u_cash.mp4",26.14,29.29,0.05),("u_model.mp4",30.69,32.39,0.05),("u_door.mp4",32.39,34.04,0.0)]
W=lambda *a:[[a[i],a[i+1]] for i in range(0,len(a),2)]
G=[dict(k="sub",s=4.05,e=5.28,l1=W("keling,",4.05,"birga",4.65,"hisoblaymiz",4.91)),
 dict(k="sub",s=5.28,e=7.75,l1=W("oyiga",5.4,"800$",5.87),l2=W("ijaraga",6.67,"to‘laysiz",7.23),flash=["800$"]),
 dict(k="odo",s=7.75,e=9.45,val="9 600$",at=7.98,small=W("bir yilda",7.79)),
 dict(k="count",s=9.45,e=11.75,v0=9600,v1=96000,at=10.15,dur=0.95,small=W("10 yilda",9.47)),
 dict(k="brw",s=11.9,e=14.7,pre=W("shu pulga",12.27,"Toshkentdan",12.69),big=["bitta uy",13.4],l2=W("olsa",13.77,"bo‘ladi",14.25)),
 dict(k="sub",s=14.7,e=16.64,l1=W("lekin",14.7,"ijaraga",15.21,"to‘lagan",15.63),l2=W("pulingizdan",16.05)),
 dict(k="brw",s=16.64,e=18.27,pre=W("bitta",16.68),big=["g‘isht",16.85],l2=W("ham",17.42,"sizniki",17.55,"bo‘lmaydi",17.9)),
 dict(k="sub",s=18.27,e=19.95,l1=W("shuncha",18.75,"pulni",19.1,"bittada",19.4),l2=W("berish",19.8)),
 dict(k="key",s=19.95,e=21.3,big=["juda qiyin",20.1],l2=W("shuning",20.78,"uchun",21.0)),
 dict(k="sub",s=21.3,e=22.04,l1=W("ko‘p",21.32,"quruvchilar",21.54)),
 dict(k="brw",s=22.04,e=24.39,pre=W("ko‘p quruvchilar",22.04),big=["bo‘lib to‘lash",22.6],l2=W("berishyapti",23.7)),
 dict(k="brw",s=24.39,e=26.14,big=["oson emas",24.42],l2=W("boshida",25.3,"qiyin",25.68)),
 dict(k="sub",s=26.14,e=27.0,l1=W("lekin",26.14,"bir",26.34),l2=W("o‘ylab",26.46,"ko‘ring",26.74)),
 dict(k="brw",s=27.0,e=29.29,big=["10 yildan keyin",27.14],l2=W("ham",28.2,"ijarada",29.14)),
 dict(k="sub",s=29.29,e=30.69,l1=W("o‘z",29.86,"uyi",30.04,"yo‘q",30.36),flash=["yo‘q"]),
 dict(k="brw",s=30.69,e=32.39,pre=W("bo‘lib",30.86,"to‘lab",31.14),big=["uy olgan",31.6],l2=W("odam",32.02)),
 dict(k="brw",s=32.39,e=33.05,big=["o‘z uyida",32.48]),
 dict(k="key",s=33.05,e=34.87,big=["uy narxlari",33.1],l2=W("kundan-kunga",33.85,"oshyapti ↑",34.5),flash=["oshyapti ↑"]),
 dict(k="sub",s=34.87,e=36.73,l1=W("ijaraga",34.95,"bergan",35.4),l2=W("pulingiz",35.75,"ketadi",36.38)),
 dict(k="sub",s=36.73,e=37.4,l1=W("o‘z",36.8,"uyingizga",37.1)),
 dict(k="pill",s=39.82,e=total,w=W("siz",40.0,"nima",40.18,"deysiz?",40.38,"o‘z",41.0,"fikringizni",41.18,"izohlarda",41.58,"yozib",42.02,"qoldiring",42.3,
   "bu",42.62,"videoni",42.88,"ijarada",43.28,"turadigan",43.68,"tanishingizga",44.16,"jo‘nating",44.56))]
card=dict(s=37.4,e=39.82,src="u_model.mp4",lab=["investitsiya",38.7],sub=["o‘zingizga",38.34],top=W("bergan",37.56,"pulingiz",37.84))
hook=dict(l1="10 YILDAN KEYIN HAM",l2="IJARADAMISIZ?")
json.dump(dict(total=total,cam=cam,br=br,groups=G,card=card,hook=hook,bills=[5.75,7.6],avatar=40.2),open(P+'src/data_r3.json','w'),ensure_ascii=False,indent=1)
SF='/home/user/abdurahim/.claude/skills/ref-montaj/shablon/sfx_real/'
# tick = 2356 popning boshidagi 30 ms, yuqori chastotali (haqiqiy yozuvdan)
subprocess.run(['ffmpeg','-v','error','-y','-i',SF+'2356.mp3','-af','atrim=0:0.045,highpass=f=1800,afade=t=out:st=0.02:d=0.025','-ar','48000',U+'tick.wav'],check=True)
cues=[(SF+'772.mp3',0.02,0.13,-17),(SF+'3120.mp3',0.15,0.05,-22)]
for s,a,b,_ in br[1:]: cues.append((SF+'3115.mp3',a,0.12,-21))
cues+= [(SF+'168.mp3',5.75,0.1,-15),(SF+'164.mp3',6.4,0.1,-19),(SF+'168.mp3',6.9,0.1,-19)]   # pul uchishi
import math
for i in range(14): cues.append((U+'tick.wav',7.98+0.7*(1-math.cos(i/13*math.pi/2))*1.0,0,-14))  # odometr
for i in range(16): cues.append((U+'tick.wav',10.15+0.95*(1-(1-i/15)**2),0,-15))   # hisoblagich
for g in G:
    if g['k'] in ('key','brw'): cues.append((SF+'2356.mp3',g['big'][1],0.035,-19))
cues+=[(SF+'1481.mp3',37.4,0.25,-17),(SF+'2357.mp3',38.7,0.03,-16),(SF+'3115.mp3',39.82,0.12,-21),(SF+'2357.mp3',40.2,0.03,-15)]
ins=['-i',U+'voice2.wav']
fc="[0:a]pan=mono|c0=0.5*c0+0.5*c1,highpass=f=80,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120,loudnorm=I=-16:TP=-2:LRA=7,aresample=48000,pan=stereo|c0=c0|c1=c0[voice];"
mix=['[voice]']
for i,(f,t,on,db) in enumerate(cues,1):
    st=max(0,t-on); ins+=['-i',f]
    fc+=f"[{i}:a]aresample=48000,lowpass=f=12000,volume={db}dB,adelay={int(st*1000)}|{int(st*1000)}[s{i}];"; mix.append(f'[s{i}]')
fc+=f"{''.join(mix)}amix=inputs={len(mix)}:normalize=0,atrim=0:{total},alimiter=limit=0.89,loudnorm=I=-14:TP=-1:LRA=7,aresample=48000[a]"
subprocess.run(['ffmpeg','-v','error','-y',*ins,'-filter_complex',fc,'-map','[a]','-c:a','pcm_s16le',P+'public/audio_r3.wav'],check=True)
print('ok',len(cues))
