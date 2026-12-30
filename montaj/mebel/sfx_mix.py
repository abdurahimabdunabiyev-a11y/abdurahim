# Mebel videosiga haqiqiy (Mixkit) tovush effektlarini qo'shadi va ovozni -14 LUFS ga keltiradi.
# Ishlatish: python3 sfx_mix.py render.mp4 items.json chiqish.mp4
import json, subprocess, sys

src, items_p, out = sys.argv[1:4]
SFX = "/home/user/abdurahim/.claude/skills/ref-montaj/shablon/sfx_real/"
items = json.load(open(items_p))
CARD_ITEMS = {2, 3, 4, 5}

cues = [(0.0, "772", -9)]  # hook zarbasi
for i, it in enumerate(items):
    if i == 0 or i in CARD_ITEMS:
        continue
    t = it["f0"] / 30
    if "$" in it["text"]:
        cues.append((t + 0.07, "2356", -10))  # narx chiqishi: pop
    elif "OBUNA" in it["text"]:
        cues.append((t + 0.05, "2357", -11))
    else:
        cues.append((t, "3115", -19))  # yozuv kirishi: yengil swoosh
# narx kartochkalari: kirish, chizish, yangi narx
for s, strike, nw in [(6.64, 9.04, 10.14), (12.84, 15.36, 15.84)]:
    cues += [(s, "3115", -19), (strike, "175", -15), (nw + 0.07, "2356", -9), (nw, "168", -18)]
cues.append((40.14, "2357", -13))  # "+" belgisi

cmd = ["ffmpeg", "-v", "error", "-y", "-i", src]
for _, name, _ in cues:
    cmd += ["-i", SFX + name + ".mp3"]
fl = []
for k, (t, _, db) in enumerate(cues, start=1):
    ms = max(0, int(t * 1000))
    fl.append(f"[{k}:a]aresample=48000,aformat=channel_layouts=stereo,volume={db}dB,adelay={ms}|{ms}[s{k}]")
mix = "[0:a]aresample=48000,aformat=channel_layouts=stereo[v];[v]" + "".join(f"[s{k}]" for k in range(1, len(cues) + 1))
fl.append(mix + f"amix=inputs={len(cues) + 1}:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=7,aresample=48000[a]")
cmd += ["-filter_complex", ";".join(fl), "-map", "0:v", "-map", "[a]",
        "-c:v", "libx264", "-preset", "slow", "-crf", "15", "-maxrate", "20M", "-bufsize", "40M",
        "-pix_fmt", "yuv420p", "-color_range", "tv", "-profile:v", "high", "-level", "4.2",
        "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", out]
subprocess.run(cmd, check=True)
print(len(cues), "ta effekt:", ", ".join(f"{t:.2f}s {n}" for t, n, _ in sorted(cues)))
