import subprocess, numpy as np, sys
from rembg import new_session, remove
from PIL import Image
s = new_session("u2net_human_seg")
src, out = sys.argv[1], sys.argv[2]
W, H = 540, 960
p = subprocess.Popen(["ffmpeg","-v","error","-i",src,"-vf",f"scale={W}:{H}","-f","rawvideo","-pix_fmt","rgb24","-"], stdout=subprocess.PIPE)
q = subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","gray","-s",f"{W}x{H}","-r","30","-i","-","-c:v","libx264","-crf","12","-pix_fmt","yuv420p",out], stdin=subprocess.PIPE)
n=0
while True:
    b = p.stdout.read(W*H*3)
    if len(b) < W*H*3: break
    m = remove(Image.frombytes("RGB",(W,H),b), session=s, only_mask=True)
    q.stdin.write(np.asarray(m.convert("L")).tobytes()); n+=1
    if n%60==0: print(src,n,flush=True)
q.stdin.close(); q.wait(); print("done",src,n)
