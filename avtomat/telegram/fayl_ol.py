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

import ssl

import websockets
from telethon import TelegramClient
from telethon.network.connection.tcpobfuscated import ConnectionTcpObfuscated
from telethon.tl.types import DocumentAttributeFilename, DocumentAttributeVideo

# Muhit to'g'ridan-to'g'ri TCP ni yopgan, shuning uchun Telegram Web kabi WebSocket (wss) orqali ulanamiz.
DC_HOST = {1: "pluto", 2: "venus", 3: "aurora", 4: "vesta", 5: "flora"}


class _WSWriter:
    def __init__(self, ws):
        self.ws, self.buf = ws, bytearray()

    def write(self, data):
        self.buf += data

    async def drain(self):
        if self.buf:
            data, self.buf = bytes(self.buf), bytearray()
            await self.ws.send(data)

    def close(self):
        asyncio.ensure_future(self.ws.close())

    async def wait_closed(self):
        await self.ws.wait_closed()


class ConnectionWS(ConnectionTcpObfuscated):
    async def _connect(self, timeout=None, **_):
        uri = f"wss://{DC_HOST[abs(self._dc_id)]}{os.environ.get('TG_WS_SUFFIX', '')}.web.telegram.org/apiws"
        ctx = ssl.create_default_context(cafile=os.environ.get("SSL_CERT_FILE"))
        self._ws = await websockets.connect(uri, subprotocols=["binary"], max_size=None, compression=None,
                                            open_timeout=timeout or 20, ssl=ctx, ping_interval=None)
        self._reader = asyncio.StreamReader(limit=2 ** 26)
        self._writer = _WSWriter(self._ws)
        self._pump = asyncio.ensure_future(self._pump_loop())
        self._codec = self.packet_codec(self)
        self._init_conn()
        await self._writer.drain()

    async def _pump_loop(self):
        try:
            async for msg in self._ws:
                self._reader.feed_data(msg if isinstance(msg, bytes) else msg.encode())
        except Exception:
            pass
        self._reader.feed_eof()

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
    c = TelegramClient(str(HOME / os.environ.get("TG_SESSION", "bot")), aid, ah, connection=ConnectionWS)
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


PART = 1024 * 1024


async def fast_download(c, m, dst, workers, prog):
    """Faylni 1 MB lik bo'laklarga bo'lib, bir nechta ulanish orqali parallel yuklaydi."""
    from telethon.tl.functions.upload import GetFileRequest
    from telethon.tl.types import InputDocumentFileLocation
    from telethon.network import MTProtoSender
    from telethon.tl.functions.auth import ExportAuthorizationRequest, ImportAuthorizationRequest
    from telethon.tl.functions import InvokeWithLayerRequest
    from telethon.tl.alltlobjects import LAYER

    d = m.document
    loc = InputDocumentFileLocation(id=d.id, access_hash=d.access_hash, file_reference=d.file_reference, thumb_size="")
    size, n = d.size, -(-d.size // PART)
    tmp = pathlib.Path(str(dst) + ".part")
    log = pathlib.Path(str(dst) + ".done")  # tayyor bo'laklar: uzilsa, qolgan joyidan davom etadi
    got = set(map(int, log.read_text().split())) if (tmp.exists() and log.exists()) else set()
    if not got:
        with open(tmp, "wb") as f:
            f.truncate(size)
        log.write_text("")

    async def new_sender():
        dc = await c._get_dc(d.dc_id)
        s = MTProtoSender(None, loggers=c._log)
        await s.connect(c._connection(dc.ip_address, dc.port, dc.id, loggers=c._log, proxy=c._proxy))
        if d.dc_id != c.session.dc_id:
            auth = await c(ExportAuthorizationRequest(d.dc_id))
            c._init_request.query = ImportAuthorizationRequest(id=auth.id, bytes=auth.bytes)
            await s.send(InvokeWithLayerRequest(LAYER, c._init_request))
        else:
            # Xuddi shu DC: asosiy sessiya kalitidan foydalanamiz
            await s.disconnect()
            s = MTProtoSender(c.session.auth_key, loggers=c._log)
            await s.connect(c._connection(dc.ip_address, dc.port, dc.id, loggers=c._log, proxy=c._proxy))
        return s

    q = asyncio.Queue()
    for i in range(n):
        if i not in got:
            q.put_nowait(i)
    done = [min(len(got) * PART, size)]
    if got:
        print(f"  davom: {len(got)}/{n} bo'lak oldin yuklangan", flush=True)

    async def worker(s):
        with open(tmp, "r+b") as f:
            while not q.empty():
                i = q.get_nowait()
                for attempt in range(6):
                    try:
                        r = await asyncio.wait_for(s.send(GetFileRequest(loc, offset=i * PART, limit=PART)), 60)
                        break
                    except Exception as e:
                        if attempt == 5:
                            raise
                        await asyncio.sleep(2 + attempt * 2)
                f.seek(i * PART); f.write(r.bytes); f.flush()
                with open(log, "a") as lf:
                    lf.write(f"{i}\n")
                done[0] += len(r.bytes)
                prog(done[0], size)

    senders = [await new_sender() for _ in range(workers)]
    try:
        await asyncio.gather(*(worker(s) for s in senders))
    finally:
        for s in senders:
            await s.disconnect()
    tmp.rename(dst)
    log.unlink(missing_ok=True)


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
            await fast_download(c, m, dst, a.workers, prog)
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
    o.add_argument("--workers", type=int, default=4)
    a = ap.parse_args()
    asyncio.run({"royxat": cmd_royxat, "ol": cmd_ol}[a.cmd](a))


if __name__ == "__main__":
    main()
