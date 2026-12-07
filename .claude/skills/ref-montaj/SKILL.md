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
5. **Subtitr.** Montserrat (600 kichik qator, 800 kalit). Kichik harflar, KATTA HARF EMAS.
   Joyi: top 1120 px (pastki 40% boshlanishi). Kichik qator 46 px oq; kalit so'z ≤124 px
   (uzun so'zda avtomatik kichrayadi), oq yoki brend sariq #F6B52F. So'zlar navbat bilan
   pastdan spring bilan suzib chiqadi. Soya: 0 4px 22px rgba(0,0,0,.55).
   B-roll paytida subtitr chiziq ustida sariq "pill" (44 px, qora matn).
6. **Motion kartochkalar.** Raqam → noldan sanab chiqadi (290 px sariq). Brendlar → chiplar
   ketma-ket sakrab chiqadi. CTA → logo pufakchasi + atrofida to'lqin halqa.
7. **Ovoz.** Faqat nutq (highpass 80, kompressor) + juda past SFX (earshot, −12…−18 dB),
   loudnorm I=−14. Foydalanuvchi so'ramasa fon musiqasi QO'YMA.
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
