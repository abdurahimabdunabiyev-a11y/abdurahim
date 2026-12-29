# Har bir yozuv uchun planar treking: yozuv turgan joy atrofidagi fon nuqtalarini (odam niqobisiz)
# kesim ichida kadrma-kadr kuzatib, boshlang'ich kadrdan har kadrga gomografiya (3x3) hisoblaydi.
# Joy: bosh tepasida, butun davomiylikda yuzga tushmaydigan qilib avtomatik tanlanadi.
# Kirish: video, niqob (alpha webm), person.json, items.json  ->  chiqish: plan.json
import cv2, json, sys, subprocess, numpy as np

vid, cutw, person_p, items_p, out_p = sys.argv[1:6]
W, H, S = 1080, 1920, 0.5  # hisob 540x960 da
w, h = int(W * S), int(H * S)

def frames(path, alpha=False):
    vf = "alphaextract,scale=%d:%d" % (w, h) if alpha else "scale=%d:%d" % (w, h)
    args = ["ffmpeg", "-v", "error"] + (["-c:v", "libvpx-vp9"] if alpha else []) + ["-i", path, "-vf", vf, "-f", "rawvideo", "-pix_fmt", "gray", "-"]
    b = subprocess.run(args, capture_output=True).stdout
    return np.frombuffer(b, np.uint8).reshape(-1, h, w)

G = frames(vid)
M = frames(cutw, alpha=True)
P = json.load(open(person_p))
items = json.load(open(items_p))
track = json.load(open(sys.argv[6])) if len(sys.argv) > 6 else None
cuts = [r[4] for r in track] if track else [0] * len(G)

res = []
for it in items:
    f0, f1 = it["f0"], it["f1"]
    bw, bh = it["w"], it["h"]  # yozuv qutisi (1080 koordinatada)
    # bosh tepasi: davomiylikdagi eng baland nuqta
    tops = [P[k][1] for k in range(f0, min(f1, len(P))) if P[k]]
    head = min(tops) if tops else 1400
    cy = min(it.get("maxcy", 9999), head - 60 - bh / 2)
    cy = max(cy, 230 + bh / 2)
    cx = 540
    box = [cx - bw / 2, cy - bh / 2, bw, bh]
    # gomografiya: f0 -> k
    Hs = [np.eye(3)]
    acc = np.eye(3)
    roi = np.zeros((h, w), np.uint8)
    x0, y0 = int((box[0] - 140) * S), int((box[1] - 160) * S)
    x1, y1 = int((box[0] + bw + 140) * S), int((box[1] + bh + 160) * S)
    roi[max(0, y0):min(h, y1), max(0, x0):min(w, x1)] = 255
    for k in range(f0 + 1, f1):
        if k >= len(G) or cuts[k] != cuts[f0]:
            Hs.append(acc.copy()); continue
        a, b = G[k - 1], G[k]
        # ROI ni joriy gomografiya bilan siljitamiz
        quad = np.float32([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]).reshape(-1, 1, 2)
        q = cv2.perspectiveTransform(quad, acc).astype(np.int32)
        mask = np.zeros((h, w), np.uint8)
        cv2.fillConvexPoly(mask, q.reshape(-1, 2), 255)
        mask[M[k - 1] > 60] = 0
        p0 = cv2.goodFeaturesToTrack(a, 400, 0.01, 6, mask=mask)
        if p0 is None or len(p0) < 12:
            # kam nuqta — butun fon
            m2 = (M[k - 1] < 60).astype(np.uint8) * 255
            p0 = cv2.goodFeaturesToTrack(a, 400, 0.01, 6, mask=m2)
        Hk = None
        if p0 is not None and len(p0) >= 8:
            p1, st, _ = cv2.calcOpticalFlowPyrLK(a, b, p0, None, winSize=(21, 21), maxLevel=3)
            g = st.ravel() == 1
            if g.sum() >= 8:
                Hk, inl = cv2.findHomography(p0[g], p1[g], cv2.RANSAC, 2.0)
        if Hk is None:
            Hk = np.eye(3)
        acc = Hk @ acc
        Hs.append(acc.copy())
    # 1080 koordinataga o'tkazish: Hf = D^-1 * H * D, D = diag(S,S,1)
    D = np.diag([S, S, 1.0]); Di = np.diag([1 / S, 1 / S, 1.0])
    out = []
    for Hm in Hs:
        Hf = Di @ Hm @ D
        Hf = Hf / Hf[2, 2]
        out.append([round(float(v), 6) for v in Hf.ravel()])
    # yo'l bo'yicha markazni hisoblab, boshlang'ich x ni yo'l o'rtasi kadr markaziga tushadigan qilib siljitamiz
    def path(x):
        r = []
        for o in out:
            Hf = np.array(o).reshape(3, 3); e = Hf @ np.array([x, cy, 1.0]); r.append(e[:2] / e[2])
        return np.array(r)
    pth = path(cx)
    cx2 = cx - ((pth[:, 0].max() + pth[:, 0].min()) / 2 - 540)
    lim = bw / 2 + 10
    cx2 = float(min(max(cx2, lim), 1080 - lim)) if bw < 1040 else 540.0
    box = [cx2 - bw / 2, cy - bh / 2, bw, bh]
    pth = path(cx2)
    res.append({"box": [round(v, 1) for v in box], "H": out})
    print(it["text"].replace("\n", " "), "cx", round(cx2), "cy", round(cy), "x-yo'l", round(pth[:, 0].min()), round(pth[:, 0].max()), "y-yo'l", round(pth[:, 1].min()), round(pth[:, 1].max()))
json.dump(res, open(out_p, "w"))
