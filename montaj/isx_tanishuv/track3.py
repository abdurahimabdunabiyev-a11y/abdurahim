import cv2, numpy as np, json, sys
src, maskv, outp, ymax = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4])
cap = cv2.VideoCapture(src); mc = cv2.VideoCapture(maskv)
S = 0.5
def rd():
    ok, f = cap.read(); okm, m = mc.read()
    if not ok: return None, None
    g = cv2.cvtColor(cv2.resize(f, None, fx=S, fy=S), cv2.COLOR_BGR2GRAY)
    mm = cv2.resize(cv2.cvtColor(m, cv2.COLOR_BGR2GRAY), (g.shape[1], g.shape[0]))
    roi = (cv2.dilate((mm > 40).astype(np.uint8), np.ones((25, 25))) == 0).astype(np.uint8) * 255
    roi[int(g.shape[0] * ymax):] = 0
    return g, roi
g0, r0 = rd()
H = np.eye(3); out = [H.copy()]
key, keyH, keyroi = g0, H.copy(), r0
prev, proi = g0, r0
i = 0
Sm = np.diag([S, S, 1.0]); Si = np.linalg.inv(Sm)
while True:
    g, roi = rd()
    if g is None: break
    i += 1
    def est(a, aroi, b):
        p = cv2.goodFeaturesToTrack(a, 1500, 0.005, 6, mask=aroi)
        if p is None or len(p) < 20: return None
        q, st, _ = cv2.calcOpticalFlowPyrLK(a, b, p, None, winSize=(31, 31), maxLevel=4)
        pb, stb, _ = cv2.calcOpticalFlowPyrLK(b, a, q, None, winSize=(31, 31), maxLevel=4)
        ok = (st.ravel() == 1) & (stb.ravel() == 1) & (np.linalg.norm(pb - p, axis=2).ravel() < 0.7)
        if ok.sum() < 20: return None
        Hh, inl = cv2.findHomography(p[ok], q[ok], cv2.RANSAC, 1.5)
        return Hh
    Hk = est(key, keyroi, g)
    if Hk is not None:
        H = Si @ Hk @ Sm @ keyH
    else:
        Hp = est(prev, proi, g)
        if Hp is not None: H = Si @ Hp @ Sm @ H
    out.append(H.copy())
    if i % 12 == 0: key, keyH, keyroi = g, H.copy(), roi
    prev, proi = g, roi
json.dump([[round(float(x), 7) for x in (h / h[2, 2]).ravel()] for h in out], open(outp, 'w'))
print(src, len(out), [round(x, 3) for x in (out[-1] / out[-1][2, 2]).ravel()])
