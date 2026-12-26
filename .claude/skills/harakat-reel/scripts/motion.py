"""Measure how much a video moves, so "make it livelier" becomes a number.
  python motion.py reel.mp4                 one video
  python motion.py reference.mp4 reel.mp4   compare with a video whose movement you like"""
import sys
import numpy as np, cv2

def speeds(path):
    cap = cv2.VideoCapture(path)
    fps = cap.get(cv2.CAP_PROP_FPS) or 30
    step, last, out, n = max(round(fps / 10), 1), None, [], 0
    while True:
        ok, im = cap.read()
        if not ok:
            break
        if n % step == 0:
            h, w = im.shape[:2]
            g = cv2.cvtColor(cv2.resize(im, (180, max(int(180 * h / w), 1)), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY)
            if last is not None:
                f = cv2.calcOpticalFlowFarneback(last, g, None, .5, 3, 21, 3, 5, 1.1, 0)
                out.append(float(np.hypot(f[..., 0], f[..., 1]).mean()) / 180 * 1000)
            last = g
        n += 1
    if not out:
        sys.exit(f"Cannot read {path}")
    return np.array(out)

for path in sys.argv[1:] or sys.exit(__doc__):
    v = speeds(path)
    print(f"\n{path}\n  typical speed {np.median(v):.1f}   nearly still {100 * np.mean(v < 1.5):.0f}% of the time")
    for s in range(0, len(v), 10):
        m = v[s:s + 10].mean()
        print(f"  {s // 10:3d} s  {m:6.1f}  {'#' * min(int(m / 1.5), 50)}{'   <- still' if m < 1.5 else ''}")
