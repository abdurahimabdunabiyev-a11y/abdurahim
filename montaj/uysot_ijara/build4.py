# Uysot v4 — 3 referens birlashmasi (Dgc5s0stUIF + DhVfxJnooy9 + DhQlvR9oFrl) + silliq-montaj qoidalari
import json, subprocess
U='/tmp/claude-0/s/172612407861/scratchpad/uysot/'; P=U+'reel/'
D2=json.load(open(P+'src/data2.json')); D3=json.load(open(P+'src/data3.json')); total=D2['total']
sc=[dict(k="br",s=5.28,e=7.75,src="mixkit_18296.mp4",trim=1.0),
    dict(k="serif",s=7.75,e=11.75),
    dict(k="br",s=11.75,e=14.45,src="mixkit_28071.mp4",trim=2.0),
    dict(k="br",s=16.64,e=18.27,src="mixkit_20874.mp4",trim=1.0),
    dict(k="card",s=21.32,e=24.15),
    dict(k="list",s=27.0,e=30.73,src="mixkit_15182.mp4",trim=3.5,n="1",title="«Ijarada turgan»",desc="10 yildan keyin ham ijarada, o‘z uyi yo‘q",at=27.14),
    dict(k="list",s=30.73,e=32.99,src="mixkit_6518.mp4",trim=1.0,n="2",title="«Bo‘lib to‘lagan»",desc="o‘z uyida yashaydi",at=30.86),
    dict(k="arrow",s=32.99,e=34.87,lab=33.1,word=33.85)]
G=[g for g in D3['groups'] if not (7.75<=g['s']<11.75 or 27.0<=g['s']<34.87)]
D=dict(total=total,cuts=D2['cuts'],scenes=sc,card=D3['card'],groups=G,serif=D2['serif'],avatar=42.75,
       hook=dict(e=4.1,top="10 yildan keyin ham",big="IJARADAMISIZ?"))
json.dump(D,open(P+'src/data4.json','w'),ensure_ascii=False,indent=1)
SF='/home/user/abdurahim/.claude/skills/ref-montaj/shablon/sfx_real/'
cues=[('3115',0.05,0.1,-20)]
for x in sc: cues.append(('175',x['s'],0.12,-21)); cues.append(('164',x['e'],0.1,-24))
for g in G:
    if g.get('kind') in ('orange','red','hud','letters','ocolor'): cues.append(('2356',g['big'][1],0.035,-17))
for x in D2['serif'][1:]: cues.append(('2356',x['at'],0.035,-18))
for x in sc:
    if x['k']=='list': cues.append(('2356',x['at'],0.035,-18))
cues += [('3115',34.0,0.1,-21),('2356',D3['card']['tag'][1],0.035,-17),('2357',42.75,0.03,-15)]
ins=['-i',U+'voice2.wav']
fc="[0:a]pan=mono|c0=0.5*c0+0.5*c1,highpass=f=80,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120,loudnorm=I=-16:TP=-2:LRA=7,aresample=48000,pan=stereo|c0=c0|c1=c0[voice];"
mix=['[voice]']
for i,(sid,t,on,db) in enumerate(cues,1):
    st=max(0,t-on); ins+=['-i',f'{SF}{sid}.mp3']
    fc+=f"[{i}:a]aresample=48000,lowpass=f=12000,volume={db}dB,adelay={int(st*1000)}|{int(st*1000)}[s{i}];"; mix.append(f'[s{i}]')
fc+=f"{''.join(mix)}amix=inputs={len(mix)}:normalize=0,atrim=0:{total},alimiter=limit=0.89,loudnorm=I=-14:TP=-1:LRA=7,aresample=48000[a]"
subprocess.run(['ffmpeg','-v','error','-y',*ins,'-filter_complex',fc,'-map','[a]','-c:a','pcm_s16le',P+'public/audio4.wav'],check=True)
print('ok',len(G),len(cues))
