# No points: removing XP, the learner's level, stars, streaks, badges and sound (decision record)

Date: 2026-12-11. The owner decided to remove XP, the learner's level, stars, streaks, reward
badges and all sound from the whole site, and to make every hint free. What a learner has done
stays, because it marks the way through the course and it syncs. The plan of the removal is
section 6 of `2026-12-11-redesign-design.md`; this document records what was decided and built,
and where the build differs from that plan.

## Intent

The site rewards learning with the learning itself: a lesson done, a level won, a stage cleared,
an island's boss beaten. Points on top of that (XP, a level of the learner, a streak that can be
lost, badges for collecting) push toward farming and anxiety, not understanding, and the owner
does not want them. Sound goes with them.

## What was removed

- **XP and the learner's level** (`floor(sqrt(xp / 100))`, "Lv. N"): `lib/progress/xp.ts`,
  `courseXp` (`lib/tracks.ts`), `hasXp` and the summary's `xp` (`lib/game/`), the XP of a task, a
  lesson, a flawless quiz, a game stage and a world level, and every message that named them.
- **Streaks:** `streakInfo` and `addDays`. `lib/progress/streak.ts` is now `lib/progress/days.ts`,
  with only `dayKey` and `isDayKey`, which still date the facts.
- **Stars and the crystal:** the header's badge (`components/progress/progress-badge.tsx`), its
  `AnimatedNumber`, the XP crystal (`components/three/progress-scene.tsx`, its lazy wrapper and
  `components/crystal-illustration.tsx`), and the level, XP and streak figures of the worlds' HUD.
- **Reward badges:** the lobby's "Rewards" section and `lib/game/rewards.ts`. `isIslandBeaten`
  moved to `lib/game/stages.ts`.
- **Hint prices:** the third hint's confirm dialog, its price in the worlds and the games,
  `openLastHint` (rules and store), `hintPrice`, `stageReward` and `stageHintId`. `HINT_COUNT` is
  all that is left of `lib/games/hints.ts`.
- **Sound:** `lib/sound.ts`, `store/sound-store.ts`, the header's button and every cue. The site
  makes no sound.
- **The progress summary** on the home page and on `/play`.

## What stays

- **The facts and their format.** `ProgressData` (`lib/progress/data.ts`) keeps every field, so
  saved `localStorage`, `lib/sync/rows.ts`, `supabase-remote.ts` and both tables round-trip and no
  migration is written. Lessons, tasks, quizzes, game stages and world levels still drive the
  interface: a lesson's state, the map's next level, the lobby's stages, the boss's crown.
- **Facts nothing shows.** Flawless quizzes (`perfectQuizzes`), opened last hints (`openedHints`)
  and active days (`activeDays`) are still parsed, merged and synced. Recording them is cheap, and
  dropping them would change the saved format and the sync tests. A later cleanup may stop
  recording them.
- **World levels and game stages.** "Level" meant two things; only the learner's level goes. A
  level of a world and a stage of a game are course structure.
- **The crown** on the boss's chip and the "Boss beaten" status: they mark structure, not a reward.
- **Confetti**, for now: `lib/celebrate.ts` is the confetti and nothing else. The redesign decides
  whether it stays (its section 6 plans to replace it).

## Decisions

1. **Hints are free everywhere.** The three hints of a world's challenge and of a game's stage open
   one after another, without a question; opening one records nothing.
2. **A flawless quiz** gets a plain verdict without a bonus. The Russian text keeps its prefix "Без
   единой ошибки", which three browser tests read.
3. **A slim "Your progress" card on `/tracks` only** (`components/progress/progress-summary.tsx`),
   beside the sign-in card: lessons, world levels and game stages done, each "X of N", a bar over
   the lessons, and an empty text when nothing is done. It keeps its skeletons until the saved
   progress is read. It counts through `useDoneCounts` (`hooks/use-learner.ts`); the stages counted
   are the hosted islands' own, so facts of the removed World Builder (`quest-web-*`) that are
   still saved in a browser are not, and each figure is clamped to its total.
4. **The account card counts rows.** The `progress_stats` view exposes only XP, level and streaks,
   so the card no longer reads it. `lib/sync/account-stats.ts` counts the account's own rows of
   `progress_completions` with three HEAD requests and an exact count, one per kind (`lesson`,
   `game_level`, `world_level`); the existing select policy limits them to the learner's rows. The
   card says "In the account: 3 lessons, 1 game stage, 2 world levels". TanStack Query and the lazy
   `AccountStats` stay. Coder City's missions are kept in this browser only, so the account cannot
   count them, and the text does not claim to count everything. Its `game_level` count includes any
   old `quest-web-*` rows, so it can be higher than the catalog card's.
5. **The view stays.** `progress_stats` still repeats the old XP arithmetic in the database, and its
   types stay in `lib/supabase/database.types.ts`; nothing reads either. Dropping the view needs a
   migration applied before the code ships, which couples the deploy order for no gain now. Applied
   migrations and `supabase/rollbacks/` are not edited. This is documentation debt, stated here.
6. **A game's verdict** is `{ state: "won" }`. `winGameLevel` is idempotent, so the host calls it on
   every win; winning a stage again records nothing new.
7. **The header** loses the badge and the sound button. Below a desktop's width the languages keep
   a row of their own, at its end: three 44 px language links do not fit beside the links and the
   theme button at 360 px. The redesign's plan of one row is left to the redesign.
8. **Left for the redesign:** the `Trophy` icon on a lesson's completion and on the `/play` review
   card, `World.player.hud` ("Your progress in the game"), and the `Sparkles` icons. None of them is
   a point.

## Messages

All three files changed together, and `npm run i18n:check` agrees on them. Removed: the namespaces
`Sound` and `Game.rewards`; the XP, level and streak keys of `Progress`; `Hints.confirmTitle`,
`confirmText`, `confirm` and `cancel`; the reward and XP keys of `Lesson.task`, `Game.lobby`,
`Game.carousel`, `Game.host` and `Game.city`. `Hints.lastFree` became `Hints.last`. Added to
`Progress`: `levelsLabel`, `stagesLabel`, `ofTotal` and `lessonsBar`. Reworded: `Progress.empty`,
`Sync.stats` (`{lessons}`, `{stages}`, `{levels}`; the Uzbek takes bare digits), the lesson's
task, quiz and completion texts, the stage picker's text and the boss's time-up text. `Sound` left
`layoutNamespaces` (`i18n/messages.ts`); `Progress` stays there for the catalog's card.

## Tests

- Deleted: `tests/lib/progress/xp.test.ts`, `tests/lib/games/hints.test.ts`.
- Renamed: `streak.test.ts` to `days.test.ts` (only `dayKey` and `isDayKey`), `rewards.test.ts` to
  `tests/lib/game/stages.test.ts` (only `isIslandBeaten`).
- Changed: the rules, store, carousel, tracks and migration tests assert on facts, not XP; the
  account-stats test answers the three HEAD requests.
- Browser: the crystal and "no experience" tests go; the layout failure of `errors.spec.ts` and the
  number formats of `languages.spec.ts` need new hooks, since the badge that gave both is gone; the
  lobby keeps one skeleton; the third hint opens at once; the games and the sign-in tests check
  stages and lessons done instead of XP.

## Risks

- **Overlap with the redesign.** The header, the lobby, the game host and the message files are
  touched by both; this removal lands first.
- **The header's height** on a phone changed with the badge's row; the responsive test's
  expectations follow it.
- **Coder City and the new games** are not in the account's count; known, and stated on the card
  by what it names.
