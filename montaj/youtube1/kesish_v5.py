import json, wave, subprocess, os, sys
import numpy as np
from concurrent.futures import ThreadPoolExecutor
D = '/tmp/claude-0/s/172612407861/scratchpad'
os.chdir(D + '/yt')
# clip, start, end, zoom (1.0 = full, >1 = punch-in to hide a jump inside one take)
PLAN = [
 ('A0490', 0, 106.0, 1), ('A0491', 0, 31.05, 1),
 ('A0493', 0.55, 67.6, 1), ('A0493', 71.3, 96.1, 1.12),
 ('A0497', 41.8, 122.4, 1), ('A0498', 0, 93.6, 1), ('A0498', 102.0, 215.2, 1.12),
 ('A0499', 1.5, 98.0, 1), ('A0500', 0.7, 47.4, 1), ('A0502', 0, 61.3, 1),
 ('A0541', 0.5, 27.4, 1), ('A0541', 35.8, 54.3, 1.12),
 ('A0506', 0, 72.9, 1), ('A0506', 83.2, 91.2, 1.12),
 ('A0516', 4.4, 49.6, 1), ('A0516', 50.6, 63.5, 1.12),
 ('A0518', 0.7, 48.4, 1),
 ('A0521', 0.7, 53.6, 1), ('A0521', 68.6, 92.8, 1.12), ('A0521', 92.9, 157.0, 1),
 ('A0522', 0.6, 8.6, 1), ('A0523', 6.8, 49.9, 1), ('A0524', 9.5, 38.6, 1),
 ('A0526', 12.2, 51.4, 1), ('A0528', 0, 22.4, 1),
 ('A0536', 3.2, 14.0, 1), ('A0536', 22.5, 28.9, 1.12),
 ('A0537', 0.6, 100.2, 1), ('A0542', 0, 13.3, 1),
]

def rms(c):
    w = wave.open(c + '.wav'); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float)
    f = 160  # 10 ms
    n = len(x) // f
    return np.sqrt((x[:n*f].reshape(n, f) ** 2).mean(1)) , n / 100

def quiet(r, a, b):
    i, j = max(0, int(a*100)), min(len(r), int(b*100))
    if j - i < 3: return (a + b) / 2
    # 50 ms smoothed minimum
    s = np.convolve(r[i:j], np.ones(5)/5, 'same')
    return (i + int(np.argmin(s))) / 100

def refine(c, a, b):
    words = [w for s in json.load(open(c + '.json')) for w in s['w']]
    r, L = rms(c)
    # start: first word that begins at/after a-0.15; cut in the quietest spot of the gap before it
    k = next((i for i, w in enumerate(words) if w[1] > a + 0.1), 0)
    ws = words[k][0]; prev = words[k-1][1] if k > 0 else 0
    na = quiet(r, max(prev + 0.03, ws - 0.6), ws - 0.06) if ws > 0.1 else 0
    # end: last word ending at/before b+0.15; cut in the quietest spot after it
    m = max((i for i, w in enumerate(words) if w[0] < b - 0.1), default=len(words)-1)
    we = words[m][1]; nxt = words[m+1][0] if m + 1 < len(words) else L
    nb = quiet(r, we + 0.12, min(nxt - 0.03, we + 0.6)) if nxt - we > 0.2 else min(nxt - 0.02, we + 0.1)
    return round(max(0, na), 2), round(min(nb, L), 2)

def src(c):
    p = f'{D}/px/{c}.mp4'
    return (p, '') if os.path.exists(p) else (f'{D}/xom/{c}.MP4', 'scale=-2:1080,fps=30,')

os.makedirs('seg5', exist_ok=True)
jobs = []
for n, (c, a, b, z) in enumerate(PLAN, 1):
    na, nb = refine(c, a, b)
    d = nb - na
    s, pre = src(c)
    v = pre + (f'crop=iw/{z}:ih/{z}:(iw-iw/{z})/2:(ih-ih/{z})*0.35,' if z != 1 else '') + 'scale=1920:1080,setsar=1'
    af = f'afade=t=in:d=0.04,afade=t=out:st={d-0.06:.2f}:d=0.06'
    out = f'seg5/{n:02d}.mp4'
    print(f'{n:02d} {c} {a}->{na} {b}->{nb} z{z}', flush=True)
    jobs.append(['ffmpeg', '-nostdin', '-y', '-v', 'error', '-ss', str(na), '-to', str(nb), '-i', s,
                 '-map', '0:v:0', '-map', '0:a:0', '-vf', v, '-af', af, '-r', '30',
                 '-c:v', 'libx264', '-crf', '18', '-preset', 'veryfast', '-pix_fmt', 'yuv420p',
                 '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2', out])
if '--plan' in sys.argv: sys.exit()
with ThreadPoolExecutor(3) as ex:
    for j, rc in zip(jobs, ex.map(lambda j: subprocess.run(j).returncode, jobs)):
        if rc: print('FAIL', j[-1])
open('list5.txt', 'w').write(''.join(f"file 'seg5/{i:02d}.mp4'\n" for i in range(1, len(PLAN)+1)))
subprocess.run(['ffmpeg', '-nostdin', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', 'list5.txt', '-c', 'copy', 'YouTube_v5.mp4'])
subprocess.run(['ffmpeg', '-nostdin', '-y', '-v', 'error', '-i', 'YouTube_v5.mp4', '-c:v', 'libx264', '-preset', 'veryfast',
                '-b:v', '2000k', '-maxrate', '3200k', '-bufsize', '6400k', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', 'YouTube_v5_lite.mp4'])
print('DONE')
