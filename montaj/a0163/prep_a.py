"""A0163 — Alimov referensi uslubi (DgvDHshNrSY)."""
import json, subprocess, os
SRC = os.path.expanduser("~/xom/A0163.MP4")
D = os.path.dirname(os.path.abspath(__file__)); P = f"{D}/public"
SFX = "/root/.claude/skills/ref-montaj/shablon/sfx_real"
run = lambda c: subprocess.run(c, check=True)
A, B = 1.70, 51.40
TOTAL = round(B - A, 2)
o = lambda x: round(x - A, 2)

# spiker: belgacha (waist-up) yaqinroq kadr, 4K dan
if not os.path.exists(f"{P}/speaker_a.mp4"):
    run(["ffmpeg", "-v", "error", "-y", "-ss", str(A), "-to", str(B), "-i", SRC, "-an",
         "-vf", "crop=1400:2489:380:650,scale=1080:1920:flags=lanczos,fps=30,format=yuv420p",
         "-c:v", "libx264", "-crf", "13", "-preset", "medium", f"{P}/speaker_a.mp4"])

# B-roll (Ibrohimning kadrlari): (fayl, kadr boshidan kesish, manba boshi, oxiri, keyingisiga ulanadimi)
BR = [("A0168", 1.2, 3.30, 6.10, True), ("A0169", 1.5, 5.80, 8.95, False), ("A0170", 1.0, 9.00, 10.95, False),
      ("A0164", 1.0, 16.80, 19.80, False), ("A0171", 1.2, 22.38, 24.65, False), ("A0167", 0.8, 31.80, 34.05, False),
      ("A0165", 1.0, 36.15, 39.20, False)]
broll = []
for f, tr, s, e, linked in BR:
    name = f"ba_{f}.mp4"
    if not os.path.exists(f"{P}/{name}"):
        run(["ffmpeg", "-v", "error", "-y", "-ss", str(tr), "-t", f"{e - s + 0.3:.2f}", "-i", os.path.expanduser(f"~/xom/broll/{f}.MP4"), "-an",
             "-vf", "scale=1080:1920:flags=lanczos,fps=30,format=yuv420p", "-c:v", "libx264", "-crf", "14", "-preset", "fast", f"{P}/{name}"])
    broll.append({"src": name, "start": o(s), "end": o(e), "out": not linked})

def cap(s, e, top, big, bottom="", gold=False, ats=None):
    ws = big.split()
    ats = ats or [round(0.08 + k * 0.13, 2) for k in range(len(ws))]
    return {"start": o(s), "end": o(e), "top": top, "bottom": bottom, "gold": gold,
            "big": [{"t": w, "at": a} for w, a in zip(ws, ats)]}

caps = [
    cap(5.17, 7.05, "quyosh paneli mahsulotlari bilan", "to‘ldirdik"),
    cap(7.13, 8.95, "hozirgi kunda", "quyosh paneli bozorida"),
    cap(8.99, 9.88, "bozorda", "LONGi Hi-MO X10"),
    cap(26.95, 29.85, "invertorlarimizdan", "Deye · FoxESS", ats=[round(28.02 - 26.95, 2), round(28.5 - 26.95, 2), round(28.95 - 26.95, 2)]),
    cap(29.90, 31.72, "LEADER", "avtomat va kabellar", "bizda bor"),
    cap(31.76, 34.05, "bularning barchasini", "Premium Solar’dan"),
    cap(36.11, 39.22, "bundan tashqari", "xarid qilgan mijozlardan", "quyosh paneli mahsulotlarini"),
    cap(39.25, 40.02, "mijozlarimizdan", "5 nafarini"),
    cap(40.06, 43.42, "o‘zimiz bilan", "Xitoyga sayohat", "olib ketamiz", gold=True),
    cap(43.48, 45.58, "batafsil ma’lumot", "olish uchun"),
]
keys = [
    {"start": o(9.90), "end": o(12.10), "t": "TAQCHIL", "sub": "bo‘lib turgan bir vaqtda", "strike": round(11.76 - 9.90, 2)},
    {"start": o(12.10), "end": o(13.20), "t": "SKLADDA MAVJUD", "sub": "bizning"},
    {"start": o(13.30), "end": o(16.75), "t": "LONGi HI-MO X10", "sub": "640–645 W"},
    {"start": o(16.80), "end": o(19.85), "t": "LONGi HI-MO X7", "sub": "620 W"},
    {"start": o(19.90), "end": o(22.33), "t": "JINKO SOLAR", "sub": "635 W"},
    {"start": o(22.38), "end": o(24.65), "t": "TRINA SOLAR", "sub": "620 W"},
    {"start": o(24.70), "end": o(26.90), "t": "RONMA SOLAR", "sub": "625 W"},
    {"start": o(34.10), "end": o(36.08), "t": "ULGURJI NARXLARDA", "sub": "xarid qilishingiz mumkin"},
]
behind = [{"start": o(13.30), "end": o(16.75), "t": "645W", "cut": "cut_1.webm"},
          {"start": o(39.25), "end": o(43.42), "t": "5", "cut": "cut_2.webm"}]
# odamni ajratish (faqat shu oraliqlar uchun)
for b in behind:
    if os.path.exists(f"{P}/{b['cut']}"): continue
    seg = f"{P}/_seg.mp4"
    run(["ffmpeg", "-v", "error", "-y", "-ss", str(b["start"]), "-to", str(b["end"]), "-i", f"{P}/speaker_a.mp4", "-c:v", "libx264", "-crf", "12", seg])
    run([os.path.expanduser("~/montaj-venv/bin/python"), f"{D}/mask.py", seg, f"{P}/{b['cut']}"])

hook = {"l1": "SKLADIMIZ TO‘LDI!", "l2": "HURMATLI USTANOVKACHILAR", "up": 1.6, "end": o(5.12)}
cta = {"start": o(45.63)}
zoom = [[0, 1.0], [3.2, 1.04], [o(9.8), 1.04], [o(11.4), 1.10], [o(13.1), 1.03], [o(16.7), 1.07], [o(26.6), 1.03],
        [o(34.0), 1.03], [o(35.4), 1.10], [o(36.6), 1.03], [o(39.1), 1.03], [o(40.6), 1.12], [o(42.8), 1.04],
        [o(45.4), 1.0], [TOTAL, 1.03]]
json.dump({"total": TOTAL, "zoom": zoom, "broll": broll, "hook": hook, "caps": caps, "keys": keys, "behind": behind, "cta": cta},
          open(f"{D}/src/data_a.json", "w"), ensure_ascii=False, indent=1)

# Ovoz: nutq + kam, yumshoq SFX
cues = [("2357", 0.05, 0.03, -29), ("2357", cta["start"] + 0.2, 0.03, -27)]
prev = -9
for b in broll:
    cues.append(("175", b["start"], 0.3, -33) if b["start"] < prev else ("3115", b["start"], 0.25, -29)); prev = b["end"]
for k in keys[:1] + keys[7:]: cues.append(("2357", k["start"], 0.03, -31))
cues.append(("164", keys[0]["start"] + keys[0]["strike"], 0.2, -31))
for b in behind: cues.append(("3115", b["start"], 0.25, -30))
ins = ["-ss", str(A), "-to", str(B), "-i", SRC]
fc = ("[0:a]pan=mono|c0=0.5*c0+0.5*c1,highpass=f=80,acompressor=threshold=-20dB:ratio=2.2:attack=10:release=150,"
      f"loudnorm=I=-16:TP=-2:LRA=7,aresample=48000,afade=t=out:st={TOTAL-0.5}:d=0.5,pan=stereo|c0=c0|c1=c0[voice];")
mix = ["[voice]"]
for i, (sid, t, on, db) in enumerate(cues, 1):
    st = max(0, t - on); ins += ["-i", f"{SFX}/{sid}.mp3"]
    fc += f"[{i}:a]aresample=48000,lowpass=f=9000,volume={db}dB,adelay={int(st*1000)}|{int(st*1000)}[s{i}];"; mix.append(f"[s{i}]")
fc += f"{''.join(mix)}amix=inputs={len(mix)}:normalize=0,atrim=0:{TOTAL},alimiter=limit=0.89,loudnorm=I=-14:TP=-1:LRA=7,aresample=48000[a]"
run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", fc, "-map", "[a]", "-c:a", "pcm_s16le", f"{P}/audio_a.wav"])
print("TOTAL", TOTAL, "cues", len(cues))
