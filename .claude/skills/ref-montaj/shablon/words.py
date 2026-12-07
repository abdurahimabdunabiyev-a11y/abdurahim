import subprocess, numpy as np, json
from faster_whisper import WhisperModel
a=subprocess.run(['ffmpeg','-v','error','-i','video/voice.wav','-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout
x=np.frombuffer(a,np.float32)
m=WhisperModel("large-v3",compute_type="int8")
segs,_=m.transcribe(x,language="uz",word_timestamps=True)
W=[dict(w=w.word.strip(),s=round(w.start+0.35,2),e=round(w.end+0.35,2)) for s in segs for w in s.words]
json.dump(W,open('xitoy_words.json','w'),ensure_ascii=False)
print(len(W)); print(' '.join(f"{d['w']}@{d['s']}" for d in W))
