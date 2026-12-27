#!/usr/bin/env python3
"""Tayyor montajni bitta buyruq bilan tekshirish: ovoz balandligi, harakat/silliqlik, yuz joyi va qora kadr.
Foydalanish: python3 tekshir.py video.mp4 [--caption-top 1290]"""
import sys, subprocess, re, argparse, os
ap = argparse.ArgumentParser(); ap.add_argument("video"); ap.add_argument("--caption-top", type=int); a = ap.parse_args()
D = os.path.dirname(os.path.abspath(__file__)); SK = os.path.dirname(os.path.dirname(D))
log = subprocess.run(["ffmpeg", "-i", a.video, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
I = re.findall(r"I:\s+(-?[\d.]+) LUFS", log); P = re.findall(r"Peak:\s+(-?[\d.]+) dBFS", log)
lu = float(I[-1]) if I else None; pk = float(P[-1]) if P else None
print(f"OVOZ: {lu} LUFS (me'yor -14±1) {'OK' if lu and abs(lu+14)<=1 else 'TUZAT'}; peak {pk} dBFS {'OK' if pk is not None and pk<=-1 else 'TUZAT'}")
bl = subprocess.run(["ffmpeg", "-i", a.video, "-vf", "blackdetect=d=0.05:pix_th=0.08", "-an", "-f", "null", "-"], capture_output=True, text=True).stderr
nb = len(re.findall(r"black_start", bl)); print(f"QORA KADR: {nb} ta {'OK' if nb==0 else 'TUZAT (qora chaqnash)'}")
subprocess.run([sys.executable, os.path.join(SK, "silliq-montaj/scripts/silliq.py"), a.video])
subprocess.run([sys.executable, os.path.join(SK, "harakat-reel/scripts/motion.py"), a.video], stdout=None)
r = subprocess.run([sys.executable, os.path.join(D, "yuz.py"), a.video, "--fps", "1"], capture_output=True, text=True).stdout.strip(); print("YUZ:", r)
if a.caption_top:
    m = re.search(r"top >= (\d+)", r)
    if m: print(f"YOZUV JOYI: top {a.caption_top} — {'OK, yuzga tushmaydi' if a.caption_top >= int(m[1]) else 'YUZGA TUSHADI, pastga tushir'}")
