"""A0163 v2 — Alimov uslubi, 2-tahrir: to'liq subtitr (yangi shrift), odam/B-roll navbatma-navbat,
yaqin/uzoq kadr, Xitoy urg'usi (samolyot + Shanxay), pastdagi tugma belgisi."""
import json, subprocess, os, re
SRC = os.path.expanduser("~/xom/A0163.MP4")
D = os.path.dirname(os.path.abspath(__file__)); P = f"{D}/public"
X = os.path.join(os.path.dirname(D), "xitoy-reel/public")
SFX = "/root/.claude/skills/ref-montaj/shablon/sfx_real"
run = lambda c: subprocess.run(c, check=True)
A, B = 1.70, 51.40
TOTAL = round(B - A, 2)
o = lambda x: round(x - A, 2)

# Spiker: 4K dan o'z o'lchamida (1400x2488) — yaqin kadrda ham tiniq qoladi
if not os.path.exists(f"{P}/speaker_hi.mp4"):
    run(["ffmpeg", "-v", "error", "-y", "-ss", str(A), "-to", str(B), "-i", SRC, "-an",
         "-vf", "crop=1400:2488:380:650,fps=30,format=yuv420p", "-c:v", "libx264", "-crf", "14", "-preset", "medium", f"{P}/speaker_hi.mp4"])

# Kadrlar ketma-ketligi (manba vaqtlari). W = uzoq, C = yaqin. B-roll orasida odam kamida ~2 s ko'rinadi.
SHOTS = [("W", 1.70, 5.15), ("B", 5.15, 8.60), ("C", 8.60, 11.70), ("B", 11.70, 13.25), ("W", 13.25, 16.75),
         ("B", 16.75, 19.85), ("C", 19.85, 22.35), ("B", 22.35, 24.65), ("W", 24.65, 26.95), ("B", 26.95, 29.85),
         ("C", 29.85, 31.76), ("B", 31.76, 34.05), ("W", 34.05, 36.11), ("B", 36.11, 38.10), ("W", 38.10, 40.06),
         ("B", 40.06, 43.45), ("C", 43.45, 45.55), ("W", 45.55, B)]
shots = [{"k": k, "start": o(s), "end": o(e)} for k, s, e in SHOTS if k != "B"]

# B-roll: (manba fayl, kadr boshidan kesish, boshlanish, tugash, keyingisiga ulanadimi, ixtiyoriy vf)
BR = [("A0168", 1.2, 5.15, 7.05, True), ("A0169", 1.5, 6.90, 8.60, False), ("A0170", 1.0, 11.70, 13.25, False),
      ("A0164", 1.0, 16.75, 19.85, False), ("A0171", 1.2, 22.35, 24.65, False), ("A0166", 0.3, 26.95, 29.85, False),
      ("A0167", 0.8, 31.76, 34.05, False), ("A0165", 1.0, 36.11, 38.10, False)]
broll = []
for f, tr, s, e, linked in BR:
    name = f"bb_{f}.mp4"
    if not os.path.exists(f"{P}/{name}"):
        run(["ffmpeg", "-v", "error", "-y", "-ss", str(tr), "-t", f"{e - s + 0.5:.2f}", "-i", os.path.expanduser(f"~/xom/broll/{f}.MP4"), "-an",
             "-vf", "scale=1080:1920:flags=lanczos,fps=30,format=yuv420p", "-c:v", "libx264", "-crf", "14", "-preset", "fast", f"{P}/{name}"])
    broll.append({"src": name, "start": o(s), "end": o(e), "out": not linked})
# Xitoy: samolyot ko'tariladi → kechki Shanxay (sekin panorama)
CN = [("plane", "mixkit_28000.mp4", 1.6, 40.06, 41.75, "crop=ih*9/16:ih:iw*0.47-ih*9/32:0"),
      ("shanghai", "mixkit_31089.mp4", 0.5, 41.60, 43.45, "crop=ih*9/16:ih:'(iw*0.30-ih*9/32)+t*iw*0.05':0")]
for nm, f, tr, s, e, crop in CN:
    name = f"cn_{nm}.mp4"
    if not os.path.exists(f"{P}/{name}"):
        run(["ffmpeg", "-v", "error", "-y", "-ss", str(tr), "-t", f"{e - s + 0.5:.2f}", "-i", f"{X}/{f}", "-an",
             "-vf", f"{crop},scale=1080:1920:flags=lanczos,fps=30,format=yuv420p", "-c:v", "libx264", "-crf", "14", "-preset", "fast", f"{P}/{name}"])
    broll.append({"src": name, "start": o(s), "end": o(e), "out": nm != "plane"})

# To'liq subtitr: ibora → 1–3 so'zli bo'laklar, har so'zga vaqt (harf soniga qarab taqsimlanadi)
GOLD = {"to‘ldirdik", "taqchil", "Premium", "Solar", "5", "Xitoyga", "ro‘yxatdan", "o‘ting", "ulgurji"}
PH = [(3.25, 5.10, "Siz uchun skladimizni"),
      (5.17, 7.05, "quyosh paneli mahsulotlari bilan to‘ldirdik"),
      (7.13, 8.95, "Hozirgi kunda quyosh paneli bozorida"),
      (8.99, 9.86, "LONGi Hi-MO X10 paneli"),
      (26.95, 27.95, "Invertorlarimizdan"),
      (27.99, 29.85, "Deye hamda FoxESS invertorlari"),
      (29.90, 31.72, "LEADER avtomat, kabellarimiz bor"),
      (31.76, 34.05, "Bularning barchasini Premium Solar kompaniyasidan"),
      (36.11, 38.10, "Bundan tashqari quyosh paneli mahsulotlarini"),
      (38.15, 40.02, "xarid qilgan mijozlarimizdan 5 nafarini"),
      (43.48, 45.58, "Bular haqida batafsil ma’lumot olish uchun"),
      (45.63, 47.62, "pastdagi havola orqali ro‘yxatdan o‘ting"),
      (47.67, 49.70, "Menejerlarimiz siz bilan aloqaga chiqib"),
      (49.73, 50.95, "to‘liq ma’lumot berishadi")]
caps = []
for s, e, text in PH:
    ws = text.split()
    lens = [len(w) + 2 for w in ws]; tot = sum(lens); span = (e - s) * 0.92
    t = s; times = []
    for L in lens: times.append(t); t += span * L / tot
    chunks, cur = [], []
    for w, tm in zip(ws, times):
        if cur and (len(cur) == 3 or len(" ".join(x[0] for x in cur + [(w, 0)])) > 19): chunks.append(cur); cur = []
        cur.append((w, tm))
    chunks.append(cur)
    for i, ch in enumerate(chunks):
        cs = ch[0][1]; ce = chunks[i + 1][0][1] if i + 1 < len(chunks) else e
        caps.append({"start": o(cs), "end": o(ce), "w": [{"t": w, "at": round(tm - cs, 2), "g": re.sub(r"[,.!:]", "", w) in GOLD} for w, tm in ch]})

keys = [
    {"start": o(9.90), "end": o(11.70), "t": "TAQCHIL", "sub": "bo‘lib turgan bir vaqtda", "strike": round(11.10 - 9.90, 2)},
    {"start": o(11.76), "end": o(13.20), "t": "SKLADDA MAVJUD", "sub": "bizning"},
    {"start": o(13.30), "end": o(16.72), "t": "LONGi HI-MO X10", "sub": "640–645 W"},
    {"start": o(16.80), "end": o(19.82), "t": "LONGi HI-MO X7", "sub": "620 W"},
    {"start": o(19.90), "end": o(22.30), "t": "JINKO SOLAR", "sub": "635 W"},
    {"start": o(22.38), "end": o(24.62), "t": "TRINA SOLAR", "sub": "620 W"},
    {"start": o(24.70), "end": o(26.90), "t": "RONMA SOLAR", "sub": "625 W"},
    {"start": o(34.10), "end": o(36.08), "t": "ULGURJI NARXLARDA", "sub": "xarid qilishingiz mumkin"},
]
behind = [{"start": o(13.30), "end": o(16.75), "t": "645W", "cut": "cut_1.webm"},
          {"start": o(39.25), "end": o(40.06), "t": "5", "cut": "cut_2.webm"}]
china = {"start": o(40.06), "end": o(43.45), "l2at": round(40.62 - 40.06, 2), "l3at": round(41.46 - 40.06, 2), "l4at": round(42.30 - 40.06, 2)}
hook = {"l1": "SKLADIMIZ TO‘LDI!", "l2": "Hurmatli ustanovkachilar", "up": 1.6, "end": o(5.12)}
button = {"start": o(45.63), "tap": o(46.62), "end": o(47.62)}
outro = {"start": o(47.67)}
json.dump({"total": TOTAL, "shots": shots, "broll": broll, "hook": hook, "caps": caps, "keys": keys, "behind": behind,
           "china": china, "button": button, "outro": outro},
          open(f"{D}/src/data_b.json", "w"), ensure_ascii=False, indent=1)

# Ovoz: nutq + juda kam, yumshoq SFX
cues = [("2357", 0.05, 0.03, -30)]
prev = -9
for b in broll:
    if b["src"].startswith("cn_"): continue
    cues.append(("175", b["start"], 0.3, -34) if b["start"] < prev else ("3115", b["start"], 0.25, -30)); prev = b["end"]
cues += [("164", keys[0]["start"] + keys[0]["strike"], 0.2, -32), ("2357", keys[7]["start"], 0.03, -32),
         ("3115", behind[0]["start"], 0.25, -31),
         ("164", china["start"], 0.45, -27), ("2357", china["start"] + 0.15, 0.03, -27),   # Xitoy: yumshoq whoosh + jiring
         ("175", o(41.60), 0.3, -32),
         ("2357", button["start"] + 0.1, 0.03, -29), ("175", button["tap"], 0.05, -31)]
ins = ["-ss", str(A), "-to", str(B), "-i", SRC]
fc = ("[0:a]pan=mono|c0=0.5*c0+0.5*c1,highpass=f=80,acompressor=threshold=-20dB:ratio=2.2:attack=10:release=150,"
      f"loudnorm=I=-16:TP=-2:LRA=7,aresample=48000,afade=t=out:st={TOTAL-0.5}:d=0.5,pan=stereo|c0=c0|c1=c0[voice];")
mix = ["[voice]"]
for i, (sid, t, on, db) in enumerate(cues, 1):
    st = max(0, t - on); ins += ["-i", f"{SFX}/{sid}.mp3"]
    fc += f"[{i}:a]aresample=48000,lowpass=f=8500,volume={db}dB,adelay={int(st*1000)}|{int(st*1000)}[s{i}];"; mix.append(f"[s{i}]")
fc += f"{''.join(mix)}amix=inputs={len(mix)}:normalize=0,atrim=0:{TOTAL},alimiter=limit=0.89,loudnorm=I=-14:TP=-1:LRA=7,aresample=48000[a]"
run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", fc, "-map", "[a]", "-c:a", "pcm_s16le", f"{P}/audio_b.wav"])
print("TOTAL", TOTAL, "caps", len(caps), "cues", len(cues))
