# Kamera harakatini kadrma-kadr o'lchaydi (fon nuqtalari, LK optical flow + RANSAC).
# Chiqish: har kadr uchun [a, b, tx, ty] (x' = a*x - b*y + tx, y' = b*x + a*y + ty) — shu kesim boshidan to'plangan o'xshashlik o'zgarishi
# (1080x1920 koordinatalarda) va kesim raqami. Yozuv shu o'zgarish bilan sahnaga "yopishadi".
import cv2, json, sys, numpy as np

src, out = sys.argv[1], sys.argv[2]
cap = cv2.VideoCapture(src)
W = 540
prev = None
acc = np.eye(3)
cut = 0
res = []
while True:
    ok, fr = cap.read()
    if not ok:
        break
    h, w = fr.shape[:2]
    k = W / w
    g = cv2.cvtColor(cv2.resize(fr, (W, int(h * k))), cv2.COLOR_BGR2GRAY)
    if prev is not None:
        p0 = cv2.goodFeaturesToTrack(prev, 600, 0.01, 8)
        M = None
        if p0 is not None and len(p0) > 20:
            p1, st, _ = cv2.calcOpticalFlowPyrLK(prev, g, p0, None, winSize=(21, 21), maxLevel=3)
            good = st.ravel() == 1
            if good.sum() > 20:
                M, inl = cv2.estimateAffinePartial2D(p0[good], p1[good], method=cv2.RANSAC, ransacReprojThreshold=2.0)
                if M is None or inl.sum() < 0.35 * good.sum():
                    M = None
        diff = cv2.absdiff(prev, g).mean()
        if M is None or diff > 40:  # kesim
            cut += 1
            acc = np.eye(3)
        else:
            A = np.vstack([M, [0, 0, 1]])
            A[0, 2] /= k
            A[1, 2] /= k
            acc = A @ acc
    res.append([round(float(acc[0, 0]), 5), round(float(acc[1, 0]), 5), round(float(acc[0, 2]), 2), round(float(acc[1, 2]), 2), cut])
    prev = g
json.dump(res, open(out, "w"))
print(len(res), "kadr,", cut, "kesim")
