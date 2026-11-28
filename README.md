# Oʻyna va oʻrgan — IT-Akademiya

Oʻzbek (lotin) tilidagi oflayn-first interaktiv IT-akademiya. Vite, TypeScript, Preact, `@preact/signals`, Tailwind CSS v4 va `vite-plugin-pwa` asosida qurilgan.

## Asosiy buyruqlar
- `npm run dev` — lokal server (`http://localhost:3000`)
- `npm run test:node` — dvigatellar va daraja yechuvchilari uchun Node unit-testlar
- `npm run content:check` — darslar, apostrof (`ʻ`/`ʼ`), lugʻat va oʻyin yechimlarini tekshirish
- `npm run typecheck && npm run lint` — TypeScript strict va ESLint chegaralari
- `npm run build && npm run budget:check` — ishlab chiqarish yigʻimi va hajm byudjeti

## 10 daqiqada yangi dars qoʻshish
1. `src/content/tracks/<bekat>.ts` faylida `LessonDefinition` obyektini qoʻshing (`hook`, `predict`, `interact`, `explain`, `check`).
2. `explain.body` `<= 60` soʻz boʻlishiga va barcha `terms` ID lari `src/content/glossary.ts` da mavjudligiga ishonch hosil qiling.
3. `npm run content:check` orqali tekshiring.

## 10 daqiqada yangi oʻyin qoʻshish
1. `src/games/<oyin-id>/engine.ts` (sof TypeScript, DOM/Preact siz) va `levels.ts` (kamida 15 daraja) yarating.
2. `src/games/<oyin-id>/<Oyin>Game.tsx` komponentini `GameShell` ichiga oʻrang va `src/games/catalog.ts` da `playable: true` qiling.
3. `src/routes/GameRoutePage.tsx` da dinamik `import()` qoʻshing (har bir oʻyin `<= 50 KB gz` alohida chunk boʻlishi uchun).
