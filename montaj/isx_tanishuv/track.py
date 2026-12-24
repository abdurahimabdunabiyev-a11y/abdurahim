import cv2, numpy as np, json, sys
src = sys.argv[1]; maskv = sys.argv[2] if len(sys.argv) > 2 else None
cap = cv2.VideoCapture(src); mc = cv2.VideoCapture(maskv) if maskv else None
S = 0.5  # 540x960
orb = cv2.ORB_create(3000)
prev = None; M = np.eye(3); out = []
while True:
    ok, fr = cap.read()
    if not ok: break
    g = cv2.cvtColor(cv2.resize(fr, None, fx=S, fy=S), cv2.COLOR_BGR2GRAY)
    keep = np.full(g.shape, 255, np.uint8)
    if mc is not None:
        okm, m = mc.read()
        if okm:
            m = cv2.cvtColor(m, cv2.COLOR_BGR2GRAY); m = cv2.resize(m, (g.shape[1], g.shape[0]))
            keep[cv2.dilate((m > 60).astype(np.uint8), np.ones((25, 25)))>0] = 0
    pts = cv2.goodFeaturesToTrack(g, 800, 0.01, 8, mask=keep)
    if prev is not None and pp is not None and len(pp) > 10:
        nxt, st, _ = cv2.calcOpticalFlowPyrLK(prev, g, pp, None, winSize=(21, 21), maxLevel=3)
        a, b = pp[st[:, 0] == 1], nxt[st[:, 0] == 1]
        A, inl = cv2.estimateAffinePartial2D(a, b, ransacReprojThreshold=2.0)
        if A is not None:
            A[:, 2] /= S  # to full-res pixels
            M = np.vstack([A, [0, 0, 1]]) @ M
    out.append([round(float(x), 6) for x in M[:2].ravel()])
    prev, pp = g, pts
json.dump(out, open(sys.argv[-1], "w"))
print(src, len(out), out[-1])
