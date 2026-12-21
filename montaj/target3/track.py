import cv2,numpy as np,json
cap=cv2.VideoCapture("public/hookv.mp4");fr=[]
while True:
    ok,f=cap.read()
    if not ok:break
    fr.append(cv2.cvtColor(cv2.resize(f,(540,960)),cv2.COLOR_BGR2GRAY))
pos=[(0.0,0.0)];x=y=0.0
mask=np.zeros_like(fr[0]);mask[1150//2:1900//2,:]=255  # yer qismi (bino qulayotgan joy emas)
for i in range(1,len(fr)):
    p0=cv2.goodFeaturesToTrack(fr[i-1],300,0.01,8,mask=mask)
    p1,st,_=cv2.calcOpticalFlowPyrLK(fr[i-1],fr[i],p0,None)
    d=(p1-p0)[st[:,0]==1].reshape(-1,2)
    dx,dy=np.median(d,axis=0)*2
    x+=dx;y+=dy;pos.append((round(x,1),round(y,1)))
# output kadrlari: trimBefore 27, rate 1.3, 0..68
out=[]
for k in range(69):
    s=27+k*1.3;i=int(s);a=s-i;j=min(i+1,len(pos)-1)
    out.append([pos[i][0]*(1-a)+pos[j][0]*a-pos[27][0],pos[i][1]*(1-a)+pos[j][1]*a-pos[27][1]])
# yumshatish
o=np.array(out);k=np.ones(5)/5
sm=np.stack([np.convolve(np.pad(o[:,c],2,mode='edge'),k,'valid') for c in range(2)],1)
open("src/hooktrack.json","w").write(json.dumps([[round(a,1),round(b,1)] for a,b in sm]))
print(sm[::8])
