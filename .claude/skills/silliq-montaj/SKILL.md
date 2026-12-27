---
name: silliq-montaj
description: Montajni silliq va ko'zga yoqimli qilish qoidalari va tayyor Remotion komponentlari (Silliq.tsx) — yumshoq sahna o'tishlari (zoom+blur), to'xtamaydigan virtual kamera, so'zlarning silliq kirishi/chiqishi, overshoot'siz teglar, va silliqlik o'lchovi (silliq.py). Foydalanuvchi "plavni", "silliq", "plavnilik yo'q", "ko'zga yoqimli", "keskin sakrayapti", "did yo'q" desa yoki har qanday Remotion montajida ALBATTA ishlat (ref-montaj bilan birga).
---

# Silliq montaj

Foydalanuvchi talabi (2026-12): "plavnilik yo'q, did yo'q, textlar yuzga chiqib qolgan... animatsiya, motion hammasi plavni, ko'zga yoqimli bo'lsin. Yo'q dema, imkonini top."

## Qoidalar (o'zgartirma)
1. **Qattiq kesish yo'q (B-roll/grafika).** Har sahna `SmoothScene` bilan: 7 kadr kirish (scale 1.14→1, blur 14→0, opacity), 5 kadr chiqish (blur 10, scale +4%, fade). Spiker ostida qoladi — chiqishda spiker ochiladi.
2. **Kamera to'xtamaydi.** `cameraZoom`: har spiker kesimida +6% dan 0.45 s da yumshoq orqaga, keyin 3.5% sekin drift; kesimlar navbatma-navbat 1.00/1.07 baza. Sakrab punch-in yo'q. B-roll ichida 1.0→1.08 sekin push.
3. **Egrilar bitta to'plamdan:** kirish `E_IN` (0.16,1,0.3,1), siljish `E_MOVE` (sine in-out), chiqish `E_OUT`. Overshoot/bounce/spring YO'Q — foydalanuvchiga "arzon" ko'rinadi.
4. **Yozuv yuzni yopmaydi.** Spiker kadrida yozuv `top ≥ 1100` (ko'krak/stol), xavfsiz zona: tepadan 200, pastdan 300 px. B-rollda odam yuzi bo'lsa ham pastga.
5. **So'zlar:** `softIn` (7 kadr, pastdan 18 px, blur 8→0, 0.92→1), guruh `softOut` (5 kadr). Katta so'z turganda 1→1.03 sekin o'sadi. Qutilar/teglar `boxIn` (0.85→1 + blur), aylanish ≤2°.
6. **Grafik sahnalar ham harakatda:** chiziq `strokeDashoffset` bilan chiziladi (E_MOVE), strelka uchida yorug' nuqta, kamera uchini kuzatib 1.0→1.1 yaqinlashadi. Raqam sanash 0.9 s E_IN.
7. **Rang bir xil:** butun videoda 1 aksent (to'q sariq #F26B21) + 1 ijobiy (yashil #1DB97A) + oq. Hook ham shu palitrada.
8. **SFX:** har o'tishda yumshoq whoosh (Mixkit 175, −22 dB), muhim quti/teg — pop 2356 (−16). Baland emas.

## Ish tartibi
1. `shablon/Silliq.tsx` ni loyihaning `src/` iga ko'chir va undan import qil.
2. Render oldidan QA stillar: yozuv yuzga tushmaganini tekshir.
3. Renderdan keyin o'lcha:
   `python3 .claude/skills/silliq-montaj/scripts/silliq.py video.mp4` — qotgan soniyalar 0 bo'lsin; keskin sakrashlar faqat spiker jump-cut'larida qolsin (B-roll/grafika o'tishlarida emas).
   Qo'shimcha: `python3 .claude/skills/harakat-reel/scripts/motion.py video.mp4` ("nearly still" < 5%).
4. Foydalanuvchi soniyani aytsa ("4-soniyada keskin") — faqat o'sha joyni tuzat.
