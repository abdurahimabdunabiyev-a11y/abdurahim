#!/usr/bin/env python3
"""Post rasmiga Premium Solar logotipini (haqiqiy logodan) qo'yadi.
python3 brend.py manba.jpg chiqish.jpg [fokus_y 0..1]
Rasm 1280x720 ga kesiladi, chap yuqoriga to'q yashil (#041512) plashka ustida logo.
Odam surati bo'lsa logo QO'YILMAYDI (qo'lda hal qilinadi)."""
import sys, pathlib
from PIL import Image, ImageDraw
BASE = pathlib.Path(__file__).resolve().parent
LOGO = BASE / "brend" / "logo_shaffof.png"

def crop(im, W=1280, H=720, fy=0.5):
    s = max(W / im.width, H / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    x = (im.width - W) // 2; y = int((im.height - H) * fy)
    return im.crop((x, y, x + W, y + H))

def badge(im, w=210, pad=14, m=24):
    lg = Image.open(LOGO); lg = lg.resize((w, round(lg.height * w / lg.width)), Image.LANCZOS)
    bw, bh = w + 2 * pad, lg.height + 2 * pad
    ov = Image.new("RGBA", im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    d.rounded_rectangle((m, m, m + bw, m + bh), 14, fill=(4, 21, 18, 225), outline=(246, 181, 47, 140), width=2)
    ov.alpha_composite(lg, (m + pad, m + pad))
    return Image.alpha_composite(im.convert("RGBA"), ov).convert("RGB")

if __name__ == "__main__":
    src, out = sys.argv[1], sys.argv[2]
    fy = float(sys.argv[3]) if len(sys.argv) > 3 else 0.5
    badge(crop(Image.open(src).convert("RGB"), fy=fy)).save(out, quality=92)
    print("ok", out)
