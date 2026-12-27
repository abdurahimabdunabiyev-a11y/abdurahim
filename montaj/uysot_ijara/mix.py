import json, subprocess
U='/tmp/claude-0/s/172612407861/scratchpad/uysot/'; P=U+'reel/'
SF='/home/user/abdurahim/.claude/skills/ref-montaj/shablon/sfx_real/'
S=json.load(open(U+'segs.json')); D=json.load(open(U+'d.json'))
segf=[f"{U}seg/{f}_{a:.2f}_{b:.2f}.mp4" for f,a,b in S]
# voice: har bo'lakka 10/15 ms fade (kesishda chertish bo'lmasin)
ins=[]; fc=''
for i,f in enumerate(segf):
    dur=S[i][2]-S[i][1]; ins+=['-i',f]
    fc+=f"[{i}:a]afade=t=in:d=0.012,afade=t=out:st={dur-0.018:.3f}:d=0.018[v{i}];"
fc+=''.join(f'[v{i}]' for i in range(len(segf)))+f"concat=n={len(segf)}:v=0:a=1[vc]"
subprocess.run(['ffmpeg','-v','error','-y',*ins,'-filter_complex',fc,'-map','[vc]','-c:a','pcm_s16le',U+'voice.wav'],check=True)
cues=[('772',0.0,0.13,-14),('2356',0.07,0.035,-15)]
for c in D['cards']: cues+=[('2356',c['at'],0.035,-14),('175',c['at']+0.53,0.469,-24)]
cues.append(('2356',D['chip']['at'],0.035,-14))
for c in D['labels']: cues.append(('2356',c['at'],0.035,-13))
if D['labels']: cues.append(('772',D['labels'][0]['at'],0.13,-19))
for c in D['cutaways']: cues.append(('168',c['start'],0.336,-24))
cues.append(('2357',D['badge'],0.03,-13))
ins=['-i',U+'voice.wav']
fc="[0:a]pan=mono|c0=0.5*c0+0.5*c1,highpass=f=80,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120,loudnorm=I=-16:TP=-2:LRA=7,aresample=48000,pan=stereo|c0=c0|c1=c0[voice];"
mix=['[voice]']
for i,(sid,t,on,db) in enumerate(cues,1):
    st=max(0,t-on); ins+=['-i',f'{SF}{sid}.mp3']
    fc+=f"[{i}:a]aresample=48000,lowpass=f=12000,volume={db}dB,adelay={int(st*1000)}|{int(st*1000)}[s{i}];"; mix.append(f'[s{i}]')
fc+=f"{''.join(mix)}amix=inputs={len(mix)}:normalize=0,atrim=0:{D['total']},alimiter=limit=0.89,loudnorm=I=-14:TP=-1:LRA=7,aresample=48000[a]"
subprocess.run(['ffmpeg','-v','error','-y',*ins,'-filter_complex',fc,'-map','[a]','-c:a','pcm_s16le',P+'public/audio.wav'],check=True)
print(len(cues),'cues')
