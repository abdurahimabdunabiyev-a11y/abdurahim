# 8-dekabr (DgrJqWbi29D referensi): bulutlar ustida (haqiqiy kadr) ikkita quyosh paneli va Konstitutsiya kitobi
# bulutdan ko'tariladi, atrofida bayroq lentasi aylanadi. Matn Remotion'da. Chiqish: k5_base.mp4
import sys, math, numpy as np, cv2, subprocess

D = sys.argv[1]
CLOUD = f"{D}/ref10/hq/mixkit_6805.mp4"
BOOK = f"{D}/viral-reel/public/k3_book.png"
OUT = f"{D}/viral-reel/public/k5_base.mp4"
W, H, FPS, N = 1080, 1920, 30, 300
ONLY = int(sys.argv[2]) if len(sys.argv) > 2 else None

def eo(x): x = min(max(x, 0), 1); return 1 - (1 - x) ** 3

# ---------- fon: bulut dengizi + yuqorida osmon davomi ----------
SC = 1.5; CW = int(W / SC); PY0 = 840
def background(cf):
    h, w = cf.shape[:2]; x0 = (w - CW) // 2
    crop = cf[:, x0:x0 + CW]
    big = cv2.resize(crop, (W, int(h * SC)), interpolation=cv2.INTER_CUBIC).astype(np.float32)
    out = np.zeros((H, W, 3), np.float32)
    top = big[60:160].mean((0, 1))
    deep = np.array([40, 110, 200], np.float32)  # RGB
    for y in range(PY0 + 300):
        k = (y / (PY0 + 300)) ** 1.1
        out[y] = deep * (1 - k) + top * k
    bh = min(H - PY0, big.shape[0])
    blend = np.clip((np.arange(bh) - 60) / 260, 0, 1)[:, None, None] ** 1.5
    out[PY0:PY0 + bh] = out[PY0:PY0 + bh] * (1 - blend) + big[:bh] * blend
    return out, big

# ---------- panel (yuqori aniqlikda, half-cut 144 hujayra) ----------
def make_panel(pw=640, ph=1300):
    fr = 14
    img = np.zeros((ph, pw, 3), np.float32)
    # ramka: kumush gradient
    g = np.linspace(215, 165, ph)[:, None, None]
    img[:] = g
    iw, ih = pw - 2 * fr, ph - 2 * fr
    yy, xx = np.mgrid[0:ih, 0:iw].astype(np.float32)
    base = np.array([16, 24, 40], np.float32) + (yy / ih)[..., None] * np.array([-6, -8, -10], np.float32)
    cells = base.copy()
    cols, rows = 6, 24; gap = 10
    cwid = iw / cols; half = (ih - gap) / 2; rh = half / (rows // 2)
    line = np.zeros((ih, iw), np.float32)
    for c in range(1, cols): line[:, int(c * cwid) - 1:int(c * cwid) + 2] = 1
    for r in range(1, rows // 2):
        y1 = int(r * rh); line[y1 - 1:y1 + 1] = 1; y2 = int(half + gap + r * rh); line[y2 - 1:y2 + 1] = 1
    # busbar (har hujayrada 4 ta ingichka chiziq)
    bus = np.zeros((ih, iw), np.float32)
    for c in range(cols):
        for b in range(1, 6):
            x = int(c * cwid + b * cwid / 6); bus[:, x] = 1
    cells = cells + line[..., None] * np.array([62, 70, 84]) + bus[..., None] * np.array([10, 12, 15])
    cells[int(half):int(half + gap)] = np.array([175, 180, 188])  # o'rta oq bo'shliq
    img[fr:fr + ih, fr:fr + iw] = cells
    return img

PANEL = make_panel()

def glass(panel, sky, sweep):
    """Shishaga osmon aksi + yaltirash."""
    ph, pw = panel.shape[:2]
    refl = cv2.resize(cv2.flip(sky, 0), (pw, ph))
    refl = cv2.GaussianBlur(refl, (0, 0), 6)
    yy, xx = np.mgrid[0:ph, 0:pw].astype(np.float32)
    k = (0.16 + 0.22 * (1 - yy / ph) * (1 - 0.5 * xx / pw))[..., None]
    p = panel + refl * k
    p = p + np.array([4, 10, 22], np.float32)
    d = xx * 0.6 + yy * 0.8
    if sweep is not None:
        pos = -300 + sweep * (ph + pw + 600)
        p = p + 255 * 0.45 * np.exp(-((d - pos) / 70) ** 2)[..., None]
    return p

def warp_layer(img, quad, alpha=None):
    h, w = img.shape[:2]
    src = np.float32([[0, 0], [w, 0], [w, h], [0, h]])
    M = cv2.getPerspectiveTransform(src, np.float32(quad))
    rgb = cv2.warpPerspective(img, M, (W, H), flags=cv2.INTER_AREA if w > 500 else cv2.INTER_LINEAR)
    a = np.ones((h, w), np.float32) if alpha is None else alpha
    a = cv2.warpPerspective(a, M, (W, H), flags=cv2.INTER_LINEAR)
    return rgb, a[..., None]

book = cv2.imread(BOOK, cv2.IMREAD_UNCHANGED)
if book.shape[2] == 3: book = np.dstack([book, np.full(book.shape[:2], 255, np.uint8)])
book = cv2.cvtColor(book, cv2.COLOR_BGRA2RGBA).astype(np.float32)
BRGB, BA = book[..., :3], book[..., 3] / 255

# ---------- bayroq lentasi ----------
STRIPES = [(-1.0, -0.36, (0, 153, 181)), (-0.36, -0.30, (206, 17, 38)), (-0.30, 0.30, (250, 250, 250)),
           (0.30, 0.36, (206, 17, 38)), (0.36, 1.0, (30, 181, 58))]
def ribbon(t, reveal):
    """Ustun atrofidagi spiral lenta: orqa va old qism alohida qatlam (2x supersampling)."""
    S2 = 2
    layers = []
    for _ in range(2): layers.append((np.zeros((H * S2, W * S2, 3), np.float32), np.zeros((H * S2, W * S2), np.float32)))
    n = 360
    th0, th1 = -0.9 * math.pi, 2.15 * math.pi
    pts = []
    for i in range(n + 1):
        s = i / n
        if s > reveal: break
        th = th0 + (th1 - th0) * s + 0.25 * t
        cx = 540 + 40 * math.sin(s * 3)
        rx = 540 - 120 * s; ry = 130 - 30 * s
        x = cx + rx * math.sin(th)
        y = 1610 - 330 * s + ry * math.cos(th) + 26 * math.sin(5 * s - 2.0 * t)
        z = math.cos(th)
        tw = 0.9 * math.sin(4.2 * s - 1.5 * t) + 0.35
        hw = 66 * (0.45 + 0.55 * abs(math.cos(tw)))
        pts.append((x, y, z, tw, hw, th))
    for i in range(len(pts) - 1):
        x0, y0, z0, tw0, hw0, th = pts[i]; x1, y1, z1, tw1, hw1, _ = pts[i + 1]
        dx, dy = x1 - x0, y1 - y0; L = math.hypot(dx, dy) + 1e-6
        nx, ny = -dy / L, dx / L
        # lenta asosan tik turadi: normalni vertikalga og'diramiz
        nx, ny = nx * 0.35, ny * 0.35 + 0.94 * (1 if ny >= 0 else -1)
        ln = math.hypot(nx, ny); nx, ny = nx / ln, ny / ln
        front = z0 > -0.05
        rgb, a = layers[1 if front else 0]
        shade = 0.72 + 0.38 * math.cos(tw0) * (1 if front else 0.8)
        spec = math.exp(-((math.sin(tw0 + th * 0.3) - 0.55) / 0.18) ** 2) * 0.45
        flip = -1 if math.cos(tw0) < 0 else 1
        for (a0, a1, col) in STRIPES:
            b0, b1 = a0 * flip, a1 * flip
            q = [(x0 + nx * hw0 * b0, y0 + ny * hw0 * b0), (x0 + nx * hw0 * b1, y0 + ny * hw0 * b1),
                 (x1 + nx * hw1 * b1, y1 + ny * hw1 * b1), (x1 + nx * hw1 * b0, y1 + ny * hw1 * b0)]
            poly = np.int32(np.array(q) * S2)
            c = np.clip(np.array(col, np.float32) * shade + 255 * spec, 0, 255)
            cv2.fillConvexPoly(rgb, poly, c.tolist(), cv2.LINE_AA)
            cv2.fillConvexPoly(a, poly, 1.0, cv2.LINE_AA)
    out = []
    for rgb, a in layers:
        out.append((cv2.resize(rgb, (W, H), interpolation=cv2.INTER_AREA), cv2.resize(a, (W, H), interpolation=cv2.INTER_AREA)[..., None]))
    return out

def over(fr, rgb, a): return fr * (1 - a) + rgb * a

def shadow(fr, a, dx, dy, s, k):
    sh = cv2.GaussianBlur(a[..., 0], (0, 0), s)
    M = np.float32([[1, 0, dx], [0, 1, dy]])
    sh = cv2.warpAffine(sh, M, (W, H), borderValue=0)[..., None]  # o'ramasdan siljitish
    return fr * (1 - k * sh)

def render(f, cf):
    t = f / FPS
    fr, big = background(cf)
    sky = fr[:700]
    # ko'tarilish
    rp = (1 - eo((f - 4) / 40)) * 900
    rb = (1 - eo((f - 14) / 40)) * 900
    rev = eo((f - 22) / 50)
    sw = lambda a: (f - a) / 30 if 0 <= f - a <= 30 else None
    rib = ribbon(t, rev) if rev > 0.001 else None
    if rib: fr = over(fr, *rib[0])
    # panellar (chap va o'ng, ochiq kitobdek burilgan)
    for side in (-1, 1):
        cx = 540 + side * 215
        near, far = 170, 120
        top_n, bot_n = 640, 1590; top_f, bot_f = 735, 1515
        xn = cx + side * near; xf = cx - side * far
        quad = [(min(xn, xf), 0), (max(xn, xf), 0), (0, 0), (0, 0)]
        if side < 0:
            quad = [(xn, top_n + rp), (xf, top_f + rp), (xf, bot_f + rp), (xn, bot_n + rp)]
        else:
            quad = [(xf, top_f + rp), (xn, top_n + rp), (xn, bot_n + rp), (xf, bot_f + rp)]
        g = sw(100 + (0 if side < 0 else 8))
        rgb, a = warp_layer(glass(PANEL, sky, g), quad)
        fr = shadow(fr, a, side * 18, 20, 22, 0.25)
        fr = over(fr, rgb, a)
    # kitob (o'rtada, oldda)
    bw = 470; bh = int(BRGB.shape[0] * bw / BRGB.shape[1])
    bx, by = 540 - bw / 2, 905 + rb
    sk = 18  # yengil perspektiva
    quad = [(bx, by), (bx + bw, by + sk), (bx + bw, by + bh - sk * 0.4), (bx, by + bh)]
    rgbB = BRGB.copy()
    g = sw(118)
    if g is not None:
        hh, ww = rgbB.shape[:2]; yy, xx = np.mgrid[0:hh, 0:ww].astype(np.float32)
        d = xx * 0.55 + yy * 0.85; pos = -200 + g * (hh + ww + 400)
        rgbB = rgbB + (255 - rgbB) * (np.exp(-((d - pos) / 45) ** 2) * 0.5)[..., None]
    rgb, a = warp_layer(rgbB, quad, BA.astype(np.float32))
    fr = shadow(fr, a, 0, 26, 28, 0.4)
    fr = over(fr, rgb, a)
    if rib: fr = over(fr, *rib[1])
    # oldingi bulutlar (narsalar bulutdan chiqib turgandek)
    fg = cv2.resize(big, (int(W * 1.12), int(big.shape[0] * 1.12)))
    ox = (fg.shape[1] - W) // 2 + int(10 * math.sin(t * 0.4))
    fg = fg[:, ox:ox + W]
    y0 = PY0 - int(big.shape[0] * 0.12) + 30
    fgfull = np.zeros_like(fr)
    ys = max(y0, 0); fgfull[ys:] = fg[ys - y0: ys - y0 + H - ys]
    yy = np.arange(H, dtype=np.float32)
    a = np.clip((yy - 1440) / 170, 0, 1)[:, None, None]
    fr = over(fr, fgfull, a)
    return np.clip(fr, 0, 255).astype(np.uint8)

cap = cv2.VideoCapture(CLOUD)
if ONLY is not None:
    cap.set(cv2.CAP_PROP_POS_FRAMES, ONLY); ok, s = cap.read()
    cv2.imwrite(f"{D}/qa5_{ONLY}.jpg", cv2.cvtColor(render(ONLY, cv2.cvtColor(s, cv2.COLOR_BGR2RGB)), cv2.COLOR_RGB2BGR)); sys.exit()
p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                      "-c:v", "libx264", "-crf", "14", "-preset", "medium", "-pix_fmt", "yuv420p", OUT], stdin=subprocess.PIPE)
last = None
for f in range(N):
    ok, s = cap.read()
    if ok: last = cv2.cvtColor(s, cv2.COLOR_BGR2RGB)
    p.stdin.write(render(f, last).tobytes())
p.stdin.close(); p.wait(); print("ok", OUT)
