import subprocess,re,json,sys
# (fayl, boshi, oxiri)
RAW=[("hook",0.95,5.60),("main",5.12,8.20),("main",16.06,27.12),("main",28.62,46.12),("main",46.55,60.26),("main",61.10,65.16),("main",71.10,73.88),("main",76.10,79.0)]
def sil(wav):
    o=subprocess.run(["ffmpeg","-i",wav,"-af","silencedetect=n=-35dB:d=0.28","-f","null","-"],capture_output=True,text=True).stderr
    s=[float(x) for x in re.findall(r"silence_start: ([\d.]+)",o)];e=[float(x) for x in re.findall(r"silence_end: ([\d.]+)",o)]
    return list(zip(s,e))
S={"hook":sil("a85.wav"),"main":sil("a81.wav")}
segs=[]
for f,a,b in RAW:
    cur=a
    for s,e in S[f]:
        if s>a+0.05 and e<b-0.05:
            segs.append((f,cur,s+0.07)); cur=e-0.07
    segs.append((f,cur,b))
json.dump(segs,open("../x10/segs.json","w"))
print(len(segs),round(sum(b-a for _,a,b in segs),2))
for x in segs: print(x)
