import subprocess
SX="/tmp/claude-0/s/172612407861/scratchpad/sfx2/"
PK={"174":0.51,"3114":0.34,"1467":0.33,"2358":0.03}
ev=[("1467",0.45-0.33,-25)]
cuts=[2.28,3.6,6.02,8.5,11.38,14.48,15.88,17.86,18.8,19.8,22.1,24.08,24.94,27.7]
for k,t in enumerate(cuts):
    sid="174" if k%2==0 else "3114"; ev.append((sid,t-PK[sid],-29))
for t in [2.36,8.58,14.56,24.16,27.8,29.8]: ev.append(("2358",t,-30))
import numpy as np
for t in np.arange(31.37,32.25,0.085): ev.append(("2358",float(t),-38))
ev.append(("2358",33.83,-28))
subprocess.run(["ffmpeg","-v","error","-y","-i","out/speech3.wav","-af","loudnorm=I=-15:TP=-2:LRA=7,aresample=48000,aformat=channel_layouts=stereo","out/speech3_n.wav"],check=True)
ins=["-i","out/speech3_n.wav"];fl="";lab=[]
for i,(id,t,db) in enumerate(ev):
    ins+=["-i",SX+id+".mp3"]; ms=max(0,int(t*1000))
    fl+=f"[{i+1}:a]aresample=48000,aformat=channel_layouts=stereo,volume={db}dB,adelay={ms}|{ms}[s{i}];"; lab.append(f"[s{i}]")
fl+="[0:a]"+"".join(lab)+f"amix=inputs={len(lab)+1}:normalize=0:duration=first,alimiter=limit=0.89[o]"
subprocess.run(["ffmpeg","-v","error","-y",*ins,"-filter_complex",fl,"-map","[o]","-ar","48000","public/mix3.wav"],check=True)
