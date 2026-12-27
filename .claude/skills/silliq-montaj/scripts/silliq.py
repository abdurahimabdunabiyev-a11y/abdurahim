#!/usr/bin/env python3
"""Silliqlik o'lchovi: har soniyadagi harakat, qotib qolgan soniyalar va keskin sakrashlar (kadrlar orasidagi farq medianadan 4x katta)."""
import sys, numpy as np, cv2
def run(p):
    cap = cv2.VideoCapture(p); fps = cap.get(cv2.CAP_PROP_FPS) or 30; prev = None; d = []
    while True:
        ok, fr = cap.read()
        if not ok: break
        g = cv2.resize(cv2.cvtColor(fr, cv2.COLOR_BGR2GRAY), (90, 160)).astype(np.float32)
        if prev is not None: d.append(float(np.abs(g - prev).mean()))
        prev = g
    d = np.array(d); med = float(np.median(d)) or 1e-6
    jumps = [i / fps for i in range(len(d)) if d[i] > max(4 * med, 12)]
    secs = [d[int(s * fps):int((s + 1) * fps)].mean() for s in range(int(len(d) / fps))]
    still = [s for s, v in enumerate(secs) if v < 0.25 * med]
    print(p); print(f"  median {med:.2f}  keskin sakrash {len(jumps)} ta ({len(jumps)/max(1,len(d)/fps):.2f}/s)  qotgan soniyalar {still}")
    print("  sakrashlar:", ", ".join(f"{t:.2f}" for t in jumps[:40]))
for p in sys.argv[1:]: run(p)
