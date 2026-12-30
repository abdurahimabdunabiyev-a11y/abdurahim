# Mebel videosi: yozuvlar chiqishida yengil "tiq-tiq" (Mixkit 2568, 3124 — Mixkit Free License).
# Harflar 1.6 kadrda bittadan chiqadi; har 2-harfga bitta tiq (ko'pi bilan 6 ta), nutqdan ancha past.
# Ishlatish: python3 sfx_mix.py render.mp4 items.json chiqish.mp4
import json, subprocess, sys, os

src, items_p, out = sys.argv[1:4]
audio = sys.argv[4] if len(sys.argv) > 4 else src  # toza nutq manbai (ixtiyoriy)
G = float(os.environ.get("SFX_GAIN", "0"))  # umumiy kuchaytirish, dB
D = os.path.dirname(os.path.abspath(__file__)) + "/sfx/"
items = json.load(open(items_p))
CARD_ITEMS = {2, 3, 4, 5}
TICKS = ["2568", "3124"]
cues = []  # (vaqt, fayl, dB, tezlik)

def run(t0, n, step, db):
    for j in range(n):
        cues.append((t0 + j * step, TICKS[j % 2], db - (j % 3) * 1.5, 1.0 + (j % 3 - 1) * 0.03))

for i, it in enumerate(items):
    if i in CARD_ITEMS:
        continue
    t = it["f0"] / 30
    letters = len(it["text"].replace("\n", ""))
    step = (0.5 if i == 0 else 1.6) * 2 / 30
    run(t, min(6, (letters + 1) // 2), step, -9 + G)
    if it.get("sub"):
        sd = min(letters * 1.6 + 2, 14) / 30
        run(t + sd, 2, 0.07, -13 + G)
# narx kartochkalari: eski narx kirishi, yangi narx chiqishi
for s, nw in [(6.64, 10.14), (12.84, 15.84)]:
    run(s, 3, 0.06, -9 + G)
    run(nw + 0.07, 3, 0.06, -7 + G)

cmd = ["ffmpeg", "-v", "error", "-y", "-i", src, "-i", audio]
for _, name, _, _ in cues:
    cmd += ["-i", D + name + ".mp3"]
fl = []
for k, (t, _, db, sp) in enumerate(cues, start=2):
    ms = max(0, int(t * 1000))
    fl.append(f"[{k}:a]aformat=sample_rates=48000:channel_layouts=stereo,asetrate={int(48000*sp)},aresample=48000,volume={db}dB,adelay={ms}|{ms}[s{k}]")
mix = "[1:a]aresample=48000,aformat=channel_layouts=stereo[v];[v]" + "".join(f"[s{k}]" for k in range(2, len(cues) + 2))
fl.append(mix + f"amix=inputs={len(cues) + 1}:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=7,aresample=48000[a]")
cmd += ["-filter_complex", ";".join(fl), "-map", "0:v", "-map", "[a]",
        *(["-c:v", "copy"] if audio != src else ["-c:v", "libx264", "-preset", "slow", "-crf", "15", "-maxrate", "20M", "-bufsize", "40M",
        "-pix_fmt", "yuv420p", "-color_range", "tv", "-profile:v", "high", "-level", "4.2"]),
        "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", out]
subprocess.run(cmd, check=True)
print(len(cues), "ta tiq")
