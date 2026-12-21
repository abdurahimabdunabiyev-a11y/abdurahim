import subprocess
SX="/tmp/claude-0/s/172612407861/scratchpad/sfx2/"
PK={"174":0.51,"3114":0.34,"1467":0.33,"2358":0.03}
ev=[("1467",0.12,-25)]
cuts=[2.1,8.06,10.24,17.12,18.74,21.86,23.0,24.24,26.2,27.98,30.2,32.58]
for k,t in enumerate(cuts):
    sid="174" if k%2==0 else "3114"; ev.append((sid,t-PK[sid],-29))
for t in [6.12,18.78,19.52,20.02,35.3]: ev.append(("2358",t,-30))
import numpy as np
for t in []: pass
ev.append(("2358",37.4,-28))
subprocess.run(["ffmpeg","-v","error","-y","-i","out/speech4.wav","-af","loudnorm=I=-15:TP=-2:LRA=7,aresample=48000,aformat=channel_layouts=stereo","out/speech4_n.wav"],check=True)
ins=["-i","out/speech4_n.wav"];fl="";lab=[]
for i,(id,t,db) in enumerate(ev):
    ins+=["-i",SX+id+".mp3"]; ms=max(0,int(t*1000))
    fl+=f"[{i+1}:a]aresample=48000,aformat=channel_layouts=stereo,volume={db}dB,adelay={ms}|{ms}[s{i}];"; lab.append(f"[s{i}]")
fl+="[0:a]"+"".join(lab)+f"amix=inputs={len(lab)+1}:normalize=0:duration=first,alimiter=limit=0.89[o]"
subprocess.run(["ffmpeg","-v","error","-y",*ins,"-filter_complex",fl,"-map","[o]","-ar","48000","public/x10/mix.wav"],check=True)
