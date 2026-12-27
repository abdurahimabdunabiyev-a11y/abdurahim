#!/usr/bin/env python3
"""Qayta aytilgan gaplarni (dubl, gap boshini qayta boshlash) topish.
Kirish: chunks.py chiqishi (qatorlar: "  s-e  matn"), yoki JSON [[s,e,matn],...].
Qoida: ketma-ket bo'laklar matni o'xshash (difflib >= 0.55) yoki biri ikkinchisining boshi bo'lsa — oldingisi xato dubl, OXIRGISI qoladi."""
import sys, re, json, difflib
def norm(t): return re.sub(r"[^a-zа-яё0-9ʻ‘' ]", "", t.lower()).strip()
def load(p):
    txt = open(p, encoding="utf-8").read()
    if txt.lstrip().startswith("["): return [tuple(x) for x in json.loads(txt)]
    out, f = [], None
    for ln in txt.splitlines():
        if ln.startswith("=="): f = ln[2:].strip(); continue
        m = re.match(r"\s*([\d.]+)-\s*([\d.]+)\s+(.*)", ln)
        if m: out.append((float(m[1]), float(m[2]), m[3], f))
    return out
ch = load(sys.argv[1]); keep = []
for i, c in enumerate(ch):
    a = norm(c[2]); drop = False
    for j in range(i + 1, min(i + 4, len(ch))):
        if len(c) > 3 and len(ch[j]) > 3 and ch[j][3] != c[3]: break
        b = norm(ch[j][2]); r = difflib.SequenceMatcher(None, a, b).ratio()
        pre = len(a) >= 6 and (b.startswith(a[: max(6, int(len(a) * 0.6))]))
        if r >= 0.55 or pre: drop = True; print(f"KES  {c[0]:6.2f}-{c[1]:6.2f}  {c[2]}   (takror: {ch[j][0]:.2f} dagi bilan, o'xshashlik {r:.2f})"); break
    if not drop: keep.append(c)
print("\nQOLADIGAN:")
for c in keep: print(f"  {(c[3]+' ') if len(c)>3 and c[3] else ''}{c[0]:6.2f}-{c[1]:6.2f}  {c[2]}")
