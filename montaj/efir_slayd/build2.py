"""Efir slaydlari v2 — TZ bo'yicha: 960x1080, margin 60, #101010/#F5F5F5/#C8A96B/#858585, Inter.
Bir xil joylashuv PNG (HTML) va tahrirlanadigan PPTX uchun hisoblanadi."""
import json, html
from PIL import ImageFont
from pptx import Presentation
from pptx.util import Emu, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE

W, H, M = 960, 1080, 60
BG, TX, AC, MU = "#FFFFFF", "#0E2E22", "#1E7A4C", "#7C8B84"
LINE = "#E2E8E4"; CARD = "#F2F6F3"; SUN = "#F5AE28"; LOGO = "logo.png"
FD = "/usr/share/fonts/opentype/inter/"
WT = {500: "Inter-Medium.otf", 600: "Inter-SemiBold.otf", 700: "Inter-Bold.otf"}
CW = W - 2 * M
_f = {}
def font(sz, wt):
    k = (sz, wt)
    if k not in _f: _f[k] = ImageFont.truetype(FD + WT[wt], sz)
    return _f[k]
def wrap(text, sz, wt, width, ls=0.0):
    f = font(sz, wt); out = []
    for para in text.split("\n"):
        cur = ""
        for w in para.split(" "):
            t = (cur + " " + w).strip()
            if f.getlength(t) * (1 + ls) <= width or not cur: cur = t
            else: out.append(cur); cur = w
        out.append(cur)
    return out

# ---------- kontent ----------
B = "Boshlovchi"; V = "Aziz aka"
S = []
def sl(*blocks): S.append(list(blocks))
K = lambda t: ("kick", t)
T = lambda t, sz=72: ("title", t, sz)
U = lambda t: ("sub", t)
L = lambda items: ("list", items)
G = lambda t, sz=170, cap=None: ("big", t, sz, cap)
sl(K("Jonli efir · 25-dekabr"), T("Bugun Xitoyga uchadigan 5 kishini aniqlaymiz", 84), U("Premium Solar jonli efiri"))
sl(K("Chatga yozing"), T("Qayerdan kuzatyapsiz?"), U("Shahar yoki tumaningizni yozing"))
sl(K("Chatga yozing"), T("Premium Solar’ni taniysizmi?", 64), ("opts", [("1", "Taniyman"), ("2", "Tanimayman")]))
sl(K("Bugun efirda"), L(["Premium Solar bilan tanishuv", "Xitoy safari dasturi", "5 g‘olibni xolis mehmonlar tanlaydi", "G‘oliblarga jonli qo‘ng‘iroq"]))
sl(K("Qisqacha tanishuv"), T("Premium Solar", 84), U("Mehmonimiz — Aziz aka, Premium Solar vakili"))
Q = lambda t: ("sub", t)
sl(K("Savol 01"), Q("Premium Solar nima ish qiladi?"), T("Quyosh panellari va invertorlar ulgurji ombori", 60), L(["Xitoydan o‘zimiz olib kiramiz", "Optom narxda tarqatamiz", "Mijozlar: ustalar, do‘konlar, dilerlar"]))
sl(K("Savol 02"), Q("Qaysi brendlar bilan ishlaysiz?"), T("Dunyo brendlari", 60), L(["Panel — Jinko, LONGi, ERA, Ronma, Trina", "Invertor — Deye, FoxESS, SolaX", "Hammasi original, zavod kafolati bilan"]))
sl(K("Rasmiy diler"), T("Biz bu brendlarning rasmiy dilerimiz", 64), U("Dilerlik sertifikatlarini hozir kamerada ko‘rsatamiz"))
sl(K("Savol 03"), Q("Usta nega aynan bizdan oladi?"), T("Kerakli panel omborda tayyor", 60), L(["Doim nalichie bor — obyekt kutib qolmaydi", "Xitoydan to‘g‘ridan-to‘g‘ri — optom narx", "Panelga 30 yil, invertorga 5 yil kafolat"]))
sl(K("Savol 04"), Q("O‘rnatib ham berasizlarmi?"), T("Biz o‘rnatmaymiz — ustalarni ta’minlaymiz", 60), L(["Biz ulgurji ombormiz", "O‘rnatish — ustalarning ishi", "Ustalar, kompaniyalar, dilerlar — bizning mijozlar"]))
sl(K("Savol 05"), Q("Nega aynan Xitoy?"), T("Zavodlarni o‘z ko‘zingiz bilan ko‘rasiz", 60), L(["LONGi, Deye va Ronma zavodlari", "Panel va invertor qanday yasaladi", "Sifat qanday sinovdan o‘tadi"]))
sl(K("Xitoyda 8 kun · 3–4-yanvardan"), ("steps", [("1–2", "LONGi zavodiga ekskursiya"), ("3–4", "Deye zavodiga ekskursiya"), ("5–6", "Ronma zavodiga ekskursiya"), ("7–8", "Sayohat va dam olish")]))
sl(K("Savol 06 · Kim to‘laydi?"), G("100%", 170), U("Samolyot, mehmonxona, ovqat — hammasi Premium Solar hisobidan"))
sl(K("Xitoy safari · yanvar 2027"), G("10", 180), T("kishi Xitoyga boradi", 52), U("5 nafari doimiy hamkorlar, 5 nafari bugun barabandan"))
sl(K("Doimiy hamkorlar · eng ko‘p xarid"), G("5", 200), T("hamkorimiz Xitoyga boradi. Ular kimlar?", 56), U("5-o‘rindan boshlab e’lon qilamiz"))
sl(K("Doimiy hamkor · 5-o‘rin"), G("5-o‘rin", 130), T("Xorazm viloyati Yashil energetika boshqarmasi", 60), U("Xasanboy Roximov"), ("steps", [("Tel", "+998 33 343 •• ••")]))
sl(K("Doimiy hamkor · 4-o‘rin"), G("4-o‘rin", 130), T("Qarriboy Giper Stroy", 60), U("Boburjon Xusayinov"), ("steps", [("Tel", "+998 90 432 •• ••")]))
sl(K("Doimiy hamkor · 3-o‘rin"), G("3-o‘rin", 130), T("Ipak Yo‘li S Service", 60), U("Otabek Sotibov"), ("steps", [("Tel", "+998 99 719 •• ••")]))
sl(K("Doimiy hamkor · 2-o‘rin"), G("2-o‘rin", 130), T("Jinko Energy", 60), U("Sultamurad Janabayev"), ("steps", [("Tel", "+998 94 900 •• ••")]))
sl(K("Doimiy hamkor · 1-o‘rin"), G("1-o‘rin", 130), T("Solar Box", 60), U("Feruz Salomov"), ("steps", [("Tel", "+998 90 607 •• ••")]))
sl(K("O‘yin qoidalari"), L(["5 g‘olibni xolis mehmonlar tanlaydi", "Ism qayta chiqsa — baraban qayta aylantiriladi", "Doimiy hamkor chiqsa ham — qayta aylantiriladi", "G‘olibga darhol qo‘ng‘iroq qilamiz"]))
sl(K("Baraban"), G("400+", 170), U("sharik — har birida mijozning ismi va telefon raqami"))
for g in range(1, 6):
    sl(K(f"{g}-g‘olib"), G(f"0{g}", 170), L(["Mehmon o‘zini tanishtiradi", "Barabanni aylantirib, sharik oladi", "G‘olibga jonli qo‘ng‘iroq"]))
sl(K("Bugungi g‘oliblar"), ("blank", 5))
sl(K("G‘oliblar uchun"), G("27-dekabr", 120), L(["Xorijga chiqish pasporti", "Xorijga chiqishga cheklov yo‘qligi haqida ma’lumotnoma"]))
sl(K("Rahmat"), T("Xolis mehmonlarimizga katta rahmat!", 64))
sl(K("Kuzatib boring"), T("Safardan videolar shu sahifada", 64), U("Obuna bo‘ling — @premiumsolar.uz"))
sl(K("Jonli efir yakuni"), T("Efirga kirgan har biringizga rahmat!", 76), U("Xitoydan ko‘rishguncha"))

# ---------- joylashuv ----------
def layout(blocks):
    items = []; y = 0; prev = None
    gap = {"kick": 28}
    for b in blocks:
        if prev: y += gap.get(prev, 36)
        k = b[0]
        if k == "kick":
            items.append(("bar", y + 9)); items.append(("textx", y, b[1].upper(), 22, 600, AC, 22 * 1.2, 0.18, 52)); y += 27
        elif k == "title":
            lines = wrap(b[1], b[2], 700, CW); lh = b[2] * 1.08
            items.append(("text", y, "\n".join(lines), b[2], 700, TX, lh, -0.03)); y += lh * len(lines)
        elif k == "sub":
            lines = wrap(b[1], 34, 500, CW); lh = 34 * 1.3
            items.append(("text", y, "\n".join(lines), 34, 500, MU, lh, 0)); y += lh * len(lines)
        elif k == "big":
            lines = wrap(b[1], b[2], 700, CW); lh = b[2] * 1.0
            items.append(("text", y, "\n".join(lines), b[2], 700, AC, lh, -0.04)); y += lh * len(lines)
        elif k == "list":
            for it in b[1]:
                items.append(("rule", y))
                lines = wrap(it, 34, 600, CW - 64); lh = 34 * 1.3
                items.append(("num", y + 26, f"{b[1].index(it)+1:02d}"))
                items.append(("textx", y + 22, "\n".join(lines), 34, 600, TX, lh, -0.01, 64))
                y += 44 + lh * len(lines)
            items.append(("rule", y))
        elif k == "blank":
            for i in range(b[1]):
                items.append(("rule", y)); items.append(("num", y + 34, f"{i+1:02d}")); y += 96
            items.append(("rule", y))
        elif k == "steps":
            for lab, t in b[1]:
                items.append(("card", y, 124))
                items.append(("textx", y, lab, 48, 700, AC, 124, -0.03, 32))
                items.append(("textx", y, t, 36, 600, TX, 124, -0.02, 190))
                y += 124 + 16
            y -= 16
        elif k == "opts":
            for n, t in b[1]:
                items.append(("textx", y, n, 140, 700, AC, 140, -0.04, 0))
                items.append(("textx", y + 48, t, 48, 600, TX, 58, -0.02, 130))
                y += 150 + 10
        elif k == "img":
            items.append(("img", y, b[1], b[2])); y += b[2]
        prev = k
    top = 200 + max(0, (780 - y) / 2)  # 200..980 orasida markaz
    return [(it[0], it[1] + top) + it[2:] for it in items]

# ---------- HTML/PNG ----------
def to_html(i, n, items):
    out = []
    for it in items:
        k = it[0]
        if k in ("text", "textx"):
            _, y, t, sz, wt, col, lh, ls = it[:8]; x = M + (it[8] if k == "textx" else 0)
            out.append(f'<div style="position:absolute;left:{x}px;top:{y:.0f}px;width:{W-M-x}px;font-size:{sz}px;font-weight:{wt};color:{col};line-height:{lh:.1f}px;letter-spacing:{ls}em;white-space:pre-line">{html.escape(t)}</div>')
        elif k == "bar":
            out.append(f'<div style="position:absolute;left:{M}px;top:{it[1]:.0f}px;width:36px;height:4px;border-radius:2px;background:{SUN}"></div>')
        elif k == "rule":
            out.append(f'<div style="position:absolute;left:{M}px;top:{it[1]:.0f}px;width:{CW}px;height:1px;background:{LINE}"></div>')
        elif k == "num":
            out.append(f'<div style="position:absolute;left:{M}px;top:{it[1]:.0f}px;font-size:22px;font-weight:600;color:{AC};letter-spacing:.06em">{it[2]}</div>')
        elif k == "card":
            out.append(f'<div style="position:absolute;left:{M}px;top:{it[1]:.0f}px;width:{CW}px;height:{it[2]}px;border-radius:16px;border:1px solid {LINE};background:{CARD}"></div>')
        elif k == "img":
            out.append(f'<div style="position:absolute;left:{M}px;top:{it[1]:.0f}px;width:{CW}px;height:{it[3]}px;border-radius:16px;background:url({it[2]}) center 35%/cover"></div>')
    chrome = f'''<div style="position:absolute;left:0;top:0;width:{W}px;height:10px;background:{AC}"></div><div style="position:absolute;left:0;top:0;width:180px;height:10px;background:{SUN}"></div><img src="{LOGO}" style="position:absolute;left:{M}px;top:{M}px;height:48px">
<div style="position:absolute;right:{M}px;top:{M+12}px;font-size:22px;font-weight:600;letter-spacing:.18em;color:{MU}">JONLI EFIR</div>
<div style="position:absolute;left:{M}px;top:{H-M-62}px;width:{CW}px;height:1px;background:{LINE}"></div>
<div style="position:absolute;left:{M}px;top:{H-M-26}px;font-size:22px;font-weight:500;color:{MU}">Premium Solar</div>
<div style="position:absolute;right:{M}px;top:{H-M-26}px;font-size:22px;font-weight:500;color:{MU}">{i:02d} / {n:02d}</div>'''
    return f'<!DOCTYPE html><html><head><meta charset=utf-8><style>*{{margin:0;padding:0}}body{{width:{W}px;height:{H}px;background:{BG};font-family:Inter;overflow:hidden;position:relative}}</style></head><body>{chrome}{"".join(out)}</body></html>'

# ---------- PPTX ----------
PX = 9525
def rgb(h): return RGBColor.from_string(h[1:])
def tb(s, x, y, w, h, text, sz, wt, col, lh, ls):
    b = s.shapes.add_textbox(Emu(int(x*PX)), Emu(int(y*PX)), Emu(int(w*PX)), Emu(int(h*PX)))
    tf = b.text_frame; tf.word_wrap = True
    for a in ("margin_left", "margin_right", "margin_top", "margin_bottom"): setattr(tf, a, 0)
    mid = lh > sz * 2
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE if mid else MSO_ANCHOR.TOP
    if mid: lh = sz * 1.2
    for j, line in enumerate(text.split("\n")):
        p = tf.paragraphs[0] if j == 0 else tf.add_paragraph()
        p.line_spacing = Pt(lh * 0.75)
        r = p.add_run(); r.text = line
        r.font.size = Pt(sz * 0.75); r.font.bold = wt >= 700; r.font.name = "Inter" if wt < 600 else ("Inter SemiBold" if wt == 600 else "Inter")
        r.font.color.rgb = rgb(col)
        if ls: r.font._rPr.set("spc", str(int(ls * sz * 0.75 * 100)))
    return b
def rect(s, x, y, w, h, fill=None, line=None, radius=None):
    shp = s.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE if radius else MSO_SHAPE.RECTANGLE, Emu(int(x*PX)), Emu(int(y*PX)), Emu(int(w*PX)), Emu(int(max(h,1)*PX)))
    if radius: shp.adjustments[0] = radius / min(w, h)
    if fill: shp.fill.solid(); shp.fill.fore_color.rgb = rgb(fill)
    else: shp.fill.background()
    if line: shp.line.color.rgb = rgb(line); shp.line.width = Emu(PX)
    else: shp.line.fill.background()
    shp.shadow.inherit = False
    return shp
def to_pptx(prs, i, n, items, note):
    s = prs.slides.add_slide(prs.slide_layouts[6])
    s.background.fill.solid(); s.background.fill.fore_color.rgb = rgb(BG)
    rect(s, 0, 0, W, 10, fill=AC); rect(s, 0, 0, 180, 10, fill=SUN)
    s.shapes.add_picture(LOGO, Emu(M*PX), Emu(M*PX), height=Emu(48*PX))
    t = tb(s, W-M-300, M+12, 300, 30, "JONLI EFIR", 22, 600, MU, 26, 0.18); t.text_frame.paragraphs[0].alignment = PP_ALIGN.RIGHT
    rect(s, M, H-M-62, CW, 1, fill=LINE)
    tb(s, M, H-M-26, 400, 30, "Premium Solar", 22, 500, MU, 26, 0)
    t = tb(s, W-M-200, H-M-26, 200, 30, f"{i:02d} / {n:02d}", 22, 500, MU, 26, 0); t.text_frame.paragraphs[0].alignment = PP_ALIGN.RIGHT
    for it in items:
        k = it[0]
        if k in ("text", "textx"):
            _, y, txt, sz, wt, col, lh, ls = it[:8]; x = M + (it[8] if k == "textx" else 0)
            tb(s, x, y, W-M-x, lh*(txt.count("\n")+1)+10, txt, sz, wt, col, lh, ls)
        elif k == "rule": rect(s, M, it[1], CW, 1, fill=LINE)
        elif k == "bar": rect(s, M, it[1], 36, 4, fill=SUN)
        elif k == "num": tb(s, M, it[1], 60, 30, it[2], 22, 600, AC, 26, 0)
        elif k == "card": rect(s, M, it[1], CW, it[2], fill=CARD, line=LINE, radius=16)
        elif k == "img": s.shapes.add_picture(it[2], Emu(M*PX), Emu(int(it[1]*PX)), Emu(CW*PX), Emu(it[3]*PX))
    s.notes_slide.notes_text_frame.text = note

def main():
    global BG, TX, AC, MU, LINE, CARD, LOGO
    notes = json.load(open("notes.json"))
    assert len(notes) == len(S), (len(notes), len(S))
    n = len(S); names = []
    prs = Presentation(); prs.slide_width = Emu(W*PX); prs.slide_height = Emu(H*PX)
    LIGHT = (BG, TX, AC, MU, LINE, CARD, LOGO)
    DARKG = ("#1B6E45", "#FFFFFF", "#F5AE28", "#BFD9CB", "#3B8A62", "#237A4F", "logo_w.png")
    for i, blocks in enumerate(S, 1):
        BG, TX, AC, MU, LINE, CARD, LOGO = DARKG if i in (1, 5, 13, 14, 15, 20, 32) else LIGHT
        items = layout(blocks)
        name = f"v2/{i:02d}"; names.append(name)
        open(f"{name}.html", "w").write(to_html(i, n, items).replace(f'src="{LOGO}"', f'src="../{LOGO}"').replace("url(p/", "url(../p/"))
        to_pptx(prs, i, n, items, notes[i-1])
    prs.save("v2/Premium_Solar_efir_slayd.pptx")
    open("v2/names.txt", "w").write("\n".join(names))

if __name__ == "__main__":
    main()
