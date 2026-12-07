import json, subprocess, os, shutil
V='video'; P='xitoy-reel/public'
SEGS=[(0.22,4.24),(4.28,7.99),(7.99,10.46),(10.78,12.17),(12.17,14.76),(14.98,16.59),(16.59,19.38),(19.64,20.98),
(21.20,24.73),(24.73,25.64),(25.88,26.91),(26.91,28.88),(29.05,31.45),(31.62,34.00),(34.56,36.20),(36.50,38.36)]
starts=[];t=0
for a,b in SEGS: starts.append(round(t,3)); t+=b-a
TOTAL=round(t,3)
def o(s):
    for (a,b),st in zip(SEGS,starts):
        if s<a: return round(st,3)
        if s<=b: return round(st+s-a,3)
    return TOTAL
w=lambda x:x+0.35
# toza spiker: bo'laklar, filtrsiz
fl=''.join(f"[0:v]trim={a}:{b},setpts=PTS-STARTPTS[v{i}];" for i,(a,b) in enumerate(SEGS))
fl+=''.join(f"[v{i}]" for i in range(len(SEGS)))+f"concat=n={len(SEGS)}:v=1:a=0,fps=30,format=yuv420p[v]"
subprocess.run(['ffmpeg','-v','error','-y','-i',f'{V}/boshi.mov','-filter_complex',fl,'-map','[v]','-c:v','libx264','-crf','14','-preset','fast','-g','15',f'{P}/speaker.mp4'],check=True)
shutil.copy(f'{V}/m3/audio.wav',f'{P}/audio.wav')
shutil.copy(f'{V}/logo_bubble.png',f'{P}/logo.png')
for f in ['MontserratExtraBold.ttf','MontserratSemiBold.ttf','MontserratBold.ttf']: shutil.copy(f'/root/.fonts/montaj/{f}',f'{P}/{f}')
BR=[("mixkit_28000.mp4",4.0,w(8.78),10.46),("mixkit_31089.mp4",1.0,w(11.84),w(13.34)),("mixkit_31063.mp4",1.0,w(13.34),14.76),
("mixkit_47257.mp4",2.0,w(17.54),w(18.40)),("mixkit_14785.mp4",3.0,w(18.40),19.38),("mixkit_46623.mp4",5.0,21.20,w(22.40)),
("mixkit_14460.mp4",0.5,w(22.40),w(24.38)),("mixkit_28000.mp4",0.3,w(28.76),w(30.02)),("mixkit_4196.mp4",0.0,w(30.02),w(30.70)),("mixkit_46789.mp4",2.0,w(30.70),31.45)]
brolls=[]
for fn,ss,a,b in BR:
    shutil.copy(f'{V}/broll/{fn}',f'{P}/{fn}')
    brolls.append(dict(src=fn,trim=ss,start=o(a),end=o(b)))
split=[]
for x in brolls:
    if split and x['start']-split[-1][1]<0.05: split[-1][1]=x['end']
    else: split.append([x['start'],x['end']])
SUN='sun'
CAPS=[(0.00,1.32,"aynan mana shu","barabandan",""),(1.32,2.30,"","omadli insonlar",""),(2.30,3.90,"Xitoyga sayohatni","yutib oladi",SUN),
(4.16,6.00,"xabaringiz bor","Premium Solar",SUN),(6.00,7.64,"o'z mijozlaridan","5 nafarini",SUN),(7.64,8.78,"o'zlari bilan","birgalikda",""),
(8.78,10.10,"Xitoyga sayohatga","olib ketyapti",""),(10.38,11.80,"Xitoyda","nima qilasiz?",""),(11.84,13.34,"Xitoyning eng yirik","shaharlarini",""),
(13.34,14.40,"maza qilib","aylanasiz",""),(14.70,16.20,"undan tashqari","Xitoydagi",""),(16.28,17.54,"CHIPS","",""),
(17.54,19.00,"zavodlariga","tashrif buyurasiz",""),(19.36,20.60,"zavodga","tashrif buyurib",""),(20.92,22.24,"panel va","invertorlarni",""),
(22.24,24.38,"noldan yuzgacha","tayyorlanishini",""),(24.38,25.28,"malakangizni","oshirasiz",SUN),(25.58,26.56,"buning","barchasi",""),
(26.56,28.32,"tomonidan bo'ladi","Premium Solar",SUN),(28.32,28.76,"ya'ni","",""),(28.76,30.02,"","aviabilet",""),(30.02,30.70,"","mehmonxona",""),
(30.70,31.32,"","yeb-ichish",""),(31.42,32.64,"PERCENT","",""),(32.64,33.70,"Premium Solar tomonidan","qoplanadi",""),
(34.38,35.98,"sayohatni qo'lga","kiritish uchun",""),(36.08,37.14,"pastdagi","tugma orqali",SUN),(37.14,38.30,"CTA","ro'yxatdan o'ting",SUN)]
caps=[]
for a,b,ctx,key,col in CAPS:
    s,e=o(w(a)),o(w(b))
    if e-s<0.05: continue
    m=(s+e)/2; pill=any(x<=m<=y for x,y in split)
    caps.append(dict(start=s,end=e,ctx=ctx,key=key,sun=col==SUN,pill=pill))
json.dump(dict(total=TOTAL,cuts=starts,brolls=brolls,split=split,caps=caps,cta=o(34.56)),open('xitoy-reel/src/data.json','w'),indent=1)
print(TOTAL, len(caps), split)
