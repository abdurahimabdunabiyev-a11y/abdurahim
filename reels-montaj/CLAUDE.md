# Reels Montaj Direktori — Umumiy Qoidalar

## Papkalar
- `input/` — xom videolar (`raw.mp4`), `input/broll/` — B-roll, `input/music.mp3` — fon musiqasi (ixtiyoriy)
- `output/` — tayyor render, EDL, transkript, subtitr, XML va nazorat kadrlari
- `scripts/build_xml.py` — EDL'dan Premiere Pro / DaVinci Resolve uchun XML timeline

## Texnik Standartlar
- **Format:** 1080x1920 (9:16), 30fps yoki 60fps (xom video FPS saqlansin), H.264 (`libx264`), `crf 18`, `yuv420p`.
- **Audio:** AAC 192kbps, 48kHz, ovoz balandligi `-14 LUFS` standartiga normallashtirilsin.
- **Safe Zone (Xavfsiz hudud):** Matn va grafikalar tepadan kamida `220px`, pastdan `380px`, yonlardan `80px` ichkarida tursin (Reels UI tugmalari yopib qo'ymasligi uchun).

## Montaj Uslubi (10/10 Dinamika)
- **Hook (0–3 soniya):** Eng kuchli fikr yoki natija birinchi kadrda bo'lsin. Kirish salomlari kesib tashlansin.
- **Pauzalar:** `0.25 soniya`dan uzun sukunatlar va "mmm", "aaa", takror dubllar avtomatik qirqilsin.
- **Ritm (Pattern Interrupt):** Har 3–5 soniyada kadr o'zgarsin: `100%` -> `112%` zoom (punch-in), B-roll qoplamasi yoki ekranga chiqadigan kalit so'z.
- **Subtitrlar:** Bir vaqtda ekranda 2–4 ta so'z, minimalistik oq/sariq shrift, qora ingichka kontur/soya, ortiqcha 3D effektlarsiz.

## Qat'iy Cheklovlar
- Kesish nuqtalarini faqat matnga qarab emas, audio to'lqin (silencedetect / waveform) bilan solishtirib ol (so'zning oxirgi harfi uzilib qolmasligi uchun kesimdan oldin va keyin `0.06s` bufer qoldir).
- Yakuniy faylni `output/final_reel.mp4` sifatida saqlashdan oldin 3 ta nazorat kadrini PNG qilib chiqarib, tekst joylashuvini tekshir.

## Foydalanuvchining avvalgi qarorlari (ziddiyat bo'lsa shular ustun)
- Zoom **silliq** bo'lsin (punch-in sakrab emas, 0.3 s easing bilan) — sakrab o'zgaradigan zoom rad etilgan.
- Fon musiqasini foydalanuvchi so'ramasa qo'yma (`input/music.mp3` bo'lsa ham avval so'ra).
- Rang tabiiy, filtrsiz. Subtitr — Montserrat, referens uslubidagi blur-in animatsiya.
- Akmal Abdullayev uslubidagi to'liq motion montaj kerak bo'lsa — `/ref-montaj` skilli (Remotion).
- Foydalanuvchida kompyuter yo'q (faqat telefon): yakuniy natija har doim MP4. XML timeline faqat
  so'ralsa (montajchiga berish uchun) qo'shimcha sifatida chiqariladi.
- Raw video omborga (git) qo'shilmaydi.
