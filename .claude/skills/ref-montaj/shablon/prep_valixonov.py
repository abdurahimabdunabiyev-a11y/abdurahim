# Valixonov uslubidagi elementlar vaqti (so'z vaqtlaridan)
import json
p='viral-reel/src/data_h.json'; d=json.load(open(p))
W=lambda gi,k: round(d['caps2'][gi]['start']+(d['caps2'][gi]['l1']+d['caps2'][gi]['l2'])[k]['at'],2)
d['r']={
 'hook':{'small':'PREMIUM SOLAR MIJOZLARI','big':'XITOYDA NIMA QILASIZ?','end':d['caps2'][0]['end']},
 'cards':[{'t':'LONGi','at':W(2,3)},{'t':'ERA','at':W(2,4)},{'t':'Deye','at':W(2,5)}],'cardsEnd':d['note']['start'],
 'chips':[{'t':'✈ Aviabilet','at':W(5,0),'c':'#7C6CF2'},{'t':'Mehmonxona','at':W(5,2),'c':'#EF476F'},{'t':'Yeb-ichish','at':W(5,3),'c':'#F59E0B'}],
 'chipsEnd':d['caps2'][5]['end'],
 'labels':[{'t':'100% PREMIUM SOLAR','at':W(6,0),'red':True},{'t':'TOMONIDAN QOPLANADI','at':W(6,3),'red':False}],
 'labelsEnd':d['caps2'][6]['end'],
 'badge':d['caps2'][8]['start'],'skip':[0,5,6]}
json.dump(d,open(p,'w'),ensure_ascii=False,indent=1)
r=d['r']
# SFX: boshida zarb, kartochka/chip/yorliqda pop, kartochka uchishida qisqa sweep, logoda pop
cues=[('772',0.0,0.13,-14)]
for c in r['cards']: cues+= [('2356',c['at'],0.035,-15),('175',c['at']+0.6,0.469,-24)]
for c in r['chips']+r['labels']: cues.append(('2356',c['at'],0.035,-14))
cues+=[('772',r['labels'][0]['at'],0.13,-19),('2356',d['note']['start'],0.035,-15),('2356',r['badge'],0.035,-13)]
for c in d['cutaways']: 
  if c['src'] in ('mixkit_31089.mp4','mixkit_28000.mp4'): cues.append(('168',c['start'],0.336,-23))
json.dump(cues,open('cues_r.json','w'))
import subprocess
ins=['-i','video/voice_viral.wav']
fc="[0:a]pan=mono|c0=0.5*c0+0.5*c1,highpass=f=80,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120,loudnorm=I=-16:TP=-2:LRA=7,aresample=48000,pan=stereo|c0=c0|c1=c0[voice];"
mix=['[voice]']
for i,(sid,t,on,db) in enumerate(cues,1):
    st=max(0,t-on); ins+=['-i',f'msfx/{sid}.wav']
    fc+=f"[{i}:a]aresample=48000,lowpass=f=12000,volume={db}dB,adelay={int(st*1000)}|{int(st*1000)}[s{i}];"; mix.append(f'[s{i}]')
fc+=f"{''.join(mix)}amix=inputs={len(mix)}:normalize=0,atrim=0:{d['total']},alimiter=limit=0.89,loudnorm=I=-14:TP=-1:LRA=7,aresample=48000[a]"
subprocess.run(['ffmpeg','-v','error','-y',*ins,'-filter_complex',fc,'-map','[a]','-c:a','pcm_s16le','viral-reel/public/audio_r.wav'],check=True)
print(len(cues),'cues')
