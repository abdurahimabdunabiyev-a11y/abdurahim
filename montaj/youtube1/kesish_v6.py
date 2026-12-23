import json, wave, subprocess, os, sys
import numpy as np
from concurrent.futures import ThreadPoolExecutor
D = '/tmp/claude-0/s/172612407861/scratchpad'
os.chdir(D + '/yt')
# clip, start, end, zoom (1.0 = full, >1 = punch-in to hide a jump inside one take)
PLAN = [
 ('A0490', 0, 106.0, 1), ('A0491', 0, 31.05, 1),
 ('A0493', 1.3, 67.6, 1), ('A0493', 71.3, 96.1, 1.12),
 ('A0497', 41.8, 122.4, 1), ('A0498', 0, 93.6, 1), ('A0498', 102.0, 195.8, 1.12), ('A0498', 198.1, 215.2, 1),
 ('A0499', 1.5, 98.0, 1), ('A0500', 0.7, 16.7, 1), ('A0500', 18.6, 47.4, 1.12), ('A0502', 0, 61.3, 1),
 ('A0541', 0.5, 27.4, 1), ('A0541', 35.8, 54.3, 1.12),
 ('A0506', 0, 72.9, 1), ('A0506', 83.2, 91.2, 1.12),
 ('A0516', 6.72, 49.6, 1), ('A0516', 50.6, 63.5, 1.12),
 ('A0518', 0.7, 48.4, 1),
 ('A0521', 0.7, 53.6, 1), ('A0521', 68.6, 92.8, 1.12), ('A0521', 92.9, 148.4, 1), ('A0521', 151.2, 157.0, 1.12),
 ('A0522', 0.6, 8.6, 1), ('A0523', 6.8, 49.9, 1), ('A0524', 9.5, 38.6, 1),
 ('A0526', 12.2, 51.4, 1), ('A0528', 1.1, 22.4, 1),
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

def runs(r, fl, t0, t1):
    v = 20*np.log10(r[int(t0*100):int(t1*100)]+1) > fl + 18
    out = []; st = None
    for i, x in enumerate(list(v) + [False]):
        if x and st is None: st = i
        if not x and st is not None: out.append([t0 + st/100, t0 + i/100]); st = None
    m = []
    for q in out:
        if m and q[0] - m[-1][1] < 0.15: m[-1][1] = q[1]
        else: m.append(q)
    return m

def refine(c, a, b):
    words = [w for s in json.load(open(c + '.json')) for w in s['w']]
    r, L = rms(c); fl = np.percentile(20*np.log10(r+1), 10)
    k = next((i for i, w in enumerate(words) if w[1] > a + 0.1), 0)
    ws = words[k][0]; prev = words[k-1][1] if k > 0 else 0
    t0 = max(prev + 0.02, min(a, ws) - 0.25, 0)
    R = [q for q in runs(r, fl, t0, ws + 3) if q[1] - q[0] >= 0.4]
    on = R[0][0] if R else ws
    na = max(t0, (on if ws < 0.15 else min(on, ws)) - 0.1)
    m = max((i for i, w in enumerate(words) if w[0] < b - 0.1), default=len(words)-1)
    we = words[m][1]; nxt = words[m+1][0] if m + 1 < len(words) else L
    lim = min(nxt - 0.05, we + 0.5)
    R = [q for q in runs(r, fl, max(we - 1.5, 0), lim) if q[0] <= we + 0.1]
    off = max(we, R[-1][1]) if R else we
    nb = min(off + 0.15, lim)
    return round(na, 2), round(max(nb, na + 0.5), 2)

def src(c):
    p = f'{D}/px/{c}.mp4'
    return (p, '') if os.path.exists(p) else (f'{D}/xom/{c}.MP4', 'scale=-2:1080,fps=30,')

os.makedirs('seg6', exist_ok=True)
jobs = []
for n, (c, a, b, z) in enumerate(PLAN, 1):
    na, nb = refine(c, a, b)
    d = nb - na
    s, pre = src(c)
    v = pre + (f'crop=iw/{z}:ih/{z}:(iw-iw/{z})/2:(ih-ih/{z})*0.35,' if z != 1 else '') + 'scale=1920:1080,setsar=1'
    af = f'afade=t=in:d=0.04,afade=t=out:st={d-0.06:.2f}:d=0.06'
    out = f'seg6/{n:02d}.mp4'
    print(f'{n:02d} {c} {a}->{na} {b}->{nb} z{z}', flush=True)
    jobs.append(['ffmpeg', '-nostdin', '-y', '-v', 'error', '-ss', str(na), '-to', str(nb), '-i', s,
                 '-map', '0:v:0', '-map', '0:a:0', '-vf', v, '-af', af, '-r', '30',
                 '-c:v', 'libx264', '-crf', '18', '-preset', 'veryfast', '-pix_fmt', 'yuv420p',
                 '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2', out])
if '--plan' in sys.argv: sys.exit()
with ThreadPoolExecutor(3) as ex:
    for j, rc in zip(jobs, ex.map(lambda j: subprocess.run(j).returncode, jobs)):
        if rc: print('FAIL', j[-1])
open('list6.txt', 'w').write(''.join(f"file 'seg6/{i:02d}.mp4'\n" for i in range(1, len(PLAN)+1)))
subprocess.run(['ffmpeg', '-nostdin', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', 'list6.txt', '-c', 'copy', 'YouTube_v6.mp4'])
subprocess.run(['ffmpeg', '-nostdin', '-y', '-v', 'error', '-i', 'YouTube_v6.mp4', '-c:v', 'libx264', '-preset', 'veryfast',
                '-b:v', '2000k', '-maxrate', '3200k', '-bufsize', '6400k', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', 'YouTube_v6_lite.mp4'])
print('DONE')
