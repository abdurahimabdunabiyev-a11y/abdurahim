# v5: haqiqiy yozilgan SFX (Mixkit Free License), yumshoq va kam. Joylash: whoosh — cho'qqisi kadrga, pop — boshlanishi.
import json, subprocess
d=json.load(open('xitoy-reel/src/data.json')); M='msfx'
PK={'168':(0.085,0.336),'1471':(0.244,0.359),'164':(0.125,0.449),'175':(0.266,0.469),'2356':(0.035,0.048),
    '2357':(0.014,0.128),'1481':(0.317,0.768),'3115':(0.076,0.117),'3120':(0.013,0.095)}
cues=[]  # (id, time, 'onset'|'peak', dB, pan)
cues.append(('3120',0.0,'onset',-16,0))
for b in d['bigs']:
    cues.append(('2356',b['start'],'onset',-11,0)); cues.append(('3115',b['start']-0.02,'peak',-22,0))
for c in d['caps']:
    if c['ctx']=='CHIPS':
        for i in range(3): cues.append(('2356',c['start']+i*0.2,'onset',-13,(-0.3,0,0.3)[i]))
    if c['ctx']=='PERCENT': cues.append(('1481',c['start'],'peak',-14,0))
for a,b in d['split']:
    cues.append(('168',a+0.12,'peak',-13,-0.2)); cues.append(('164',b-0.08,'peak',-20,0.2))
for x in d['brolls']:
    if not any(abs(x['start']-a)<0.05 for a,_ in d['split']): cues.append(('175',x['start'],'peak',-21,0.15))
pc=0
for c in d['chunks']:
    if c['pill'] and not any(abs(c['start']-a)<0.2 for a,_ in d['split']):
        cues.append(('2357',c['start'],'onset',-23,(-0.15,0.15)[pc%2])); pc+=1
cues.append(('2357',d['cta'],'onset',-12,0))
ins=['-i','video/voice.wav']
fc="[0:a]pan=mono|c0=0.5*c0+0.5*c1,highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-16:TP=-2:LRA=6,aresample=48000,pan=stereo|c0=c0|c1=c0[voice];"
mix=['[voice]']
for i,(sid,t,al,db,pan) in enumerate(cues,1):
    on,pk=PK[sid]; st=max(0,t-(pk if al=='peak' else on)); l,r=1-max(0,pan),1+min(0,pan)
    ins+=['-i',f'{M}/{sid}.wav']
    fc+=f"[{i}:a]aresample=48000,lowpass=f=12000,volume={db}dB,pan=stereo|c0={l:.2f}*c0|c1={r:.2f}*c1,adelay={int(st*1000)}|{int(st*1000)}[s{i}];"
    mix.append(f'[s{i}]')
fc+=f"{''.join(mix)}amix=inputs={len(mix)}:normalize=0,atrim=0:{d['total']},alimiter=limit=0.89,loudnorm=I=-14:TP=-1:LRA=7,aresample=48000[a]"
subprocess.run(['ffmpeg','-v','error','-y',*ins,'-filter_complex',fc,'-map','[a]','-c:a','pcm_s16le','xitoy-reel/public/audio.wav'],check=True)
print(len(cues),'cues')
