"""A0163 — ombor (panellar ro'yxati + Xitoy safari + CTA). Valixonov uslubi."""
import json, subprocess, os
SRC = os.path.expanduser("~/xom/A0163.MP4")
D = os.path.dirname(os.path.abspath(__file__)); P = f"{D}/public"
SFX = "/root/.claude/skills/ref-montaj/shablon/sfx_real"
run = lambda c: subprocess.run(c, check=True)

START, END = 1.70, 50.86
PAUSES = [(11.44, 11.76), (14.51, 14.94), (19.54, 19.87), (22.04, 22.35), (24.42, 24.66), (27.73, 27.99),
          (31.50, 31.76), (33.84, 34.10), (39.77, 40.06), (42.38, 42.63), (43.19, 43.48), (45.35, 45.63),
          (47.41, 47.67), (48.43, 48.67)]
SEGS, a = [], START
for s, e in PAUSES:
    SEGS.append((a, s + 0.06)); a = e - 0.06
SEGS.append((a, END))
starts, t = [], 0.0
for s, e in SEGS:
    starts.append(round(t, 3)); t += e - s
TOTAL = round(t, 3)

def o(x):
    for (s, e), st in zip(SEGS, starts):
        if x < s: return round(st, 2)
        if x <= e: return round(st + x - s, 2)
    return TOTAL

# --- spiker videosi va ovoz (bir xil kesish) ---
if not os.path.exists(f"{P}/speaker.mp4"):  # qayta ishlaganda kesish takrorlanmaydi
    parts = []
    for i, (s, e) in enumerate(SEGS):
        p = f"{P}/_s{i}.mp4"
        run(["ffmpeg", "-v", "error", "-y", "-ss", str(s), "-to", str(e), "-i", SRC, "-an",
             "-vf", "crop=1660:2952:250:380,scale=1080:1920:flags=lanczos,fps=30,format=yuv420p", "-c:v", "libx264", "-crf", "14", "-preset", "fast", p])
        parts.append(p)
    open(f"{P}/_l.txt", "w").writelines(f"file '{p}'\n" for p in parts)
    run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{P}/_l.txt", "-c", "copy", f"{P}/speaker.mp4"])
    for p in parts: os.remove(p)
fc = "".join(f"[0:a]atrim={s}:{e},asetpts=PTS-STARTPTS[a{i}];" for i, (s, e) in enumerate(SEGS))
fc += "".join(f"[a{i}]" for i in range(len(SEGS))) + f"concat=n={len(SEGS)}:v=0:a=1[v]"
run(["ffmpeg", "-v", "error", "-y", "-i", SRC, "-filter_complex", fc, "-map", "[v]", "-ar", "48000", f"{P}/voice.wav"])

# --- o'z kadrlarimiz: 4K kadrdan ombor qutilarini yaqinlashtirib olish ---
CUTS_SRC = [  # (manba boshi, oxiri, crop x, crop y, nom)
    (3.30, 4.75, 1560, 1250, "c_left.mp4"),
    (11.78, 12.86, 1440, 1150, "c_right.mp4"),
    (31.80, 33.00, 1440, 1100, "c_left2.mp4"),
]
cutaways = []
for s, e, x, y, name in CUTS_SRC:
    W_, H_ = (600, 1066) if name == "c_left.mp4" else (720, 1280)
    if name == "c_left.mp4":  # odam qo'li kirmasligi uchun toza kadrdan sekin yaqinlashish
        n = int((e - s) * 30) + 2
        run(["ffmpeg", "-v", "error", "-y", "-ss", str(s), "-i", SRC, "-frames:v", "1", f"{P}/_still.png"])
        run(["ffmpeg", "-v", "error", "-y", "-i", f"{P}/_still.png", "-frames:v", str(n),
             "-vf", f"crop={W_}:{H_}:{x}:{y},scale=2160:3840:flags=lanczos,zoompan=z='1+0.0015*on':d={n}:s=1080x1920:fps=30,format=yuv420p",
             "-c:v", "libx264", "-crf", "15", f"{P}/{name}"])
        cutaways.append({"src": name, "trim": 0, "start": o(s), "end": o(e)}); continue
    run(["ffmpeg", "-v", "error", "-y", "-ss", str(s), "-to", str(e), "-i", SRC, "-an",
         "-vf", f"crop={W_}:{H_}:{x}:{y},scale=1080:1920:flags=lanczos,fps=30,format=yuv420p", "-c:v", "libx264", "-crf", "15", f"{P}/{name}"])
    cutaways.append({"src": name, "trim": 0, "start": o(s), "end": o(e)})

# --- subtitr: (manba vaqti, 1-qator, 2-qator) ---
PH = [
    (3.25, "Siz uchun skladimizni", ""),
    (5.17, "to‘ldirdik", "quyosh paneli mahsulotlari bilan"),
    (7.13, "Hozirgi kunda", "quyosh paneli bozorida"),
    (8.99, "LONGi Hi-MO X10", "taqchil bo‘lib turgan bir vaqtda"),
    (11.76, "Bizning skladda", "mavjud"),
    (13.16, None, None), (26.95, "Invertorlarimizdan", ""),
    (29.90, None, None),
    (31.76, "Bularning barchasini", "Premium Solar kompaniyasidan"),
    (34.10, None, None),
    (36.11, "Bundan tashqari", "quyosh paneli mahsulotlarini xarid qilgan"),
    (38.15, None, None),
    (40.06, None, None),
    (43.48, "Batafsil ma’lumot", "olish uchun"),
    (45.63, None, None),
    (47.67, "Menejerlarimiz", "siz bilan aloqaga chiqib"),
    (49.73, "to‘liq ma’lumot", "berishadi"),
]
caps2 = []
for i, (s, l1, l2) in enumerate(PH):
    if l1 is None: continue
    st = o(s); en = o(PH[i + 1][0]) if i + 1 < len(PH) else TOTAL
    w1, w2 = l1.split(), l2.split()
    dur = max(0.4, en - st)
    n = len(w1) + len(w2)
    step = min(0.32, dur * 0.7 / max(n, 1))
    caps2.append({"start": st, "end": round(en, 2),
                  "l1": [{"t": w, "at": round(k * step, 2)} for k, w in enumerate(w1)],
                  "l2": [{"t": w, "at": round((len(w1) + k) * step, 2)} for k, w in enumerate(w2)]})

r = {
    "hook": {"small": "HURMATLI USTANOVKACHILAR", "big": "SKLADIMIZ TO‘LDI", "end": o(3.25)},
    "cards": [
        {"t": "LONGi X10", "w": "640–645 W", "at": o(13.25)},
        {"t": "LONGi X7", "w": "620 W", "at": o(16.80)},
        {"t": "Jinko", "w": "635 W", "at": o(19.90)},
        {"t": "Trina", "w": "620 W", "at": o(22.38)},
        {"t": "Ronma", "w": "625 W", "at": o(24.70)},
    ], "cardsEnd": o(31.76),
    "chips": [
        {"t": "Deye", "at": o(28.02), "c": "#7C6CF2"},
        {"t": "FoxESS", "at": o(28.95), "c": "#EF476F"},
        {"t": "LEADER avtomat · kabel", "at": o(30.10), "c": "#F59E0B"},
    ], "chipsEnd": o(31.76),
    "labelSets": [
        {"end": o(36.11), "items": [{"t": "ULGURJI NARXLARDA", "at": o(34.12), "red": True}]},
        {"end": o(43.48), "items": [{"t": "5 MIJOZ", "at": o(39.30), "red": True},
                                    {"t": "XITOYGA SAYOHAT", "at": o(40.10), "red": False}]},
    ],
    "badge": o(47.67),
}
note = {"start": o(45.63), "end": o(47.67), "l1": "Pastdagi havola orqali", "l2": "ro‘yxatdan o‘ting ↓"}
punch = [[o(39.10), o(39.77)], [o(34.12), o(35.85)]]
cuts = sorted(set([0] + starts[1:]))
json.dump({"total": TOTAL, "cuts": cuts, "cutaways": cutaways, "punch": punch, "note": note, "caps2": caps2, "r": r},
          open(f"{D}/src/data.json", "w"), ensure_ascii=False, indent=1)

# --- ovoz: nutq + kam SFX (haqiqiy Mixkit) ---
cues = [("772", 0.0, 0.13, -14)]
for c in r["cards"]: cues += [("2356", c["at"], 0.035, -15), ("175", c["at"] + 0.6, 0.469, -24)]
for c in r["chips"]: cues.append(("2356", c["at"], 0.035, -14))
for ls in r["labelSets"]:
    for c in ls["items"]: cues.append(("2356", c["at"], 0.035, -14))
cues += [("772", r["labelSets"][1]["items"][0]["at"], 0.13, -19), ("2356", note["start"], 0.035, -15), ("2357", r["badge"], 0.03, -13)]
for c in cutaways: cues.append(("168", c["start"], 0.336, -23))
ins = ["-i", f"{P}/voice.wav"]
fc = ("[0:a]pan=mono|c0=0.5*c0+0.5*c1,highpass=f=80,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120,"
      "loudnorm=I=-16:TP=-2:LRA=7,aresample=48000,pan=stereo|c0=c0|c1=c0[voice];")
mix = ["[voice]"]
for i, (sid, t, on, db) in enumerate(cues, 1):
    st = max(0, t - on); ins += ["-i", f"{SFX}/{sid}.mp3"]
    fc += f"[{i}:a]aresample=48000,lowpass=f=12000,volume={db}dB,adelay={int(st*1000)}|{int(st*1000)}[s{i}];"; mix.append(f"[s{i}]")
fc += f"{''.join(mix)}amix=inputs={len(mix)}:normalize=0,atrim=0:{TOTAL},alimiter=limit=0.89,loudnorm=I=-14:TP=-1:LRA=7,aresample=48000[a]"
run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", fc, "-map", "[a]", "-c:a", "pcm_s16le", f"{P}/audio.wav"])
print("TOTAL", TOTAL, "segs", len(SEGS), "cues", len(cues))
