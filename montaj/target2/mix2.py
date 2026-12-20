import subprocess
SX="/home/user/abdurahim/.claude/skills/ref-montaj/shablon/sfx_real/"
ev=[]
for t in [10.16,21.44]: ev.append(("168",t-0.12,-22))
for t in [2.52,4.37,14.88,16.3,18.78,20.28,25.72,30.8]: ev.append(("175",t-0.08,-24))
for t in [4.62,6.12,9.46,15.38,19.32,25.76,29.14]: ev.append(("3115",t-0.05,-26))
for t in [11.78,12.42,12.9,22.88,24.14]: ev.append(("2357",t-0.02,-26))
for t in [33.5,35.2]: ev.append(("2357",t-0.02,-23))
subprocess.run(["ffmpeg","-v","error","-y","-i","out/speech2.wav","-af","loudnorm=I=-15:TP=-2:LRA=7,aresample=48000,aformat=channel_layouts=stereo","out/speech2_n.wav"],check=True)
ins=["-i","out/speech2_n.wav"];fl="";lab=[]
for i,(id,t,db) in enumerate(ev):
    ins+=["-i",SX+id+".mp3"]; ms=max(0,int(t*1000))
    fl+=f"[{i+1}:a]aresample=48000,aformat=channel_layouts=stereo,volume={db}dB,adelay={ms}|{ms}[s{i}];"; lab.append(f"[s{i}]")
fl+="[0:a]"+"".join(lab)+f"amix=inputs={len(lab)+1}:normalize=0:duration=first,alimiter=limit=0.89[o]"
subprocess.run(["ffmpeg","-v","error","-y",*ins,"-filter_complex",fl,"-map","[o]","-ar","48000","public/mix2.wav"],check=True)
