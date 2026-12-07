#!/usr/bin/env python3
"""A9695 — Xitoy safari yakuni (Premium Solar). Fon musiqasiz."""
import os, subprocess, json

D = os.path.dirname(os.path.abspath(__file__))
SRC = f"{D}/A9695.mov"
BR = f"{D}/broll"
OUT = f"{D}/m"
W, H, FPS = 1080, 1920, 30
ES = "/root/earshot-venv/bin/earshot"
os.makedirs(OUT, exist_ok=True)

def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        print(r.stderr[-3000:]); raise SystemExit(1)
    return r.stdout

GRADE = "eq=contrast=1.05:saturation=1.05:gamma=0.98,colortemperature=temperature=6200,vignette=PI/6"

# (manba boshi, manba oxiri, zoom) — pauzalar olib tashlangan, keng <-> punch-in
SEGS = [
    (0.00, 0.66, 1.06),
    (0.94, 1.55, 1.14),
    (1.55, 3.32, 1.28),   # Premium Solar
    (3.38, 6.42, 1.06),   # Ya'ni ... (B-roll ustida)
    (6.42, 8.86, 1.30),   # 100% Premium Solar
    (9.60, 11.22, 1.06),  # Sayohatni qo'lga kiritish uchun
    (11.56, 13.30, 1.22), # pastdagi tugma orqali ro'yxatdan o'ting
]
parts = []
for i, (a, b, z) in enumerate(SEGS):
    p = f"{OUT}/seg{i}.mov"
    crop = (f"crop=iw/{z}:ih/{z}:(iw-iw/{z})/2:"
            f"max(0\\,min(ih-ih/{z}\\,ih*0.32-ih/{z}*0.32))")
    run(["ffmpeg", "-v", "error", "-y", "-ss", str(a), "-to", str(b), "-i", SRC,
         "-vf", f"{crop},scale={W}:{H}:flags=lanczos,fps={FPS},{GRADE},format=yuv420p",
         "-c:v", "libx264", "-crf", "15", "-preset", "fast", "-c:a", "pcm_s16le", "-ar", "48000", "-ac", "2", p])
    parts.append(p)
with open(f"{OUT}/list.txt", "w") as f:
    f.writelines(f"file '{p}'\n" for p in parts)
run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{OUT}/list.txt", "-c", "copy", f"{OUT}/speaker.mov"])
TOTAL = sum(b - a for a, b, _ in SEGS)
starts, t = [], 0.0
for a, b, _ in SEGS:
    starts.append(t); t += b - a
print("TOTAL", round(TOTAL, 2), "cuts", [round(x, 2) for x in starts])

# chiqish vaqti = manba vaqti - siljish
def o(src):
    for (a, b, _), st in zip(SEGS, starts):
        if src < a: return round(st, 2)
        if src <= b: return round(st + src - a, 2)
    return round(TOTAL, 2)

# ---------- B-roll (to'liq ekran, 9:16) ----------
BROLLS = [  # fayl, manba boshi, chiqish boshi, chiqish oxiri
    ("mixkit_28000_9x16.mp4", 0.3, o(3.70), o(5.04)),   # aviabilet chiptasi
    ("mixkit_4196_bed.mp4", 0.0, o(5.04), o(5.72)),    # mehmonxona
    ("mixkit_46789_9x16.mp4", 2.0, o(5.72), o(6.42)),   # yeb-ichish
]
inputs, fc, last = ["-i", f"{OUT}/speaker.mov"], "", "0:v"
for k, (fn, ss, t0, t1) in enumerate(BROLLS, start=1):
    inputs += ["-ss", str(ss), "-t", f"{t1 - t0 + 0.1:.2f}", "-i", f"{BR}/{fn}"]
    fc += (f"[{k}:v]fps={FPS},scale={W}:{H},zoompan=z='1.0+0.0015*on':d=1:s={W}x{H}:fps={FPS},{GRADE},"
           f"setpts=PTS-STARTPTS+{t0}/TB[b{k}];"
           f"[{last}][b{k}]overlay=0:0:eof_action=pass:enable='between(t,{t0},{t1})'[v{k}];")
    last = f"v{k}"
run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", fc.rstrip(";"), "-map", f"[{last}]",
     "-c:v", "libx264", "-crf", "15", "-preset", "fast", "-an", f"{OUT}/video_broll.mov"])

# ---------- Subtitr (ASS, 2 qavat: kalit so'z katta, kontekst kichik) ----------
SUN, WHITE = "&H002FB5F6", "&H00EFF1F2"   # ASS BGR: #F6B52F, #F2F1EF
def ts(x):
    h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60
    return f"{h}:{m:02d}:{s:05.2f}"
hdr = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Ctx,General Sans Medium,46,{WHITE},{WHITE},&H00000000,&H64000000,0,0,0,0,100,100,0,0,1,0,3,2,60,60,0,1
Style: Key,Anton,132,{WHITE},{WHITE},&H00000000,&H78000000,0,0,0,0,100,100,1,0,1,0,5,2,60,60,0,1
Style: Big,Anton,300,{SUN},{SUN},&H00000000,&H78000000,0,0,0,0,100,100,2,0,1,0,6,2,60,60,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
POP = r"{\fad(60,0)\fscx88\fscy88\t(0,110,\fscx104\fscy104)\t(110,180,\fscx100\fscy100)}"
YKEY, YCTX = 1300, 1150
# (boshlanish, tugash, kontekst, kalit, kalit rangi)
CAPS = [
    (o(0.00), o(1.55), "albatta, buning", "BARCHASI", WHITE),
    (o(1.55), o(3.32), "hammasi", "PREMIUM SOLAR", SUN),
    (o(3.38), o(3.70), "ya'ni", "", WHITE),
    (o(3.70), o(5.04), "", "AVIABILET", WHITE),
    (o(5.04), o(5.72), "", "MEHMONXONA", WHITE),
    (o(5.72), o(6.42), "", "YEB-ICHISH", WHITE),
    (o(8.20), o(8.86), "Premium Solar tomonidan", "QOPLANADI", WHITE),
    (o(9.60), o(11.22), "sayohatni qo'lga", "KIRITISH UCHUN", WHITE),
    (o(11.56), o(12.16), "pastdagi", "TUGMA ORQALI", SUN),
    (o(12.16), o(13.30), "", "RO'YXATDAN O'TING", SUN),
]
ev = []
for t0, t1, ctx, key, col in CAPS:
    if ctx:
        ev.append(f"Dialogue: 1,{ts(t0)},{ts(t1)},Ctx,,0,0,0,,{{\\pos({W//2},{YCTX if key else YKEY})}}{POP}{ctx}")
    if key:
        fs = "\\fs100" if len(key) > 14 else ""
        ev.append(f"Dialogue: 1,{ts(t0)},{ts(t1)},Key,,0,0,0,,{{\\pos({W//2},{YKEY})\\c{col}{fs}}}{POP}{key}")
# 100% — ulkan raqam
ev.append(f"Dialogue: 2,{ts(o(6.42))},{ts(o(8.20))},Ctx,,0,0,0,,{{\\pos({W//2},{YCTX - 220})}}{POP}hammasi")
ev.append(f"Dialogue: 2,{ts(o(6.42))},{ts(o(8.20))},Big,,0,0,0,,{{\\pos({W//2},{YKEY})}}" +
          r"{\fad(40,0)\fscx70\fscy70\t(0,140,\fscx108\fscy108)\t(140,240,\fscx100\fscy100)}100%")
ev.append(f"Dialogue: 2,{ts(o(7.00))},{ts(o(8.20))},Ctx,,0,0,0,,{{\\pos({W//2},{YKEY + 90})}}{POP}Premium Solar hisobidan")
with open(f"{OUT}/sub.ass", "w") as f:
    f.write(hdr + "\n".join(ev) + "\n")
run(["ffmpeg", "-v", "error", "-y", "-i", f"{OUT}/video_broll.mov",
     "-vf", f"ass={OUT}/sub.ass:fontsdir=/root/.fonts/montaj", "-c:v", "libx264", "-crf", "16", "-preset", "medium",
     f"{OUT}/video_sub.mov"])

# ---------- Ovoz: faqat nutq + juda past SFX (musiqa yo'q) ----------
CUES = [  # id, chiqish vaqti, hizalash, ms, pan, dB
    ("shutter/snap", starts[1], "onset", -11, 0.3, -16),
    ("whoosh_fast/crisp", o(3.70), "peak", 37, -0.4, -15),
    ("ui_pop/soft", o(5.04), "onset", -10, 0.3, -17),
    ("ui_pop/soft", o(5.72), "onset", -10, -0.3, -17),
    ("cut_hit/sub", o(6.42), "onset", 0, 0.0, -12),
    ("shutter/quick", o(9.60), "onset", -11, -0.3, -18),
    ("ui_pop/boop", o(11.56), "onset", 0, 0.2, -17),
]
ins = ["-i", f"{OUT}/speaker.mov"]
fc = (f"[0:a]pan=mono|c0=0.5*c0+0.5*c1,highpass=f=80,"
      f"acompressor=threshold=-20dB:ratio=3:attack=5:release=80,pan=stereo|c0=c0|c1=c0[voice];")
mix = ["[voice]"]
for k, (sid, cue, align, off, pan, db) in enumerate(CUES, start=1):
    wav = f"{OUT}/sfx{k}.wav"
    info = json.loads(run([ES, "sfx", "render", sid, "-o", wav, "--json"]))
    anchor = info.get(f"{align}_s", 0.0)
    start = max(0.0, cue + off / 1000 - anchor)
    ins += ["-i", wav]
    l, r = (1 - max(0, pan)), (1 + min(0, pan))
    fc += (f"[{k}:a]aformat=channel_layouts=stereo,volume={db}dB,pan=stereo|c0={l:.2f}*c0|c1={r:.2f}*c1,"
           f"adelay={int(start*1000)}|{int(start*1000)}[s{k}];")
    mix.append(f"[s{k}]")
fc += (f"{''.join(mix)}amix=inputs={len(mix)}:normalize=0,atrim=0:{TOTAL:.3f},"
       f"loudnorm=I=-14:TP=-1:LRA=4,aresample=48000[aout]")
run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", fc, "-map", "[aout]", "-c:a", "pcm_s16le", f"{OUT}/audio.wav"])

run(["ffmpeg", "-v", "error", "-y", "-i", f"{OUT}/video_sub.mov", "-i", f"{OUT}/audio.wav",
     "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-crf", "18", "-preset", "slow", "-pix_fmt", "yuv420p",
     "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", "-shortest",
     f"{D}/A9695_montaj.mp4"])
print("OK", f"{D}/A9695_montaj.mp4")
