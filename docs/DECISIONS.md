# Arxitektura qarorlari (DECISIONS.md)

## 1. Stek tanlovi (Gate G1)
- **Tanlov**: Vite + TypeScript (strict) + Preact (`@preact/signals`) + `vite-plugin-pwa` + Tailwind CSS v4.
- **Sabab**: Server kerak emas, toza statik PWA va `<= 120 KB gz` boshlangʻich JS byudjetiga bemalol sigʻadi (Next.js olib tashlandi).

## 2. Shriftlar tanlovi va oʻzbekcha gliflar tekshiruvi
- **Tanlov**: Self-hosted `Bricolage Grotesque` (sarlavha 700/800), `Plus Jakarta Sans` (matn 400/600/700) va `IBM Plex Mono` (kod 400/600).
- **Sabab (2 qator)**: Ushbu uchta shriftning base `latin` `.woff2` toʻplami ichida `U+02BB` (`ʻ`) va `U+02BC` (`ʼ`) belgilari bevosita mavjud boʻlib, jami hajmi `~85 KB` (`<= 120 KB`) boʻldi. `360px` va `1440px` brauzer skrinshotlarida `Oʻzbekiston Gʻoya oʻyna gʻalaba ʼ` aniq va sakrashsiz chizildi.

## 3. Saqlash va oflayn modeli
- **Tanlov**: `localStorage` (`ol.v2` kaliti, `try/catch` himoyasi, migratsiyalar va JSON eksport/import).
- **Sabab**: Roʻyxatdan oʻtishsiz darhol ishga tushadi, brauzer yopilsa ham natija saqlanadi va istalgan qurilmaga JSON fayl orqali koʻchirish mumkin.

## 4. Notional machine va xavfsiz kod ijrosi
- **Tanlov**: `"Qadamlab bajar"` vidjeti va deterministic `"Algo"` AST interpretatori (`src/engine/algo.ts`, `eval` va `new Function` siz, `maxSteps` cheklovi bilan).
- **Sabab**: Har bir qadamda xotira qutilari va chiqish oynasini jonli koʻrsatadi hamda cheksiz sikllarni xavfsiz toʻxtatadi.
