# Mazmun va fan aniqligi tekshiruvi (CONTENT_REVIEW.md)

## Avtomatik va kodli tekshiruvlar
- **Barcha 12 Ipak yoʻli bekati (101 dars)** `npm run content:check` orqali tekshirilgan:
  - Har bir darsda `hook -> predict -> interact -> explain -> check` PRIMM tuzilmasi bor.
  - Har bir `explain` bloki `<= 60` soʻz va har bir lugʻat taʼrifi `<= 25` soʻz.
  - Har bir `terms[]` bogʻlanishi `src/content/glossary.ts` (52 ta atama) bilan sinxron.
  - Har bir `stepper` misoli `traceAlgo()` interpretatorida xatosiz bajariladi.
- **23 ta oʻyin dvigateli (`src/games/*/engine.ts`)**:
  - Barcha 23 ta oʻyinning sof dvigatellari va mos daraja yechuvchilari `npm run test:node` (42+ subtest) orqali tekshiriladi.
  - Har bir bekatda `STATION_BOSS_BY_TRACK` interaktiv Boss tekshiruvi hamda amaliy bekat loyihasi eksporti (`.html`, `.svg`, `.csv`, `.json`, `.algo`, `.txt`) mavjud.

## Qoʻlda koʻrib chiqish uchun (// VERIFY)
- Yangi qoʻshilgan 1–5 hamda 8–12 bekatlar darslarining badiiy-uslubiy ravonligi va terminlar izchilligi ona tili muharriri bilan yakuniy koʻrikdan oʻtkaziladi (`docs/REVIEW_UZ.md`).
- `Sahifa nusxasi` (`<iframe sandbox="">`) va `Guliston` / `Toshkent` yuklab olinadigan `.html` fayllari turli brauzerlarda ochib koʻrilishi tavsiya etiladi.
