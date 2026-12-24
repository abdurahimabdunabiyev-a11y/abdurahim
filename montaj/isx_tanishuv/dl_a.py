import asyncio, sys, os
sys.path.insert(0, '/home/user/abdurahim/avtomat/telegram')
import fayl_ol as F
D='/tmp/claude-0/s/172612407861/scratchpad/isx/a/'
HEAD=24; TAIL=2
async def one(c, m, sem):
    async with sem:
        dst = D + m.file.name
        if os.path.exists(dst + '.ok'): return
        size = m.file.size; MB=1024*1024
        with open(dst, 'wb') as fo:
            fo.truncate(size)
            fo.seek(0)
            async for ch in c.iter_download(m.media, offset=0, limit=HEAD, request_size=MB): fo.write(ch)
            off = (size // MB - TAIL + 1) * MB if size > (HEAD+TAIL)*MB else HEAD*MB
            fo.seek(off)
            async for ch in c.iter_download(m.media, offset=off, request_size=MB): fo.write(ch)
        open(dst + '.ok', 'w').write('1'); print('ok', m.file.name, flush=True)
async def main():
    c = await F.client()
    ids=[21,22,23,24,25,26,27,28,33,37,38,40,41,42,43,44,45,46,47,48,51,52,54]
    ms = await c.get_messages(-1005869091683, ids=ids)
    sem = asyncio.Semaphore(4)
    await asyncio.gather(*[one(c, m, sem) for m in ms if m and m.file])
asyncio.run(main())
