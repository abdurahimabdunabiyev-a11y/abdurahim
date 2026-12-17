import subprocess
SX="/home/user/abdurahim/.claude/skills/ref-montaj/shablon/sfx_real/"
ev=[]
for t in [9.44,20.0]: ev.append(("168",t-0.12,-15))
for t in [1.72,14.6,26.4,27.3,27.95]: ev.append(("175",t-0.08,-17))
for t in [0.05,1.74,5.58,8.9,14.8,16.4,25.56,29.76]: ev.append(("3115",t-0.05,-19))
for t in [15.9,26.46,27.34,27.96,32.68,34.0]: ev.append(("2357",t-0.02,-16))
for t in [9.5,11.14,20.0,20.86,22.34]: ev.append(("2357",t-0.02,-19))
subprocess.run(["ffmpeg","-v","error","-y","-i","out/speech.wav","-af","loudnorm=I=-15:TP=-2:LRA=7,aresample=48000,aformat=channel_layouts=stereo","out/speech_n.wav"],check=True)
ins=["-i","out/speech_n.wav"];fl="";lab=[]
for i,(id,t,db) in enumerate(ev):
    ins+=["-i",SX+id+".mp3"]; ms=max(0,int(t*1000))
    fl+=f"[{i+1}:a]aresample=48000,aformat=channel_layouts=stereo,volume={db}dB,adelay={ms}|{ms}[s{i}];"; lab.append(f"[s{i}]")
fl+="[0:a]"+"".join(lab)+f"amix=inputs={len(lab)+1}:normalize=0:duration=first,alimiter=limit=0.89[o]"
subprocess.run(["ffmpeg","-v","error","-y",*ins,"-filter_complex",fl,"-map","[o]","-ar","48000","public/mix.wav"],check=True)
