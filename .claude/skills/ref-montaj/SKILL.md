---
name: ref-montaj
description: Gapiruvchi (talking-head) Reels/target videoni referens uslubida (Akmal Abdullayev / Sardorxo'ja Agzamov) Remotion bilan montaj qilish — silliq virtual kamera zoom, 50/50 B-roll, Montserrat ExtraBold so'zma-so'z subtitr, motion kartochkalar (raqam, brend chiplari, logo CTA), tabiiy rang, fon musiqasiz. Foydalanuvchi "/ref-montaj", "Akmal uslubida montaj", "referensdagidek montaj qil", xom video yuborib "montaj qil" desa ishlat.
---

# ref-montaj — referens uslubidagi montaj (Remotion)

Bu skill foydalanuvchi tasdiqlagan uslubni saqlaydi (2026-12, "Xitoy safari" videosi, 2-versiya).
Eski ffmpeg+ASS usuli (montaj-uslubi) RAD ETILGAN: rang g'alati, zoom sakrab, kesish bilinadi,
shrift yomon, motion yo'q. Har doim shu skilldagi Remotion yo'lidan foydalan.

## Uslub qoidalari (o'zgartirma)

1. **Rang — tabiiy.** Hech qanday grade/colortemperature/vignette qo'yma. Asl kadr rangi qoladi.
2. **Virtual kamera — silliq.** Har kesishda zoom navbatma-navbat 1.00 ↔ 1.12, o'tish 0.3 s
   easeOutCubic; segment ichida +0.03 sekin drift. Video boshida 1.18 → 1.0 (0.5 s) kirish.
   Sakrab punch-in YO'Q. transform-origin 50% 30% (yuz).
3. **Kesishlar kam.** Faqat pauza/xatolarni kes (silencedetect -35 dB, 0.12 s). Har gapni bo'lma.
4. **B-roll — 50/50.** Tepada spiker (−110 px siljiydi), pastda B-roll. Panel pastdan wipe bilan
   ochiladi (0.27 s), yopiladi (0.23 s). O'rtada 6 px sariq chiziq markazdan yoyiladi.
   Kadrlar orasida fade QILMA (qora chaqnaydi) — to'g'ridan almashadi, ichida 1.10→1.00 sekin zoom.
   B-roll faqat haqiqiy kadr (broll-topish skill, Mixkit 16:9 asl faylni ishlat, 9x16 emas).
5. **Subtitr (referensdan 10 fps bilan o'lchangan).** Montserrat: kichik qator 500 (Medium) 44 px,
   kalit 800 ≤128 px, letter-spacing −0.03em. Kichik harflar, KATTA HARF EMAS.
   Joyi: top 975 px — ekran o'rtasidan sal pastda, ko'krak ustida (pastga tushirma).
   Animatsiya: har so'z 4 kadrda blur 12→0, scale 1.14→1, opacity 0→1 (easeOutCubic).
   Spring/sakrash YO'Q. Aytilmagan so'z chizilmaydi — qator har so'zda markazga qayta tekislanadi.
   Qadam: kichik qator 3 kadr/so'z, kalit 4 kadr/so'z. Soya: 0 3px 18px rgba(0,0,0,.5).
   B-roll paytida subtitr chiziq ustida sariq "pill" (44 px, qora matn).
6. **Motion kartochkalar.** Raqam → noldan sanab chiqadi (290 px sariq). Brendlar → chiplar
   ketma-ket sakrab chiqadi. CTA → logo pufakchasi + atrofida to'lqin halqa.
7. **Ovoz / SFX (referens tahlili: earshot timeline).** Referenslarda SFX baland (+20 dB bed ustida)
   va zich (har 1–2 s). `shablon/sfx.py`: har kalit so'z chiqishida pop (ui_pop/wide, pop/1,
   ui_pop/blip, pop/3 navbatma-navbat, −9 dB); B-roll blok kirishida whoosh_fast/whip (−8),
   chiqishida swipe/flick (−13); blok ichidagi kadr almashuvida whoosh_fast/tight (−14);
   pill — hover_tick/ping (−13); chiplar — knock/snap ×3 (−7); 100% — riser/snatch + impact/punch;
   CTA — logo_sting/zip_ping; boshida whoosh_big/thump_airy. Nutq har SEGS bo'yicha manbadan
   atrim bilan olinadi (video bilan bir xil kesish), loudnorm'dan keyin aresample=48000
   (aks holda amix ovozni qisqartiradi). Yakun loudnorm I=−14. Fon musiqasi — faqat so'ralsa.
8. **Brend qoidalari** premium-solar-ssenariy skillidan: faktlar to'g'ri, isbotsiz "eng" yo'q.

## Ish tartibi

1. **Xom videoni olish.** Katta fayl bo'lsa foydalanuvchiga: Telegram Saved Messages'ga HD qilib
   yuborib, galereyaga saqlab, kichik faylni yuklash sahifasiga yuklashni ayt
   (https://claude.ai/artifact/6PzZRExTUf4HX2YSkq5nEb). Bo'laklarni yig'ishda HECH NARSANI
   o'chirma, montaj tugaguncha `olingan` qo'yma.
2. **Transkript.** faster-whisper large-v3 (uz), numpy massiv bilan (`av` xatosi bor):
   `~/claude-video-kit/.venv/bin/python` → `WhisperModel("large-v3", compute_type="int8")`.
   Whisper vaqtlari ~0.35 s erta — silencedetect bilan solishtirib siljit (`w(t)=t+0.35`).
3. **SEGS** — silencedetect chegaralari bo'yicha (0.06 s zaxira). Rejani (gaplar, B-roll,
   kartochkalar) foydalanuvchiga qisqa ko'rsat.
4. **Loyiha.** `npx -y create-video@latest --yes --blank --no-tailwind <nom>`, keyin
   `npx remotion add @remotion/media @remotion/fonts`, tsconfig'ga `"resolveJsonModule": true`.
   `shablon/Reel.tsx`, `shablon/Composition.tsx` ni `src/` ga ko'chir.
5. **prep.py** (`shablon/prep.py`) — SEGS, BR (B-roll), CAPS (vaqt, kichik qator, kalit, rang)
   ni yangi videoga moslab tahrirla. U `public/` ga toza spiker videosi, shriftlar, logo, B-roll
   va `src/data.json` ni yozadi. CAPS maxsus qiymatlari: `CHIPS` (brend chiplari), `PERCENT`
   (100% sanash), `CTA` (logo bilan oxirgi chaqiriq). Ovoz (`audio.wav`) — nutq+SFX miksi,
   SEGS bilan bir xil vaqt chizig'ida (montaj-uslubi `shablon_ovoz.py` yoki earshot).
6. **QA stillar** (render oldidan):
   `npx remotion still <id> qa/fN.jpg --frame=N --scale=0.3 --browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`
   (remotion.media yuklanmaydi — har doim `--browser-executable` ber).
7. **Render:** `npx remotion render <id> out/<nom>.mp4 --browser-executable=… --codec=h264 --crf=18 --concurrency=4`
   (35 s video ~2 daqiqa). Keyin 1 fps kontakt-varaq bilan tekshir: qora chaqnash, subtitr
   chiqib ketishi, yuz kesilishi. B-roll chegaralarini 10 fps bilan ko'r.
8. **Yuborish:** SendUserFile. Foydalanuvchi tuzatish aytsa — faqat o'sha joyni o'zgartir.

## Fayllar

- `shablon/Reel.tsx` — butun kompozitsiya (kamera, B-roll panel, subtitr, chiplar, 100%, CTA)
- `shablon/Composition.tsx` — 1080×1920, 30 fps, davomiylik data.json'dan
- `shablon/prep.py` — Xitoy safari misolidagi tayyorlov skripti (SEGS/BR/CAPS ni almashtir)
- `shablon/logo.png` — Premium Solar logo pufakchasi
- Referenslar: instagram.com/reel/DgSSffotFPd, /Dgh0-RtoFDb (Akmal Abdullayev), /DgSYEpHoNaq

## v4 — Yura Sergienko uslubi (foydalanuvchi eng yoqtirgan: shrift animatsiyasi + SFX)

Referenslar: instagram.com/reel/DgfVSK8S-Zh, DgpSfslyQyn, Dgcwpy3ye8A, DgaA1tNSjAE, DgU5-npoH3J
(25 fps da kadrma-kadr o'lchangan). Shu uslub endi standart (`shablon/Reel.tsx` — SmallLine, PillLine, BigWord).

- **Kichik qator:** bir vaqtda 1–2 so'z, kichik harf, Montserrat 600, 60 px, letter-spacing −0.04em,
  oq, yengil soya. Animatsiya YO'Q — so'z aytilgan kadrda qattiq almashadi (har ~0.3–0.5 s).
  Joyi top 985 (kalit so'z bo'lsa 880). Vaqtlar whisper so'z vaqtidan (`shablon/words.py`, +0.35 s).
- **Kalit so'z (videoda 4–5 marta, ko'p emas):** KATTA HARF, Montserrat 800 ≤150 px, to'q sariq gradient
  (#FFD27A→#FFA436→#F26B1D), 3D qalinlik (3 qavat drop-shadow #C8500F/#A9410B/#8C3508 + soya).
  Harflar aralash tartibda pastdan "o'sib" chiqadi: har harf 5 kadr, scale 0→1 + easeOutBack(1.7),
  harflar orasi ≤1.5 kadr, butun so'z ~10 kadrda to'liq. Gradient har harf span'iga beriladi
  (transform'li span'da ota elementning background-clip:text ishlamaydi).
- **B-roll paytida:** so'z KATTA HARFDA, Montserrat 800 74 px oq, chiziq ustida (top HALF−118), qattiq almashadi.
- **Tutuq belgisi:** o‘ g‘ uchun ‘, boshqasi ’ (ya’ni).
- **SFX (earshot timeline):** referenslarda yumaloq "bubble/chat pop" (~450 Hz, nutqdan +7–10 dB),
  boshida sub-bass zarba, o'tishlarda whip whoosh, ba'zan glockenspiel. `shablon/sfx.py`: boshida
  cut_hit/sub; kalit so'zda ui_pop (wide/soft/boop/step) + cut_hit/sub −12 + drip/plink −17;
  B-roll so'zlari almashganda drip/bubble yoki ui_pop/soft −18; B-roll whoosh/flick, chips, 100%, CTA — avvalgidek.
  Har kichik so'zga tovush QO'YMA (referensda yo'q).

## v5 tuzatish (foydalanuvchi: "plavnilik yetishmaydi, SFX yoqimsiz, shrift zerikarli")
- Qattiq almashish RAD ETILDI. Har so'z 5 kadrda silliq kiradi: pastdan 18 px, blur 6→0, scale 0.94→1,
  bezier(0.16,1,0.3,1). B-roll so'zlari 6 kadr, 24 px, scale 0.9→1.
- Muhim so'zlar (Xitoy, baraban, malaka...) sariq, 800, 70 px — qator bir xil bo'lib zeriktirmasin.
- Kalit so'z ushlab turganda 1→1.05 sekin kattalashadi, 4 kadrda blur bilan chiqadi; shu payt kamera +5% silliq yaqinlashadi.
- SFX: sintetik bank (earshot sfx) RAD ETILDI — "yoqimsiz". Faqat haqiqiy yozilgan Mixkit SFX
  (`shablon/sfx_real/`, Mixkit Free License, earshot realness ≥0.89): 2356 dry pop (kalit so'z, −11),
  3115 swoosh (kalit so'z ostida, −22), 168 air sweep (B-roll kirish, −13), 164 sweep (chiqish, −20),
  175 short sweep (kadr almashuvi, −21), 2357 bubble pop (B-roll so'zlari −23, CTA −12),
  1481 cinematic swoosh (100%), 3120 tech slide (boshida). Kam va past — nutqdan baland emas.

## v6 — "Bir Pas" podkasti usuli: so'z odamning ORQASIDA
Referenslar: instagram.com/reel/DgqE3uCRI7a, DgXr1P5IUeC, DgIXB0eo05V, Df7Na9Co6BQ.
- Kalit so'z (4–5 ta) — boshning orqasida, KATTA HARF, 800, ≤230 px, to'q sariq 3D, harflar o'sib chiqadi.
  Shu payt fon oq-qora (grayscale 0.85), blur 3 px, qorong'iroq; odam rangli qoladi (0.3 s silliq o'tish).
- Odamni ajratish: `shablon/mask.py` (mediapipe selfie_multiclass_256x256.tflite, storage.googleapis.com;
  `apt-get install libegl1 libgles2` kerak) → `public/speaker_cut.webm` (VP9 alfa). Remotion'da
  `OffthreadVideo transparent` bilan, spiker bilan bir xil transform ichida, faqat kalit so'z Sequence'larida.
- Referenslarda butun video ostida kinematografik musiqa bor (−14 LUFS mix) — lekin musiqa faqat foydalanuvchi so'rasa.

## "Tabiiy" rejim — foydalanuvchi: "sun'iy intellekt qilgani bilinib qoldi" (yozuv, B-roll, effekt, SFX — hammasi)
`shablon/ReelTabiiy.tsx`, `prep_tabiiy.py`, `sfx_tabiiy.py`. Qoidalar:
- Subtitr: butun ibora (2–4 so'z) birdan, 3 kadr fade; har so'z alohida o'ynamaydi; bitta rang (oq, qora kontur);
  faqat raqam (100%) katta sariq. Tasodifiy sariq so'zlar yo'q.
- Kamera: har segmentda har xil tezlikda sekin dolly (2–6%), 1–2 joyda keskin punch-in (×1.16). Navbatma-navbat zoom yo'q.
- B-roll: 50/50 panel emas — qisqa to'liq ekranli kesmalar (0.6–1.2 s, ovoz davom etadi). Iloji bo'lsa O'Z kadrlari
  (showroom devori, ombor, fura) — xom videodan kesib/yaqinlashtirib olinadi. Stok faqat filmga olib bo'lmaydigan joyga (samolyot, shahar).
- Effektlar yo'q: chiplar, hisoblagich, orqadagi so'z, oq-qora fon, logo puls — olib tashlangan.
- SFX deyarli yo'q (1–2 ta juda past whoosh). Odamga o'xshatadigan eng katta narsa — musiqa (Instagram kutubxonasidan).

## Agzamov 2 qatorli yozuv (DgpoCctKs5w referensi)
- Yozuv ekran o'rtasidan pastroqda (top ≈1060px), markazda, 2 qator:
  1-qator — Inter 700, 64px (raqam bo'lsa 76px), letter-spacing −0.035em;
  2-qator — Inter 400, 44px, gapning davomi.
- Har so'z aytilgan paytda blur 8→0 + opacity bilan 7 kadrda chiqadi; guruh 4 kadrda so'nadi.
- Inter: Google Fonts'ning **latin** subsetini (latin-ext emas!) woff2→ttf qilib `loadFont` bilan yukla.
- Referensdagi AI rasmlar ko'chirilmaydi — B-roll faqat haqiqiy.
- Shablon: `shablon/ReelTabiiy2.tsx`, `shablon/prep_caps2.py`.

## Valixonov "Ko'p sot" uslubi (DgpWM, DgkXe, DgXvE, DgXQN, DgSXq) — foydalanuvchiga 1000% yoqqan
Kadrma-kadr o'lchangan (30 fps):
- **Kamera:** har kesimda (spiker yoki B-roll) 1.14 → 1.0 zoom-out, 0.35 s easeOutCubic, x bo'yicha ±36 px surilish
  (navbatma-navbat chap/o'ng). Keyin sekin 3% drift. Kesimlar qattiq (o'tish effektisiz).
- **Hook:** qizil (#E11D2E) quti, tepada kichik oq qator, ostida katta qalin UPPERCASE; 1–1.5° qiyshiq, soya. Birinchi kadrdan bor.
- **Pop animatsiya** (chip, yorliq, avatar): scale 0.35 → 1.1 → 1.0 (0–4–8 kadr), blur 6 → 0, opacity 3 kadrda.
- **Shisha kartochka** (bayroq/brend ro'yxati): markazda pop bilan chiqadi, 0.4 s turadi, keyin yoy bo'ylab chap tepaga
  uchib 0.5 o'lchamda ustma-ust yig'iladi; video oxirigacha turadi. Oq 2.5px chegara, backdrop-blur 14px, yarim shaffof.
- **Rangli chiplar:** pastel binafsha #7C6CF2, pushti #EF476F, sariq #F59E0B; tepada ustma-ust; rangli glow soya.
- **Qizil/oq yorliqlar** ("LAVOZIMINGIZ / OBRO'YINGIZ"): ikkinchisi oq fon + qizil matn, ±1.2° qiyshiq.
- **Subtitr:** Inter 800, 1-qator katta (≤96px, uzunligiga qarab), 2-qator Inter 400 38px; so'z blur+8→0 va 10px pastdan.
- **Oxiri:** dumaloq logo-avatar (oq ramka) + oq pill nom, pastdan pop bilan; katta CTA so'z.
- **SFX (earshot):** har kartochka/chip/yorliqda "chat pop" (Mixkit 2356, −14 dB), hook boshida qisqa zarb
  (Mixkit 772 "Quick zoom impact", onset 0.13 s, −14 dB), kartochka uchishida qisqa sweep (175, −24 dB).
  Referenslarda ovoz ostida fon musiqa bor — foydalanuvchi so'ramaguncha qo'ymaymiz.
- Referensdagi kino parchalari (Will Smith, DiCaprio) va AI kadrlar ko'chirilmaydi — faqat haqiqiy/litsenziyali B-roll.
- Shablon: `shablon/ReelValixonov.tsx`, `shablon/prep_valixonov.py`, `sfx_real/772.mp3`.
