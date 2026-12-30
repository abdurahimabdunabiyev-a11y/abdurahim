# Mebel videosi: foydalanuvchi isxodnik kanalga tashlagan SFX bilan miks.
# Yozuv chiqishi: "text uchun" to'plami (94/95/97/98, navbatma-navbat), yangi narx: Cash (153),
# narx chizilishi: Standard Whip (76), boshi: Whoosh (78). Har tovush o'z boshlanishi (onset) bo'yicha joylanadi.
# Ishlatish: python3 sfx_mix2.py video.mp4 items.json chiqish.mp4 toza_nutq.mp4
import json, subprocess, sys, os
src, items_p, out, audio = sys.argv[1:5]
D = os.path.dirname(os.path.abspath(__file__)) + "/sfx_user/"
G = float(os.environ.get("SFX_GAIN", "0"))
items = json.load(open(items_p))
CARD_ITEMS = {2, 3, 4, 5}
TXT = [("94.m4a", 248, -5), ("97.m4a", 307, 0), ("98.m4a", 228, 0), ("95.m4a", 452, -3)]  # fayl, onset ms, dB
cues = []  # (vaqt s, fayl, onset ms, dB)
k = 0
def txt(t):
    global k
    f, on, db = TXT[k % len(TXT)]; k += 1
    cues.append((t, f, on, db))
cues.append((0.0, "78.mp3", 300, -6))  # hook
for i, it in enumerate(items):
    if i in CARD_ITEMS:
        continue
    txt(it["f0"] / 30)
for s, strike, nw in [(6.64, 9.04, 10.14), (12.84, 15.36, 15.84)]:
    txt(s)
    cues.append((strike + 0.08, "76.mp3", 523, -6))
    cues.append((nw + 0.05, "153.mp3", 60, -5))
cmd = ["ffmpeg", "-v", "error", "-y", "-i", src, "-i", audio]
for _, f, _, _ in cues:
    cmd += ["-i", D + f]
fl = []
for n, (t, f, on, db) in enumerate(cues, start=2):
    ms = max(0, int(t * 1000 - on))
    trim = f"atrim=start={max(0, on - int(t * 1000)) / 1000}," if t * 1000 < on else ""
    fl.append(f"[{n}:a]{trim}aformat=sample_rates=48000:channel_layouts=stereo,volume={db + G}dB,adelay={ms}|{ms}[s{n}]")
fl.append("[1:a]aresample=48000,aformat=channel_layouts=stereo[v];[v]" + "".join(f"[s{n}]" for n in range(2, len(cues) + 2))
          + f"amix=inputs={len(cues) + 1}:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=7,aresample=48000[a]")
cmd += ["-filter_complex", ";".join(fl), "-map", "0:v", "-map", "[a]", "-c:v", "copy",
        "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", out]
subprocess.run(cmd, check=True)
print(len(cues), "ta effekt:", ", ".join(f"{t:.2f}s {f}" for t, f, _, _ in sorted(cues)))
