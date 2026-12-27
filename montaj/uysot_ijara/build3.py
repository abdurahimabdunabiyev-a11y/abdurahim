# Uysot v3 — DhVfxJnooy9 / DhQlvR9oFrl uslubi: ko'p to'liq ekranli B-roll, katta so'z + kichik qator, rangli teglar
import json, subprocess
U='/tmp/claude-0/s/172612407861/scratchpad/uysot/'; P=U+'reel/'
D2=json.load(open(P+'src/data2.json')); total=D2['total']
# B-roll sahnalar: s,e (chiqish vaqti), src, trim
br=[dict(s=5.28,e=7.75,src="mixkit_18296.mp4",trim=1.0),
    dict(s=7.75,e=11.75,src="mixkit_24354.mp4",trim=0.5),
    dict(s=11.75,e=14.45,src="mixkit_28071.mp4",trim=2.0),
    dict(s=16.64,e=18.27,src="mixkit_20874.mp4",trim=1.0),
    dict(s=27.0,e=30.73,src="mixkit_15182.mp4",trim=3.5),
    dict(s=30.73,e=32.99,src="mixkit_6518.mp4",trim=1.0),
    dict(s=32.99,e=34.87,src="mixkit_15853.mp4",trim=1.0)]
card=dict(s=21.32,e=24.15,src="mixkit_29465.mp4",trim=1.0,
          words=[["ko‘p",21.32],["quruvchilar",21.54]],tag=["bo‘lib to‘lashga",22.74],sub=["berishyapti",23.70])
# yozuv guruhlari: s,e; big = katta so'z (at); small = kichik so'zlar [[so'z,vaqt],...]; kind: plain|orange|red|hud|letters|ocolor
G=[dict(s=4.05,e=5.28,big=["hisoblaymiz",4.91],pre=[["keling,",4.05],["birga",4.65]]),
   dict(s=5.28,e=7.75,big=["800$",5.87],small=[["oyiga",5.4],["ijara",6.67],["to‘laysiz",7.23]]),
   dict(s=7.75,e=9.45,big=["9 600$",8.21],small=[["bir",7.79],["yilda",7.93]]),
   dict(s=9.45,e=11.75,big=["96 000$",10.47],small=[["10",9.47],["yilda",9.61]],kind="hud"),
   dict(s=11.75,e=14.45,big=["BITTA UY",13.47],pre=[["shu",12.27],["pulga",12.39],["Toshkentdan",12.69]],small=[["olsa",13.77],["bo‘ladi",14.25]],kind="orange"),
   dict(s=14.45,e=16.64,big=["lekin",14.55],small=[["ijaraga",15.21],["to‘lagan",15.63],["pulingizdan",16.05]]),
   dict(s=16.64,e=18.27,big=["G‘ISHT",16.9],pre=[["bitta",16.68]],small=[["ham",17.42],["sizniki",17.55],["bo‘lmaydi",17.9]],kind="letters"),
   dict(s=18.27,e=21.32,big=["qiyin",20.38],pre=[["shuncha",18.75],["pulni",19.1],["bittada",19.4],["berish",19.8],["juda",20.1]]),
   dict(s=24.15,e=26.05,big=["oson emas",24.38],small=[["boshida",25.30],["qiyin",25.68]]),
   dict(s=26.05,e=27.0,big=["o‘ylab ko‘ring",26.46],pre=[["lekin",26.1],["bir",26.34]]),
   dict(s=27.0,e=30.73,big=["10 yildan keyin",27.14],small=[["ham",28.2],["ijarada",29.14],["o‘z",29.86],["uyi",30.04],["yo‘q",30.36]],tag=["YANA IJARADA",29.14],kind="red"),
   dict(s=30.73,e=32.99,big=["O‘Z UYIDA",32.52],pre=[["bo‘lib",30.86],["to‘lab",31.14],["uy",31.6],["olgan",31.82],["odam",32.02]],kind="orange"),
   dict(s=32.99,e=34.87,big=["oshyapti",34.55],pre=[["uy",33.15],["narxlari",33.4],["kundan-kunga",33.87]],kind="ocolor"),
   dict(s=34.87,e=36.73,big=["ketadi",36.38],pre=[["ijaraga",34.95],["bergan",35.40],["pulingiz",35.75]]),
   dict(s=36.73,e=39.82,big=["INVESTITSIYA",38.76],pre=[["o‘z",36.80],["uyingizga",37.10],["bergan",37.56],["pulingiz",37.84]],small=[["bo‘ladi",39.42]],kind="orange"),
   dict(s=39.82,e=42.62,big=["izohlarda",41.58],pre=[["o‘z",41.0],["fikringizni",41.18]],small=[["yozib",42.02],["qoldiring",42.3]]),
   dict(s=42.62,e=total,big=["jo‘nating",44.56],pre=[["videoni",42.88],["ijarada",43.28],["turadigan",43.68]],small=[["tanishingizga",44.16]])]
hook=dict(s=0,e=4.1,l1="IJARA YOKI UY?",l2="10 YILDAN KEYIN HAM IJARADAMI?")
D=dict(total=total,cuts=D2['cuts'],br=br,card=card,groups=G,hook=hook,avatar=42.75)
json.dump(D,open(P+'src/data3.json','w'),ensure_ascii=False,indent=1)
SF='/home/user/abdurahim/.claude/skills/ref-montaj/shablon/sfx_real/'
cues=[('772',0.0,0.13,-15)]
for x in br+[card]: cues.append(('175',x['s'],0.1,-22))
for g in G:
    if g.get('kind') in ('orange','red','hud','letters','ocolor'): cues.append(('2356',g['big'][1],0.035,-15))
    if g.get('tag'): cues.append(('2356',g['tag'][1],0.035,-15))
cues.append(('2356',card['tag'][1],0.035,-15)); cues.append(('2357',D['avatar'],0.03,-14))
ins=['-i',U+'voice2.wav']
fc="[0:a]pan=mono|c0=0.5*c0+0.5*c1,highpass=f=80,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120,loudnorm=I=-16:TP=-2:LRA=7,aresample=48000,pan=stereo|c0=c0|c1=c0[voice];"
mix=['[voice]']
for i,(sid,t,on,db) in enumerate(cues,1):
    st=max(0,t-on); ins+=['-i',f'{SF}{sid}.mp3']
    fc+=f"[{i}:a]aresample=48000,lowpass=f=12000,volume={db}dB,adelay={int(st*1000)}|{int(st*1000)}[s{i}];"; mix.append(f'[s{i}]')
fc+=f"{''.join(mix)}amix=inputs={len(mix)}:normalize=0,atrim=0:{total},alimiter=limit=0.89,loudnorm=I=-14:TP=-1:LRA=7,aresample=48000[a]"
subprocess.run(['ffmpeg','-v','error','-y',*ins,'-filter_complex',fc,'-map','[a]','-c:a','pcm_s16le',P+'public/audio3.wav'],check=True)
print('ok',len(G),len(cues))
