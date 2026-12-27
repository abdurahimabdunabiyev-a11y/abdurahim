#!/usr/bin/env python3
"""Yuzni topish (MediaPipe BlazeFace, lokal model): videoda yuz qayerda turganini o'lchab, yozuv uchun xavfsiz joyni aytadi.
Foydalanish: python3 yuz.py video.mp4 [--fps 2] [--json out.json]
Chiqish: har soniya yuz qutisi (1080x1920 ga keltirilgan), yuzning eng pastki nuqtasi va tavsiya: yozuv top >= shu + 120 px."""
import sys, json, argparse, os, numpy as np, cv2
os.environ.setdefault("GLOG_minloglevel", "3"); os.environ.setdefault("TF_CPP_MIN_LOG_LEVEL", "3")
import mediapipe as mp
ap = argparse.ArgumentParser(); ap.add_argument("video"); ap.add_argument("--fps", type=float, default=2); ap.add_argument("--json")
ap.add_argument("--model", default=os.path.expanduser("~/montaj-models/blaze_face_short_range.tflite"))
a = ap.parse_args()
from mediapipe.tasks.python import vision, BaseOptions
det = vision.FaceDetector.create_from_options(vision.FaceDetectorOptions(base_options=BaseOptions(model_asset_path=a.model), min_detection_confidence=0.5))
cap = cv2.VideoCapture(a.video); fps = cap.get(cv2.CAP_PROP_FPS) or 30; step = max(1, int(round(fps / a.fps))); i = 0; out = []
while True:
    ok, fr = cap.read()
    if not ok: break
    if i % step == 0:
        h, w = fr.shape[:2]; sx, sy = 1080 / w, 1920 / h
        r = det.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(fr, cv2.COLOR_BGR2RGB)))
        if r.detections:
            b = max(r.detections, key=lambda d: d.bounding_box.width).bounding_box
            # BlazeFace qutisi peshonadan iyakkacha; iyak/bo'yin uchun +25% qo'shamiz
            y1 = (b.origin_y + b.height * 1.25) * sy
            out.append(dict(t=round(i / fps, 2), x=round(b.origin_x * sx), y=round(b.origin_y * sy), w=round(b.width * sx), h=round(b.height * sy), bottom=round(y1)))
        else: out.append(dict(t=round(i / fps, 2), none=True))
    i += 1
det.close()
found = [o for o in out if "none" not in o]
if found:
    low = int(np.percentile([o["bottom"] for o in found], 95))
    print(f"{a.video}: {len(found)}/{len(out)} kadrda yuz topildi. Yuzning eng pastki nuqtasi (95%): {low}px. Tavsiya: yozuv top >= {low + 120}px va <= 1620px")
else: print(f"{a.video}: yuz topilmadi")
if a.json: json.dump(out, open(a.json, "w"))
