# Phase 0 Audit (`AUDIT.md`) — Oʻyna va oʻrgan

Дата аудита: 2026-11-29  
Режим: агентный (локальный репозиторий `/app/applet`, терминал, Playwright + `axe-core`).

---

## 1. Стек и структура репозитория (по факту на диске)

- **Активное приложение (`src/`, `index.html`, `vite.config.ts`)**: Vite `8.4.0` + TypeScript `5.9.3` (`strict`, `noUncheckedIndexedAccess`) + Preact `11.2.0` + `@preact/signals` `2.11.4` + Tailwind CSS v4 (`@tailwindcss/vite` `4.3.5`) + `vite-plugin-pwa` `2.0.0` (Workbox `generateSW`) + self-hosted `@fontsource/*` + Lucide/Phosphor icons + Vitest/Node `tsx --test`.
- **Неиспользуемые остатки исходного Next.js шаблона на диске**: каталоги `app/` (`[locale]`, `manifest.ts`, `robots.ts`, `sitemap.ts`, `offline`, `not-found.tsx`), `components/`, `lib/`, `content/` — не подключены к сборке Vite (`tsconfig.json` и `vite.config.ts` используют только `src/`), но содержат остаточные вхождения `Mirzo` и должны быть очищены в Фазе 2 (R1).
- **Контент в `src/`**:
  - `12` остановок маршрута (`src/content/tracks.ts`), `101` PRIMM-урок (`src/content/tracks/*.ts`), `54` термина глоссария (`src/content/glossary.ts`).
  - `23` игры в `src/games/*/` (чистые движки `engine.ts`, без DOM/Preact, `43/43` unit-теста в `npm run test:node`).
  - `src/engine/algo.ts` — безопасный детерминированный AST-интерпретатор (без `eval`/`new Function`).
  - `vercel.json` — уже настроены CSP (`default-src 'self'`), `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Cache-Control: immutable` для `/assets/*`.

---

## 2. Аудит R1 («Mirzo») — измерено `grep -rniE "mirzo|мирзо"`

- `src/`: **0** совпадений.
- `scripts/`: **0** совпадений.
- `docs/`: **0** совпадений.
- `index.html`, `metadata.json`, `public/icon.svg`: **0** совпадений.
- **Остаточные совпадения вне `src/` (требуется очистка в Фазе 2)**:
  - `app/`: **11** совпадений
  - `components/`: **27** совпадений
  - `content/`: **4** совпадений
  - `public/assets/aistudio/`: **58** совпадений (вложенные пользователем файлы брифов — архивные вложения, не попадают в `dist/` благодаря `globIgnores: ['assets/aistudio/**']`)

---

## 3. Аудит R2 (Очки, XP, серии, звёзды, ранги/«daraja», таймеры) в `src/`

Измерено `grep -rniE` по `src/`, `index.html`, `metadata.json`:
- `\bxp\b`: **34** совпадения (`src/engine/store.ts`, `src/engine/badges.ts`, `src/ui/Shell.tsx`, `src/routes/HomePage.tsx`, `src/routes/LessonPage.tsx`, `src/routes/TrackPage.tsx`, `src/routes/ProfilePage.tsx`, `src/games/GameShell.tsx`, `src/content/stationExtras.ts`).
- `daraja`: **112** совпадений (смешаны два смысла: ранг игрока `1-daraja`/`daraja-3` в `store.ts`/`Shell.tsx`/`ProfilePage.tsx` и номера головоломок `1/15 daraja` в UI-компонентах игр — требуется полное удаление ранга игрока и замена слова `daraja` на `topshiriq`/`bosqich` по R2/R9).
- `\bketma-ket\b` и `streak`: **20** + **69** совпадений (`src/engine/store.ts`, `src/ui/Shell.tsx`, `src/routes/HomePage.tsx`, `src/engine/badges.ts`, `src/ui/icons.tsx` `EmberStreakIcon`).
- `yulduz`: **21** совпадение (`stars` 1–3 за уровни игр, `totalStars` в шапке/профиле, бейджи `ilk-yulduz`, `uch-yulduz`, `yulduz-15`, `yulduz-30`).
- `score`: **35** совпадений (`masteryScore` в уроках + `perfScore` совместимости ПК/безопасности).
- `\bball\b`: **69** совпадений (преимущественно в старых файлах / уроках про оценки в таблицах `andijon.ts` — нужно пересмотреть каждый вручную на гейте G2).
- `points`: **48** совпадений (технические координаты `points` в SVG `polygon points=` и k-NN `initialPoints`/`testPoints` в `modelni-orgat`; не очки, но подлежат учёту на G2).
- **Таймер давления**: `src/games/tezkor-bit/TezkorBitGame.tsx` содержит опциональный 60-секундный таймер; по R2 режим таймера-давления должен быть удалён/переведён в спокойную практику без обратного отсчёта.

---

## 4. Замеры производительности и бандла («до» изменений по мега-промпту)

Измерено командой `npm run verify` (`vite build` + `scripts/check-budgets.mjs`):
- Initial JS (entry + preloads): **64.57 KB gz** (укладывается в лимит ≤ 70 KB gz из раздела 8!).
- CSS total: **17.82 KB gz** (≤ 25 KB gz).
- Первоэкранные латинские `.woff2` шрифты (`Bricolage Grotesque`, `Plus Jakarta Sans`, `IBM Plex Mono`): **108.2 KB** raw (`<= 120 KB`).
- Все 23 игровых чанка: **3.23 – 6.50 KB gz** каждый.
- Workbox precache: **78 записей (1113.86 KiB)**.
- **Lighthouse Mobile (Perf/A11y/BP/SEO) и реальный Slow 4G/CPU×4 замер**: **НЕ ПРОВЕРЕНО** (в контейнере отсутствует CLI `lighthouse`, `which lighthouse` → не найден).

---

## 5. Замеры доступности (`axe-core` v4.14.1 через Playwright Chromium, `1440×900`)

| Маршрут | Violations | Passes |
|---|---|---|
| `/` | 0 | 29 |
| `/yol` | 0 | 35 |
| `/dars/samarqand-1` | 0 | 30 |
| `/oyin/robot-labirint` | 0 | 34 |
| `/oyinlar` | 0 | 34 |
| `/lugat` | 0 | 33 |
| `/men` | 0 | 35 |

Примечания a11y и UX к доработке в Фазах 1–6:
- Нет переключателя «режим для дислексии» (шрифт + интервалы) и переключателя языков `uz`/`ru`/`en` в UI.
- На странице `/men` кнопка сброса называется `Natijani tozalash` (по разделу 10 переименовать в `Taraqqiyotni oʻchirish` с подтверждением).
- Иконки и бренд-пакет (R8 / раздел 9): отсутствуют `/favicon.ico`, `/manifest.webmanifest` (сейчас имя по умолчанию `vite-plugin-pwa`), `/icon-192.png`, `/icon-512.png`, `/icon-maskable-512.png`, `/og-image.png`, `/sitemap.xml`, `/robots.txt` в корневой раздаче, а также парные `<meta name="theme-color" media="(prefers-color-scheme: light|dark)">`.
- Оставшиеся пробелы по мега-промпту: модель мастерства без баллов (`Boshlanmagan` → `Mashq qilinmoqda` → `Oʻzlashtirildi` с подтверждением через ≥ 2 дня), ленивый реальный Python-раннер (Pyodide Web Worker) для ступеней с Python и дружелюбные ошибки на узбекском, галерея «Mening loyihalarim», режим «Oʻqituvchi uchun» (`@media print` + печатный сертификат без баллов), локализация `ru`/`en` (минимум оболочка + ступени 1–2), расширение уроков по 8-шаговому формату (`Maqsad → Hikoya → Namuna → Taxmin qil → Tartibla → Yoz → Xatoni top → Xulosa`) и очистка остаточных каталогов `app/`, `components/`, `lib/`, `content/`.
