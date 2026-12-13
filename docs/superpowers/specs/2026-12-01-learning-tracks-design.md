# Learning tracks: design

Date: 2026-12-01. The user asked for design and implementation in one request, and chose the
packages and the sign-in method when asked.

## Intent

Play-Learn teaches IT from zero. Four tracks hold three modules of five lessons each. A lesson
is theory (MDX), at least three practical tasks that are checked automatically, and a quiz of
five questions. All course material is Russian and readable by someone who has never written
code. XP, levels and day streaks reward progress, which is kept in the browser and synced to
Supabase for signed-in learners.

## Non-goals

- Server-side checking. Answers and reference solutions reach the browser, and progress is
  trusted as the browser reports it.
- Running untrusted third-party code. The sandbox protects the page from a learner's own code.
- Type checking of TypeScript. esbuild only strips the types.
- Leaderboards, resetting progress, and a profile page.

## Decisions

### Content

- `content/schema.ts` defines Track → Module → Lesson → Task.
- One lesson is two files: `<lesson>.ts` (tasks and quiz) and `<lesson>.mdx` (theory).
  Splitting them keeps tests and catalog pages free of compiled MDX.
- Task types: `code` (JavaScript, TypeScript, JSX), `sql`, `web` (HTML and CSS), and answer
  comparison (`choice`, `input`, `number`, `order`).
- Lesson ids and task ids are unique across the whole course, because progress is keyed by them.
  Lesson slugs are unique within their track, because they are the URL.

### Checking

| Task         | Where it runs                                     | How it is judged                   |
| ------------ | ------------------------------------------------- | ---------------------------------- |
| `code`       | esbuild-wasm worker, then a disposable run worker | Test snippets with `expect`        |
| `sql`        | Disposable run worker with SQLite (sql.js)        | Result equals the reference result |
| `web`        | Script-less sandboxed iframe on the page          | Elements and computed styles       |
| answer tasks | On the page                                       | Answer comparison                  |

- A Web Worker has no DOM and cannot compute styles, so HTML and CSS use an iframe whose
  `sandbox` attribute never includes `allow-scripts`.
- DOM and React tasks get a linkedom document inside the worker, with small shims for what
  linkedom lacks. React runs there for real, so tests can click and type.
- The page ends a run that exceeds its time limit by terminating the worker, which stops
  infinite loops. The compiler worker is separate, so esbuild is loaded only once.
- Network and storage globals are removed in the run worker. This is defence in depth, not a
  security boundary.

### Progress

> Superseded on 2026-12-11: XP, levels and streaks (and the view's use for them) were removed; the facts stay (`2026-12-11-no-points-design.md`).

- The store keeps facts, never totals: solved tasks, completed lessons, passed quizzes,
  flawless quizzes (each with its first time) and the local calendar days with progress.
- XP = 50 per lesson + 20 per task + 30 per flawless quiz. Level = floor(sqrt(xp / 100)).
- A lesson completes by itself once every task is solved and the quiz is passed with at least
  4 of 5. The flawless bonus is given once, on any attempt.
- The streak counts consecutive days with progress. It survives until the end of the next day.

### Sync

- Two tables, `progress_completions` and `progress_activity_days`, both with Row Level
  Security. Facts are only ever added, so merging two devices is a set union with no conflicts.
- The view `progress_stats` derives XP, level and streaks on the server from the same facts.
- Sign-in is an email link. Without Supabase variables the app works fully offline.
- Local progress made while signed out is adopted by the first account that signs in. If a
  different account signs in later, local progress is replaced, not mixed.

### Pages

`/tracks` (catalog, progress, sign-in), `/tracks/[slug]` (modules and lessons),
`/tracks/[slug]/[lesson]`. All are prerendered. The home page shows the hero, the progress
crystal and the four tracks; the old "Introduction to IT" demo goes away.

## New dependencies

| Package                       | Why existing code is not enough            | Reaches the browser                |
| ----------------------------- | ------------------------------------------ | ---------------------------------- |
| `esbuild-wasm`                | Compiles TypeScript and JSX in the sandbox | Compiler worker only, on first run |
| `linkedom`                    | A worker has no DOM                        | Run worker, DOM and React tasks    |
| `sql.js`                      | Real SQL for the database lessons          | Run worker, SQL tasks              |
| `@next/mdx`, `@mdx-js/loader` | Theory is written in MDX                   | No: compiled at build time         |
| `remark-gfm`                  | Tables in theory                           | No: build time                     |
| `@types/mdx`                  | Types for MDX imports                      | No                                 |
