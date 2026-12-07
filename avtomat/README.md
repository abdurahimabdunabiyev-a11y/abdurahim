# Avtomat ishlar (Premium Solar)

Bu papkada faqat o'zi ishlaydigan avtomatlar turadi. Ssenariy va boshqa qo'l ishlari — repo ildizidagi papkalarda.

- `telegram/` — @premiumsolaruz kanali: navbatdagi postlar (`navbat/YYYY-MM-DD.json`), `poster.py` (due, videosoroq, progrev, natija, statistika), `auditoriya.md` (kanal auditoriyasidan o'rganilganlar).

Rejalashtirilgan vazifalar (claude.ai → Scheduled tasks):
- "Avtomat: TG kanal post (09:00, 15:00, 20:00)" va "(17:45)" — postlarni joylaydi, ertalab dumaloq video so'raydi, kechqurun Xitoy progrevi.
- "Avtomat: TG kanal — haftalik navbat yozish" — har shanba: statistika, auditoriya tahlili, keyingi hafta postlari.
- "Premium Solar lid avtomati" — Instagram DM va izohlardan lid yig'ish (har soat).
- "Avtomat: yozuv so'rovnomasi tahlili" — 8-dekabr 21:15, kirill/lotin natijasi.
Post avtomatlari token shu chat konteynerida turgani uchun shu chatga keladi (fon ishi, chatga xalal bermaydi).
Bot tokeni faqat Google Sheets "Avtomat!B4" da; repo'ga yozilmaydi.
