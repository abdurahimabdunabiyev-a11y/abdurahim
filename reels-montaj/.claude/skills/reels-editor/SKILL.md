---
name: reels-editor
description: Xom vertikal videodan (input/raw.mp4) pauzalarsiz, dinamik zoom, ovoz tozalash va subtitrli 10/10 Reels yig'uvchi to'liq sikl. So'ralsa Premiere Pro / DaVinci Resolve uchun XML timeline va SRT ham chiqaradi.
---

# Reels Montaj Pipeline Sikli

Foydalanuvchi video montajini so'raganda quyidagi 5 bosqichni qat'iy ketma-ketlikda bajar.
`reels-montaj/CLAUDE.md` dagi standartlar va "Foydalanuvchining avvalgi qarorlari" bo'limi majburiy.

Ikki rejim:
- **MP4 (standart):** yakuniy `output/final_reel.mp4`.
- **XML (faqat "XML", "Premiere", "DaVinci", "timeline" so'ralganda):** render o'rniga
  `output/timeline.xml` + `output/subs.srt` (6-bosqich).

## 1-bosqich: Tahlil va Transkripsiya
1. `ffprobe` orqali `input/raw.mp4` o'lchami, FPS va audio oqimini tekshir.
2. So'zma-so'z vaqt belgilarini `output/transcript.json` ga chiqar. Bu muhitda: faster-whisper
   large-v3 (`~/claude-video-kit/.venv/bin/python`, `language="uz"`, `word_timestamps=True`,
   audioni numpy massiv qilib ber). O'zbek nutqini noto'g'ri yozadi — matnni ma'no bo'yicha tuzat.
3. `ffmpeg -af silencedetect=noise=-35dB:d=0.25` bilan jimjitlik intervallarini aniqlab, transcript
   bilan birlashtir (whisper vaqtlari ~0.3 s erta bo'lishi mumkin — silencedetect bo'yicha siljit).

## 2-bosqich: Tahrir Rejasi (EDL — `output/edl.json`)
1. Takrorlangan muvaffaqiyatsiz dubllarni olib tashla (faqat oxirgi to'g'ri variantini qoldir).
2. Kesim ro'yxatini tuz:
   ```json
   {
     "sequence_name": "Reels_Cut_01",
     "segments": [
       { "start": 0.42, "end": 4.85, "scale": 100.0, "note": "Hook" },
       { "start": 5.10, "end": 9.30, "scale": 112.0, "note": "Punch-in zoom" }
     ]
   }
   ```
   - `start` va `end` vaqtlari `0.06s` audio bufer bilan.
   - Har 2-kesimda `scale: 112` (zoom) — MP4 rejimida silliq o'tish bilan (0.3 s easeOutCubic).
   - `input/broll/` da videolar bo'lsa, mavzuga mos joylarga 2–3 soniyalik B-roll qo'shilsin
     (bo'lmasa `broll-topish` skilli bilan haqiqiy kadr top).
3. Rejani foydalanuvchiga qisqa ko'rsat (kesimlar soni, davomiylik, B-roll joylari).

## 3-bosqich: Ovozni Tozalash va Balanslash
1. Nutqni tozalash va kompressiya qilish:
   `highpass=f=80, lowpass=f=12000, afftdn=nf=-25, acompressor=threshold=-18dB:ratio=3:attack=5:release=50, loudnorm=I=-14:TP=-1.5:LRA=11`
   (loudnorm'dan keyin `aresample=48000` qo'y.)
2. `input/music.mp3` mavjud bo'lsa va foydalanuvchi musiqani tasdiqlasa, nutq ostida `-24dB` darajada aralashtir.

## 4-bosqich: Yig'ish va Subtitr Qo'yish
1. `output/edl.json` asosida segmentlarni kesib, birlashtir (`output/rough_cut.mp4`). Video va audio
   bir xil kesimlar bilan (trim/atrim) — sinxron buzilmasin.
2. Qisqa (2–4 so'zli) subtitrlarni Safe Zone ichida burn-in qil va `output/final_reel.mp4` ni render qil.
   Motion talab qilinsa (silliq zoom, blur-in matn, 50/50 B-roll, motion kartochkalar) —
   `ref-montaj` skillidagi Remotion shablonidan foydalan.

## 5-bosqich: Sifat Nazorati (QA Loop)
1. `output/final_reel.mp4` dan 2-soniya, o'rta qism va oxirgi qismdan 3 ta kadrni
   (`output/qa_1.png`, `qa_2.png`, `qa_3.png`) eksport qil va Read bilan ko'r.
2. Tekshir: subtitrlar ekrandan va Safe Zone'dan chiqib ketmaganmi, kadr nisbati buzilmaganmi,
   B-roll chegarasida qora kadr yo'qmi, ovoz uzilmaganmi (silencedetect bilan).
3. Muammo bo'lsa, tuzatib qayta render qil; hammasi joyida bo'lsa, yakuniy natija va video
   davomiyligini foydalanuvchiga hisobot ber va faylni SendUserFile bilan yubor.

## 6-bosqich (faqat XML rejimi): Premiere Pro / DaVinci Resolve timeline
1. `python3 reels-montaj/scripts/build_xml.py output/edl.json input/raw.mp4 output/timeline.xml`
2. Subtitrlarni `output/subs.srt` qilib yoz (2–4 so'zli bloklar, EDL bo'yicha qayta hisoblangan vaqt).
3. Foydalanuvchiga: XML'ni montajchi `raw.mp4` bilan bir papkada ochishi kerakligini ayt
   (pathurl absolyut yo'l — boshqa kompyuterda "relink" qilinadi).
