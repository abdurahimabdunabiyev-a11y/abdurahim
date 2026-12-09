#!/usr/bin/env python3
"""Telegram guruhidagi katta video fayllarni (2 GB gacha) bot orqali yuklab olish va taxlash.

Bot API faqat 20 MB gacha fayl beradi. Bu skript bot tokeni bilan MTProto (Telethon) orqali
ulanadi, shuning uchun 2 GB gacha bo'lgan fayllarni ham oladi.

Ish tartibi:
  1. Kimdir videoni "Premium Solar + AR media" guruhiga (FAYLLAR topigi) tashlaydi yoki forward qiladi.
  2. `royxat`  — guruhdagi oxirgi video/fayllar ro'yxati (id, nom, hajm, kim, qachon).
  3. `ol ID..` — yuklab oladi, ffprobe bilan o'lchaydi, ovozini matnga aylantiradi,
                 montaj/xom/index.json ga yozadi (taxlash). Keyin montaj qilinadi.

Kalitlar repoda saqlanmaydi:
  ~/.premiumsolar/tg_bot_token   — bot tokeni
  ~/.premiumsolar/tg_api.json    — {"api_id": 123, "api_hash": "..."} (my.telegram.org)
Muhit (yangi konteynerda bir marta):
  python3 -m venv ~/.premiumsolar/venv && ~/.premiumsolar/venv/bin/pip install telethon cryptg
Ishga tushirish:
  ~/.premiumsolar/venv/bin/python avtomat/telegram/fayl_ol.py royxat
  ~/.premiumsolar/venv/bin/python avtomat/telegram/fayl_ol.py ol 1234 1235 --out /katalog
"""
import argparse, asyncio, json, os, pathlib, subprocess, sys, time, datetime

from telethon import TelegramClient
from telethon.tl.types import DocumentAttributeFilename, DocumentAttributeVideo

HOME = pathlib.Path.home() / ".premiumsolar"
REPO = pathlib.Path(__file__).resolve().parents[2]
INDEX = REPO / "montaj" / "xom" / "index.json"
TEAM_CHAT = -1003977481616
FAYLLAR = 12
WHISPER_PY = pathlib.Path.home() / "claude-video-kit/.venv/bin/python"
TZ = datetime.timezone(datetime.timedelta(hours=5))


def creds():
    tok = (HOME / "tg_bot_token").read_text().strip()
    p = HOME / "tg_api.json"
    if not p.exists():
        sys.exit("tg_api.json yo'q: my.telegram.org dan api_id va api_hash kerak.")
    a = json.loads(p.read_text())
    return tok, int(a["api_id"]), a["api_hash"]


async def client():
    tok, aid, ah = creds()
    c = TelegramClient(str(HOME / "bot"), aid, ah)
    await c.start(bot_token=tok)
    return c


def info(m):
    """Video yoki fayl bo'lsa: (nom, hajm, davomiylik) — aks holda None."""
    d = m.document
    if not d:
        return None
    mime = d.mime_type or ""
    name = next((a.file_name for a in d.attributes if isinstance(a, DocumentAttributeFilename)), None)
    dur = next((a.duration for a in d.attributes if isinstance(a, DocumentAttributeVideo)), None)
    if not (mime.startswith("video/") or (name or "").lower().endswith((".mp4", ".mov", ".mts", ".mkv"))):
        return None
    return name or f"video_{m.id}.mp4", d.size, dur


def thread_of(m):
    r = m.reply_to
    if not r:
        return None
    return r.reply_to_top_id or r.reply_to_msg_id


async def last_id(c):
    """Bot tarix o'qiy olmaydi — FAYLLAR topigiga ovozsiz nuqta yuborib, id ni olib, darhol o'chiramiz."""
    m = await c.send_message(TEAM_CHAT, ".", silent=True, reply_to=FAYLLAR)
    await m.delete()
    return m.id


async def scan(c, n):
    top = await last_id(c)
    found = []
    ids = list(range(max(1, top - n), top))
    for i in range(0, len(ids), 100):
        for m in await c.get_messages(TEAM_CHAT, ids=ids[i:i + 100]):
            if m and info(m):
                found.append(m)
    return found


def human(b):
    return f"{b / 1e9:.2f} GB" if b > 1e9 else f"{b / 1e6:.0f} MB"


async def cmd_royxat(a):
    c = await client()
    for m in await scan(c, a.n):
        name, size, dur = info(m)
        who = getattr(m.sender, "first_name", None) or ""
        when = m.date.astimezone(TZ).strftime("%m-%d %H:%M")
        fwd = " (forward)" if m.fwd_from else ""
        print(f"{m.id:>6}  topik {thread_of(m)}  {name:<22} {human(size):>9}  {dur or '?'} s  {who}{fwd}  {when}")
    await c.disconnect()


def ffprobe(p):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration:stream=codec_type,width,height,r_frame_rate",
                        "-of", "json", str(p)], capture_output=True, text=True)
    j = json.loads(r.stdout or "{}")
    v = next((s for s in j.get("streams", []) if s.get("codec_type") == "video"), {})
    return {"duration": round(float(j.get("format", {}).get("duration", 0)), 2),
            "size": f"{v.get('width')}x{v.get('height')}", "fps": v.get("r_frame_rate")}


WHISPER_CODE = r"""
import sys, json, subprocess, numpy as np
from faster_whisper import WhisperModel
raw = subprocess.run(["ffmpeg","-v","error","-i",sys.argv[1],"-ac","1","-ar","16000","-f","s16le","-"],capture_output=True).stdout
a = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
segs, _ = WhisperModel("small", compute_type="int8").transcribe(a, language="uz", vad_filter=True)
print(json.dumps([[round(s.start,2), round(s.end,2), s.text.strip()] for s in segs], ensure_ascii=False))
"""


def transcribe(p):
    if not WHISPER_PY.exists():
        return []
    r = subprocess.run([str(WHISPER_PY), "-c", WHISPER_CODE, str(p)], capture_output=True, text=True)
    try:
        return json.loads(r.stdout.strip().splitlines()[-1])
    except Exception:
        print("transkripsiya xato:", r.stderr[-500:])
        return []


async def cmd_ol(a):
    out = pathlib.Path(a.out); out.mkdir(parents=True, exist_ok=True)
    idx = json.loads(INDEX.read_text()) if INDEX.exists() else {}
    c = await client()
    for mid in a.ids:
        m = await c.get_messages(TEAM_CHAT, ids=mid)
        if not m or not info(m):
            print(mid, ": video topilmadi"); continue
        name, size, _ = info(m)
        dst = out / name
        if dst.exists() and dst.stat().st_size == size:
            print(name, ": oldin yuklangan")
        else:
            t0, last = time.time(), [0]
            def prog(done, total):
                if time.time() - last[0] > 15:
                    last[0] = time.time()
                    print(f"  {name}: {done * 100 // total}%  {done / 1e6 / (time.time() - t0 + 1e-9):.1f} MB/s", flush=True)
            print(f"{name} ({human(size)}) yuklanmoqda…", flush=True)
            await c.download_media(m, file=str(dst), progress_callback=prog)
            print(f"  tayyor: {time.time() - t0:.0f} s")
        meta = ffprobe(dst)
        tr = [] if a.no_text else transcribe(dst)
        idx[name] = {
            "msg_id": m.id, "link": f"https://t.me/c/{str(TEAM_CHAT)[4:]}/{m.id}",
            "kim": getattr(m.sender, "first_name", None), "sana": m.date.astimezone(TZ).isoformat(timespec="minutes"),
            "hajm": human(size), **meta, "matn": " ".join(s[2] for s in tr)[:1500], "segmentlar": tr,
            "izoh": m.message or "",
        }
        INDEX.parent.mkdir(parents=True, exist_ok=True)
        INDEX.write_text(json.dumps(idx, ensure_ascii=False, indent=1))
        print(f"  {meta['size']} {meta['duration']} s — matn: {idx[name]['matn'][:200]}")
    await c.disconnect()


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    r = sub.add_parser("royxat"); r.add_argument("--n", type=int, default=300)
    o = sub.add_parser("ol"); o.add_argument("ids", type=int, nargs="+")
    o.add_argument("--out", default=str(pathlib.Path.home() / "xom"))
    o.add_argument("--no-text", action="store_true")
    a = ap.parse_args()
    asyncio.run({"royxat": cmd_royxat, "ol": cmd_ol}[a.cmd](a))


if __name__ == "__main__":
    main()
