import json, subprocess
ES="/root/earshot-venv/bin/earshot"; FPS=30
d=json.load(open('xitoy-reel/src/data.json')); OUT='video/m5'; import os; os.makedirs(OUT,exist_ok=True)
CTX,KEY=3,4
cues=[]  # (id, time, align, dB, pan)
cues.append(("cut_hit/sub",0.0,"onset",-6,0)); cues.append(("whoosh_big/thump_airy",0.0,"onset",-14,0))
pops=["ui_pop/wide","ui_pop/soft","ui_pop/boop","ui_pop/step"]; k=0
for c in d['caps']:
    s=c['start']
    if c['ctx']=="CHIPS":
        for i in range(3): cues.append(("knock/snap",s+i*6/FPS,"peak",-7,(-0.3,0,0.3)[i]))
    if c['ctx']=="PERCENT":
        cues.append(("riser/snatch",s,"peak",-13,0)); cues.append(("impact/punch",s,"peak",-7,0))
# kalit so'z: yumaloq pop + yengil sub zarba, harflar ustida mayda tomchi
for b in d['bigs']:
    cues.append((pops[k%len(pops)],b['start'],"onset",-8,(-0.15,0.15)[k%2])); k+=1
    cues.append(("cut_hit/sub",b['start'],"onset",-12,0))
    cues.append(("drip/plink",b['start']+0.12,"onset",-17,0.25))
# B-roll ustidagi so'zlar almashganda — juda yumshoq pufak pop (referensdagi "bubble pop")
pc=0
for c in d['chunks']:
    if c['pill']:
        cues.append((("drip/bubble","ui_pop/soft")[pc%2],c['start'],"onset",-18,(-0.2,0.2)[pc%2])); pc+=1
for a,b in d['split']:
    cues.append(("whoosh_fast/whip",a+0.1,"peak",-8,-0.3))
    cues.append(("swipe/flick",b-0.1,"peak",-13,0.3))
bs=[x['start'] for x in d['brolls']]
for x in bs:
    if not any(abs(x-a)<0.05 for a,_ in d['split']): cues.append(("whoosh_fast/tight",x,"peak",-14,0.2))
cues.append(("logo_sting/zip_ping",d['cta'],"onset",-10,0))
ins=['-i','video/voice.wav']
fc="[0:a]pan=mono|c0=0.5*c0+0.5*c1,highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-16:TP=-2:LRA=6,aresample=48000,pan=stereo|c0=c0|c1=c0[voice];"
mix=["[voice]"]
for i,(sid,t,al,db,pan) in enumerate(cues,1):
    wav=f"{OUT}/s{i}.wav"
    info=json.loads(subprocess.run([ES,"sfx","render",sid,"-o",wav,"--json"],capture_output=True,text=True,check=True).stdout)
    st=max(0,t-info.get(f"{al}_s",0)); l,r=1-max(0,pan),1+min(0,pan)
    ins+=['-i',wav]
    fc+=f"[{i}:a]aresample=48000,aformat=channel_layouts=stereo,volume={db}dB,pan=stereo|c0={l:.2f}*c0|c1={r:.2f}*c1,adelay={int(st*1000)}|{int(st*1000)}[s{i}];"
    mix.append(f"[s{i}]")
fc+=f"{''.join(mix)}amix=inputs={len(mix)}:normalize=0,atrim=0:{d['total']},alimiter=limit=0.89,loudnorm=I=-14:TP=-1:LRA=7,aresample=48000[a]"
subprocess.run(['ffmpeg','-v','error','-y',*ins,'-filter_complex',fc,'-map','[a]','-c:a','pcm_s16le','xitoy-reel/public/audio.wav'],check=True)
print(len(cues),"cues")
