import subprocess
SX="/root/.claude/skills/ref-montaj/shablon/sfx_real/"
ev=[]
for t in [7.73,13.3,32.5]: ev.append(("168",t-0.12,-15))
for t in [3.27,25.25,37.92,42.3,45.0,46.2]: ev.append(("175",t-0.08,-17))
for t in [0.3,2.44,5.88,12.5,21.94,26.2,28.96,36.98,43.42,46.34,50.06,51.56]: ev.append(("3115",t-0.05,-19))
for t in [13.12,27.54,39.6,40.14,40.58,44.36,50.88,55.45,57.6]: ev.append(("2357",t-0.02,-16))
for t in [7.95,9.97,13.55,15.97,18.52,32.55,33.72,35.37]: ev.append(("2357",t-0.02,-19))
subprocess.run(["ffmpeg","-v","error","-y","-i","out/speech.wav","-af","loudnorm=I=-15:TP=-2:LRA=7,aresample=48000,aformat=channel_layouts=stereo","out/speech_n.wav"],check=True)
ins=["-i","out/speech_n.wav"];fl="";lab=[]
for i,(id,t,db) in enumerate(ev):
    ins+=["-i",SX+id+".mp3"]; ms=max(0,int(t*1000))
    fl+=f"[{i+1}:a]aresample=48000,aformat=channel_layouts=stereo,volume={db}dB,adelay={ms}|{ms}[s{i}];"; lab.append(f"[s{i}]")
fl+="[0:a]"+"".join(lab)+f"amix=inputs={len(lab)+1}:normalize=0:duration=first,alimiter=limit=0.89[o]"
subprocess.run(["ffmpeg","-v","error","-y",*ins,"-filter_complex",fl,"-map","[o]","-ar","48000","public/mix.wav"],check=True)
