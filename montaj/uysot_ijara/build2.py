import json, subprocess
U='/tmp/claude-0/s/172612407861/scratchpad/uysot/'; P=U+'reel/'
S=json.load(open(U+'segs2.json'))
offs=[0]
for f,a,b in S: offs.append(round(offs[-1]+b-a,3))
total=offs[-1]
words=[(4.05,"keling,"),(4.65,"birga"),(4.91,"hisoblaymiz"),
 (14.55,"lekin"),(15.21,"ijaraga"),(15.63,"to‘lagan"),(16.05,"pulingizdan"),
 (18.35,"to‘g‘ri,"),(18.75,"shuncha"),(19.1,"pulni"),(19.4,"bittada"),(19.8,"berish"),(20.1,"juda"),(20.38,"qiyin"),(20.78,"shuning"),(21.0,"uchun"),
 (24.38,"oson"),(24.86,"emas,"),(25.30,"boshida"),(25.68,"qiyin"),(26.10,"lekin"),(26.34,"bir"),(26.46,"o‘ylab"),(26.74,"ko‘ring"),
 (34.95,"ijaraga"),(35.40,"bergan"),(35.75,"pulingiz"),(36.38,"ketadi"),(36.80,"o‘z"),(37.10,"uyingizga"),(37.56,"bergan"),(37.84,"pulingiz"),(38.34,"o‘zingizga"),(38.76,"investitsiya"),(39.42,"bo‘ladi")]
# har so'z keyingisigacha (ko'pi bilan 0.7 s) turadi; sahna boshlanishida uziladi
scenes=[dict(k="serif",s=5.28,e=11.75),dict(k="big",s=11.75,e=14.45,src="mixkit_28071.mp4",trim=2.0,top="96 000$ ga Toshkentda",num="1",suf="ta uy",bot="olsa bo‘ladi",at=13.47),
 dict(k="list",s=16.64,e=18.27,src="mixkit_20874.mp4",trim=1.0,n="0",title="«G‘isht»",desc="bittasi ham sizniki bo‘lmaydi",at=16.68),
 dict(k="type",s=21.32,e=24.15,lines=[["Quruvchilar",21.54],["bo‘lib to‘lashga",22.74],["berishyapti",23.70]]),
 dict(k="list",s=27.0,e=30.73,src="mixkit_24354.mp4",trim=0.5,n="1",title="«Ijarada turgan»",desc="10 yildan keyin ham ijarada, o‘z uyi yo‘q",at=27.14),
 dict(k="list",s=30.73,e=32.99,src="mixkit_6518.mp4",trim=1.0,n="2",title="«Bo‘lib to‘lagan»",desc="o‘z uyida yashaydi",at=30.86),
 dict(k="chart",s=32.99,e=34.87,at=33.15)]
stops=sorted([x['s'] for x in scenes]+[x['e'] for x in scenes]+[39.82,total])
W=[]
for i,(t,w) in enumerate(words):
    nxt=words[i+1][0] if i+1<len(words) else total
    e=min(nxt,t+0.7,min([s for s in stops if s>t+0.01],default=total))
    W.append(dict(t=w,s=round(t,2),e=round(e,2)))
serif=[dict(lab="oyiga ijara",v=800,at=5.87),dict(lab="1 yilda",v=9600,at=8.21),dict(lab="10 yilda",v=96000,at=10.47)]
cta=[dict(s=39.82,e=42.62,small="siz nima deysiz?",big="izohlarda yozib qoldiring",at=[40.38,41.58]),
     dict(s=42.62,e=total,small="bu videoni ijarada turadigan",big="tanishingizga yuboring",at=[42.74,44.16])]
punch=[[14.45,16.64],[34.87,36.73]]
D=dict(total=total,cuts=offs[:-1],words=W,scenes=scenes,serif=serif,cta=cta,avatar=42.75,punch=punch)
json.dump(D,open(P+'src/data2.json','w'),ensure_ascii=False,indent=1)
# speaker + voice (v2 bo'laklari)
fs=[f"{U}seg/{f}_{a:.2f}_{b:.2f}.mp4" for f,a,b in S]
open(U+'concat2.txt','w').write(''.join(f"file '{f}'\n" for f in fs))
subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',U+'concat2.txt','-map','0:v','-c:v','copy',P+'public/speaker2.mp4'],check=True)
ins=[]; fc=''
for i,(f,(n,a,b)) in enumerate(zip(fs,S)):
    ins+=['-i',f]; fc+=f"[{i}:a]afade=t=in:d=0.012,afade=t=out:st={b-a-0.018:.3f}:d=0.018[a{i}];"
fc+=''.join(f'[a{i}]' for i in range(len(fs)))+f"concat=n={len(fs)}:v=0:a=1[vc]"
subprocess.run(['ffmpeg','-v','error','-y',*ins,'-filter_complex',fc,'-map','[vc]','-c:a','pcm_s16le',U+'voice2.wav'],check=True)
# SFX: sahna kirishida yengil sweep, raqamlarda pop
SF='/home/user/abdurahim/.claude/skills/ref-montaj/shablon/sfx_real/'
cues=[]
for x in scenes: cues.append(('168',x['s'],0.336,-22))
for x in serif: cues.append(('2356',x['at'],0.035,-16))
for x in scenes:
    if 'at' in x and x['k'] in('big','list'): cues.append(('2356',x['at'],0.035,-17))
cues.append(('2357',D['avatar'],0.03,-14))
ins=['-i',U+'voice2.wav']
fc="[0:a]pan=mono|c0=0.5*c0+0.5*c1,highpass=f=80,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120,loudnorm=I=-16:TP=-2:LRA=7,aresample=48000,pan=stereo|c0=c0|c1=c0[voice];"
mix=['[voice]']
for i,(sid,t,on,db) in enumerate(cues,1):
    st=max(0,t-on); ins+=['-i',f'{SF}{sid}.mp3']
    fc+=f"[{i}:a]aresample=48000,lowpass=f=12000,volume={db}dB,adelay={int(st*1000)}|{int(st*1000)}[s{i}];"; mix.append(f'[s{i}]')
fc+=f"{''.join(mix)}amix=inputs={len(mix)}:normalize=0,atrim=0:{total},alimiter=limit=0.89,loudnorm=I=-14:TP=-1:LRA=7,aresample=48000[a]"
subprocess.run(['ffmpeg','-v','error','-y',*ins,'-filter_complex',fc,'-map','[a]','-c:a','pcm_s16le',P+'public/audio2.wav'],check=True)
print('total',total,'words',len(W),'cues',len(cues))
