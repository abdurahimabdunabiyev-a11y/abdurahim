# Uysot v5 — toza minimal: faqat spiker, silliq kamera, iboralar bilan subtitr (*so'z* = qalin), stok/grafika yo'q
import json, subprocess
U='/tmp/claude-0/s/172612407861/scratchpad/uysot/'; P=U+'reel/'
D2=json.load(open(P+'src/data2.json')); total=D2['total']
ph=[(0.95,"*10 yildan keyin* ham"),(1.44,"ijarada yashashni"),(2.2,"xohlamasangiz,"),(2.98,"bu videoni"),(3.46,"*oxirigacha* ko‘ring"),
(4.05,"keling, birga"),(4.65,"*hisoblaymiz*"),(5.37,"oyiga *800 dollardan*"),(6.67,"ijaraga pul to‘laysiz"),(7.79,"bir yilda"),(8.21,"*9 600 dollar*"),
(9.47,"10 yilda esa"),(10.15,"bu pul"),(10.47,"*96 000 dollar* degani"),(11.83,"huddi shu pulga"),(12.69,"Toshkentdan *bitta uy*"),(13.77,"olsangiz bo‘ladi"),
(14.63,"lekin ijaraga"),(15.63,"to‘lagan pulingizdan"),(16.68,"*bitta g‘isht* ham"),(17.42,"sizniki bo‘lmaydi"),
(18.35,"to‘g‘ri, shuncha pulni"),(19.4,"bittada berish"),(20.1,"*juda qiyin*"),(20.78,"shuning uchun"),(21.32,"ko‘p quruvchilar"),(21.92,"odamlarni o‘ylab"),
(22.74,"*bo‘lib to‘lashga*"),(23.70,"berishyapti"),(24.38,"oson emas,"),(25.30,"boshida qiyin"),(26.10,"lekin bir *o‘ylab ko‘ring*"),
(27.14,"*10 yildan keyin*"),(27.66,"ijarada turgan odam"),(28.90,"*yana ijarada*"),(29.66,"va o‘z uyi bo‘lmaydi"),(30.86,"bo‘lib to‘lab"),(31.60,"uy olgan odam esa"),
(32.52,"*o‘z uyida*"),(33.15,"uy narxlari"),(33.87,"kundan-kunga *oshyapti*"),(34.95,"ijaraga bergan pulingiz"),(36.38,"*ketadi*"),
(36.80,"o‘z uyingizga bergan pulingiz"),(38.34,"o‘zingizga"),(38.76,"*investitsiya* bo‘ladi"),(39.95,"siz nima deysiz?"),(41.0,"o‘z fikringizni"),
(41.58,"*izohlarda* yozib qoldiring"),(42.70,"va bu videoni"),(43.28,"ijarada turadigan"),(44.16,"tanishingizga *jo‘nating*")]
P5=[]
for i,(t,x) in enumerate(ph):
    e=ph[i+1][0] if i+1<len(ph) else total-0.1
    if e-t>1.6: e=t+1.6
    P5.append(dict(s=t,e=round(e,2),t=x))
punch=[[8.1,11.7],[16.6,18.2],[28.8,30.7],[38.6,39.8]]
json.dump(dict(total=total,cuts=D2['cuts'],ph=P5,punch=punch),open(P+'src/data5.json','w'),ensure_ascii=False,indent=1)
SF='/home/user/abdurahim/.claude/skills/ref-montaj/shablon/sfx_real/'
cues=[('3115',a,0.12,-26) for a,_ in punch]
ins=['-i',U+'voice2.wav']
fc="[0:a]pan=mono|c0=0.5*c0+0.5*c1,highpass=f=80,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120,loudnorm=I=-16:TP=-2:LRA=7,aresample=48000,pan=stereo|c0=c0|c1=c0[voice];"
mix=['[voice]']
for i,(sid,t,on,db) in enumerate(cues,1):
    st=max(0,t-on); ins+=['-i',f'{SF}{sid}.mp3']
    fc+=f"[{i}:a]aresample=48000,lowpass=f=10000,volume={db}dB,adelay={int(st*1000)}|{int(st*1000)}[s{i}];"; mix.append(f'[s{i}]')
fc+=f"{''.join(mix)}amix=inputs={len(mix)}:normalize=0,atrim=0:{total},alimiter=limit=0.89,loudnorm=I=-14:TP=-1:LRA=7,aresample=48000[a]"
subprocess.run(['ffmpeg','-v','error','-y',*ins,'-filter_complex',fc,'-map','[a]','-c:a','pcm_s16le',P+'public/audio5.wav'],check=True)
print('ok',len(P5))
