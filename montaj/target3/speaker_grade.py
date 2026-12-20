import cv2, numpy as np, mediapipe as mp, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
from mediapipe.tasks.python import vision, BaseOptions
SRC="/tmp/claude-0/s/172612407861/scratchpad/rx/public/speaker3.mp4"; OUT="/tmp/claude-0/s/172612407861/scratchpad/rx/public/speaker3g.mp4"
seg=vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(base_options=BaseOptions(model_asset_path="/root/montaj-models/selfie_segmenter.tflite"),running_mode=vision.RunningMode.VIDEO,output_confidence_masks=True))
cap=cv2.VideoCapture(SRC); W,H=1080,1920; fps=30
p=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","bgr24","-s",f"{W}x{H}","-r","30","-i","-","-c:v","libx264","-crf","14","-preset","fast","-pix_fmt","yuv420p",OUT],stdin=subprocess.PIPE)
font=ImageFont.truetype("/tmp/claude-0/s/172612407861/scratchpad/rx/public/GeneralSansBold.ttf",900)
BEH=[(24.08,24.94,"1"),(29.72,32.46,"?")]
yy,xx=np.mgrid[0:H,0:W]
glow=np.exp(-(((xx-560)/430.0)**2+((yy-640)/520.0)**2))[...,None]
glowc=np.array([255,120,30],np.float32)  # BGR -> ko'k nur
vig=np.clip(1-((((xx-540)/760.0)**2+((yy-800)/1100.0)**2)),0,1)[...,None]**0.6
prev=None; i=0
def behind(t):
    for s,e,ch in BEH:
        if s<=t<e:
            k=min(1,(t-s)/0.25); a=min(1,(e-t)/0.2)
            im=Image.new("L",(W,H),0); d=ImageDraw.Draw(im)
            sc=0.85+0.15*(1-(1-k)**3)
            f=font.font_variant(size=int(900*sc))
            bb=d.textbbox((0,0),ch,font=f); w=bb[2]-bb[0]; h=bb[3]-bb[1]
            d.text(((W-w)/2-bb[0],560-h/2-bb[1]),ch,font=f,fill=255,stroke_width=0)
            d2=Image.new("L",(W,H),0); ImageDraw.Draw(d2).text(((W-w)/2-bb[0],560-h/2-bb[1]),ch,font=f,fill=0,stroke_width=7,stroke_fill=255)
            m=np.asarray(d2,np.float32)/255*min(k*1.5,1)*a
            return m[...,None]
    return None
while True:
    ok,fr=cap.read()
    if not ok: break
    t=i/fps
    r=seg.segment_for_video(mp.Image(image_format=mp.ImageFormat.SRGB,data=cv2.cvtColor(fr,cv2.COLOR_BGR2RGB)),int(t*1000))
    m=r.confidence_masks[0].numpy_view().astype(np.float32)
    m=cv2.resize(m,(W,H)); m=1-m if m.mean()>0.6 else m
    prev=m if prev is None else prev*0.5+m*0.5
    mm=cv2.GaussianBlur(np.clip((prev-0.35)/0.4,0,1),(0,0),3)[...,None]
    f=fr.astype(np.float32)
    person=np.clip((f-128)*1.12+128-10,0,255)
    person=person*np.array([0.95,1.0,1.05],np.float32)
    bg=f*0.16+glow*glowc*0.55
    b=behind(t)
    if b is not None: bg=bg*(1-b)+255*b*0.95
    out=(person*mm+bg*(1-mm))*(0.55+0.45*vig)
    p.stdin.write(np.clip(out,0,255).astype(np.uint8).tobytes()); i+=1
p.stdin.close(); p.wait(); print("frames",i)
