import subprocess, numpy as np, mediapipe as mp, cv2, sys
from mediapipe.tasks.python import vision, BaseOptions
src, out = sys.argv[1], sys.argv[2]
W,H=1080,1920
seg=vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(
  base_options=BaseOptions(model_asset_path='/root/montaj-models/selfie_multiclass.tflite'),running_mode=vision.RunningMode.VIDEO,output_confidence_masks=True))
dec=subprocess.Popen(['ffmpeg','-v','error','-i',src,'-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
enc=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',f'{W}x{H}','-r','30','-i','-',
  '-c:v','libvpx-vp9','-pix_fmt','yuva420p','-b:v','6M','-auto-alt-ref','0','-deadline','realtime','-cpu-used','8',out],stdin=subprocess.PIPE)
prev=None;i=0
while True:
  b=dec.stdout.read(W*H*3)
  if len(b)<W*H*3: break
  f=np.frombuffer(b,np.uint8).reshape(H,W,3)
  r=seg.segment_for_video(mp.Image(image_format=mp.ImageFormat.SRGB,data=f),int(i*1000/30))
  m=1.0-r.confidence_masks[0].numpy_view()   # 0 = fon
  m=cv2.resize(m,(W,H),interpolation=cv2.INTER_LINEAR)
  prev=m if prev is None else 0.6*m+0.4*prev
  a=np.clip((prev-0.35)/0.35,0,1); a=cv2.GaussianBlur(a,(0,0),2.0)
  enc.stdin.write(np.dstack([f,(a*255).astype(np.uint8)]).tobytes()); i+=1
enc.stdin.close(); enc.wait(); print(i,'frames')
