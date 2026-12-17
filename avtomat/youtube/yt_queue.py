#!/usr/bin/env python3
"""YouTube navbati: har hafta KONTENT (am) va TARGET KR (pm) topiklaridan bittadan ishlatilmagan video.

  tanla --slot am|pm [--sana YYYY-MM-DD]   video tanlab yuklaydi, kerak bo'lsa ~90 MB gacha siqadi,
                                            kontakt-varaq va transkript chiqaradi (tavsif yozish uchun)
  push --hafta YYYY-MM-DD --tavsif t.json   haftaning (dushanba–yakshanba) videolarini yt-queue orphan
                                            shoxchasiga push qiladi, manifest.json yozadi, o'tgan kunlarni o'chiradi

TG faqat o'qiladi (xabar yuborilmaydi). Sessiya: TG_SESSION=yt.
"""
import argparse, asyncio, datetime, json, os, pathlib, shutil, subprocess, sys

REPO = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REPO / "avtomat" / "telegram"))
os.environ.setdefault("TG_SESSION", "yt")
import fayl_ol as F  # noqa: E402

USED = REPO / "avtomat" / "youtube" / "ishlatilgan.json"
WORK = pathlib.Path(os.environ.get("YT_WORK", "/tmp/ytq"))
TOPIC = {"am": (15, "KONTENT"), "pm": (14, "TARGET KR")}
VAQT = {"am": "09:00", "pm": "20:00"}
RAW = "https://raw.githubusercontent.com/abdurahimabdunabiyev-a11y/abdurahim/yt-queue/"
MAX_TRY, MAX_DL = 3, 800e6        # har slotga 3 urinish; 800 MB dan katta fayl yuklanmaydi
LIMIT, TARGET_MB = 100e6, 90


def today():
    return datetime.datetime.now(F.TZ).date().isoformat()


def load_used():
    return json.loads(USED.read_text()) if USED.exists() else {"ishlatilgan": {}, "rad": {}}


def save_used(u):
    USED.write_text(json.dumps(u, ensure_ascii=False, indent=1))


def probe(p):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration:stream=codec_type,width,height:stream_tags=rotate:stream_side_data=rotation",
                        "-of", "json", str(p)], capture_output=True, text=True)
    j = json.loads(r.stdout or "{}")
    v = next((s for s in j.get("streams", []) if s.get("codec_type") == "video"), {})
    w, h = v.get("width") or 0, v.get("height") or 0
    rot = abs(int(float((v.get("tags") or {}).get("rotate", 0) or next((sd.get("rotation", 0) for sd in v.get("side_data_list", [])), 0) or 0)))
    if rot in (90, 270):
        w, h = h, w
    has_a = any(s.get("codec_type") == "audio" for s in j.get("streams", []))
    return float(j.get("format", {}).get("duration", 0)), w, h, has_a


async def candidates(c, topic, u):
    """Topikdagi videolar (yangi → eski). Bot tarix o'qiy olmaydi, shuning uchun ID lar bo'yicha o'qiymiz."""
    hi = max([int(k.split(":")[1]) for k in {**u["ishlatilgan"], **u["rad"]}] + [u.get("oxirgi_id", 1650)]) + 400
    out = []
    for i in range(1, hi, 100):
        for m in await c.get_messages(F.TEAM_CHAT, ids=list(range(i, min(i + 100, hi)))):
            if m and F.info(m) and F.thread_of(m) == topic:
                out.append(m)
    if out:
        u["oxirgi_id"] = max(u.get("oxirgi_id", 0), max(m.id for m in out))
    known = {int(k) for k in u.get("vertikal_malum", [])}
    out.sort(key=lambda m: (m.id not in known, F.info(m)[1] > LIMIT, -m.id))  # siqish shart bo'lmaganlari oldin
    return out


def compress(src, dst, dur, has_a):
    a_k = 256 if has_a else 0
    v_k = int(min(20000, TARGET_MB * 8e3 / dur - a_k - 300))
    cmd = ["ffmpeg", "-y", "-v", "error", "-i", str(src), "-c:v", "libx264", "-preset", "slow", "-profile:v", "high", "-pix_fmt", "yuv420p",
           "-b:v", f"{v_k}k", "-maxrate", f"{int(v_k * 1.23)}k", "-bufsize", f"{v_k * 2}k", "-movflags", "+faststart"]
    cmd += ["-c:a", "aac", "-b:a", "256k"] if has_a else ["-an"]
    subprocess.run(cmd + [str(dst)], check=True)
    return v_k


def sheet(src, dst, dur):
    fps = 8 / max(dur, 1)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(src), "-vf", f"fps={fps:.4f},scale=270:-2,tile=4x2", "-frames:v", "1", str(dst)], check=True)


async def cmd_tanla(a):
    sana, (topic, papka) = a.sana or today(), TOPIC[a.slot]
    WORK.mkdir(parents=True, exist_ok=True)
    if (WORK / f"{sana}-{a.slot}.json").exists():
        print(f"{sana}-{a.slot}: oldin tayyorlangan"); return
    u = load_used()
    c = await F.client()
    tried, best = 0, None
    try:
        for m in await candidates(c, topic, u):
            key = f"{topic}:{m.id}"
            if key in u["ishlatilgan"] or key in u["rad"]:
                continue
            name, size, _ = F.info(m)
            if size > MAX_DL:
                u["rad"][key] = f"juda katta ({F.human(size)})"; continue
            if tried >= MAX_TRY:
                break
            tried += 1
            raw = WORK / f"raw_{m.id}.mp4"
            if not (raw.exists() and raw.stat().st_size == size):
                print(f"{key} {name} {F.human(size)} yuklanmoqda…", flush=True)
                await F.fast_download(c, m, raw, 8, lambda d, t: None)
            dur, w, h, has_a = probe(raw)
            vert, ok = h > w, h > w and dur <= 180
            info = dict(m=m, key=key, name=name, size=size, raw=raw, dur=dur, w=w, h=h, vert=vert, has_a=has_a)
            print(f"  {w}x{h} {dur:.1f} s {'MOS' if ok else 'mos emas'}", flush=True)
            if ok:
                best = info; break
            u["rad"][key] = f"{w}x{h}, {dur:.0f} s"
            if best is None or (vert and not best["vert"]) or (vert == best["vert"] and dur < best["dur"]):
                best = info
    finally:
        await c.disconnect()
    if not best:
        save_used(u); sys.exit(f"{papka}: mos video topilmadi")
    u["rad"].pop(best["key"], None)
    u["ishlatilgan"][best["key"]] = {"sana": sana, "slot": a.slot, "fayl": f"{sana}-{a.slot}.mp4", "asl_nom": best["name"]}
    save_used(u)  # darhol band qilamiz: keyingi kun shu videoni qayta tanlamasin
    out = WORK / f"{sana}-{a.slot}.mp4"
    if best["size"] > LIMIT:
        print(f"  siqilmoqda ({F.human(best['size'])} → ~{TARGET_MB} MB)…", flush=True)
        compress(best["raw"], out, best["dur"], best["has_a"])
    else:
        shutil.copy(best["raw"], out)
    sheet(out, WORK / f"{sana}-{a.slot}_sheet.jpg", best["dur"])
    tr = F.transcribe(out) if best["has_a"] else []
    meta = {"sana": sana, "slot": a.slot, "fayl": out.name, "papka": papka, "topik": topic, "asl_nom": best["name"],
            "msg_id": best["m"].id, "kalit": best["key"], "davomiylik_s": round(best["dur"], 1),
            "hajm_mb": round(out.stat().st_size / 1e6, 1), "olcham": f"{best['w']}x{best['h']}", "vertikal": best["vert"],
            "izoh_tg": best["m"].message or "", "transkript": " ".join(s[2] for s in tr)[:1200]}
    (WORK / f"{sana}-{a.slot}.json").write_text(json.dumps(meta, ensure_ascii=False, indent=1))
    print(json.dumps({k: v for k, v in meta.items()}, ensure_ascii=False))
    print("KONTAKT-VARAQ:", WORK / f"{sana}-{a.slot}_sheet.jpg")
    for f in WORK.glob("raw_*.mp4"):
        f.unlink()


def git(*args, cwd, check=True):
    r = subprocess.run(["git", *args], cwd=cwd, capture_output=True, text=True)
    if check and r.returncode:
        sys.exit(f"git {' '.join(args)}: {r.stderr[-400:]}")
    return r


def push(q, msg, force=False):
    git("add", "-A", cwd=q)
    git("-c", "user.name=Claude", "-c", "user.email=noreply@anthropic.com", "commit", "-q", "--allow-empty", "-m", msg, cwd=q)
    for attempt in range(4):
        if git("push", "-q", *(["--force"] if force else []), "origin", "HEAD:yt-queue", cwd=q, check=False).returncode == 0:
            return
        subprocess.run(["sleep", str(2 ** (attempt + 1))])
    sys.exit("yt-queue push bo'lmadi")


def cmd_push(a):
    """--hafta DUSHANBA: shu haftaning 14 ta videosini qo'shadi. O'tgan kunlar fayllari o'chiriladi.
    Avval yangi orphan commit (force) — tarixda eski videolar to'planmaydi, keyin har video alohida push."""
    d0 = datetime.date.fromisoformat(a.hafta)
    kunlar = [(d0 + datetime.timedelta(days=k)).isoformat() for k in range(7)]
    tav = json.loads(pathlib.Path(a.tavsif).read_text()) if a.tavsif else {}
    keep_from = today()
    q = WORK / "queue"
    shutil.rmtree(q, ignore_errors=True); q.mkdir(parents=True)
    git("init", "-q", "-b", "yt-queue", cwd=q)
    git("remote", "add", "origin", git("remote", "get-url", "origin", cwd=REPO).stdout.strip(), cwd=q)
    old = {"videolar": []}
    if git("fetch", "-q", "--depth", "1", "origin", "yt-queue", cwd=q, check=False).returncode == 0:
        git("checkout", "-q", "FETCH_HEAD", "--", ".", cwd=q)
        if (q / "manifest.json").exists():
            old = json.loads((q / "manifest.json").read_text())
    vids = old.get("videolar", [])
    new = []
    for sana in kunlar:
        for slot in ("am", "pm"):
            mp = WORK / f"{sana}-{slot}.json"
            if not mp.exists():
                print(f"{sana}-{slot}: tayyor emas"); continue
            m = json.loads(mp.read_text())
            v = {k: m[k] for k in ("sana", "slot", "fayl", "papka", "asl_nom", "msg_id", "davomiylik_s", "hajm_mb", "olcham", "vertikal")}
            v["vaqt"] = VAQT[slot]
            v["tavsif"] = tav.get(m["fayl"], "")
            v["raw"] = RAW + m["fayl"]
            new.append(v)
    newf = {v["fayl"] for v in new}
    vids = [v for v in vids if v["sana"] >= keep_from and v["fayl"] not in newf]
    keep = {v["fayl"] for v in vids}
    for f in q.glob("*.mp4"):
        if f.name not in keep:
            f.unlink()

    def manifest(lst):
        lst = sorted(lst, key=lambda v: (v["sana"], v["slot"]))
        (q / "manifest.json").write_text(json.dumps({"yangilangan": datetime.datetime.now(F.TZ).isoformat(timespec="minutes"),
                                                     "hafta": f"{kunlar[0]} — {kunlar[-1]}", "videolar": lst}, ensure_ascii=False, indent=1))
    manifest(vids)
    push(q, f"YouTube navbati {kunlar[0]}", force=True)
    for v in new:
        shutil.copy(WORK / v["fayl"], q / v["fayl"])
        vids.append(v); manifest(vids)
        push(q, v["fayl"])
        print("  push:", v["fayl"], flush=True)
    print(RAW + "manifest.json")


def main():
    p = argparse.ArgumentParser()
    s = p.add_subparsers(dest="cmd", required=True)
    t = s.add_parser("tanla"); t.add_argument("--slot", choices=["am", "pm"], required=True); t.add_argument("--sana")
    u = s.add_parser("push"); u.add_argument("--hafta", required=True); u.add_argument("--tavsif", help="JSON: {fayl: izoh}")
    a = p.parse_args()
    if a.cmd == "tanla":
        asyncio.run(cmd_tanla(a))
    else:
        cmd_push(a)


if __name__ == "__main__":
    main()
