# Learning Worlds (Web vertical slice) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the game the main way to learn: a Web world of five levels, each a mentor
dialogue and one to three challenges solved by action in a 3D diorama, with Socratic hints, XP
in the shared store and a HUD. The text lessons become the reference.

**Architecture:** Level content is static data per language (`content/<language>/worlds/`),
prerendered into `/[locale]/play/...` pages whose text reads without JavaScript. A Client
Component plays the level: challenge panels (blocks, HTML/CSS, JS) are the source of truth,
checked by the existing sandbox (iframe for HTML/CSS, runner worker for JS). Pure functions in
`lib/world/` turn each panel's state into a `SceneState` that a lazy, deferred React Three Fiber
diorama renders. Two new kinds of progress fact (`world_level`, `hint_opened`) give XP.

**Tech Stack:** Next.js 16 App Router, React 19, next-intl, Zustand, React Three Fiber 9 /
three 0.187, Supabase, Vitest, Playwright. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-06-learning-worlds-design.md`. Read it and `CLAUDE.md`
before any task.

## Global Constraints

- Every rule of `CLAUDE.md` applies; when this plan is silent, follow the nearest existing code.
- No new dependency. No Monaco, no drag-and-drop library, no Rapier in the world.
- Only `components/three/` and Server Components import Three.js. Scenes load through
  `next/dynamic` with `ssr: false` and start with `useDeferredScene`.
- No text in components; every message in `uz.json`, `ru.json`, `en.json`; Uzbek numbers as
  digits (`{xp}`), never ICU number or plural.
- Ids are permanent: world `web`; level `world-web-<slug>`; challenge `<level id>-<n>` (n from 1);
  `hint_opened` item = challenge id; `world_level` item = level id.
- `WORLD_LEVEL_XP = 60`, `HINT_PENALTY = 20`; a won level gives
  `max(0, 60 - 20 × its hint_opened facts)`; a hint of a level not won gives and takes nothing.
- Opening a hint never marks an active day. On a level won in this browser's progress the third
  hint records nothing and needs no confirmation.
- Level slugs, in order: `skeleton` (`web-first-page`), `styles` (`web-css-basics`), `layout`
  (`web-flexbox-grid`), `variables` (`web-variables-types`), `loops` (`web-conditions-loops`).
- Beats: three to six per level, at most 280 characters each, at most 1200 characters per level
  per language. Exactly three hints per challenge, each ending with `?`.
- Buttons `size="touch"` (44 px); text fields `text-base sm:text-sm`; cards via `cardVariants`;
  pages via `PageShell`; links via `Link` from `@/i18n/navigation`, course links via `CourseLink`.
- Each task ends with `npm run typecheck`, `npm run lint`, `npm run test` green, then a commit on
  `claude/stoic-goodall-xd90e9`. Format with `npx prettier --write <files>` before committing.

## Review Focus

1. **A learner who changes language mid-level** keeps their drafts and progress: drafts are keyed
   by challenge id, never by language (Task 10 test).
2. **Progress merged from another device during a level** (a storage event from another tab adds
   a `world_level` fact): the HUD shows the new XP, and the third hint then becomes free (Task 10).
3. **XP that falls after a sync**: the badge and the crystal show the lower number without error
   (Task 1 test on `levelProgress` for a lower XP, Task 10 e2e on the badge).
4. **A learner's JavaScript that calls the world API with nonsense** (`placePlank("x")`,
   `buildBridge(1e9, {})`, a thousand calls): the worker returns at most 100 sanitised commands,
   and the scene clamps them (Tasks 3 and 6 tests).
5. **A CSS edit that breaks the page** (unclosed brace, `width: -50px`, `display: none`): the live
   preview keeps the scene in a sane state and the panel stays usable (Task 6 test on the
   mappings, Task 10 e2e).

---

### Task 1: Progress facts and XP for world levels and hints

**Files:**

- Modify: `lib/progress/data.ts`, `lib/progress/rules.ts`, `lib/progress/xp.ts`,
  `store/progress-store.ts`, `hooks/use-learner.ts`
- Test: `tests/lib/progress/xp.test.ts`, `tests/lib/progress/rules.test.ts`,
  `tests/lib/progress/data.test.ts` (extend the existing files)

**Interfaces:**

- Produces:
  - `ProgressData.completedWorldLevels: Completions` and `ProgressData.openedHints: Completions`,
    both in `completionKeys`, `emptyProgress`, `mergeProgress`, `parseProgress`, `pickProgress`.
  - `rules.winWorldLevel(data: ProgressData, levelId: string, now: Date): ProgressData` (records
    and marks the day).
  - `rules.openLastHint(data: ProgressData, levelId: string, challengeId: string, now: Date): ProgressData`
    (returns `data` unchanged when `levelId` is won or the hint is known; never touches
    `activeDays`).
  - `xp.WORLD_LEVEL_XP = 60`, `xp.HINT_PENALTY = 20`,
    `xp.worldLevelXp(levelId: string, openedHints: Completions): number`.
  - Store actions `winWorldLevel(levelId: string, now?: Date)` and
    `openLastHint(levelId: string, challengeId: string, now?: Date)`.

- [ ] **Step 1: Install dependencies once.** Run `npm install`. Do not run
      `npx playwright install`: Chromium is preinstalled (see the environment notes).

- [ ] **Step 2: Write the failing tests**

```ts
// tests/lib/progress/xp.test.ts
describe("world levels", () => {
  const won = { "world-web-skeleton": "2026-12-06T10:00:00.000Z" };
  it("give 60 XP without hints", () => {
    expect(totalXp({ ...emptyProgress(), completedWorldLevels: won })).toBe(60);
  });
  it("lose 20 XP for each last hint of the level, never below 0", () => {
    const hints = (n: number) =>
      Object.fromEntries(
        Array.from({ length: n }, (_, i) => [
          `world-web-skeleton-${i + 1}`,
          "2026-12-06T09:00:00.000Z",
        ]),
      );
    expect(worldLevelXp("world-web-skeleton", hints(1))).toBe(40);
    expect(worldLevelXp("world-web-skeleton", hints(3))).toBe(0);
    expect(worldLevelXp("world-web-skeleton", { ...hints(3), "world-web-skeleton-4": "x" })).toBe(
      0,
    );
  });
  it("ignore hints of other levels and hints of levels not won", () => {
    const data = {
      ...emptyProgress(),
      completedWorldLevels: won,
      openedHints: { "world-web-styles-1": "2026-12-06T09:00:00.000Z" },
    };
    expect(totalXp(data)).toBe(60);
  });
  it("can fall after a merge, and the level falls with it", () => {
    expect(levelProgress(100).level).toBe(1);
    expect(levelProgress(80).level).toBe(0);
  });
});
```

```ts
// tests/lib/progress/rules.test.ts
describe("openLastHint", () => {
  it("records the hint without marking the day", () => {
    const next = openLastHint(emptyProgress(), "world-web-skeleton", "world-web-skeleton-1", now);
    expect(next.openedHints).toEqual({ "world-web-skeleton-1": now.toISOString() });
    expect(next.activeDays).toEqual([]);
  });
  it("records nothing on a level already won", () => {
    const won = winWorldLevel(emptyProgress(), "world-web-skeleton", now);
    expect(openLastHint(won, "world-web-skeleton", "world-web-skeleton-1", now)).toBe(won);
  });
});
describe("winWorldLevel", () => {
  it("records the level once and marks the day", () => {
    const once = winWorldLevel(emptyProgress(), "world-web-skeleton", now);
    expect(Object.keys(once.completedWorldLevels)).toEqual(["world-web-skeleton"]);
    expect(once.activeDays).toHaveLength(1);
    expect(winWorldLevel(once, "world-web-skeleton", later)).toBe(once);
  });
});
```

In `data.test.ts`, extend the existing merge and parse tests so that both new keys merge by union
(earliest time) and that saved progress without them parses to `{}`.

- [ ] **Step 3: Run them and see them fail.** `npm run test -- tests/lib/progress` → FAIL
      (`worldLevelXp` not exported, unknown keys).

- [ ] **Step 4: Implement.** Add the keys and functions above. `worldLevelXp` counts the keys of
      `openedHints` that start with `${levelId}-`. `totalXp` adds the sum of `worldLevelXp` over
      `completedWorldLevels`. `openLastHint` writes the fact through a helper that does not add the
      day (do not reuse `record`). Add both actions to the store and both keys to `pickProgress` and to
      the `useShallow` selection in `useLearnerStats`.

- [ ] **Step 5: Run the tests and see them pass.** `npm run test -- tests/lib/progress tests/store`
      → PASS.

- [ ] **Step 6: Commit** `Progress: facts and XP for world levels and hints`.

### Task 2: Sync and the migration for the two new kinds

**Files:**

- Create: `supabase/migrations/20261207000000_world_levels.sql`
- Modify: `lib/sync/rows.ts`, `lib/supabase/database.types.ts`
- Test: `tests/lib/sync/migration.test.ts`, `tests/lib/sync/rows.test.ts`

**Interfaces:**

- Consumes: Task 1's keys and constants.
- Produces: `completionKinds` ends with `"world_level", "hint_opened"`, mapped from
  `completedWorldLevels` and `openedHints`.

- [ ] **Step 1: Write the failing tests.** In `migration.test.ts`, inside "use the same XP numbers
      as the app":

```ts
expect(view).toContain(
  `when 'world_level' then greatest(0, ${WORLD_LEVEL_XP} - ${HINT_PENALTY} * (`,
);
expect(view).toContain("hint.kind = 'hint_opened'");
expect(view).toContain("starts_with(hint.item_id, completion.item_id || '-')");
```

In `rows.test.ts`, a round trip `fromRows(toRows(data))` equals `data` for progress holding one
`completedWorldLevels` and one `openedHints` fact.

- [ ] **Step 2: Run and see them fail.** `npm run test -- tests/lib/sync` → FAIL.

- [ ] **Step 3: Write the migration.** Header comment as in `20261205000000_game_levels.sql`
      (apply before deploying the app that sends the kinds). Replace the kind check with all seven
      kinds in the order of `completionKinds`, then `create or replace view public.progress_stats`
      identical to the previous one except the `xp` CTE, which reads:

```sql
with xp as (
  select
    completion.user_id,
    sum(
      case completion.kind
        when 'task' then 20
        when 'lesson' then 50
        when 'quiz_perfect' then 30
        when 'game_level' then 40
        when 'world_level' then greatest(0, 60 - 20 * (
          select count(*)
          from public.progress_completions as hint
          where hint.user_id = completion.user_id
            and hint.kind = 'hint_opened'
            and starts_with(hint.item_id, completion.item_id || '-')
        ))
        else 0
      end
    )::int as xp
  from public.progress_completions as completion
  group by completion.user_id
),
```

- [ ] **Step 4: Map the kinds** in `lib/sync/rows.ts` (`completionKinds`, `kindByKey`,
      `fromRows`) and add them to the `kind` union in `database.types.ts`.

- [ ] **Step 5: Run and see them pass.** `npm run test -- tests/lib/sync` → PASS.

- [ ] **Step 6: Commit** `Sync: world levels and hints, with their migration`.

### Task 3: The world schema, the blocks check and the world API recorder

**Files:**

- Create: `content/world-schema.ts`, `lib/world/blocks.ts`, `lib/world/commands.ts`
- Test: `tests/lib/world/blocks.test.ts`, `tests/lib/world/commands.test.ts`

**Interfaces:**

- Produces (`content/world-schema.ts`, types only):

```ts
export type World = {
  id: string;
  slug: string;
  title: string;
  description: string;
  levels: Level[];
};
export type Level = {
  id: string;
  slug: string;
  title: string;
  goal: string;
  lessonId: string; // the reference lesson
  mentor: Beat[];
  challenges: Challenge[]; // one to three
  scene: LevelScene;
};
export type LevelScene = { gap: number; slots: number }; // metres across; places on the bridge
export type Beat =
  | { type: "say"; text: string }
  | { type: "try"; text: string; button: string; scene: Partial<SceneState> };
type ChallengeBase = {
  id: string;
  title: string;
  goal: string;
  success: string;
  hints: readonly [string, string, string];
};
export type Placement = { block: string; depth: number };
export type BlocksChallenge = ChallengeBase & {
  kind: "blocks";
  blocks: { id: string; html: string }[]; // tray order = this order
  accepted: Placement[][]; // the first is the reference solution
};
export type WebChallenge = ChallengeBase & {
  kind: "web";
  editable: "html" | "css";
  starter: WebSource;
  solution: WebSource;
  checks: WebCheck[];
  measure: string[]; // selectors the scene reads
};
export type CodeChallenge = ChallengeBase & {
  kind: "code";
  starter: string;
  solution: string;
  tests: TestCase[];
};
export type Challenge = BlocksChallenge | WebChallenge | CodeChallenge;
```

`SceneState` is imported as a type from `lib/world/scene-state.ts`. Create that file in this
task with the `PlankState` and `SceneState` types exactly as Task 6's Interfaces give them;
Task 6 adds `initialScene`.

- Produces (`lib/world/blocks.ts`):
  `isArrangementAccepted(arrangement: readonly Placement[], challenge: BlocksChallenge): boolean`
  (equal, in order and depth, to one accepted arrangement);
  `moveBlock(arrangement: readonly Placement[], from: number, to: number): Placement[]`;
  `nestBlock(arrangement: readonly Placement[], index: number, change: 1 | -1): Placement[]`
  (depth stays within 0 and the previous block's depth + 1).
- Produces (`lib/world/commands.ts`):
  `type WorldCommand = { type: "bridge"; length: number; color: string } | { type: "plank"; index: number; color: string | null }`;
  `MAX_COMMANDS = 100`;
  `createRecorder(): { commands: WorldCommand[]; api: { buildBridge(length: unknown, color: unknown): void; placePlank(index: unknown, color?: unknown): void } }`.
  The recorder keeps a call only if its number arguments are finite numbers (else drops it), keeps
  strings up to 40 characters (else `null`, or drops `buildBridge` without a colour string), and
  stops at `MAX_COMMANDS`.

- [ ] **Step 1: Write the failing tests:** accepted and rejected arrangements (wrong order, wrong
      depth, a distractor included, one block missing); `nestBlock` never lets the first block nest and
      never nests deeper than one under its predecessor; the recorder drops `placePlank("x")`, keeps
      `placePlank(2)` as `{ type: "plank", index: 2, color: null }`, and stops at 100 commands.
- [ ] **Step 2: Run and see them fail.** `npm run test -- tests/lib/world` → FAIL.
- [ ] **Step 3: Implement** the three files.
- [ ] **Step 4: Run and see them pass.**
- [ ] **Step 5: Commit** `World: the level schema, the blocks check and the world API`.

### Task 4: The world API in the sandbox

**Files:**

- Modify: `lib/sandbox/run-code.ts`, `lib/sandbox/outcome.ts`, `lib/sandbox/client.ts`
- Test: `tests/lib/sandbox/run-code.test.ts` (extend)

**Interfaces:**

- Consumes: `createRecorder`, `WorldCommand` (Task 3).
- Produces: `CodeRequest.world?: boolean`; when set, every run's globals include
  `buildBridge`, `placePlank` and `commands` (the recorder's array, readable by tests);
  `CheckOutcome.commands?: WorldCommand[]` holds the commands of the first run.
  `checkWorldCode(challenge: CodeChallenge, source: string, messages: SandboxMessages): Promise<CheckOutcome>`
  in `client.ts` (compiles as `"javascript"` and runs with `world: true`).

- [ ] **Step 1: Write the failing tests** with `runCodeTask` and the real esbuild, as the existing
      file does: code `for (let i = 0; i < 3; i++) placePlank(i)` with `world: true` returns
      `commands` of three planks and passes a test `expect(commands.length).toBe(3)`; the same code
      without `world` fails with `placePlank is not defined`.
- [ ] **Step 2: Run and see them fail.**
- [ ] **Step 3: Implement.** A fresh recorder per run; spread its `api` and `commands` into the
      globals passed to `execute`; keep the first run's `commands` for the outcome.
- [ ] **Step 4: Run and see them pass.** `npm run test -- tests/lib/sandbox` → PASS.
- [ ] **Step 5: Commit** `Sandbox: the world API for level code`.

### Task 5: Measuring a page for the scene

**Files:**

- Create: `lib/checks/measure.ts`
- Modify: `lib/checks/web.ts` (extract the frame setup that `checkWebTask` and `measureWebSource`
  share into `openWebFrame(source: WebSource, width: number): Promise<{ page: Page; close(): void } | undefined>`)

**Interfaces:**

- Produces: `type MeasuredBox = { x: number; y: number; width: number; height: number; backgroundColor: string; borderRadius: number; text: string }`
  (CSS pixels from `getBoundingClientRect()` inside the frame's document; `borderRadius` the
  computed top-left radius in pixels; `text` the trimmed `textContent`, at most 40 characters);
  `measureWebSource(source: WebSource, selectors: readonly string[]): Promise<Record<string, MeasuredBox[]>>`
  (browser only; frame width 900; a selector that throws or matches nothing gives `[]`).

`measureWebSource` needs a real browser, so its behaviour is tested through the level page in
Task 10; this task is a refactor kept green by the existing web-task spec.

- [ ] **Step 1: Implement** `openWebFrame` and `measureWebSource`, and move `checkWebTask` onto
      `openWebFrame` without changing what it reports.
- [ ] **Step 2: Verify** `npm run test:e2e -- web-tasks` → PASS (no behaviour change), and
      `npm run typecheck`, `npm run lint` green.
- [ ] **Step 3: Commit** `Checks: measure a learner's page for the scene`.

### Task 6: Scene state and the mappings

**Files:**

- Create: `lib/world/scene-state.ts`, `lib/world/mappings.ts`
- Test: `tests/lib/world/mappings.test.ts`

**Interfaces:**

- Produces (`scene-state.ts`):

```ts
export type PlankState = "solid" | "cracked" | "missing";
export type SceneState = {
  planks: PlankState[]; // length = LevelScene.slots
  plankColors: (string | null)[]; // CSS colours, null = the default wood
  platform: { width: number; depth: number; color: string | null; radius: number } | null; // metres
  stones: number[]; // x of each stone, metres from the near edge
  sign: string | null; // text on the far island, at most 40 characters
  crossed: boolean;
};
export function initialScene(scene: LevelScene): SceneState;
```

- Produces (`mappings.ts`), with `PX_PER_METRE = 32` and every number clamped to
  `[0, scene.gap + 2]` metres:
  - `sceneFromBlocks(arrangement: readonly Placement[], challenge: BlocksChallenge, scene: LevelScene): Pick<SceneState, "planks">`
    — plank i is `solid` when placement i equals `accepted[0][i]`, `cracked` when present and
    different, `missing` past the end.
  - `sceneFromMeasure(measured: Record<string, MeasuredBox[]>, challenge: WebChallenge, scene: LevelScene): Partial<SceneState>`
    — `measure[0]`'s first box gives `platform` (or `sign` from its text, for an `h1` selector);
    a selector with several boxes gives `stones` (box centre x / 32, from the first box's left).
    Zero or negative sizes give `platform: null`.
  - `sceneFromCommands(commands: readonly WorldCommand[], scene: LevelScene): Pick<SceneState, "planks" | "plankColors">`
    — `bridge` fills `round(length)` planks (clamped to slots) in its colour; `plank` sets plank
    `index` (ignored outside `0..slots-1`) solid with its colour.

- [ ] **Step 1: Write the failing tests:** each mapping with a right input, a wrong one, and the
      Review Focus cases (`width: -50px` box, empty measurement, `buildBridge(1e9, "red")`, an index of
      `-1` and of `slots`).
- [ ] **Step 2: Run and see them fail.**
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run and see them pass.**
- [ ] **Step 5: Commit** `World: scene state from challenges`.

### Task 7: The Web world in Russian, and the content tests

**Files:**

- Create: `content/ru/worlds/index.ts` (`export const worlds: World[] = [webWorld]`),
  `content/ru/worlds/web/index.ts`, `content/ru/worlds/web/{skeleton,styles,layout,variables,loops}.ts`,
  `content/worlds.ts` (`worldsIn(locale: Locale): readonly World[]`; uz and en point at the
  Russian worlds until Task 8), `lib/worlds.ts`
- Test: `tests/content/worlds.ts` (helper like `courses.ts`), `tests/content/worlds.test.ts`,
  `tests/content/world-solutions.test.ts`, `tests/lib/worlds.test.ts`

**Interfaces:**

- Produces (`lib/worlds.ts`): `PLAY_PATH = "/play"`, `worldPath(world: World): string`
  (`/play/<slug>`), `levelPath(world: World, level: Level): string`,
  `findWorld(worlds: readonly World[], slug: string): World | undefined`,
  `findLevel(world: World, slug: string): { level: Level; number: number; previous?: Level; next?: Level } | undefined`,
  `worldPaths(worlds: readonly World[]): string[]` (`/play`, then each world, then its levels).

- [ ] **Step 1: Write the failing content tests** (`worlds.test.ts`, per language): world `web`
      has the five slugs in order with the reference lessons of the Global Constraints; ids follow the
      id rules; one to three challenges; three hints, each ending with `?` and none containing the
      challenge's key solution text (blocks: no block's `html`; code and web: no line of the solution
      that is not in the starter, compared trimmed and lower-cased); beats within their limits;
      `lessonId` exists in `tracksIn(locale)`; every `try` beat's `scene` has only `SceneState` keys.
      `world-solutions.test.ts`: every `blocks` challenge accepts `accepted[0]` and rejects the tray
      order; every `code` challenge's solution passes and starter fails (run as
      `tests/content/solutions.test.ts` does, with `world: true`). `tests/lib/worlds.test.ts`: paths
      and lookups.
- [ ] **Step 2: Run and see them fail.**
- [ ] **Step 3: Write the five Russian levels** to the spec's table ("The five levels"), with
      natural, short mentor lines for a reader who has never coded, each term defined at its first use.
      Level 1: a `blocks` challenge with `<!DOCTYPE html>`, `<html>`, `<head>`, `<title>`, `<body>`,
      `<h1>` and two distractors, then a `web` challenge (`editable: "html"`, `measure: ["h1"]`).
      Levels 2–3: `web` challenges with `editable: "css"`. Levels 4–5: `code` challenges whose
      starters already end with the world call (`buildBridge(length, color)`) or hold the loop's
      frame. Then run `npx prettier --write content`.
- [ ] **Step 4: Run and see them pass.** `npm run test -- tests/content tests/lib/worlds.test.ts`.
- [ ] **Step 5: Commit** `Content: the Web world in Russian`.

### Task 8: The Web world in Uzbek and English

**Files:**

- Create: `content/uz/worlds/...`, `content/en/worlds/...` (same files as Task 7)
- Modify: `content/worlds.ts`, `tests/content/locales.test.ts` (compare worlds too)

- [ ] **Step 1: Write the failing test:** each language's worlds have the same ids, slugs, kinds,
      block ids and `accepted`, `editable`, `measure`, check shapes (reuse `checkShape`), solutions
      and test code as Russian; only words differ. Uzbek text has no `'` and no Cyrillic.
- [ ] **Step 2: Run and see it fail** (uz and en still alias Russian → Cyrillic in uz/en).
- [ ] **Step 3: Write both languages** natively (Uzbek per `CLAUDE.md`: Latin, ʻ U+02BB,
      ʼ U+02BC, “ ”). Point `worldsIn` at them. `npx prettier --write content`.
- [ ] **Step 4: Run and see it pass.** `npm run test -- tests/content`.
- [ ] **Step 5: Commit** `Content: the Web world in Uzbek and English`.

### Task 9: Pages, navigation and the sitemap

**Files:**

- Create: `app/[locale]/play/page.tsx`, `app/[locale]/play/[world]/page.tsx`,
  `app/[locale]/play/[world]/[level]/page.tsx`, `components/world/level-text.tsx` (the server
  rendering of a level: goal, beats, challenges' goal and success, reference link, no-JS note)
- Modify: `components/site-header.tsx`, `components/hero/start-learning-button.tsx`,
  `app/[locale]/tracks/page.tsx` and the `Tracks` messages (title "Reference"), the reference
  lesson page (link "Play this as a level" when a level's `lessonId` matches), `lib/tracks.ts`
  (`sitePaths(tracks, worlds)`), `app/sitemap.ts`, `tests/e2e/helpers/site.ts`,
  `i18n/messages.ts` (`worldNamespaces = ["World", "Sandbox"]`), `messages/*.json`
- Test: `tests/lib/tracks.test.ts`, `tests/app/sitemap.test.ts`, `tests/e2e/world-pages.spec.ts`

**Interfaces:**

- Consumes: `worldsIn`, `lib/worlds.ts` (Task 7).
- Produces: `sitePaths(tracks: readonly Track[], worlds: readonly World[]): string[]` =
  `["/", ...worldPaths(worlds), "/tracks", "/game", ...tracks]`; the `World` namespace (keys
  added as later tasks need them; this task adds the hub, map and level-text keys); the header's
  `Header.learn` and `Header.reference` replacing `tracks` and `game`.

- [ ] **Step 1: Write the failing tests:** `sitePaths` starts
      `["/", "/play", "/play/web", "/play/web/skeleton", ...]` and still has every track and lesson;
      e2e (Russian): the header has links "Учиться" → `/ru/play` and "Справочник" → `/ru/tracks` and no
      "Игра"; the hero button leads to `/ru/play`; `/ru/play/web/skeleton` with JavaScript disabled
      shows the goal, every beat and the link to `/ru/tracks/web/first-page`; `/ru/play/nope` and
      `/ru/play/web/nope` show the 404 page; the reference lesson `first-page` links to the level.
- [ ] **Step 2: Run and see them fail.** `npm run test -- tests/lib/tracks.test.ts tests/app`,
      `npm run test:e2e -- world-pages`.
- [ ] **Step 3: Implement the pages** after the track pages' pattern (`generateStaticParams`,
      `instant = false`, `pageAlternates`, `notFound`). The hub lists the four worlds from
      `tracksIn(locale)` order: Web links to its map; the others say "coming soon" and link to their
      reference track; a link to `/game` as review. The map lists the levels in order (state comes in
      Task 13). The level page renders `LevelText` inside `PageMessages namespaces={worldNamespaces}`;
      Task 10 adds the player.
- [ ] **Step 4: Run and see them pass,** plus `npm run i18n:check`.
- [ ] **Step 5: Commit** `Pages: the hub, the world map and the levels; the reference renamed`.

### Task 10: The level player: beats, challenges, hints, HUD

**Files:**

- Create: `store/world-store.ts`, `components/world/level-player.tsx`,
  `components/world/mentor-panel.tsx`, `components/world/challenge-panel.tsx`,
  `components/world/web-challenge.tsx`, `components/world/code-challenge.tsx`,
  `components/world/hints.tsx`, `components/world/world-hud.tsx`,
  `components/world/scene-status.tsx` (the visually hidden live region)
- Modify: `app/[locale]/play/[world]/[level]/page.tsx`, `messages/*.json`
- Test: `tests/store/world-store.test.ts`, `tests/e2e/world-levels.spec.ts`

**Interfaces:**

- Consumes: Tasks 1, 3–7.
- Produces (`store/world-store.ts`, not persisted): state `{ levelId: string | null; step: number; scene: SceneState; hintsOpen: Record<string, number>; solved: Record<string, true> }`
  and actions `startLevel(level: Level)`, `nextStep()`, `skipToChallenges()`,
  `showScene(change: Partial<SceneState>)`, `openHint(challengeId: string)` (returns the tier now
  open, 1–3), `solve(challengeId: string)`. Steps are the beats followed by the challenges.
  `LevelPlayer({ world, level }: { world: World; level: Level })` is what the page mounts; it
  owns the scene's box (fixed aspect ratio) and renders the still placeholder until Task 11.

- [ ] **Step 1: Write the failing tests.** Store: steps run beats then challenges; skip lands on the
      first challenge; `openHint` never exceeds 3. E2E (Russian, mouse), `world-levels.spec.ts`:
      levels 2–5 are won with their solutions typed into the editor (`fill`), each showing "Next level"
      and adding 60 XP to the header badge; the third hint asks for confirmation, then the level gives
      40 XP; on a won level the third hint opens without confirmation; drafts survive a reload and a
      language switch; a CSS draft with an unclosed brace keeps the panel usable (Review Focus 5);
      progress from another tab (write `play-learn:progress` with a won level in a second page)
      updates the HUD and makes the third hint free (Review Focus 2); a second tab that writes progress
      with fewer XP-giving facts merged in (a `hint_opened` of a won level) lowers the badge's number
      without an error in the console (Review Focus 3).
- [ ] **Step 2: Run and see them fail.** `npm run test:e2e -- world-levels`.
- [ ] **Step 3: Implement.** Mentor panel: one beat at a time, "Next", the `try` button calls
      `showScene`, a "Skip to the challenge" link. Web challenge: `CodeEditor` over
      `starter[editable]`, debounced 300 ms `measureWebSource` → `sceneFromMeasure` → `showScene`;
      "Check" runs `checkWebTask`. Code challenge: `CodeEditor`, "Run" (and Ctrl/Cmd+Enter) calls
      `checkWorldCode`, then `sceneFromCommands(outcome.commands ?? [])`. Results through the existing
      `CheckResults`. Hints: three in order, the third behind a confirmation `<dialog>` showing
      `HINT_PENALTY`, which calls the store's `openLastHint` unless the level is won. Winning the last
      challenge sets `crossed`, calls `winWorldLevel`, shows "Next level" (or "Back to the map" after
      level 5). HUD: `useLearnerStats` (Skeletons until hydrated) plus "step k of n". Drafts:
      `useDraftStore` keyed `world:<challenge id>`. The scene status line announces each scene change
      in words (`World.scene.*` messages).
- [ ] **Step 4: Run and see them pass.**
- [ ] **Step 5: Commit** `World: the level player`.

### Task 11: The blocks panel, by pointer and by keyboard

**Files:**

- Create: `components/world/blocks-challenge.tsx`
- Modify: `components/world/challenge-panel.tsx`, `messages/*.json`
- Test: `tests/e2e/world-blocks.spec.ts`

**Interfaces:**

- Consumes: `moveBlock`, `nestBlock`, `isArrangementAccepted` (Task 3), `sceneFromBlocks`
  (Task 6), the store's `showScene` and `solve` (Task 10).

- [ ] **Step 1: Write the failing tests** (Russian): level 1's blocks challenge won (a) by mouse
      drag with `page.mouse` between tray and bridge, and (b) with the keyboard only: Tab to a block,
      Space to pick up, arrows to move and nest, Space to drop; Escape cancels a move; every move is
      announced in the live region; the focused block's buttons (up, down, nest, unnest, back to tray)
      are 44 px; then the HTML challenge is won and the level counts.
- [ ] **Step 2: Run and see them fail.**
- [ ] **Step 3: Implement** with pointer events (`setPointerCapture`), the keyboard model of the
      spec ("The challenge panels"), and `aria-describedby` instructions. Every change calls
      `sceneFromBlocks` → `showScene`, and `isArrangementAccepted` → `solve`.
- [ ] **Step 4: Run and see them pass.** Also `npm run test:e2e -- keyboard accessibility`.
- [ ] **Step 5: Commit** `World: the blocks panel, by pointer and keyboard`.

### Task 12: The level diorama

**Files:**

- Create: `components/three/level-scene.tsx`, `components/world/lazy-level-scene.tsx`,
  `lib/world/diorama.ts` (positions of islands, bridge places, mentor and character from
  `LevelScene`; Three-free), `components/world/level-picture.tsx` (the still picture)
- Modify: `components/world/level-player.tsx`
- Test: `tests/lib/world/diorama.test.ts`, `tests/e2e/world-scene.spec.ts`

**Interfaces:**

- Consumes: `SceneState` from the store; `createRockGeometry`, `useDayRef`, `DayEasing`,
  `SceneLights`, `Stars`, `Clouds`, `SceneErrorBoundary`, `useDeferredScene`, `supportsWebGL2`.
- Produces: `LazyLevelScene({ scene: LevelScene; state: SceneState })`, mounted by the player in
  its reserved box; `data-day` on the canvas as the hero's.

- [ ] **Step 1: Write the failing tests.** Unit: bridge places span exactly the gap; the crossing
      path runs from the near island over every place to the far one. E2E: the canvas appears after
      interaction on `/ru/play/web/styles` and the box size does not change when it does; the theme
      button changes the sky on the same canvas (as `hero-scene.spec.ts`); the scripts the scene
      downloads stay under 1.5 MB; with WebGL disabled (`--disable-webgl` context, as the hero test
      does) the level is still won; the scene reflects a CSS change (canvas pixels differ before and
      after setting `width` — use `tests/e2e/helpers/color.ts`).
- [ ] **Step 2: Run and see them fail.**
- [ ] **Step 3: Implement** the diorama: two rock islands, bridge places (planks as boxes coloured
      by `plankColors`, cracked planks tilted and darker, missing ones absent), the platform as a
      rounded box from `platform`, stones from `stones`, the sign as a plane with a canvas texture,
      the mentor (a floating sphere lantern with a glow, bobbing) and the character (a capsule as in
      Code Quest) that walks the path when `crossed` becomes true (instant under reduced motion).
      Follow `atmosphere.tsx` for night and day. The still picture: a themed SVG of the two islands
      and the gap from `lib/world/diorama.ts` (both themes in the markup, like the hero).
- [ ] **Step 4: Run and see them pass.**
- [ ] **Step 5: Commit** `World: the level diorama`.

### Task 13: The world map scene and level states

**Files:**

- Create: `components/three/world-map-scene.tsx`, `components/world/lazy-world-map.tsx`,
  `components/world/level-states.tsx`, `lib/world/map.ts` (island positions of the chain)
- Modify: `app/[locale]/play/[world]/page.tsx`, the reference lesson page (shows "level won")
- Test: `tests/lib/world/map.test.ts`, `tests/e2e/world-map.spec.ts`

**Interfaces:**

- Produces: `levelStates(levels: readonly Level[], won: Completions): ("won" | "next" | "open")[]`
  in `lib/world/map.ts` (the first not won is `next`; nothing is locked).

- [ ] **Step 1: Write the failing tests:** `levelStates` for none, some and all won; e2e: after
      winning level 1 the map marks it won and highlights level 2; every level opens from the map; the
      map's scene keeps under 1.5 MB and Three.js is absent from the hub's and the map's initial
      scripts (as `game.spec.ts` checks the lobby).
- [ ] **Step 2: Run and see them fail.**
- [ ] **Step 3: Implement** five islands in a chain joined by `GlowPath`s, the next level glowing
      brighter, a server SVG under it, and an ordered list of `CourseLink`s that is the real
      navigation (the canvas is decoration, `aria-hidden`).
- [ ] **Step 4: Run and see them pass.**
- [ ] **Step 5: Commit** `World: the map`.

### Task 14: The whole suite, Lighthouse, and the documents

**Files:**

- Modify: `CLAUDE.md` (Project, Architecture "The worlds", Directory Structure, Course Content
  rules for levels), `README.md` (the game as the main entry), the spec only if something was
  decided differently.

- [ ] **Step 1: Run every check** and fix what fails, never the gate:
      `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run knip`, `npm run test`,
      `npm run test:e2e`. Expected: all green, including the sweeps (axe in both themes, keyboard,
      responsive, loading, languages) over the new pages.
- [ ] **Step 2: Measure Lighthouse by hand** on a production build (`npm run build`,
      `npm run start`) for `/uz/play`, `/uz/play/web`, `/uz/play/web/skeleton`, `/uz/play/web/loops`
      on the mobile preset: Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95, SEO ≥ 90.
      CI's numbers are the ones that count; locally note the scores in the commit message.
- [ ] **Step 3: Update the documents.**
- [ ] **Step 4: Commit** `Documents: learning worlds` and push the branch.
