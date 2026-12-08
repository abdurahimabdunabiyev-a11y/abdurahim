# 8-dekabr v7: bulutli versiyaning yaxshilangani. Haqiqiy osmon (26112) + haqiqiy bulut dengizi (6805),
# 3D sahna: kamera sekin aylanadi; panellar qalin ramkali, shishasida haqiqiy osmon aksi harakatlanadi;
# kitob — foydalanuvchi surati, qalinligi (sahifalar) bilan; atlas lenta 3D yoritish bilan; DOF, haze, grain.
import sys, math, numpy as np, cv2, subprocess

D = sys.argv[1]
SKYV = f"{D}/ref10/k7_bg.mp4"
CLOUD = f"{D}/ref10/k7_fg.mp4"
BOOK = f"{D}/viral-reel/public/k3_book.png"
OUT = f"{D}/viral-reel/public/k7_base.mp4"
W, H, FPS, N = 1080, 1920, 30, 300
ONLY = int(sys.argv[2]) if len(sys.argv) > 2 else None
rng = np.random.default_rng(7)

def eo(x): x = min(max(x, 0), 1); return 1 - (1 - x) ** 3
def eio(x): x = min(max(x, 0), 1); return x * x * (3 - 2 * x)

# ---------- kamera ----------
F = 2600.0; CAMZ = 2400.0; YS = 1560.0
def make_cam(f):
    t = f / (N - 1)
    yaw = math.radians(-7 + 14 * eio(t))
    dz = -160 * eio(t)  # sekin yaqinlashish
    return yaw, dz
def proj(P, cam):
    yaw, dz = cam
    x, y, z = P
    xr = x * math.cos(yaw) + z * math.sin(yaw)
    zr = -x * math.sin(yaw) + z * math.cos(yaw)
    zc = zr + CAMZ + dz
    return (W / 2 + F * xr / zc, YS + F * y / zc, zc)
def roty(v, a):
    x, y, z = v; return (x * math.cos(a) + z * math.sin(a), y, -x * math.sin(a) + z * math.cos(a))
def add(a, b): return (a[0] + b[0], a[1] + b[1], a[2] + b[2])

# ---------- fon ----------
def background(sky, cf, cam):
    # haqiqiy 4K bulut kadri (vertikal kesilgan), kamera burilishiga mos ozgina siljiydi
    big = cv2.resize(sky, (int(W * 1.16), int(H * 1.16)), interpolation=cv2.INTER_LINEAR).astype(np.float32)
    ox = int(np.clip((big.shape[1] - W) / 2 + cam[0] * 500, 0, big.shape[1] - W)); oy = 20
    out = big[oy:oy + H, ox:ox + W]
    out = 255 * (out / 255) ** 0.92
    return out, None, None

def cloud_key(img):
    """Bulutni osmondan ajratish (yorug'lik/ko'klik bo'yicha) — haqiqiy bulut qirqimi."""
    r, g, b = img[..., 0], img[..., 1], img[..., 2]
    whiteness = np.minimum(r, g) / np.maximum(b, 1)
    a = np.clip((whiteness - 0.78) / 0.20, 0, 1) * np.clip((img.mean(2) - 120) / 60, 0, 1)
    return cv2.GaussianBlur(a, (0, 0), 5.0)

# ---------- panel teksturasi ----------
def panel_cells(pw=700, ph=1440):
    fr = 18
    img = np.zeros((ph, pw, 3), np.float32)
    iw, ih = pw - 2 * fr, ph - 2 * fr
    cols, rows, gap = 6, 24, 14
    cw = iw / cols; half = (ih - gap) / 2; rh = half / (rows // 2)
    cell = np.zeros((ih, iw, 3), np.float32)
    cell[:] = (10, 13, 20)
    # hujayra ichidagi mayda notekislik (haqiqiy kremniy donadorligi)
    n = rng.normal(0, 1.6, (ih, iw, 1)).astype(np.float32)
    cell += n
    lines = np.zeros((ih, iw), np.float32)
    for c in range(1, cols): lines[:, int(c * cw) - 1:int(c * cw) + 2] = 1
    for r in range(1, rows // 2):
        for y in (int(r * rh), int(half + gap + r * rh)): lines[y - 1:y + 1] = 1
    bus = np.zeros((ih, iw), np.float32)
    for c in range(cols):
        for b in range(1, 10): bus[:, int(c * cw + b * cw / 10)] = 1
    fing = np.zeros((ih, iw), np.float32); fing[::5] = 1
    cell += lines[..., None] * np.array([120, 124, 132]) * 0.55 + bus[..., None] * 26 + fing[..., None] * 3
    cell[int(half):int(half + gap)] = (205, 208, 212)
    img[fr:fr + ih, fr:fr + iw] = cell
    # alyuminiy ramka: gradient + yaltirash
    gy = np.linspace(0, 1, ph)[:, None]
    frame_col = (200 - 50 * gy)[..., None] * np.array([1.0, 1.01, 1.04])
    m = np.ones((ph, pw), bool); m[fr:fr + ih, fr:fr + iw] = False
    img[m] = np.broadcast_to(frame_col, (ph, pw, 3))[m]
    img[:3, :] = 240; img[:, :3] = 235  # ichki qirra chaqnashi
    return img
PANEL = panel_cells()

def warp(img, quad, alpha=None, interp=cv2.INTER_LINEAR):
    h, w = img.shape[:2]
    M = cv2.getPerspectiveTransform(np.float32([[0, 0], [w, 0], [w, h], [0, h]]), np.float32(quad))
    rgb = cv2.warpPerspective(img, M, (W, H), flags=interp)
    a = np.ones((h, w), np.float32) if alpha is None else alpha
    a = cv2.warpPerspective(a, M, (W, H), flags=cv2.INTER_LINEAR)
    return rgb, a[..., None]

def over(fr, rgb, a): return fr * (1 - a) + rgb * a

def soft_shadow(fr, a, dx, dy, s, k):
    sh = cv2.GaussianBlur(a[..., 0], (0, 0), s)
    sh = cv2.warpAffine(sh, np.float32([[1, 0, dx], [0, 1, dy]]), (W, H))[..., None]
    return fr * (1 - k * sh)

# ---------- 3D quti (panel / kitob) ----------
def box_faces(center, w, h, d, yaw):
    cx, cy, cz = center
    def P(x, y, z): return add(roty((x, y, z), yaw), center)
    fl = [P(-w / 2, -h, -d / 2), P(w / 2, -h, -d / 2), P(w / 2, 0, -d / 2), P(-w / 2, 0, -d / 2)]
    rs = [P(w / 2, -h, -d / 2), P(w / 2, -h, d / 2), P(w / 2, 0, d / 2), P(w / 2, 0, -d / 2)]
    ls = [P(-w / 2, -h, d / 2), P(-w / 2, -h, -d / 2), P(-w / 2, 0, -d / 2), P(-w / 2, 0, d / 2)]
    tp = [P(-w / 2, -h, d / 2), P(w / 2, -h, d / 2), P(w / 2, -h, -d / 2), P(-w / 2, -h, -d / 2)]
    return fl, rs, ls, tp

def facing(q2):  # ekranda soat yo'nalishi bo'yicha => ko'rinadi
    a = 0
    for i in range(4):
        x1, y1 = q2[i]; x2, y2 = q2[(i + 1) % 4]; a += x1 * y2 - x2 * y1
    return a > 0

def draw_panel(fr, center, yaw, cam, sky, sweep, blur):
    w, h, d = 310, 640, 20
    fl, rs, ls, tp = box_faces(center, w, h, d, yaw)
    q = [proj(p, cam)[:2] for p in fl]
    lay = np.zeros_like(fr); la = np.zeros((H, W, 1), np.float32)
    # yon qirralar (alyuminiy profil)
    for side, shade in ((rs, 150), (ls, 120), (tp, 215)):
        qs = [proj(p, cam)[:2] for p in side]
        if facing(qs):
            tex = np.zeros((40, 40, 3), np.float32) + shade
            r, a = warp(tex, qs); lay = over(lay, r, a); la = np.maximum(la, a)
    if facing(q):
        ph, pw = PANEL.shape[:2]
        # shishada haqiqiy osmon aksi (harakatlanuvchi)
        refl = cv2.flip(sky[:900], 0)
        ox = int((yaw + cam[0]) * 600) % 200
        refl = cv2.resize(refl[:, ox:ox + 880], (pw, ph))
        refl = cv2.GaussianBlur(refl, (0, 0), 3)
        yy, xx = np.mgrid[0:ph, 0:pw].astype(np.float32)
        fres = (0.20 + 0.30 * (1 - yy / ph) + 0.10 * math.sin(yaw + cam[0]))[..., None]
        tex = PANEL.copy()
        inner = (PANEL.mean(2) < 120)[..., None]
        tex = tex + inner * refl * fres
        tex = tex * (1 + 0.06 * ((xx / pw) - 0.5))[..., None]
        if sweep is not None:
            dd = xx * 0.55 + yy * 0.85; pos = -400 + sweep * (ph + pw + 800)
            tex = tex + 255 * 0.40 * np.exp(-((dd - pos) / 90) ** 2)[..., None]
        r, a = warp(tex, q, interp=cv2.INTER_AREA)
        lay = over(lay, r, a); la = np.maximum(la, a)
    if blur > 0:
        lay = cv2.GaussianBlur(lay, (0, 0), blur); la = cv2.GaussianBlur(la, (0, 0), blur)[..., None]
        la = la if la.ndim == 3 else la[..., None]
    fr = soft_shadow(fr, la, 0, 18, 24, 0.22)
    return over(fr, lay / np.maximum(la, 1e-4) * (la > 1e-4), la)

book = cv2.imread(BOOK, cv2.IMREAD_UNCHANGED)
if book.shape[2] == 3: book = np.dstack([book, np.full(book.shape[:2], 255, np.uint8)])
book = cv2.cvtColor(book, cv2.COLOR_BGRA2RGBA).astype(np.float32)
# muqova chetlarini ozgina qirqib toza to'rtburchak qilamiz
BOOKC = book[4:-4, 4:-4, :3]
PAGES = np.zeros((60, 600, 3), np.float32) + (236, 230, 214)
for y in range(0, 60, 2): PAGES[y] *= 0.93 + 0.07 * rng.random()

def draw_book(fr, center, cam, sweep):
    w, h, d = 440, 440 * BOOKC.shape[0] / BOOKC.shape[1], 46
    fl, rs, ls, tp = box_faces(center, w, h, d, 0.0)
    lay = np.zeros_like(fr); la = np.zeros((H, W, 1), np.float32)
    for side in (rs, ls, tp):
        qs = [proj(p, cam)[:2] for p in side]
        if facing(qs):
            tex = PAGES if side is not tp else cv2.rotate(PAGES, cv2.ROTATE_90_CLOCKWISE)
            if side is ls: tex = np.zeros((40, 40, 3), np.float32) + (20, 62, 44)  # orqa (muqova qirrasi)
            r, a = warp(tex, qs); lay = over(lay, r, a); la = np.maximum(la, a)
    q = [proj(p, cam)[:2] for p in fl]
    tex = BOOKC.copy()
    if sweep is not None:
        hh, ww = tex.shape[:2]; yy, xx = np.mgrid[0:hh, 0:ww].astype(np.float32)
        dd = xx * 0.55 + yy * 0.85; pos = -200 + sweep * (hh + ww + 400)
        tex = tex + (255 - tex) * (np.exp(-((dd - pos) / 42) ** 2) * 0.45)[..., None]
    r, a = warp(tex, q, interp=cv2.INTER_CUBIC)
    lay = over(lay, r, a); la = np.maximum(la, a)
    fr = soft_shadow(fr, la, 10, 24, 30, 0.35)
    return over(fr, lay / np.maximum(la, 1e-4) * (la > 1e-4), la)

# ---------- atlas lenta (3D) ----------
STR = [(0.36, 1.0, (0, 150, 184)), (0.31, 0.36, (200, 20, 40)), (-0.31, 0.31, (246, 246, 244)),
       (-0.36, -0.31, (200, 20, 40)), (-1.0, -0.36, (24, 170, 66))]
LIGHT = np.array([0.45, -0.6, -0.65]); LIGHT /= np.linalg.norm(LIGHT)
def ribbon_segments(t, reveal, cam):
    segs = []
    n = 420
    for i in range(n):
        s0, s1 = i / n, (i + 1) / n
        if s1 > reveal: break
        pts = []
        for s in (s0, s1):
            th = -0.75 * math.pi + 2.15 * math.pi * s + 0.18 * t
            R = 500 - 60 * s
            c = (R * math.sin(th), 110 - 520 * s + 40 * math.sin(3 * s - 1.4 * t), -R * math.cos(th) * 0.9 + 60)
            tw = 0.75 * math.sin(3.6 * s - 1.3 * t) + 0.25
            tang = (math.cos(th), -0.18, math.sin(th) * 0.9)
            up = (0.0, -1.0, 0.0)
            # kenglik yo'nalishi: vertikal, tangens atrofida tw ga buralgan
            tx, ty, tz = tang; L = math.sqrt(tx * tx + ty * ty + tz * tz); tx, ty, tz = tx / L, ty / L, tz / L
            nx, ny, nz = ty * up[2] - tz * up[1], tz * up[0] - tx * up[2], tx * up[1] - ty * up[0]
            bw = (up[0] * math.cos(tw) + nx * math.sin(tw), up[1] * math.cos(tw) + ny * math.sin(tw), up[2] * math.cos(tw) + nz * math.sin(tw))
            nrm = (nx * math.cos(tw) - up[0] * math.sin(tw), ny * math.cos(tw) - up[1] * math.sin(tw), nz * math.cos(tw) - up[2] * math.sin(tw))
            pts.append((c, bw, nrm))
        hw = 44 * min(1.0, s0 / 0.06 + 0.15, (1 - s0) / 0.08 + 0.15)
        (c0, b0, n0), (c1, b1, n1) = pts
        z = c0[2]
        view = np.array([0, 0, -1.0])
        nv = np.array(n0)
        if np.dot(nv, view) < 0: nv = -nv
        diff = max(np.dot(nv, LIGHT), 0)
        h = LIGHT + view; h /= np.linalg.norm(h)
        spec = max(np.dot(nv, h), 0) ** 24
        sheen = (1 - abs(np.dot(nv, view))) ** 2
        polys = []
        for a0, a1, col in STR:
            q = []
            for (c, b), aa in (((c0, b0), a0), ((c0, b0), a1), ((c1, b1), a1), ((c1, b1), a0)):
                q.append(proj((c[0] + b[0] * hw * aa, c[1] + b[1] * hw * aa, c[2] + b[2] * hw * aa), cam)[:2])
            col = np.array(col, np.float32) * (0.42 + 0.68 * diff + 0.18 * sheen) + 255 * 0.55 * spec
            polys.append((q, np.clip(col, 0, 255)))
        segs.append((z, polys))
    return segs

def draw_ribbon(fr, segs, zmin, zmax, blur):
    S2 = 3
    rgb = np.zeros((H * S2 // 2, W * S2 // 2, 3), np.float32); a = np.zeros((H * S2 // 2, W * S2 // 2), np.float32)
    k = S2 / 2
    any_ = False
    for z, polys in sorted(segs, key=lambda s: -s[0]):
        if not (zmin <= z < zmax): continue
        any_ = True
        for q, col in polys:
            p = np.int32(np.round(np.array(q) * k * 4))
            cv2.fillConvexPoly(rgb, p, col.tolist(), cv2.LINE_AA, 2)
            cv2.fillConvexPoly(a, p, 1.0, cv2.LINE_AA, 2)
    if not any_: return fr
    rgb = cv2.resize(rgb, (W, H), interpolation=cv2.INTER_AREA); a = cv2.resize(a, (W, H), interpolation=cv2.INTER_AREA)
    if blur > 0: rgb = cv2.GaussianBlur(rgb, (0, 0), blur); a = cv2.GaussianBlur(a, (0, 0), blur)
    a = a[..., None]
    fr = soft_shadow(fr, a, 6, 16, 14, 0.18)
    return over(fr, rgb / np.maximum(a, 1e-4) * (a > 1e-4), a)

# ---------- kadr ----------
GRAIN = [rng.normal(0, 1, (H // 2, W // 2)).astype(np.float32) for _ in range(6)]
def render(f, sky, cf):
    t = f / FPS
    cam = make_cam(f)
    fr, crop, Y0 = background(sky, cf, cam)
    rp = (1 - eo((f - 2) / 46)) * 900
    rb = (1 - eo((f - 14) / 44)) * 900
    rev = eo((f - 20) / 60)
    sw = lambda a: (f - a) / 34 if 0 <= f - a <= 34 else None
    segs = ribbon_segments(t, rev, cam) if rev > 0.002 else []
    fr = draw_ribbon(fr, segs, 260, 9e9, 1.6)
    for side in (-1, 1):
        fr = draw_panel(fr, (side * 318, 40 + rp, 250), -side * math.radians(30), cam, sky, sw(96 + (side + 1) * 5), 0.9)
    fr = draw_ribbon(fr, segs, 40, 260, 0.9)
    fr = draw_book(fr, (0, 70 + rb, 0), cam, sw(116))
    fr = draw_ribbon(fr, segs, -9e9, 40, 0.0)
    # old bulutlar: haqiqiy bulut qirqimi, narsalarning pastini yopadi
    fg = cf.astype(np.float32)
    fgw = cv2.resize(fg, (int(fg.shape[1] * 1.0), int(fg.shape[0] * 1.0)))
    ox = int((fgw.shape[1] - W) / 2 + cam[0] * 1400)
    fgw = fgw[:, ox:ox + W]
    ka = cloud_key(fgw)
    y0 = 1340
    seg = fgw[:H - y0]; ka = ka[:H - y0]
    ramp = np.clip((np.arange(seg.shape[0], dtype=np.float32) - 40) / 160, 0, 1)[:, None]
    ka = ka * np.clip((np.arange(seg.shape[0])[:, None] - 170) / 90.0, 0, 1)  # kitob yozuviga tegmasin
    bottom = np.clip((np.arange(seg.shape[0], dtype=np.float32) - 120) / 150, 0, 1)[:, None] ** 1.2
    ka = np.maximum(ka, bottom)
    region = fr[y0:]
    fr[y0:] = region * (1 - ka[..., None]) + seg * ka[..., None]
    # rang: ozgina iliq yorug'lik, vinyetka, grain
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    sun = np.exp(-(((xx - 900) / 700) ** 2 + ((yy - 150) / 600) ** 2))[..., None]
    fr = fr + sun * np.array([22, 16, 4], np.float32)
    vig = 1 - 0.16 * (((xx - W / 2) / (W / 1.1)) ** 2 + ((yy - H / 2) / (H / 1.1)) ** 2)
    fr = fr * vig[..., None]
    g = cv2.resize(GRAIN[f % 6], (W, H))[..., None]
    fr = fr + g * 3.2
    return np.clip(fr, 0, 255).astype(np.uint8)

skyc, clc = cv2.VideoCapture(SKYV), cv2.VideoCapture(CLOUD)
def rd(cap, last):
    ok, s = cap.read()
    return cv2.cvtColor(s, cv2.COLOR_BGR2RGB) if ok else last
if ONLY is not None:
    skyc.set(cv2.CAP_PROP_POS_FRAMES, ONLY); clc.set(cv2.CAP_PROP_POS_FRAMES, ONLY)
    img = render(ONLY, rd(skyc, None), rd(clc, None))
    cv2.imwrite(f"{D}/qa7_{ONLY}.jpg", cv2.cvtColor(img, cv2.COLOR_RGB2BGR)); sys.exit()
p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                      "-c:v", "libx264", "-crf", "14", "-preset", "medium", "-pix_fmt", "yuv420p", OUT], stdin=subprocess.PIPE)
ls = lc = None
for f in range(N):
    ls = rd(skyc, ls); lc = rd(clc, lc)
    p.stdin.write(render(f, ls, lc).tobytes())
p.stdin.close(); p.wait(); print("ok", OUT)
