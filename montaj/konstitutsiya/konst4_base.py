# 8-dekabr (HT MALL referensi): haqiqiy osmon + ipak bayroq (to'g'ri O'zbekiston bayrog'i, kod bilan to'lqinlanadi)
# + kitob (foydalanuvchi surati) pastdan-o'ngdan uchib kirib turadi. Chiqish: base.mp4 (matnsiz), Remotion ustiga yozuv qo'yadi.
import sys, math, numpy as np, cv2, subprocess

D = sys.argv[1]  # scratchpad
SKY = f"{D}/viral-reel/public/k4_sky.mp4"
BOOK = f"{D}/viral-reel/public/k3_book.png"
OUT = f"{D}/viral-reel/public/k4_base.mp4"
W, H, FPS, N = 1080, 1920, 30, 300
ONLY = int(sys.argv[2]) if len(sys.argv) > 2 else None

BLUE = (0x00, 0x99, 0xB5); RED = (0xCE, 0x11, 0x26); WHITE = (250, 250, 250); GREEN = (0x1E, 0xB5, 0x3A)

def flag_tex(h, w, emblem=True):
    t = np.zeros((h, w, 3), np.uint8)
    b = h / 3; r = h * 0.03
    t[:int(b)] = BLUE
    t[int(b):int(b + r)] = RED
    t[int(b + r):int(2 * b - r)] = WHITE
    t[int(2 * b - r):int(2 * b)] = RED
    t[int(2 * b):] = GREEN
    if emblem:
        ss = 4; e = np.zeros((int(b) * ss, int(b * 2.6) * ss), np.uint8)
        cy = int(b * 0.5 * ss); cx = int(b * 0.55 * ss); R = int(b * 0.36 * ss)
        cv2.circle(e, (cx, cy), R, 255, -1, cv2.LINE_AA)
        cv2.circle(e, (cx + int(R * 0.32), cy), int(R * 0.86), 0, -1, cv2.LINE_AA)
        sr = b * 0.065 * ss; gap = b * 0.2 * ss
        x0 = cx + R * 0.95; ys = [cy - gap, cy, cy + gap]
        for row, cnt in enumerate([3, 4, 5]):
            for j in range(cnt):
                sx = x0 + gap * (5 - cnt + j); sy = ys[row]
                pts = []
                for k in range(10):
                    a = -math.pi / 2 + k * math.pi / 5; rr = sr if k % 2 == 0 else sr * 0.42
                    pts.append((sx + rr * math.cos(a), sy + rr * math.sin(a)))
                cv2.fillPoly(e, [np.int32(np.array(pts))], 255, cv2.LINE_AA)
        e = cv2.resize(e, (e.shape[1] // ss, e.shape[0] // ss), interpolation=cv2.INTER_AREA).astype(np.float32)[..., None] / 255
        hh, ww = e.shape[:2]; x_off = int(h * 0.05)
        reg = t[:hh, x_off:x_off + ww].astype(np.float32)
        t[:hh, x_off:x_off + ww] = (reg * (1 - e) + np.array(WHITE) * e).astype(np.uint8)
    return t.astype(np.float32)

def ease_out(x): x = min(max(x, 0), 1); return 1 - (1 - x) ** 3

def flag_layer(tex, t, y0, tilt, A, k, kv, om, ph, rise):
    """Silliq ipak to'lqin: markaz chizig'i + qalinlik o'zgarishi; soyalar va yaltirash qiyalikdan."""
    th, tw = tex.shape[:2]
    xs = np.arange(W, dtype=np.float32)[None, :].repeat(H, 0)
    ys = np.arange(H, dtype=np.float32)[:, None].repeat(W, 1)
    yrel = (ys - y0 - rise) / th
    phase = k * xs + kv * yrel - om * t + ph
    off = A * np.sin(phase) + A * 0.35 * np.sin(1.9 * k * xs - 1.3 * om * t + ph * 2.1 + kv * 0.6 * yrel)
    dphase = A * k * np.cos(phase) + A * 0.35 * 1.9 * k * np.cos(1.9 * k * xs - 1.3 * om * t + ph * 2.1 + kv * 0.6 * yrel)
    comp = 1 - 0.10 * np.cos(phase + 0.8)
    yc = y0 + rise + tilt * (xs - W / 2) + off
    v = (ys - yc) / comp + th / 2
    u = xs * (tw - 1) / (W - 1)
    img = cv2.remap(tex, u, v, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=(0, 0, 0))
    inside = np.clip(np.minimum(v + 0.5, th - 0.5 - v), 0, 1)  # yumshoq chet
    s = dphase + tilt
    light = 0.82 + 0.6 * np.tanh(-s * 2.6)
    spec = np.exp(-((s + 0.22) / 0.09) ** 2) * 0.55 + np.exp(-((s + 0.05) / 0.05) ** 2) * 0.18
    img = img * light[..., None] + 255 * spec[..., None]
    img = np.clip(img, 0, 255)
    return img, inside[..., None]

TEX_BACK = flag_tex(430, 1600, emblem=False)
TEX_FRONT = flag_tex(560, 1700, emblem=True)

book = cv2.imread(BOOK, cv2.IMREAD_UNCHANGED)
if book.shape[2] == 3: book = np.dstack([book, np.full(book.shape[:2], 255, np.uint8)])
book = cv2.cvtColor(book, cv2.COLOR_BGRA2RGBA).astype(np.float32)
BW = 600; BH = int(book.shape[0] * BW / book.shape[1])
book = cv2.resize(book, (BW, BH), interpolation=cv2.INTER_CUBIC)
BCX, BTOP = 560, 820  # tinch holatdagi joy

def book_pose(f):
    p = (f - 26) / 30
    if p < 0: return None
    e = ease_out(p)
    over = math.sin(min(max(p, 0), 1) * math.pi) * 0.04 * (1 - p if p < 1 else 0)
    drift = max(f - 56, 0) / 240
    dx = (1 - e) * 560 - drift * 12; dy = (1 - e) * 900 - drift * 18
    rot = (1 - e) * 28 + 0.0 + drift * 0.6; sc = 0.85 + 0.15 * e + over + drift * 0.03
    return dx, dy, rot, sc

def place_book(f, frame):
    ps = book_pose(f)
    if ps is None: return frame
    dx, dy, rot, sc = ps
    cx, cy = BCX + dx, BTOP + BH / 2 + dy
    M = cv2.getRotationMatrix2D((BW / 2, BH / 2), -rot, sc)
    M[0, 2] += cx - BW / 2; M[1, 2] += cy - BH / 2
    warped = cv2.warpAffine(book, M, (W, H), flags=cv2.INTER_LINEAR, borderValue=(0, 0, 0, 0))
    a = warped[..., 3:4] / 255
    # soya flag ustiga
    sh = cv2.GaussianBlur(a[..., 0], (0, 0), 26)
    sh = np.roll(np.roll(sh, 30, 0), -22, 1)[..., None]
    frame = frame * (1 - 0.45 * sh)
    rgb = warped[..., :3]
    # yaltirash (2 marta)
    for g0 in (80, 205):
        gp = (f - g0) / 28
        if 0 <= gp <= 1:
            xs = np.arange(W)[None, :]; ys = np.arange(H)[:, None]
            d = (xs - cx) * 0.55 + (ys - cy) * 0.85
            pos = (gp - 0.5) * 1300
            band = np.exp(-((d - pos) / 60) ** 2)[..., None] * 0.55
            rgb = rgb + (255 - rgb) * band
    return frame * (1 - a) + rgb * a

def render(f, sky):
    t = f / FPS
    fr = 255 * (sky.astype(np.float32) / 255) ** 0.78  # osmonni referensdagidek yorqinroq
    fr[..., 2] = np.minimum(fr[..., 2] * 1.04, 255)
    rise_b = (1 - ease_out((f - 14) / 34)) * 700
    rise_f = (1 - ease_out((f - 20) / 34)) * 700
    img, a = flag_layer(TEX_BACK, t, 1330, -0.10, 26, 0.0068, 2.2, 1.35, 0.0, rise_b)
    fr = fr * (1 - a) + img * a
    fr = place_book(f, fr)
    img, a = flag_layer(TEX_FRONT, t, 1800, -0.12, 34, 0.0059, 2.6, 1.6, 1.7, rise_f)
    fr = fr * (1 - a) + img * a
    return np.clip(fr, 0, 255).astype(np.uint8)

cap = cv2.VideoCapture(SKY)
if ONLY is not None:
    cap.set(cv2.CAP_PROP_POS_FRAMES, ONLY)
    ok, s = cap.read(); s = cv2.cvtColor(s, cv2.COLOR_BGR2RGB)
    cv2.imwrite(f"{D}/qa4_{ONLY}.jpg", cv2.cvtColor(render(ONLY, s), cv2.COLOR_RGB2BGR)); sys.exit()
p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                      "-c:v", "libx264", "-crf", "14", "-preset", "medium", "-pix_fmt", "yuv420p", OUT], stdin=subprocess.PIPE)
last = None
for f in range(N):
    ok, s = cap.read()
    if ok: last = cv2.cvtColor(s, cv2.COLOR_BGR2RGB)
    p.stdin.write(render(f, last).tobytes())
p.stdin.close(); p.wait(); print("ok", OUT)
