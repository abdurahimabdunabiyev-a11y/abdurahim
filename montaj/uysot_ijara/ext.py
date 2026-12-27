import subprocess, os, sys, json
B='/tmp/claude-0/s/172612407861/scratchpad/isx/b/'; O='/tmp/claude-0/s/172612407861/scratchpad/uysot/seg/'
SEGS=json.load(open('/tmp/claude-0/s/172612407861/scratchpad/uysot/segs.json'))
for f,a,b in SEGS:
    out=f"{O}{f}_{a:.2f}_{b:.2f}.mp4"
    if os.path.exists(out) or not os.path.exists(B+f+'.MP4'): continue
    subprocess.run(['ffmpeg','-v','error','-y','-ss',str(max(0,a-1)),'-i',B+f+'.MP4','-ss',str(a-max(0,a-1)),'-t',str(b-a),
      '-map','0:v:0','-map','0:a:0','-vf','scale=1080:1920:flags=lanczos,fps=30','-c:v','libx264','-crf','16','-preset','fast','-pix_fmt','yuv420p',
      '-c:a','pcm_s16le','-ar','48000','-ac','2',out.replace('.mp4','.mov')],check=True)
    os.rename(out.replace('.mp4','.mov'),out); print('ok',out,flush=True)
