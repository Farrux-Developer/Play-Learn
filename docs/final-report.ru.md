# Финальный отчёт: часть 8 из 8

14 декабря 2026. Решения и их причины описаны в
`docs/superpowers/specs/2026-12-13-finale-design.md`, устройство проекта в `CLAUDE.md` и `README.md`.

## Сторонние 3D-ассеты

Сторонних моделей, текстур, HDRI и звуков нет: вся графика построена кодом. Чужое здесь только
библиотеки, иконки и шрифты. Этот же список с ссылками открывается в подвале сайта, «Из чего сделан
сайт».

| Что                      | Лицензия   | Источник                             |
| ------------------------ | ---------- | ------------------------------------ |
| three.js                 | MIT        | github.com/mrdoob/three.js           |
| React Three Fiber        | MIT        | github.com/pmndrs/react-three-fiber  |
| drei                     | MIT        | github.com/pmndrs/drei               |
| react-three-rapier       | MIT        | github.com/pmndrs/react-three-rapier |
| Rapier                   | Apache-2.0 | github.com/dimforge/rapier.js        |
| postprocessing           | Zlib       | github.com/pmndrs/postprocessing     |
| N8AO                     | ISC        | github.com/N8python/n8ao             |
| Lucide (иконки)          | ISC        | github.com/lucide-icons/lucide       |
| Шрифты Comfortaa и Onest | OFL 1.1    | fonts.google.com                     |

## Запуск

```bash
npm install
npm run dev
```

Сайт откроется на <http://localhost:3000>. Сборка как на сервере: `npm run build`, затем
`npm run start`. Нужен Node.js 22.12 или новее.

## Публикация на Vercel

1. Отправить ветку на GitHub и слить её в `main`: Vercel соберёт сайт сам, настраивать ничего не надо.
2. Общая таблица лидеров: в проекте Vercel открыть Storage, добавить «Upstash for Redis» и подключить
   к проекту. Переменные `KV_REST_API_URL` и `KV_REST_API_TOKEN` появятся сами, нужен новый деплой. Без
   этого таблица показывает только результат этого браузера и прямо об этом говорит.
3. Вход по почте: `NEXT_PUBLIC_SUPABASE_URL` и `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, а в базе
   применить `supabase/migrations/20261213000000_drop_points.sql`, если она ещё не применена.

## Что проверено

| Проверка                                          | Результат                                       |
| ------------------------------------------------- | ----------------------------------------------- |
| Каждая миссия четырёх игр на трёх языках          | стартовый код не проходит, решение проходит     |
| Доступность (axe) всех страниц, две темы          | нарушений нет                                   |
| Ширина 375, 768, 1440 и телефон боком (812 × 375) | ничего не уезжает вбок, кнопки от 44 px         |
| Lighthouse, компьютер, медиана трёх запусков      | Performance 90–99, остальное 100                |
| Плавность на Intel HD 5500, 1366 × 768            | 60 кадров в секунду на главной, в зале, в играх |
| Память: четыре круга по всем играм                | 22 МБ, число 3D-контекстов не растёт            |
| Консоль браузера                                  | ошибок нет, одно предупреждение внутри R3F      |
| HP, серии, звёзды-награды, звук, неон             | не найдены                                      |
| Глазами: снимки светлой и тёмной темы, три языка  | телефон, телефон боком, планшет, 1366, 1920     |

## Известные ограничения

- Lighthouse для телефона на машине разработки даёт 68 на главной и 73 в зале. Проверка GitHub требует
  90 на каждой странице; на её серверах эта версия ещё не измерялась.
- Вход по почте не проверялся: его тестам нужен Docker, которого на этой машине нет.
- На настоящем телефоне, в Safari и Firefox сайт не открывали: размеры проверены в Chromium и Edge.
- Прогресс миссий хранится только в браузере. Между устройствами переносятся уроки, задания, тесты и
  уровни миров.
- Таблица лидеров доверяет тому, что присылает браузер, в пределах возможного: она для удовольствия.

## Файлы

По сравнению с коммитом `56a7030` (тогдашняя `main`).

### Новые: 128

- `docs/`: `final-report.ru.md`
- `app/api/leaders/[game]/`: `route.ts`
- `components/games/forest/`: `berry-icon.tsx`, `brain.tsx`, `forest-controls.tsx`, `forest-game.tsx`, `forest-picture.tsx`, `forest-play.tsx`, `lazy-forest-game.tsx`, `loss-chart.tsx`
- `components/games/mission/`: `code-hood.tsx`, `mentor-talk.tsx`, `mission-frame.tsx`, `mission-game.tsx`, `mission-overview.tsx`, `scene-box.tsx`, `slider-row.tsx`, `use-game-words.ts`
- `components/games/warehouse/`: `floor-list.tsx`, `floor-play.tsx`, `inspector.tsx`, `lazy-warehouse-game.tsx`, `race-play.tsx`, `rack-play.tsx`, `shift-player.tsx`, `use-sentences.ts`, `use-shift-clock.ts`, `warehouse-game.tsx`, `warehouse-picture.tsx`
- `components/games/workshop/`: `boss-play.tsx`, `code-play.tsx`, `colliders-play.tsx`, `lazy-workshop-game.tsx`, `order-play.tsx`, `place-play.tsx`, `placement-grid.tsx`, `shader-play.tsx`, `shared-game.tsx`, `stage-view.tsx`, `tune-play.tsx`, `use-stage.ts`, `use-workshop-check.ts`, `use-workshop-words.ts`, `workshop-game.tsx`, `workshop-picture.tsx`
- `components/guide/`: `guide-face.tsx`, `guide-robot.tsx`, `hidden-seed.tsx`, `lazy-guide.tsx`, `secrets.tsx`
- `components/hero/`: `hero-panel.tsx`
- `components/leaders/`: `board-table.tsx`, `game-leaders.tsx`, `hall-leaders.tsx`, `use-board.ts`, `use-result.ts`
- `components/three/`: `forest-scene.tsx`, `warehouse-scene.tsx`, `workshop-scene.tsx`
- `components/three/kit/`: `diorama.tsx`, `game-stage.tsx`, `instances.tsx`, `labels.tsx`
- `components/tour/`: `ai-slide.tsx`, `backend-slide.tsx`, `carousel-slide.tsx`, `game-dev-slide.tsx`, `island-slide.tsx`, `slide-props.ts`, `tour-button.tsx`, `tour.tsx`, `web-slide.tsx`
- `docs/screenshots/`: `game-city.webp`, `game-forest.webp`, `game-warehouse.webp`, `game-workshop.webp`
- `docs/superpowers/specs/`: `2026-12-13-finale-design.md`
- `hooks/`: `use-fly-in.ts`, `use-guide-news.ts`, `use-play-time.ts`, `use-sticky-top.ts`
- `lib/`: `credits.ts`, `guide.ts`, `secrets.ts`, `tour-city.ts`, `tour.ts`
- `lib/games/`: `run-worker.ts`
- `lib/games/city/`: `hood.ts`
- `lib/games/forest/`: `forest.worker.ts`, `hood.ts`, `models.ts`, `runner.ts`, `scene.ts`
- `lib/games/warehouse/`: `clock.ts`, `draft.ts`, `hood.ts`, `models.ts`, `view.ts`
- `lib/games/workshop/`: `draft.ts`, `hood.ts`, `models.ts`, `view.ts`
- `lib/hero/`: `carousel.ts`
- `lib/leaders/`: `board.ts`, `storage.ts`
- `lib/play/`: `town.ts`
- `lib/scene-kit/`: `project.ts`
- `lib/theme/`: `daylight.ts`
- `store/`: `forest-store.ts`, `guide-store.ts`, `leader-store.ts`, `secrets-store.ts`, `warehouse-store.ts`, `workshop-store.ts`
- `tests/e2e/`: `features.spec.ts`, `forest-game.spec.ts`, `warehouse-game.spec.ts`, `workshop-game.spec.ts`
- `tests/e2e/helpers/`: `missions.ts`
- `tests/lib/`: `guide.test.ts`, `secrets.test.ts`, `tour.test.ts`
- `tests/lib/games/`: `hood.test.ts`
- `tests/lib/games/workshop/`: `view.test.ts`
- `tests/lib/hero/`: `carousel.test.ts`
- `tests/lib/leaders/`: `board.test.ts`
- `tests/lib/play/`: `town.test.ts`
- `tests/lib/theme/`: `daylight.test.ts`

### Изменённые: 114

- `./`: `.env.example`, `CLAUDE.md`, `README.md`, `knip.jsonc`, `next.config.ts`, `proxy.ts`
- `app/`: `globals.css`
- `app/[locale]/`: `layout.tsx`, `not-found.tsx`, `page.tsx`
- `app/[locale]/game/[island]/`: `page.tsx`
- `app/[locale]/play/lab/`: `page.tsx`
- `app/[locale]/tracks/`: `page.tsx`
- `components/`: `site-footer.tsx`, `site-header.tsx`
- `components/games/`: `mission-briefing.tsx`
- `components/games/city/`: `city-game.tsx`, `city-picture.tsx`, `city-view.tsx`, `mission-play.tsx`
- `components/hero/`: `hero-frame.ts`, `hero-illustration.tsx`, `hero-names.tsx`, `hero-section.tsx`, `hero-stage.tsx`
- `components/lesson/`: `check-results.tsx`
- `components/play/`: `hall-scene.tsx`, `play-hall.tsx`
- `components/progress/`: `account-stats.tsx`
- `components/three/`: `atmosphere.tsx`, `coder-city-scene.tsx`, `hero-lights.tsx`, `hero-rete.tsx`, `island.tsx`, `islands-scene.tsx`
- `components/three/play/`: `shared-island.tsx`, `studio.tsx`
- `content/`: `forest-schema.ts`, `games.ts`, `warehouse-schema.ts`
- `content/games/`: `workshop.ts`
- `docs/screenshots/`: `home.webp`
- `i18n/`: `messages.ts`
- `lib/game/`: `stages.ts`
- `lib/games/`: `clock.ts`, `compile.ts`, `islands.ts`
- `lib/games/city/`: `paint.ts`, `parts.ts`, `view.ts`
- `lib/games/forest/`: `network.ts`
- `lib/games/warehouse/`: `judge.ts`, `layout.ts`, `race.ts`, `runner.ts`, `shift.ts`, `simulate.ts`, `timeline.ts`, `traffic.ts`
- `lib/games/workshop/`: `bots.ts`, `camera.ts`, `check.ts`, `cost.ts`, `deck.ts`, `engine.ts`, `judge.ts`, `loop.ts`, `protocol.ts`, `runner.ts`, `shade.ts`
- `lib/hero/`: `illustration.ts`, `layout.ts`, `motion.ts`, `rete.ts`, `view.ts`
- `lib/play/`: `hall.ts`
- `lib/progress/`: `rules.ts`
- `lib/scene-kit/`: `look.ts`
- `lib/sync/`: `account-stats.ts`
- `lib/theme/`: `atmosphere.ts`
- `messages/`: `en.json`, `ru.json`, `uz.json`
- `store/`: `game-settings-store.ts`, `progress-store.ts`
- `tests/app/`: `i18n.test.ts`
- `tests/e2e/`: `accessibility.spec.ts`, `hero-scene.spec.ts`, `hero.spec.ts`, `languages.spec.ts`, `play-hall.spec.ts`, `responsive.spec.ts`, `theme.spec.ts`
- `tests/e2e/helpers/`: `axe.ts`, `progress.ts`
- `tests/e2e/supabase/`: `critical-path.spec.ts`
- `tests/lib/game/`: `stages.test.ts`
- `tests/lib/games/`: `clock.test.ts`
- `tests/lib/games/city/`: `model.test.ts`
- `tests/lib/games/forest/`: `network.test.ts`
- `tests/lib/games/workshop/`: `run.test.ts`, `runner.test.ts`, `shade.test.ts`
- `tests/lib/hero/`: `budget.test.ts`, `illustration.test.ts`, `layout.test.ts`, `motion.test.ts`, `view.test.ts`
- `tests/lib/landmarks/`: `ai.test.ts`, `backend.test.ts`, `game-dev.test.ts`, `web.test.ts`
- `tests/lib/progress/`: `rules.test.ts`
- `tests/lib/sync/`: `account-stats.test.ts`

### Удалённые: 88

- `components/games/`: `annotation.tsx`, `game-host.tsx`, `game-hud.tsx`, `game-picture.tsx`, `game-stages.tsx`, `girih-star.tsx`, `stage-briefing.tsx`
- `components/games/ai/`: `ai-stage.tsx`, `game.tsx`, `loss-chart.tsx`, `pet-world.tsx`
- `components/games/backend/`: `backend-stage.tsx`, `game.tsx`, `server-room.tsx`
- `components/games/game-dev/`: `game.tsx`, `lab-view.tsx`, `lab.tsx`, `physics-stage.tsx`, `sentences.ts`
- `components/hero/`: `start-learning-button.tsx`
- `components/three/`: `effects.tsx`, `physics-lab-scene.tsx`
- `components/three/kit/`: `blob-shadows.tsx`, `lazy-effects.tsx`
- `content/`: `game-schema.ts`
- `content/en/games/`: `ai.ts`, `backend.ts`, `game-dev.ts`
- `content/games/`: `ai.ts`, `backend.ts`, `game-dev.ts`
- `content/ru/games/`: `ai.ts`, `backend.ts`, `game-dev.ts`
- `content/uz/games/`: `ai.ts`, `backend.ts`, `game-dev.ts`
- `docs/screenshots/`: `game-ai.webp`, `game-backend.webp`, `game-boss.webp`, `game-physics.webp`, `game.webp`, `lesson.webp`, `phones.webp`, `track.webp`
- `lib/game/`: `ids.ts`
- `lib/games/`: `annotate.ts`, `hints.ts`, `module.ts`, `registry.ts`
- `lib/games/ai/`: `fruit.ts`, `judge.ts`, `network.ts`, `protocol.ts`, `source.ts`, `train.worker.ts`, `trainer.ts`
- `lib/games/backend/`: `dispatch.worker.ts`, `dispatcher.ts`, `judge.ts`, `protocol.ts`, `simulate.ts`, `traffic.ts`
- `lib/games/game-dev/`: `judge.ts`, `lab.worker.ts`, `physics.ts`, `protocol.ts`, `run.ts`, `runner.ts`, `source.ts`, `view.ts`
- `lib/scene-kit/`: `blob.ts`
- `tests/content/`: `games.test.ts`
- `tests/e2e/`: `ai-game.spec.ts`, `backend-game.spec.ts`, `game-dev-game.spec.ts`
- `tests/lib/game/`: `ids.test.ts`
- `tests/lib/games/`: `annotate.test.ts`
- `tests/lib/games/ai/`: `network.test.ts`, `source.test.ts`, `stages.test.ts`
- `tests/lib/games/backend/`: `judge.test.ts`, `simulate.test.ts`, `stages.test.ts`
- `tests/lib/games/game-dev/`: `physics.test.ts`, `stages.test.ts`, `view.test.ts`
- `tests/lib/scene-kit/`: `blob.test.ts`
