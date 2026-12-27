---
name: montaj-pro
description: Kameraga gapiradigan (talking-head) Reels/target videoni to'liq tsikl bilan montaj qilish — qayta aytilgan gaplarni avtomatik topib kesish (takror.py), yuzni topib yozuvni yuzga tushirmaslik (yuz.py, MediaPipe lokal), ritm/ushlab turish qoidalari, va tayyor videoni bitta buyruq bilan tekshirish (tekshir.py: LUFS, qora kadr, silliqlik, harakat, yozuv joyi). Har qanday "montaj qil", xom video, "montajni yaxshila/kuchaytir" so'rovida ref-montaj va silliq-montaj bilan BIRGA ishlat.
---

# Montaj pro — to'liq tsikl

Bu skill IT Reelsmaker plaginining asosiy imkoniyatlarini lokal qiladi (plagin o'rnatilmagan bo'lsa ham ishlaydi).
Foydalanuvchiga javob — o'zbekcha, qisqa. Ovozni eshitmaysan: faqat o'lchangan raqamlarni ayt.

## 0. Foydalanuvchi didi (tarix — takrorlama)
- Uysot "Ijara yoki uy?" (2026-12): v1 Valixonov uslubi, v2 referens Dgc5s0stUIF, v3/v4 ko'p B-roll + grafikalar + rangli qutilar —
  hammasi RAD: "did yo'q, plavnilik yo'q, textlar yuzga chiqib qolgan, arzon ko'rinadi"; stok B-roll, grafik sahnalar, rangli qutilar yoqmadi.
- Shundan keyin tanlangan yo'nalish: **toza, minimal** (v5): faqat spiker, silliq kamera, 2–4 so'zli iboralar bilan oq Montserrat subtitr, yuzdan pastda.
- Qoida: avval eng sodda, toza versiya. Effektni faqat foydalanuvchi so'rasa qo'sh. "Ko'p narsa" = "arzon".
- Kesish: "suxoy kadr" — takror/qayta boshlangan gaplar 100% kesilishi shart (foydalanuvchi buni ikki marta tanqid qilgan).

- 2026-12-27: 3 paket (montaj/uysot_ijara/Pro.tsx, build_pro.py) — har paket bitta referensdan; virtual 2-kamera (keng 1.0 / yaqin 1.24–1.3, kesimda 0.42 s silliq zoom), push/whip o'tishlar, Ken Burns, Mixkit'dan qiziqroq kadrlar (pul mashinasi, kechki shahar dron, qurilish timelapse, kalit, ko'chish). Natijani kutyapmiz.
- yuz.py B-rolldagi portretlarni ham yuz deb oladi (dollar kupyurasidagi Franklin!) — faqat spiker videosida (speaker.mp4) o'lcha.

- 2026-12-27: DhA4Ujuogfb uslubi (Ref3.tsx, build_r3.py): foydalanuvchi o'z B-roll joylashuvini qo'pol montaj sifatida yuboradi (IMG_9546) — kadrlarni ko'rish farqi bilan aniqlab, aynan o'sha vaqtlarga qo'y. Hook: kadr ustida oq karta (qora+qizil InterTight Black), fon bilan birga qimirlaydi. Pul: uchadigan dollarlar; sanagich qizil→sariq; odometr raqamlar. Kamera har ~1.5 s silliq zoom-in/out (foydalanuvchi: "zoom ko'p bo'lsin, dinamika beradi").

- Ref3 v2 tuzatishlari (foydalanuvchi): SFX UMUMAN ishlatma (so'ralmaguncha). Hook kartasi KICHIK: ~640 px kenglik, 1-qator 46 px qora, 2-qator 60 px qizil, padding 20/30, radius 18; yuzlarni yopmasin — yuz.py bilan kadrdagi yuzlarni top, kartani bo'sh joyga qo'y (bu safar top 1470). Zoom faqat kesimlarda (1.0/1.2/1.05/1.16), o'rtada ko'p bo'lmasin.
- DhA4Ujuogfb yozuv o'lchamlari (1080 px'da): kichik subtitr Inter Medium 52/44 px, top ~1180, so'z JOYIDA xira "arvoh"dan aniqlashadi (5 kadr, blur 9→0, scale 1.12→1) — siljimaydi. B-roll katta so'z Inter Bold ≤205 px, o'ngdan 6 kadrda sirpanib kiradi, kichik qator o'ng chetga tekis, 4 kadr keyin. Kalit so'z Inter ExtraBold Italic, harflar chapdan o'ngga joyida chiqadi (1.4 kadr oralig'i).

- 1:1 nusxa so'ralganda: AVVAL referens va o'zingnikini bir xil daqiqalarda yonma-yon kadr qilib solishtir (cmp/side.jpg) va farqlar ro'yxatini tuz. Ref3 v3'da topilgan farqlar: rang (referens qorong'i kino: brightness .8 contrast 1.14 saturate .82 sepia .1 + vinyetka), kichik yozuv bosh YONIDA chapga tekis (left 668, top 640, 50 px) va ko'krakda navbatma-navbat, uzun ibora B-rollda Medium 96 px (qisqa so'z Bold ≤205), pul 6 ta katta xira kupyura, kartochka kichik (~450 px) va kataklar katta (300 px).

- 2026-12-27: foydalanuvchi o'zi yaxshi deb bilgan Uysot videosi — instagram.com/reel/DhSuCDEsuGW (qavatlar haqida). Uslubi: tabiiy rang (grade yo'q), hamma joyda bitta yozuv: katta qalin Inter Bold (≤124 px, kichik harf) + ostida Inter Regular 44 px qator, so'zlar xiralikdan 4 kadrda aniqlashadi; B-roll ko'p, to'liq ekran; oxirida izoh qutisi (yozilayotgan matn) + shisha karta (logo, "Yuborish"→"Yuborildi ✓", "Obuna bo'lish"). Uysot Ref3 v4'da: uchadigan pul olib tashlandi, yaqin-uzoq zoom QO'SHILMAYDI (spiker qimirlamaydi, B-roll faqat 4% sekin surilish).

- 2026-12-27: DhVfxJnooy9 yozuv animatsiyalari (30 fps o'lchangan, Ref3.tsx `Animated`): drop — so'zlar tepadan 26 px xiralik bilan tushadi, kulrangdan oqqa; scramble — harflar aralash tartibda kontur→oq (~9 kadr); slide — "QO'SHTIRNOQLI" so'z o'ngdan 160 px harakat xiraligi bilan; rise — katta so'z pastdan 0.45→1 o'sadi + qizil xira chiziq + 4 sariq burchak nuqta; stack — so'zlar ustma-ust o'ngdan kiradi; cascade — so'zlar zinapoya bo'lib chap-tepadan tushadi. Foydalanuvchi yangi qo'pol montajni isxodnik kanalga tashlaydi (IMG_9554) — B-roll'ni undan kes.

- 2026-12-27: DhC-7nWICX1 uslubi (foydalanuvchi "1:1 qil"): yozuv 2–3 qavat — tepada kichik Inter 500 44px, o'rtada katta Inter 700 ≤136px (−0.05em), pastda kichik 40px; har so'z JOYIDA 6 kadrda xira-kulrangdan oqqa (blur 12→0), siljimaydi. Hook — oq karta (radius 26), qora kichik UPPERCASE + yashil (#7E9B69) katta UPPERCASE. Yashil raqamli doira (oq ramka, pop 0.2→1.08→1), oq yorliq quti chapdan harakat xiraligi bilan, neon yashil o'sish chizig'i, uy belgisi pop, ramkali kichik video karta (3 nuqta) + punktir strelka, yer/uchastka ustiga oq chiziq chiziladi. Kod: montaj/uysot_ijara/Ref3.tsx `Dhc`.

## 1. Tsikl
1. **Xom video → transkript bo'laklari.** silencedetect (−35 dB, 0.25 s) bo'yicha nutq bo'laklari, har birini alohida faster-whisper large-v3 (uz).
   Butun faylni bir martada transkript qilma — takrorlar ko'rinmay qoladi.
2. **Takrorlarni top:** `python3 scripts/takror.py chunks.txt` — "KES" qatorlari xato dubllar, "QOLADIGAN" — oxirgi to'g'ri dubl.
   Ssenariy (PDF) bo'lsa, tartibni ssenariy bo'yicha tekshir: hook → asosiy qism → CTA; ikkinchi hook dubli alohida A/B variant.
3. **SEGS** — qoladigan bo'laklar (0.06 s zaxira), so'zlar orasida 0.05–0.15 s havo.
4. **Yuz:** `python3 scripts/yuz.py speaker.mp4 --fps 1` → "yozuv top >= N". Kamera zoom'i bo'lsa N ni zoom bilan qayta hisobla
   (origin 50% 28%: y' = 538 + (y−538)·zoom). Yozuv hech qachon yuzga tushmaydi; pastdan 300 px bo'sh.
5. **Montaj** — Remotion, `silliq-montaj/shablon/Silliq.tsx` bilan (cameraZoom, softIn/softOut, SmoothScene).
6. **Tekshir:** `python3 scripts/tekshir.py out.mp4 --caption-top N` — hammasi OK bo'lmaguncha yuborma.

## 2. Ritm va ushlab turish (Reels)
- 0–1.5 s: hook gapi + harakat (kamera kirishi). Birinchi kadrda salomlashish, bo'sh pauza yo'q.
- Har 2–4 s da ko'rinish o'zgaradi: kesim, kamera yaqinlashishi yoki (kam) kadr. Minimal uslubda — kamera yaqinlashishi bilan.
- Raqam/urg'u gapida sekin yaqinlashish (+12–16%, 0.6 s), keyin yumshoq qaytish.
- Subtitr: 2–4 so'zli ibora birdan, 6 kadr fade+blur kirish, 4 kadr chiqish; kalit so'z faqat qalinroq (rang emas). Qatorda ≤ 22 belgi.
- CTA oxirgi 3–5 s: bitta aniq harakat (izoh yoki ulashish). Ovoz pasaymaydi.
- Ovoz: −14 LUFS, peak ≤ −1 dBFS. SFX deyarli yo'q (minimalda 2–4 ta juda past whoosh). Musiqa faqat so'ralsa.

## 3. Fayllar
- `scripts/takror.py` — takror/dubl topish
- `scripts/yuz.py` — yuz qutisi va xavfsiz yozuv joyi (model: `~/montaj-models/blaze_face_short_range.tflite`, `pip install mediapipe`)
- `scripts/tekshir.py` — yakuniy tekshiruv (LUFS, qora kadr, silliq.py, motion.py, yuz)
- Namuna: `montaj/uysot_ijara/` (V5.tsx, build5.py — minimal; V4/V3 — rad etilgan variantlar)
