"""A0163 premium versiya: kesishsiz, silliq kamera, pastki grafika, yumshoq SFX."""
import json, subprocess, os
SRC = os.path.expanduser("~/xom/A0163.MP4")
D = os.path.dirname(os.path.abspath(__file__)); P = f"{D}/public"
SFX = "/root/.claude/skills/ref-montaj/shablon/sfx_real"
run = lambda c: subprocess.run(c, check=True)
A, B = 1.70, 51.40                     # boshidagi xato gap kesiladi, qolgani to'liq — jump cut yo'q
TOTAL = round(B - A, 2)
o = lambda x: round(x - A, 2)

if not os.path.exists(f"{P}/speaker_p.mp4"):
    run(["ffmpeg", "-v", "error", "-y", "-ss", str(A), "-to", str(B), "-i", SRC, "-an",
         "-vf", "crop=1660:2952:250:380,scale=1080:1920:flags=lanczos,fps=30,format=yuv420p",
         "-c:v", "libx264", "-crf", "12", "-preset", "slow", f"{P}/speaker_p.mp4"])

# B-roll (professional kadrlar) — broll.json: [{src, start(manba), end(manba), trim, from, to, ox}]
broll = []
bj = f"{D}/broll.json"
if os.path.exists(bj):
    for b in json.load(open(bj)):
        broll.append({**b, "start": o(b["start"]), "end": o(b["end"])})

def cap(s, e, l1, l2=""):
    w1, w2 = l1.split(), l2.split()
    dur = o(e) - o(s); n = len(w1) + len(w2)
    step = min(0.16, dur * 0.45 / max(n, 1))
    return {"start": o(s), "end": o(e),
            "l1": [{"t": w, "at": round(k * step, 2)} for k, w in enumerate(w1)],
            "l2": [{"t": w, "at": round(0.12 + (len(w1) + k) * step, 2)} for k, w in enumerate(w2)]}

caps = [
    cap(5.17, 7.05, "quyosh paneli mahsulotlari", "bilan to‘ldirdik"),
    cap(7.13, 8.92, "Hozirgi kunda", "quyosh paneli bozorida"),
    cap(8.99, 11.70, "LONGi Hi-MO X10", "taqchil bo‘lib turgan bir vaqtda"),
    cap(11.76, 13.10, "Bizning skladda", "mavjud"),
    cap(31.76, 34.02, "Bularning barchasini", "Premium Solar kompaniyasidan"),
    cap(36.11, 39.20, "Bundan tashqari", "quyosh paneli mahsulotlarini xarid qilgan"),
    cap(43.48, 45.55, "Batafsil ma’lumot", "olish uchun"),
]
lists = [
    {"title": "SKLADDA MAVJUD", "start": o(13.16), "end": o(26.90), "items": [
        {"t": "LONGi Hi-MO X10", "sub": "640–645 W", "at": o(13.30)},
        {"t": "LONGi Hi-MO X7", "sub": "620 W", "at": o(16.80)},
        {"t": "Jinko Solar", "sub": "635 W", "at": o(19.90)},
        {"t": "Trina Solar", "sub": "620 W", "at": o(22.38)},
        {"t": "Ronma Solar", "sub": "625 W", "at": o(24.70)}]},
    {"title": "INVERTORLAR VA JIHOZLAR", "start": o(26.95), "end": o(31.70), "items": [
        {"t": "Deye", "at": o(28.02)}, {"t": "FoxESS", "at": o(28.95)}, {"t": "LEADER avtomat · kabel", "at": o(30.10)}]},
]
tags = [
    {"start": o(34.10), "end": o(36.05), "items": [{"t": "ULGURJI NARXLARDA", "at": o(34.15)}]},
    {"start": o(39.25), "end": o(43.40), "items": [{"t": "5 MIJOZ", "at": o(39.30)}, {"t": "Xitoyga sayohat — biz bilan", "at": o(40.10)}]},
]
hook = {"small": "HURMATLI USTANOVKACHILAR", "big": "Skladimiz to‘ldi", "start": 0, "end": o(5.12)}
cta = {"start": o(45.63), "l1": "Pastdagi havola orqali", "l2": "ro‘yxatdan o‘ting — menejer bog‘lanadi"}

# Kamera: faqat silliq yaqinlashish/uzoqlashish (easeInOutSine), urg'u gaplarida
zoom = [[0, 1.0], [3.2, 1.05], [o(9.8), 1.05], [o(11.2), 1.12], [o(12.6), 1.04], [o(24.0), 1.08], [o(26.6), 1.03],
        [o(33.9), 1.03], [o(35.3), 1.11], [o(36.6), 1.04], [o(38.9), 1.05], [o(40.4), 1.15], [o(42.6), 1.05],
        [o(45.4), 1.0], [TOTAL, 1.03]]

json.dump({"total": TOTAL, "zoom": zoom, "broll": broll, "caps": caps, "hook": hook, "lists": lists, "tags": tags, "cta": cta},
          open(f"{D}/src/data_p.json", "w"), ensure_ascii=False, indent=1)

# Ovoz: nutq + juda kam, past, yumshoq SFX
# eng yumshoqlari: 3115 (havo swoosh) — B-roll ketma-ketligi boshida, 175 (qisqa sweep) — kadrlar orasida,
# 2357 (yumshoq bubble) — urg'u yorlig'i va CTA. Hammasi nutqdan ancha past.
cues = [("2357", tags[0]["start"], 0.03, -30), ("2357", tags[1]["start"], 0.03, -30), ("2357", cta["start"], 0.03, -28)]
prev_end = -9
for b in broll:
    cues.append(("175", b["start"], 0.3, -33) if b["start"] < prev_end else ("3115", b["start"], 0.25, -29))
    prev_end = b["end"]
ins = ["-ss", str(A), "-to", str(B), "-i", SRC]
fc = ("[0:a]pan=mono|c0=0.5*c0+0.5*c1,highpass=f=80,acompressor=threshold=-20dB:ratio=2.2:attack=10:release=150,"
      f"loudnorm=I=-16:TP=-2:LRA=7,aresample=48000,afade=t=out:st={TOTAL-0.5}:d=0.5,pan=stereo|c0=c0|c1=c0[voice];")
mix = ["[voice]"]
for i, (sid, t, on, db) in enumerate(cues, 1):
    st = max(0, t - on); ins += ["-i", f"{SFX}/{sid}.mp3"]
    fc += f"[{i}:a]aresample=48000,lowpass=f=9000,volume={db}dB,adelay={int(st*1000)}|{int(st*1000)}[s{i}];"; mix.append(f"[s{i}]")
fc += f"{''.join(mix)}amix=inputs={len(mix)}:normalize=0,atrim=0:{TOTAL},alimiter=limit=0.89,loudnorm=I=-14:TP=-1:LRA=7,aresample=48000[a]"
run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", fc, "-map", "[a]", "-c:a", "pcm_s16le", f"{P}/audio_p.wav"])
print("TOTAL", TOTAL, "broll", len(broll), "cues", len(cues))
