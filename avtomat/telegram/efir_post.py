"""Efir progrev postini kanalga joylaydi: python3 efir_post.py <kalit>  (navbat/efir_postlar.json)"""
import json, os, sys, urllib.request, uuid, pathlib
B = pathlib.Path(__file__).parent
d = json.load(open(B / "navbat/efir_postlar.json"))
k = sys.argv[1]; p = d[k]
if p.get("done"):
    print(k, "allaqachon joylangan"); sys.exit()
tok = os.environ["TG_BOT_TOKEN"]
f = {"chat_id": "-1003112759127", "caption": p["text"], "parse_mode": "HTML",
     "reply_markup": json.dumps({"inline_keyboard": [[{"text": "✅ Efirga kelaman", "url": "https://t.me/premiumsolar_lid_bot?start=efir"}]]})}
bd = uuid.uuid4().hex; body = b""
for n, v in f.items():
    body += f"--{bd}\r\nContent-Disposition: form-data; name=\"{n}\"\r\n\r\n{v}\r\n".encode()
body += f"--{bd}\r\nContent-Disposition: form-data; name=\"photo\"; filename=\"a.png\"\r\nContent-Type: image/png\r\n\r\n".encode() + (B / p["image"]).read_bytes() + f"\r\n--{bd}--\r\n".encode()
r = json.load(urllib.request.urlopen(urllib.request.Request(f"https://api.telegram.org/bot{tok}/sendPhoto", body, {"Content-Type": f"multipart/form-data; boundary={bd}"})))
print(k, r.get("ok"), r.get("result", {}).get("message_id"))
if r.get("ok"):
    p["done"] = r["result"]["message_id"]; json.dump(d, open(B / "navbat/efir_postlar.json", "w"), ensure_ascii=False, indent=1)
