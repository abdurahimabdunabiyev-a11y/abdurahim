"""Render reel.json into reel.mp4.
  python reel.py reel.json                 full video
  python reel.py reel.json --stills 1 4 7  test frames (stills.jpg)
  python reel.py reel.json --looks 4       the same moment in six textures, to choose from (looks.jpg)"""
import json, math, os, subprocess, sys
from multiprocessing import Pool
import numpy as np, cv2, imageio_ffmpeg
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H, FPS = 1080, 1920, 30
CFG = json.load(open(sys.argv[1], encoding="utf-8"))
ROOT = os.path.dirname(os.path.abspath(sys.argv[1]))
DUR = float(CFG["duration"])
SCENES = sorted(CFG["scenes"], key=lambda s: s["start"])

FONTS = [os.path.expandvars(r"%LOCALAPPDATA%\Microsoft\Windows\Fonts\Poppins-Black.ttf"), r"C:\Windows\Fonts\Poppins-Black.ttf",
         r"C:\Windows\Fonts\arialbd.ttf", "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
         "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"]
FONT = next((f for f in [CFG.get("font", "")] + FONTS if f and os.path.exists(f)), None)
if not FONT:
    sys.exit('No bold font found. Add "font": "path/to/font.ttf" to reel.json')

def clamp(x): return min(max(x, 0.0), 1.0)
def ease(x): x = clamp(x); return x * x * (3 - 2 * x)
def spring(x):
    x = clamp(x)
    return 1 - math.exp(-6 * x) * math.cos(9 * x) * (1 - x)
def pre(im):
    a = np.array(im.convert("RGBA")).astype(np.float32) / 255
    a[..., :3] *= a[..., 3:]
    return a
def rgb(h): return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255

ART = {}
def art(name):
    if name not in ART:
        ART[name] = pre(Image.open(os.path.join(ROOT, "assets", name + ".png")))
    return ART[name]

def blit(img, spr, x, y, op=1.0):
    h, w = spr.shape[:2]
    x0, y0, x1, y1 = max(x, 0), max(y, 0), min(x + w, W), min(y + h, H)
    if x1 <= x0 or y1 <= y0:
        return
    s = spr[y0 - y:y1 - y, x0 - x:x1 - x]
    roi = img[y0:y1, x0:x1]
    roi *= 1 - s[..., 3:] * op
    roi += s[..., :3] * op

def put(img, spr, cx, cy, h, rot=0.0, blur=0):
    s = h / spr.shape[0]
    if s <= .01 or h > 6000:
        return
    if s < 1:
        spr = cv2.resize(spr, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
        s = 1.0
    sh, sw = spr.shape[:2]
    M = cv2.getRotationMatrix2D((sw / 2, sh / 2), rot, s)
    bw = int(sh * s * abs(math.sin(math.radians(rot))) + sw * s * abs(math.cos(math.radians(rot)))) + 40
    bh = int(sh * s * abs(math.cos(math.radians(rot))) + sw * s * abs(math.sin(math.radians(rot)))) + 40
    x0, y0 = math.floor(cx - bw / 2), math.floor(cy - bh / 2)
    M[0, 2] += cx - x0 - sw / 2
    M[1, 2] += cy - y0 - sh / 2
    out = cv2.warpAffine(spr, M, (bw, bh), flags=cv2.INTER_LINEAR)
    if blur:
        out = cv2.GaussianBlur(out, (0, 0), blur)
    shade = np.zeros_like(out)
    shade[..., 3] = cv2.GaussianBlur(out[..., 3], (0, 0), 9) * .4
    blit(img, shade, x0 + 10, y0 + 16)
    blit(img, out, x0, y0)

def curve(keys, u):
    """Smooth path through [seconds, values...]. It passes every key without stopping there, and never overshoots."""
    if u <= keys[0][0]:
        return list(keys[0][1:])
    if u >= keys[-1][0]:
        return list(keys[-1][1:])
    n = next(i for i in range(len(keys) - 1) if u < keys[i + 1][0])
    a, b = keys[n], keys[n + 1]
    d = b[0] - a[0]
    p = (u - a[0]) / d
    out = []
    for c in range(1, len(a)):
        def slope(i):
            if i < 0 or i >= len(keys) - 1:
                return None
            return (keys[i + 1][c] - keys[i][c]) / max(keys[i + 1][0] - keys[i][0], 1e-6)
        def tangent(i):
            m0, m1 = slope(i - 1), slope(i)
            if m0 is None or m1 is None or m0 * m1 <= 0:
                return 0.0
            return 2 * m0 * m1 / (m0 + m1)
        ta, tb = tangent(n), tangent(n + 1)
        out.append((2 * p ** 3 - 3 * p ** 2 + 1) * a[c] + (p ** 3 - 2 * p ** 2 + p) * d * ta
                   + (3 * p ** 2 - 2 * p ** 3) * b[c] + (p ** 3 - p ** 2) * d * tb)
    return out

def camera(sc, u, length):
    """Keys [seconds, x, y, zoom, roll]. Default: one slow push in. A small drift keeps it alive between moves."""
    x, y, z, r = curve(sc.get("camera") or [[0, 0, 0, 1.0, 0], [length, 0, -30, 1.12, 0]], u)
    t = sc["start"] + u
    return [x + 9 * math.sin(t * 1.1), y + 7 * math.sin(t * .83 + 1), z * (1 + .006 * math.sin(t * .9)), r + .25 * math.sin(t * .7)]

def project(x, y, z, cam):
    """World point to screen. z is depth: 0 = hero, positive = farther, negative = nearer."""
    k = 1400.0 / max(1400.0 + z, 300.0) * cam[2]
    return 540 + (x - 540 - cam[0]) * k, 960 + (y - 960 - cam[1]) * k, k

def floor(img, sc, cam):
    far, near = 2600, -500
    color = tuple(float(v) for v in rgb(sc["floor"]))
    dark = tuple(v * .72 for v in color)
    for row, z in enumerate(range(far, near, -220)):
        for col in range(-9, 10):
            quad = [project(540 + (col + i) * 240, 1560, z - j * 220, cam)[:2] for i, j in ((0, 0), (1, 0), (1, 1), (0, 1))]
            cv2.fillConvexPoly(img, np.int32(quad), color if (row + col) % 2 else dark, cv2.LINE_AA)

def draw_scene(i, t):
    sc = SCENES[i]
    u = t - sc["start"]
    end = SCENES[i + 1]["start"] if i + 1 < len(SCENES) else DUR
    cam = camera(sc, u, end - sc["start"])
    top, bottom = sc.get("sky", ["#245a80", "#ecd6a8"])
    g = np.linspace(0, 1, H, dtype=np.float32)[:, None]
    img = np.repeat((rgb(top) * (1 - g) + rgb(bottom) * g)[:, None, :], W, 1).astype(np.float32)
    if sc.get("floor"):
        floor(img, sc, cam)
    length = max(end - sc["start"], .1)
    items = sorted(enumerate(sc.get("items", []) + sc.get("titles", [])), key=lambda p: -p[1].get("z", 220 if "word" in p[1] else 0))
    for k, it in items:
        if "word" in it:
            title(img, it, u, cam)
            continue
        v = u - it.get("at", 0)                       # seconds since this piece entered
        if v < 0:
            continue
        x, y, h, z, rot, move = it["x"], it["y"], it["h"], it.get("z", 0), 0.0, it.get("move", "bob")
        if it.get("path"):                            # own route: [seconds, x, y, h, turn]
            x, y, h, rot = curve(it["path"], v)
        elif move == "rise":
            y += (1 - spring(v / 1.0)) * 1200
        elif move == "drop":                          # falls in and settles
            y -= (1 - spring(v / .7)) * 1500
            rot = (1 - spring(v / .9)) * 40
        elif move == "swing":                         # hangs from above, like a pendulum
            rot = 13 * math.exp(-.55 * v) * math.cos(3.4 * v) + 1.2 * math.sin(t * 1.3)
            a, arm = math.radians(rot), it.get("arm", 1300)
            x, y = x + arm * math.sin(a), y - arm + arm * math.cos(a)
        elif move == "flip":                          # turns over once, like an hourglass
            rot = 180 * spring((v - it.get("turn", .5)) / .9) + 3 * math.sin(t * 1.6)
        elif move == "pop":
            h *= max(spring(v / .5), .02)
        elif move == "sway":
            rot = math.sin(t * 2 + k) * 4
        elif move == "bob":
            y += math.sin(t * 1.8 + k) * 18
        elif move == "spin":
            rot = t * 12
        elif move == "fly":
            x += (it.get("to_x", x) - x) * ease(v / max(length - it.get("at", 0), .1))
            y += math.sin(t * 2.4 + k) * 30
        sx, sy, scale = project(x, y, z, cam)
        blur = min(abs(z) / 260.0, 6.0) if abs(z) > 250 else 0
        put(img, art(it["img"]), sx, sy, h * scale, rot, blur)
    if sc.get("look") == "sketch":
        color = img
        img = sketch(img)
        if sc.get("lens"):
            lens(img, color, sc["lens"], u, cam)
    if sc.get("flare"):
        flare(img, sc["flare"], u, cam)
    if abs(cam[3]) > .01:
        m = cv2.getRotationMatrix2D((540, 960), cam[3], 1 + abs(cam[3]) * .02)
        img = cv2.warpAffine(img, m, (W, H), borderMode=cv2.BORDER_REFLECT)
    return img

def title(img, it, u, cam):
    """A big word behind the hero. Letters shoot up one after another and fly out sideways at the end."""
    v = u - it.get("at", 0)
    if v < 0:
        return
    cam = [cam[0] * .4, cam[1] * .4, cam[2] ** .15, cam[3]]     # words follow the camera only a little, so they stay readable
    size = it.get("size", 330)
    width = it.get("width", 940)
    f = ImageFont.truetype(FONT, 200)
    k0 = min(size, 200 * width / max(f.getlength(it["word"]), 1)) / 200
    out = ease((u - it["until"]) / .28) if it.get("until") else 0
    if out >= 1:
        return
    pen = it.get("x", 540) - f.getlength(it["word"]) * k0 / 2
    for n, ch in enumerate(it["word"]):
        w = f.getlength(ch)
        up = spring((v - n * .045) / .55)
        if v > n * .045 and ch != " ":
            key = (ch, it.get("color", "#ffd23f"))
            if key not in GLYPH:
                im = Image.new("RGBA", (int(w) + 60, 320), (0, 0, 0, 0))
                ImageDraw.Draw(im).text((30, 230), ch, font=f, fill=key[1], anchor="ls")
                GLYPH[key] = pre(im)
            spr = GLYPH[key]
            x, y, k = project(pen + w * k0 / 2 + out * 1500, it["y"] + (1 - up) * 700, it.get("z", 220), cam)
            put(img, spr, x, y, 320 * k0 * k, (1 - up) * 14)
        pen += w * k0

GLYPH = {}

def sketch(img):
    """Pencil drawing on paper, made from the picture itself."""
    g = cv2.cvtColor(np.clip(img, 0, 1).astype(np.float32), cv2.COLOR_RGB2GRAY)
    line = np.clip(g / (cv2.GaussianBlur(g, (0, 0), 7) + .02), 0, 1) ** 2.4
    tone = np.clip(.30 + g * 1.5, 0, 1)
    return (line * tone)[..., None] * np.float32([.96, .94, .89])

def lens(img, color, keys, u, cam):
    """A round glass that shows the scene in colour. Keys: [seconds, x, y, radius]."""
    x, y, r = curve(keys, u)
    x, y, k = project(x, y, 0, cam)
    r *= k
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    d = np.sqrt((xx - x) ** 2 + (yy - y) ** 2)
    m = np.clip(r - d, 0, 1)[..., None]
    z = 1.16                                          # slightly magnified
    big = cv2.warpAffine(color, np.float32([[z, 0, x * (1 - z)], [0, z, y * (1 - z)]]), (W, H), borderMode=cv2.BORDER_REPLICATE)
    shade = np.exp(-np.maximum(d - r, 0) / 30)[..., None] * .35 * (1 - m)
    img *= 1 - shade
    img[:] = img * (1 - m) + big * m
    ring = np.clip(11 - np.abs(d - r - 8), 0, 1)[..., None]
    light = .75 + .25 * np.sin(np.arctan2(yy - y, xx - x) * 2 + 1)[..., None]
    img[:] = img * (1 - ring) + np.float32([.86, .66, .30]) * light * ring

def index(t):
    return max([k for k, sc in enumerate(SCENES) if t >= sc["start"]] or [0])

def slide(v):
    """0 to 1 with a small overshoot, so a jump lands softly."""
    v = clamp(v)
    return 1 - math.exp(-7 * v) * math.cos(7.5 * v) * (1 - v)

JUMP = .55
def scene(t):
    i = index(t)
    img = draw_scene(i, t)
    u = t - SCENES[i]["start"]
    if not i or u >= JUMP or SCENES[i].get("enter", "jump") == "cut":
        return img
    old = draw_scene(i - 1, t)
    kind = SCENES[i].get("enter", "jump")
    if kind == "tear":
        return tear(old, img, u / JUMP)
    if kind == "dive":
        return dive(old, img, u / JUMP, SCENES[i].get("into", [540, 900]))
    side = kind == "whip"                             # whip: sideways, jump: down
    if side:
        old, img = old.transpose(1, 0, 2), img.transpose(1, 0, 2)
    size = img.shape[0]
    off = int(size * slide(u / JUMP))
    speed = abs(slide((u + 1 / FPS) / JUMP) - slide(u / JUMP)) * size
    rows = np.arange(size) + off
    first = rows < size
    out = np.empty_like(img)
    out[first] = old[rows[first]]
    out[~first] = img[np.minimum(rows[~first] - size, size - 1)]
    n = int(speed * .5) | 1
    if n > 3:
        out = cv2.blur(out, (1, n))
    return np.ascontiguousarray(out.transpose(1, 0, 2)) if side else out

def tear(old, new, v):
    """The old picture is paper: it rips down the middle and both halves fall away."""
    r = np.random.default_rng(5)
    edge = np.interp(np.arange(H), np.arange(0, H + 60, 24), 540 + np.cumsum(r.normal(0, 9, len(np.arange(0, H + 60, 24)))))[:, None]
    xx = np.arange(W)[None, :]
    rip = ease(v / .25)                               # first a crack from the top, then the halves go
    go = ease((v - .18) / .82) ** 1.3
    out = new.copy()
    crack = np.arange(H)[:, None] < rip * H * 1.05
    for side in (-1, 1):
        inside = (xx < edge) if side < 0 else (xx >= edge)
        near = np.abs(xx - edge) < 13
        half = np.zeros((H, W, 4), np.float32)
        half[..., :3] = np.where((near & crack)[..., None], .97, old) * inside[..., None]
        half[..., 3] = inside
        m = cv2.getRotationMatrix2D((540 + side * 540, H), -side * 16 * go, 1)
        m[0, 2] += side * 780 * go
        m[1, 2] += 160 * go
        half = cv2.warpAffine(half, m, (W, H))
        sh = cv2.GaussianBlur(half[..., 3], (0, 0), 22)[..., None] * .4 * min(go * 6, 1)
        out *= 1 - sh * (1 - half[..., 3:])
        out = out * (1 - half[..., 3:]) + half[..., :3]
    return out

def dive(old, new, v, into):
    """The camera flies into a point of the old scene (an eye, a screen, a door) and comes out in the new one."""
    def zoom(img, z, x, y):
        return cv2.warpAffine(img, np.float32([[z, 0, x * (1 - z)], [0, z, y * (1 - z)]]), (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    v = clamp(v)
    a = zoom(old, math.exp(2.3 * ease(v / .7) ), *into)
    b = zoom(new, 1 + .35 * (1 - ease((v - .3) / .7)), 540, 960)
    k = ease((v - .38) / .3)
    return a * (1 - k) + b * k

# ---------- finish: print texture, colour split, light ----------
TEXTURES = ["dots", "news", "canvas", "lines", "scan", "paper"]
GRID = {}
def grid(kind, h, w):
    if (kind, h, w) not in GRID:
        y, x = np.mgrid[0:h, 0:w].astype(np.float32)
        two = 2 * math.pi
        if kind in ("dots", "news"):
            p = 5.2 if kind == "dots" else 11.0
            g = (np.cos(two * (x + y) / p) + np.cos(two * (x - y) / p)) / 4 + .5
        elif kind == "canvas":
            g = (np.cos(two * x / 6) * np.cos(math.pi * y / 6) + np.cos(two * y / 6) * np.cos(math.pi * x / 6)) / 4 + .5
        elif kind == "lines":
            g = np.cos(two * (x + y) / 7) / 2 + .5
        elif kind == "scan":
            g = np.cos(two * y / 8) / 2 + .5
        else:
            r = np.random.default_rng(3)
            g = cv2.GaussianBlur(r.random((h, w), np.float32), (0, 0), 2.2, sigmaY=.7) + cv2.GaussianBlur(r.random((h, w), np.float32), (0, 0), .8, sigmaY=2.4)
            g = np.clip((g - g.mean()) / (g.std() * 5) + .5, 0, 1)
        GRID[kind, h, w] = g[..., None].astype(np.float32)
    return GRID[kind, h, w]

def texture(img, kind):
    if kind not in TEXTURES:
        return img
    g = grid(kind, *img.shape[:2])
    if kind == "news":                                # dots grow where the picture is dark
        light = img.mean(2, keepdims=True)
        return img * (1.06 - .42 * np.clip((g - light) * 3 + .5, 0, 1))
    k = {"dots": .30, "canvas": .34, "lines": .24, "scan": .34, "paper": .40}[kind]
    return img * (1 + k * (.5 - g))

def split(img, t):
    """RGB split: strong while the camera moves fast, almost nothing when it rests."""
    i = index(t)
    sc = SCENES[i]
    end = SCENES[i + 1]["start"] if i + 1 < len(SCENES) else DUR
    u = t - sc["start"]
    a, b = camera(sc, u, end - sc["start"]), camera(sc, u + 1 / FPS, end - sc["start"])
    px = .6 + 260 * abs(b[3 - 1] - a[3 - 1]) + .22 * math.hypot(b[0] - a[0], b[1] - a[1])
    if i and u < JUMP and sc.get("enter", "jump") in ("jump", "whip", "dive"):
        px += 9 * (1 - u / JUMP)
    k = min(px, 14) / 960
    out = img.copy()
    for ch, z in ((0, 1 + k), (2, 1 - k)):
        m = np.float32([[z, 0, W / 2 * (1 - z)], [0, z, H / 2 * (1 - z)]])
        out[..., ch] = cv2.warpAffine(img[..., ch], m, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    return out

def flare(img, fl, u, cam):
    """Light with a glow, a thin streak and two lens ghosts. Put it on a real light in the scene."""
    power = fl.get("power", .6) * ease((u - fl.get("at", 0)) / .5)
    if fl.get("until"):
        power *= 1 - ease((u - fl["until"]) / .5)
    if power < .01:
        return
    x, y, _ = project(fl["x"], fl["y"], fl.get("z", 600), cam)
    q = 4
    yy, xx = np.mgrid[0:H // q, 0:W // q].astype(np.float32) * q
    r2 = (xx - x) ** 2 + (yy - y) ** 2
    g = .75 * np.exp(-r2 / 90 ** 2) + .35 * np.exp(-r2 / 330 ** 2) + .5 * np.exp(-np.abs(yy - y) / 7 - np.abs(xx - x) / 330)
    for d, rad, w_ in ((.6, 60, .10), (1.35, 110, .07)):
        gx, gy = x + (W / 2 - x) * d * 1.4, y + (H / 2 - y) * d * 1.4
        g += w_ * clamp(1) * np.clip((rad - np.sqrt((xx - gx) ** 2 + (yy - gy) ** 2)) / 14, 0, 1)
    light = cv2.resize(np.clip(g * power, 0, 1).astype(np.float32), (W, H))[..., None] * rgb(fl.get("color", "#ffe2ae"))
    img[:] = 1 - (1 - np.clip(img, 0, 1)) * (1 - light)

def caption(img, t):
    for text, a, b in CFG.get("captions", []):
        if a <= t < b:
            size = 110
            while ImageFont.truetype(FONT, size).getlength(text) > 960:
                size -= 4
            f = ImageFont.truetype(FONT, size)
            im = Image.new("RGBA", (W, 240), (0, 0, 0, 0))
            ImageDraw.Draw(im).text((540, 128), text, font=f, fill=(0, 0, 0, 170), anchor="mm", stroke_width=12, stroke_fill=(0, 0, 0, 170))
            im = im.filter(ImageFilter.GaussianBlur(8))
            ImageDraw.Draw(im).text((540, 120), text, font=f, fill=(250, 240, 216), anchor="mm", stroke_width=7, stroke_fill=(18, 22, 44))
            spr = pre(im)
            k = .86 + .14 * spring((t - a) / .28)
            spr = cv2.resize(spr, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
            blit(img, spr, int(540 - spr.shape[1] / 2), int(1420 - spr.shape[0] / 2))
            return

def fit(draw, text, size, width):
    while size > 16 and ImageFont.truetype(FONT, size).getlength(text) > width:
        size -= 2
    return ImageFont.truetype(FONT, size)

def editor(video, t, kind):
    """The video inside an editor screen: comment, reply, typed prompt, timeline."""
    ui = CFG["screen"]
    im = Image.new("RGB", (W, H), (13, 13, 16))
    d = ImageDraw.Draw(im)
    def box(xy, fill, r=28, line=None):
        d.rounded_rectangle(xy, r, fill=fill, outline=line, width=2)
    def text(xy, s_, size, width, fill, anchor="lm"):
        d.text(xy, s_, font=fit(d, s_, size, width), fill=fill, anchor=anchor)
    if t > .15:
        box((60, 130, 820, 250), (34, 34, 40))
        d.ellipse((82, 158, 146, 222), fill=(96, 120, 200))
        text((170, 166), ui.get("user", "follower"), 28, 600, (150, 150, 162))
        text((170, 212), ui.get("comment", ""), 36, 620, (244, 244, 246))
    if t > .9:
        box((300, 270, 1020, 362), (217, 119, 87))
        text((660, 316), ui.get("reply", ""), 36, 660, (255, 255, 255), "mm")
    box((60, 390, 1020, 478), (24, 24, 29), line=(60, 60, 70))
    prompt = ui.get("prompt", "")
    typed = prompt[:int(max(t - 1.4, 0) * 24)]
    text((96, 434), typed + ("|" if int(t * 2) % 2 else ""), 30, 880, (222, 222, 228))
    small = texture(cv2.resize(video, (648, 1152), interpolation=cv2.INTER_AREA), kind)
    small = (np.clip(small, 0, 1) * 255).astype(np.uint8)
    mask = Image.new("L", (648, 1152), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, 647, 1151), 30, fill=255)
    im.paste(Image.fromarray(small), (216, 500), mask)
    box((60, 1676, 1020, 1810), (22, 22, 27))
    for k, sc_ in enumerate(SCENES):
        end = SCENES[k + 1]["start"] if k + 1 < len(SCENES) else DUR
        a, b = 80 + 920 * sc_["start"] / DUR, 80 + 920 * end / DUR
        box((a + 2, 1696, b - 2, 1748), [(96, 120, 200), (120, 92, 180), (70, 140, 130)][k % 3], 10)
    for n in range(230):
        h_ = 4 + 20 * abs(math.sin(n * 1.7) * math.sin(n * .31))
        d.line((80 + n * 4, 1780 - h_ / 2, 80 + n * 4, 1780 + h_ / 2), fill=(110, 110, 124), width=2)
    x = 80 + 920 * t / DUR
    d.line((x, 1686, x, 1802), fill=(255, 255, 255), width=4)
    return np.array(im).astype(np.float32) / 255

def frame(t, kind=None):
    choosing = kind is not None
    i = index(t)
    kind = kind or SCENES[i].get("texture") or "none"
    img = split(scene(t), t)
    if not choosing:
        caption(img, t)
    img = editor(img, t, kind) if CFG.get("screen") else texture(img, kind)
    return (np.clip(img, 0, 1) * 255 + .5).astype(np.uint8)

def at(i):
    return frame(i / FPS).tobytes()

def sheet(tiles, name):
    Image.fromarray(np.hstack(tiles)).save(os.path.join(ROOT, name), quality=93)
    print(name, "saved")

def looks(t):
    tiles = []
    for n, kind in enumerate(TEXTURES, 1):
        im = Image.fromarray(frame(t, kind)[420:1500, 200:880])     # real size, so the texture is visible
        d = ImageDraw.Draw(im)
        d.rectangle((0, 0, 330, 70), fill=(18, 18, 22))
        d.text((18, 35), f"{n}  {kind}", font=ImageFont.truetype(FONT, 38), fill="white", anchor="lm")
        tiles.append(np.array(im))
    sheet(tiles, "looks.jpg")

def main():
    if "--stills" in sys.argv:
        ts = [float(v) for v in sys.argv[sys.argv.index("--stills") + 1:]]
        return sheet([cv2.resize(frame(t), (360, 640), interpolation=cv2.INTER_AREA) for t in ts], "stills.jpg")
    if "--looks" in sys.argv:
        return looks(float(sys.argv[sys.argv.index("--looks") + 1]))
    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    cmd = [ffmpeg, "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-"]
    tracks = [(CFG.get(k), v) for k, v in (("voice", 1.0), ("music", .18)) if CFG.get(k)]
    for path, _ in tracks:
        cmd += (["-stream_loop", "-1"] if path == CFG.get("music") else []) + ["-i", os.path.join(ROOT, path)]
    if tracks:
        chains = "".join(f"[{n + 1}:a]volume={v},apad[a{n}];" for n, (_, v) in enumerate(tracks))
        inputs = "".join(f"[a{n}]" for n in range(len(tracks)))
        cmd += ["-filter_complex", f"{chains}{inputs}amix=inputs={len(tracks)}:duration=longest:normalize=0[a]",
                "-map", "0:v", "-map", "[a]", "-c:a", "aac", "-b:a", "256k"]
    cmd += ["-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", "-t", str(DUR), os.path.join(ROOT, "reel.mp4")]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    total, workers = int(DUR * FPS), max(1, min((os.cpu_count() or 2) // 2, 8))
    with Pool(workers) as pool:
        for a in range(0, total, workers * 4):
            for data in pool.map(at, range(a, min(a + workers * 4, total)), 2):
                proc.stdin.write(data)
            print(f"{min(a + workers * 4, total)}/{total} frames", flush=True)
    proc.stdin.close()
    if proc.wait():
        sys.exit("ffmpeg failed")
    print("reel.mp4 saved")

if __name__ == "__main__":
    main()
