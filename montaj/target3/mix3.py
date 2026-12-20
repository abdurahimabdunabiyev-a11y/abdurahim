import subprocess
SX="/home/user/abdurahim/.claude/skills/ref-montaj/shablon/sfx_real/"
ev=[("772",0.0,-27),("2357",0.33,-30)]
for t in [2.28,3.6,6.02,8.5,11.38,14.48,15.88,17.86,18.8,19.8,22.1,24.08,24.94,27.7]: ev.append(("175",t-0.1,-31))
for t in [2.36,8.6,14.56,17.95,18.88,22.2,24.16,27.8]: ev.append(("2356",t+0.08,-31))
for t in [12.4,28.6,31.3,33.7]: ev.append(("3115",t-0.05,-32))
for t in [31.2,34.0]: ev.append(("2357",t,-30))
subprocess.run(["ffmpeg","-v","error","-y","-i","out/speech3.wav","-af","loudnorm=I=-15:TP=-2:LRA=7,aresample=48000,aformat=channel_layouts=stereo","out/speech3_n.wav"],check=True)
ins=["-i","out/speech3_n.wav"];fl="";lab=[]
for i,(id,t,db) in enumerate(ev):
    ins+=["-i",SX+id+".mp3"]; ms=max(0,int(t*1000))
    fl+=f"[{i+1}:a]aresample=48000,aformat=channel_layouts=stereo,volume={db}dB,adelay={ms}|{ms}[s{i}];"; lab.append(f"[s{i}]")
fl+="[0:a]"+"".join(lab)+f"amix=inputs={len(lab)+1}:normalize=0:duration=first,alimiter=limit=0.89[o]"
subprocess.run(["ffmpeg","-v","error","-y",*ins,"-filter_complex",fl,"-map","[o]","-ar","48000","public/mix3.wav"],check=True)
