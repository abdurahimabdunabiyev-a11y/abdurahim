"""Cut picture sheets on flat magenta into separate transparent pieces. python cut.py sheet1.png sheet2.png"""
import os, sys
import numpy as np, cv2
from PIL import Image, ImageDraw

os.makedirs("assets", exist_ok=True)
thumbs = []
for letter, path in zip("abcdefgh", sys.argv[1:]):
    a = np.array(Image.open(path).convert("RGB")).astype(np.float32)
    mag = np.minimum(a[..., 0], a[..., 2]) - a[..., 1]
    alpha = cv2.erode(np.clip((150 - mag) / 80, 0, 1), np.ones((3, 3), np.uint8))
    edge = cv2.erode(alpha, np.ones((9, 9), np.uint8)) < .99
    spill = np.clip(mag - 25, 0, None) * edge
    a[..., 0] -= spill
    a[..., 2] -= spill
    joined = cv2.dilate((alpha > .5).astype(np.uint8), np.ones((7, 7), np.uint8))
    n, lab, st, cen = cv2.connectedComponentsWithStats(joined)
    big = [i for i in range(1, n) if st[i, 4] > a.shape[0] * a.shape[1] * .002]
    big.sort(key=lambda i: (int(cen[i][1] // (a.shape[0] * .4)), cen[i][0]))
    for k, i in enumerate(big):
        x, y, w, h = st[i, :4]
        mask = cv2.dilate((lab == i).astype(np.uint8), np.ones((3, 3), np.uint8))
        rgba = np.dstack([np.clip(a, 0, 255), alpha * mask * 255]).astype(np.uint8)[y:y + h, x:x + w]
        name = f"{letter}{k}"
        piece = Image.fromarray(rgba)
        piece.save(f"assets/{name}.png")
        t = Image.new("RGB", (240, 260), (40, 80, 60))
        small = piece.copy()
        small.thumbnail((230, 230))
        t.paste(small, (5, 5), small)
        ImageDraw.Draw(t).text((8, 242), name, fill="white")
        thumbs.append(t)
if not thumbs:
    sys.exit("No pieces found. Is the background flat magenta (#FF00FF)?")
page = Image.new("RGB", (1440, 260 * ((len(thumbs) + 5) // 6)))
for i, t in enumerate(thumbs):
    page.paste(t, (240 * (i % 6), 260 * (i // 6)))
page.save("pieces.jpg")
print(len(thumbs), "pieces saved in assets/ ; see pieces.jpg")
