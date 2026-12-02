#!/usr/bin/env python3
"""Lidni Telegram'ga yuboradi: guruhdagi "organik lid" papkasiga va menejer(lar)ga shaxsan.
Ishlatish: python3 tg_yubor.py '<json>'   — json: {"ism","tel","insta","xabar","sana","vaqt"}
Token va manzillar scratchpad'da (repoda emas): tg_token, tg_sozlama.json {"chat", "thread", "menejerlar": [chat_id...]}"""
import json, sys, os, urllib.request

S = '/tmp/claude-0/-home-user-abdurahim/95b55091-90bf-59e6-b39c-f98dfd0220b8/scratchpad/'
TOKEN = open(S + 'tg_token').read().strip()
CFG = json.load(open(S + 'tg_sozlama.json'))


def send(chat, text, thread=None):
    body = {'chat_id': chat, 'text': text, 'disable_web_page_preview': True}
    if thread:
        body['message_thread_id'] = thread
    req = urllib.request.Request(f'https://api.telegram.org/bot{TOKEN}/sendMessage',
                                 json.dumps(body).encode(), {'Content-Type': 'application/json'})
    return json.load(urllib.request.urlopen(req, timeout=20))


L = json.loads(sys.argv[1])
matn = ('🟢 ORGANIK LID\n'
        f"👤 {L.get('ism') or '—'}\n"
        f"📞 {L['tel']}\n"
        f"📷 {L.get('insta', '—')} (Instagram)\n"
        f"💬 {L.get('xabar') or '—'}\n"
        + (f"⏰ Qo'ng'iroq: {L['vaqt']}\n" if L.get('vaqt') else '')
        + f"📅 {L.get('sana', '')}")
r = send(CFG['chat'], matn, CFG.get('thread'))
print('guruh:', r.get('ok'), r.get('description', ''))
for m in CFG.get('menejerlar', []):
    r = send(m, matn)
    print('menejer', m, r.get('ok'), r.get('description', ''))
