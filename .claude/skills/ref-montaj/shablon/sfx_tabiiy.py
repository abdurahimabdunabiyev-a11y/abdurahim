# Odam montaji: SFX deyarli yo'q — faqat ikki joyda juda past haqiqiy whoosh. Asosiysi toza ovoz.
import json, subprocess
d=json.load(open('viral-reel/src/data_h.json'))
cues=[('168',1.39,0.336,-22),('175',d['cutaways'][5]['start'],0.469,-25)]
ins=['-i','video/voice_viral.wav']
fc="[0:a]pan=mono|c0=0.5*c0+0.5*c1,highpass=f=80,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120,loudnorm=I=-16:TP=-2:LRA=7,aresample=48000,pan=stereo|c0=c0|c1=c0[voice];"
mix=['[voice]']
for i,(sid,t,pk,db) in enumerate(cues,1):
    st=max(0,t-pk); ins+=['-i',f'msfx/{sid}.wav']
    fc+=f"[{i}:a]aresample=48000,lowpass=f=11000,volume={db}dB,adelay={int(st*1000)}|{int(st*1000)}[s{i}];"; mix.append(f'[s{i}]')
fc+=f"{''.join(mix)}amix=inputs={len(mix)}:normalize=0,atrim=0:{d['total']},alimiter=limit=0.89,loudnorm=I=-14:TP=-1:LRA=7,aresample=48000[a]"
subprocess.run(['ffmpeg','-v','error','-y',*ins,'-filter_complex',fc,'-map','[a]','-c:a','pcm_s16le','viral-reel/public/audio_h.wav'],check=True)
