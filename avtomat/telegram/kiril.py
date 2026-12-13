"""O'zbek lotin -> kirill o'girgich (kanal postlari uchun).

Navbatdagi postlar lotinda yoziladi; navbat/yozuv.txt da "kiril" bo'lsa poster.py
ularni kanalga kirillda chiqaradi. HTML teglar, @nomlar, havolalar, brendlar va
qisqartmalar (MC4, MPPT, LONGi...) o'zgarmaydi.

Tekshirish: python3 kiril.py "Assalomu alaykum, aka! Yo'q, Farg'onaga jo'natdik."
"""
import re, sys, pathlib

YOZUV_FAYL = pathlib.Path(__file__).resolve().parent / "navbat" / "yozuv.txt"

# lotinda qoladigan nomlar (kichik harfda solishtiriladi)
BREND = {
    "premium", "solar", "jinko", "jinkosolar", "longi", "era", "trina", "ronma", "deye", "foxess",
    "solax", "ja", "huawei", "growatt", "tiger", "neo", "hi-mo", "telegram", "instagram",
    "youtube", "opis", "infolink", "pv", "magazine", "tesla", "byd", "catl", "canadian",
}

QISQA = {"MPPT", "IEC", "IEA", "ENF", "BC", "AC", "DC", "ERA", "JA", "PV", "OPIS", "HJT", "PERC", "TOPCON",
         "IP", "UV", "LED", "USB", "GPS", "USD", "CNY", "EU", "UL", "TUV", "CE", "N", "P", "OK", "SMS", "PDF", "WN"}
BIRLIK = {"W": "Вт", "kW": "кВт", "kWh": "кВт·соат", "MW": "МВт", "GW": "ГВт", "V": "В", "A": "А"}
APOS = "'ʻʼ‘’`"
UNLI = set("aeiouAEIOU")

BIR = {
    "a": "а", "b": "б", "c": "с", "d": "д", "f": "ф", "g": "г", "h": "ҳ", "i": "и",
    "j": "ж", "k": "к", "l": "л", "m": "м", "n": "н", "o": "о", "p": "п", "q": "қ", "r": "р",
    "s": "с", "t": "т", "u": "у", "v": "в", "w": "в", "x": "х", "y": "й", "z": "з",
}
MAXSUS = [("tsiya", "ция"), ("tsion", "цион"), ("call", "колл")]


def _case(src, dst):
    if src.isupper() and len(src) > 1:
        return dst.upper()
    if src[:1].isupper():
        return dst[:1].upper() + dst[1:]
    return dst


def _soz(w):
    """Bitta lotin so'zini (apostroflar bilan) kirillga o'giradi."""
    out, i, n = [], 0, len(w)
    low = w.lower()
    while i < n:
        c, lc = w[i], low[i]
        nx = low[i + 1] if i + 1 < n else "#"
        nx2 = low[i + 2] if i + 2 < n else "#"
        hit = next(((a, b) for a, b in MAXSUS if low.startswith(a, i)), None)
        if hit:
            out.append(_case(w[i:i + len(hit[0])], hit[1])); i += len(hit[0]); continue
        if lc in "og" and nx in APOS:
            out.append(_case(c, "ў" if lc == "o" else "ғ")); i += 2; continue
        if lc == "s" and nx in APOS and nx2 == "h":
            out.append(_case(c, "с") + "ҳ"); i += 3; continue
        if lc in "sc" and nx == "h":
            out.append(_case(w[i:i + 2], "ш" if lc == "s" else "ч")); i += 2; continue
        if lc == "y" and nx in "oua" and not (nx == "o" and nx2 in APOS):
            out.append(_case(w[i:i + 2], {"o": "ё", "u": "ю", "a": "я"}[nx])); i += 2; continue
        if lc == "y" and nx == "e":
            out.append(_case(w[i:i + 2], "е")); i += 2; continue
        if lc == "e":
            prev = low[i - 1] if i else ""
            out.append(_case(c, "э" if (i == 0 or prev in "aeiou") else "е")); i += 1; continue
        if c in APOS:
            out.append("ъ"); i += 1; continue
        out.append(_case(c, BIR.get(lc, c))); i += 1
    return "".join(out)


def _token(w):
    if any(ch.isdigit() for ch in w):
        return w  # MC4, 620W, 10kVt kabi
    # brend + qo'shimcha: Jinko'ning, Premium Solar'dan, kVt'lik
    for a in APOS:
        if a in w:
            pre, suf = w.split(a, 1)
            if pre.lower() in BREND or (len(pre) > 1 and any(ch.isupper() for ch in pre[1:])):
                return _token(pre) + "-" + _soz(suf)
            break
    if w.lower() in BREND:
        return w
    if w in BIRLIK:
        return BIRLIK[w]
    if w.upper() == w and w in QISQA:
        return w  # MPPT, IEC, ERA, AC
    letters = [ch for ch in w if ch.isalpha()]
    if len(letters) > 1 and any(ch.isupper() for ch in letters[1:]) and any(ch.islower() for ch in letters) and w not in ("kVt", "Vt", "MVt", "GVt"):
        return w  # LONGi, FoxESS kabi aralash yozuv
    return _soz(w)


QORIQ = re.compile(r"(<[^>]+>|https?://\S+|t\.me/\S+|@\w+|&\w+;)")
SOZ = re.compile(r"[A-Za-z][A-Za-z" + APOS + r"\-]*(?:[OoGg][" + APOS + r"]|[A-Za-z])|[A-Za-z]")


def kiril(text):
    if not text:
        return text
    parts = QORIQ.split(text)
    for k in range(0, len(parts), 2):  # juft indekslar — oddiy matn
        parts[k] = SOZ.sub(lambda m: "-".join(_token(x) for x in m.group(0).split("-")), parts[k])
    return "".join(parts)


def yoqilganmi():
    try:
        return YOZUV_FAYL.read_text().strip().lower().startswith("kiril")
    except OSError:
        return False


def yoz(text):
    """Sozlamaga qarab matnni kanal yozuviga o'giradi."""
    return kiril(text) if yoqilganmi() else text


def slot_yoz(slot):
    """Slotning nusxasi — kanalga chiqadigan yozuvda."""
    if not yoqilganmi():
        return slot
    s = dict(slot)
    for k in ("text", "question"):
        if s.get(k):
            s[k] = kiril(s[k])
    if s.get("options"):
        s["options"] = [kiril(o) for o in s["options"]]
    return s


if __name__ == "__main__":
    print(kiril(" ".join(sys.argv[1:]) or sys.stdin.read()))
