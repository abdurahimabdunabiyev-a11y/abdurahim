# IMG_5086 (V5A) va IMG_5091 (V5B): A0163 v4 uslubida. Vaqtlar MANBA soniyasida yoziladi, o = t - A.
import json, subprocess, os, sys
D = os.path.dirname(os.path.abspath(__file__)); P = f"{D}/public"
SFX = "/root/.claude/skills/ref-montaj/shablon/sfx_real"
PX = "/root/v2x/px"
def run(c): subprocess.run(c, check=True)

def make(name, src, A, B, origin, spec):
    o = lambda t: round(t - A, 3)
    TOTAL = round(B - A, 3)
    # Gapiruvchi: 1440x2560, 30 fps
    if not os.path.exists(f"{P}/sp_{name}.mp4"):
        run(["ffmpeg", "-v", "error", "-y", "-ss", str(A), "-to", str(B), "-i", src, "-vf",
             "scale=1440:2560:force_original_aspect_ratio=increase,crop=1440:2560,fps=30", "-an",
             "-c:v", "libx264", "-crf", "16", "-preset", "veryfast", f"{P}/sp_{name}.mp4"])
    broll = []
    for i, (f, fr, s, e) in enumerate(spec["broll"]):
        out = f"br_{name}_{i}.mp4"
        run(["ffmpeg", "-v", "error", "-y", "-ss", str(fr), "-t", str(e - s + 0.1), "-i", f"{PX}/{f}.mp4",
             "-vf", "eq=contrast=1.06:saturation=1.08:brightness=-0.02", "-an", "-c:v", "libx264", "-crf", "17", "-preset", "veryfast", f"{P}/{out}"])
        broll.append({"src": out, "start": o(s), "end": o(e)})
    sp = spec["split"]; clips = []
    for i, (f, fr, s, e) in enumerate(sp["clips"]):
        out = f"sp_{name}_c{i}.mp4"
        run(["ffmpeg", "-v", "error", "-y", "-ss", str(fr), "-t", str(e - s + 0.1), "-i", f"{PX}/{f}.mp4",
             "-vf", "crop=1080:1080:0:420,scale=1080:1080,eq=contrast=1.06:saturation=1.08", "-an", "-c:v", "libx264", "-crf", "17", "-preset", "veryfast", f"{P}/{out}"])
        clips.append({"src": out, "start": o(s) - o(sp["start"]), "end": o(e) - o(sp["start"])})
    items = []
    for it in spec["items"]:
        it = dict(it); it["start"] = o(it["start"]); it["end"] = o(it["end"]); items.append(it)
    chips = [dict(c, start=o(c["start"]), end=o(c["end"])) for c in spec.get("chips", [])]
    nums = [dict(c, start=o(c["start"]), end=o(c["end"])) for c in spec.get("nums", [])]
    shots = [{"k": k, "start": o(s), "end": o(e)} for k, s, e in spec["shots"]]
    bt = spec["button"]
    data = {"total": TOTAL, "speaker": f"sp_{name}.mp4", "audio": f"au_{name}.wav", "origin": origin, "zw": spec.get("zw", 1.15), "zc": spec.get("zc", 1.45),
            "hook": dict(spec["hook"], end=o(spec["hook"]["end"])), "shots": shots, "broll": broll, "items": items, "chips": chips, "nums": nums,
            "split": {"start": o(sp["start"]), "end": o(sp["end"]), "big": sp["big"], "l2": sp["l2"], "l2at": sp["l2at"], "l3": sp["l3"], "l3at": sp["l3at"], "clips": clips},
            "button": {"start": o(bt["start"]), "tap": o(bt["tap"]), "outro": o(bt["outro"]), "top": bt["top"], "big": bt["big"]}}
    json.dump(data, open(f"{D}/src/data_{name}.json", "w"), ensure_ascii=False, indent=1)
    # Ovoz: nutq + yumshoq SFX (fon musiqasi yo'q)
    cues = [("2357", 0.05, 0.03, -30)]
    for b in broll: cues.append(("3115", b["start"], 0.25, -31))
    cues += [("164", data["split"]["start"], 0.45, -28), ("2357", data["split"]["start"] + 0.15, 0.03, -29)]
    for n in nums: cues.append(("3115", n["start"], 0.25, -31))
    for c in chips: cues.append(("2357", c["start"], 0.03, -31))
    cues += [("2357", data["button"]["start"] + 0.1, 0.03, -29), ("175", data["button"]["tap"], 0.05, -31)]
    ins = ["-ss", str(A), "-to", str(B), "-i", src]
    fc = ("[0:a]pan=mono|c0=0.5*c0+0.5*c1,highpass=f=80,afftdn=nf=-30,acompressor=threshold=-20dB:ratio=2.2:attack=10:release=150,"
          f"loudnorm=I=-16:TP=-2:LRA=7,aresample=48000,afade=t=in:d=0.05,afade=t=out:st={TOTAL-0.4}:d=0.4,pan=stereo|c0=c0|c1=c0[voice];")
    mix = ["[voice]"]
    for i, (sid, t, on, db) in enumerate(cues, 1):
        st = max(0, t - on); ins += ["-i", f"{SFX}/{sid}.mp3"]
        fc += f"[{i}:a]aresample=48000,lowpass=f=8500,volume={db}dB,adelay={int(st*1000)}|{int(st*1000)}[s{i}];"; mix.append(f"[s{i}]")
    fc += f"{''.join(mix)}amix=inputs={len(mix)}:normalize=0,atrim=0:{TOTAL},alimiter=limit=0.89,loudnorm=I=-14:TP=-1:LRA=7,aresample=48000[a]"
    run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", fc, "-map", "[a]", "-c:a", "pcm_s16le", f"{P}/au_{name}.wav"])
    print(name, TOTAL)

A_SPEC = {
    "hook": {"red": "HURMATLI", "l1": "USTANOVKACHILAR!", "band": "SKLADGA LONGi Hi-MO 7 KELDI", "end": 2.3},
    "shots": [("W", 0, 2.3), ("C", 2.3, 4.55), ("W", 4.55, 6.08), ("C", 9.85, 13.06), ("W", 15.2, 16.12), ("C", 18.0, 19.58), ("W", 19.58, 24.4)],
    "broll": [("IMG_8686", 18.0, 6.08, 7.52), ("IMG_8687", 6.2, 9.88, 11.68), ("IMG_8684", 36.0, 13.06, 15.2), ("IMG_8686", 12.3, 16.12, 18.0)],
    "split": {"start": 7.54, "end": 9.86, "big": "Hi-MO 7", "l2": "LONGi panellarini", "l2at": 0.25, "l3": "olib keldik", "l3at": 1.6,
              "clips": [("IMG_8684", 24.3, 7.54, 8.75), ("IMG_8684", 5.6, 8.75, 9.86)]},
    "items": [
        {"start": 2.34, "end": 4.52, "top": "hozirgi kunda", "big": "Jinko panellar", "at": 0.35, "sub": "kamligi sababli"},
        {"start": 4.56, "end": 6.04, "top": "bizning", "big": "Premium Solar", "at": 0.2, "sub": "kompaniyasi", "lime": True},
        {"start": 6.08, "end": 7.5, "top": "o‘zimizning", "big": "skladimizga", "at": 0.5},
        {"start": 9.88, "end": 11.68, "top": "LONGi", "big": "Hi-MO 7", "at": 0.35, "sub": "panellarimiz", "lime": True},
        {"start": 13.06, "end": 15.2, "top": "sifatlari ham", "big": "yaxshi", "at": 1.4, "lime": True},
        {"start": 15.24, "end": 16.1, "top": "narxlari ham", "big": "arzon", "at": 0.45},
        {"start": 16.12, "end": 18.02, "top": "agar sizga ham", "big": "katta miqdorda", "at": 0.9, "lime": True},
        {"start": 18.06, "end": 19.55, "top": "quyosh panellari", "big": "kerak bo‘lsa", "at": 0.6},
    ],
    "nums": [{"start": 11.72, "end": 13.04, "n": "620", "l1": "vattli", "l2": "bo‘ladi"}],
    "button": {"start": 19.58, "tap": 20.9, "outro": 21.66, "top": "pastdagi havola orqali", "big": "raqam qoldiring"},
}
B_SPEC = {
    "hook": {"red": "JINKO", "l1": "TOPILMAYAPTIMI?", "band": "LONGi Hi-MO 7 SKLADDA BOR", "end": 3.68},
    "shots": [("W", 1.9, 3.7), ("C", 3.7, 5.88), ("W", 5.88, 7.58), ("W", 12.25, 14.15), ("C", 14.15, 15.45), ("W", 15.45, 17.55), ("C", 22.2, 23.74), ("W", 26.1, 31.0)],
    "broll": [("IMG_8686", 18.0, 7.58, 8.8), ("IMG_8687", 6.2, 17.56, 20.48), ("IMG_8684", 36.0, 20.5, 22.22), ("IMG_8686", 12.3, 23.76, 26.1)],
    "split": {"start": 8.82, "end": 12.26, "big": "Hi-MO 7", "l2": "LONGi · 620 W", "l2at": 0.5, "l3": "panellarimizni keltirib qo‘ydik", "l3at": 2.0,
              "clips": [("IMG_8684", 24.3, 8.82, 10.5), ("IMG_8687", 6.4, 10.5, 12.26)]},
    "items": [
        {"start": 3.7, "end": 5.86, "top": "bozorda Jinko panellarini", "big": "topish qiyin", "at": 0.6, "sub": "bo‘lgani sababli"},
        {"start": 5.9, "end": 7.54, "top": "bizning", "big": "Premium Solar", "at": 0.25, "sub": "kompaniyasi", "lime": True},
        {"start": 7.58, "end": 8.78, "top": "o‘zimizning", "big": "omborimizga", "at": 0.5},
        {"start": 16.42, "end": 17.52, "top": "hammasiga", "big": "mos keladigan", "at": 0.3},
        {"start": 17.56, "end": 20.46, "top": "ishlash darajasi", "big": "Jinko bilan", "at": 0.95, "sub": "bir xil", "lime": True},
        {"start": 20.5, "end": 22.22, "top": "LONGi", "big": "Hi-MO 7", "at": 0.3, "sub": "panellari", "lime": True},
        {"start": 23.76, "end": 26.08, "top": "sizga qancha", "big": "miqdorda", "at": 0.68, "sub": "kerak bo‘lsa"},
    ],
    "chips": [
        {"start": 12.28, "end": 16.4, "text": "Katta obyektingiz bormi?", "row": 0},
        {"start": 14.2, "end": 16.4, "text": "Davlat obyektingiz bormi?", "row": 1},
        {"start": 15.5, "end": 16.4, "text": "Xonadonlar bormi?", "row": 2},
        {"start": 22.26, "end": 23.72, "text": "Premium Solar omborida mavjud", "row": 0},
    ],
    "button": {"start": 26.12, "tap": 27.4, "outro": 28.46, "top": "pastdagi havola orqali", "big": "raqam qoldiring"},
}
if "A" in sys.argv[1:]: make("v5a", "/root/v2x/IMG_5086.MOV", 0.0, 24.4, "50% 24%", A_SPEC)
if "B" in sys.argv[1:]: make("v5b", "/root/v2x/IMG_5091.MOV", 1.9, 31.0, "50% 27%", B_SPEC)
