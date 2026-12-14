# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Play-Learn is a gamified platform that teaches IT from zero to professional level. Four tracks
(Web, AI and machine learning, Backend, Game Development) hold three modules of five lessons
each. A lesson is MDX theory, three or more tasks that the browser checks automatically, and a
quiz of five questions, written for someone who has never coded. The site is in Uzbek, Russian
and English, the course included; Uzbek is the default.
Progress (XP, levels, day streaks) is kept in `localStorage` and synced to Supabase after an
email magic-link sign-in. The design and its reasons are in
`docs/superpowers/specs/2026-12-01-learning-tracks-design.md`.

The game is the way in. The header leads to "Learn" (`/play`) and "Reference" (`/tracks`); the
hero's button leads to `/play`. `/play` is the hub of the learning worlds: a world is a track
played as a game, with a map of levels, and a level teaches what one reference lesson teaches,
by doing. A mentor, the lantern robot, gives the theory in short beats, then the learner solves
challenges whose result shows in a 3D diorama: building a bridge of HTML blocks, shaping a
platform with CSS, placing planks with JavaScript. Each challenge has three Socratic hints, and
the third costs XP. Only the Web world exists, with five levels; the others say "coming soon"
and lead to their reference track. The lessons stay as the reference: prerendered, readable
without JavaScript, and indexed. The design is in
`docs/superpowers/specs/2026-12-06-learning-worlds-design.md`.

The home page opens with a hero: four floating low-poly islands, one per learning direction (Web,
AI, Backend, Game Dev), joined by glowing paths, with a "Start learning" button. The server
draws them as an SVG at once, and a procedural React Three Fiber scene takes over once the
visitor shows interest. Its design is in
`docs/superpowers/specs/2026-12-01-hero-islands-design.md`.

`/game` is where each direction is played as a game of its own: four islands, one per direction
(Web, AI, Backend, Game Dev), each with three stages and a boss (stage 4), learned by doing, never by
choosing an answer. A game lives at `/game/<island>`. All four exist. Web's, World Builder: the learner
builds a little world of HTML and CSS until it matches a dashed sketch, and the boss is a broken
layout against a two-minute clock. AI's, Neuro-Pet Trainer: the learner teaches a real little
neural network, trained in a worker, to tell ripe fruit from unripe, and the boss is overfitting.
Backend's, Server Dispatcher: the learner writes the JavaScript a small server room runs on
(routing, a cache, a load balancer), traffic runs through it in a worker, and the boss is a DDoS
wave. Game Dev's, Physics Lab: the learner tunes gravity and friction with sliders, then writes the
code that moves a robot frame by frame, and the boss is a broken engine; the course is the only 3D
of the four. Their design is in
`docs/superpowers/specs/2026-12-07-island-games-design.md`; it replaced the Code Islands platformer
(`docs/superpowers/specs/2026-12-07-code-islands-design.md`), whose stage ids it keeps. The lobby
is "Choose your island": a carousel of the four islands as live 3D previews on one canvas, a panel
about the island in the centre, and "Play", which flies into the island and opens its game on its
first unfinished stage. Its design is in
`docs/superpowers/specs/2026-12-07-island-carousel-design.md`.

How the three languages are built, and why, is in
`docs/superpowers/specs/2026-12-05-i18n-design.md`.

The site has two themes, night (the default) and day, switched by a button in the header; its design
is in `docs/superpowers/specs/2026-12-06-theme-design.md`.

`README.md` is the project's front page, in English. What the last pass before hand-in decided,
and what it measured to decide it, is in `docs/superpowers/specs/2026-12-05-final-audit-design.md`.

## Commands

Requires Node.js 22.12 or newer. Run `npm install` first, then `npx playwright install chromium`
once per machine for the browser tests.

| Command                     | Purpose                                               |
| --------------------------- | ----------------------------------------------------- |
| `npm run dev`               | Start the development server (port 3000)              |
| `npm run build`             | Check the messages, then create a production build    |
| `npm run start`             | Serve the production build                            |
| `npm run test`              | Run the unit tests once (Vitest)                      |
| `npm run test:e2e`          | Build, then run the browser tests (Playwright)        |
| `npm run test:e2e:supabase` | Build, then run the sign-in tests on a local Supabase |
| `npm run lint`              | Lint with the ESLint CLI; warnings fail as well       |
| `npm run knip`              | Report unused files, exports and dependencies         |
| `npm run format`            | Format every file with Prettier                       |
| `npm run format:check`      | Check the formatting without writing                  |
| `npm run typecheck`         | `next typegen`, then `tsc --noEmit`                   |
| `npm run analyze`           | Write bundle reports to `.next/analyze/`              |
| `npm run i18n:check`        | Fail when the message files of the languages disagree |

Run a single test:

```bash
npm run test -- tests/lib/progress/xp.test.ts                      # one file
npm run test -- tests/lib/progress/xp.test.ts -t "levels"          # matching tests in it
npm run test -- tests/content/solutions.test.ts -t "game-motion"   # one lesson's tasks
npm run test:e2e -- web-tasks                                      # one browser spec file
npm run test:e2e -- -g "starts with no experience"                 # matching browser tests
```

Use `npm run typecheck`, not bare `tsc`: on a fresh clone, global route types such as
`LayoutProps` do not exist until `next typegen` creates them.

`npm run test:e2e` builds the app and serves it on port 3100. Locally it reuses a server that is
already listening there, so stop a stale one first.

The tests that sign in live in `tests/e2e/supabase/` and need a local Supabase; `npm run test:e2e`
skips them. To run them, start Docker, then:

```bash
npx supabase start                    # auth, the database with supabase/migrations, a mailbox
npx supabase status -o env            # API_URL, PUBLISHABLE_KEY and MAILPIT_URL
export E2E_SUPABASE=1 NEXT_PUBLIC_SUPABASE_URL=<API_URL> \
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<PUBLISHABLE_KEY> E2E_MAILBOX_URL=<MAILPIT_URL>
npm run test:e2e:supabase
```

`supabase/config.toml` is written for the Supabase CLI v3. The tests read the magic links from the
local mailbox (`tests/e2e/helpers/mailbox.ts`). The build takes the variables, so stop a server
that is already listening on port 3100 first.

`npm run analyze` builds with webpack, because `@next/bundle-analyzer` does not support Turbopack.
It leaves a webpack build in `.next`: run `npm run build` again before `npm run start`.
`npx next analyze` is the built-in analyzer for Turbopack builds.

## Architecture

Next.js 16 App Router serves the whole application, using Server Components by default and
Client Components only for interactivity, browser APIs, and 3D. Course material is static data in
`content/`, so every track, module and lesson page is prerendered; learners' code is checked in
the browser, in Web Workers, never on a server.
Supabase provides authentication (email magic link) and the Postgres database for synced
progress, with Row Level Security enabled on every table.
React Three Fiber renders the gamified 3D scenes as lazy-loaded, client-only components that
share game state with the rest of the UI through Zustand.
Tailwind CSS 4 and shadcn/ui style the interface from one set of design tokens.
next-intl serves every page in three languages, each under its own address (`/uz`, `/ru`, `/en`).
TanStack Query reads the app's one piece of server state: the account's own numbers in the
sign-in card (`components/progress/account-stats.tsx`). Its provider is mounted there and nowhere
else, so only a signed-in learner downloads it; in the root it would ship to every visitor.

### How the pieces connect

Languages:

- `i18n/routing.ts` names them: `uz` (the default), `ru`, `en`. Every address starts with one,
  the default too. `proxy.ts` sends an address without a language to the one the browser read
  last (the `NEXT_LOCALE` cookie), or to Uzbek. It does not ask the browser which language it
  prefers: Uzbek is the default for everyone.
- Every route is under `app/[locale]/`. The language reaches Server Components through
  `next/root-params` (`i18n/request.ts`), so no page calls `setRequestLocale`, and every page is
  still prerendered. `app/[locale]/[...rest]/page.tsx` turns an unknown address into the site's
  own 404 page.
- The words of the interface are in `messages/<language>.json`, one namespace per part of the
  site. Read them with `useTranslations("Namespace")`, or `getTranslations` in an async Server
  Component. Types come from `messages/en.json`, so a wrong key fails `npm run typecheck`.
  Write nothing in a component: ESLint rejects text and `aria-label`, `title`, `alt` and
  `placeholder` literals in JSX, and a test rejects Cyrillic anywhere in the application's code.
- Server Components read every message. Client Components get only what a provider hands to the
  browser (`i18n/messages.ts`): the layout gives the namespaces that every page needs, and the
  lesson page and the game add their own through `PageMessages`. A Client Component that reads
  another namespace fails `tests/app/i18n.test.ts`; add the namespace where its page hands them
  over.
- Link with `Link` from `i18n/navigation.ts`, never `next/link`: it adds the language. Build an
  address for search engines with `pageAlternates` (`lib/alternates.ts`); every page's metadata
  names itself and the same page in the other languages.
- Add a message to all three files. `npm run i18n:check` compares them (keys, placeholders,
  untranslated texts) and runs before every build. Use ’ or ʼ, never a typewriter apostrophe:
  ICU reads it as a quote.
- English and Russian messages write numbers and plurals with ICU (`{xp, number}`,
  `{count, plural, ...}`). Uzbek messages must not: Chrome has no Uzbek data, and `Intl` there
  silently answers in the browser's own language. An Uzbek message takes a number as its digits
  (`{xp}`), and a test keeps it so.
- The sandbox's sentences are the `Sandbox` namespace. Its code runs in Web Workers, without a
  provider, so the page sends the messages with each request as plain text and `fill`
  (`lib/sandbox/messages.ts`) puts the values in. Keep them plain: `{name}` and nothing more.
- `app/global-error.tsx` has no provider above it: `next.config.ts` writes its few messages into
  it at build time.

Theme:

- `next-themes` (`components/theme-provider.tsx`, the first node of `<body>`) puts the class `dark`
  on `<html>` from an inline script that runs before the first paint, so nothing flickers.
  `<html>` carries `suppressHydrationWarning` and, in the server's markup, `dark`: the night is
  what a visitor without scripts gets. The class is the one source of truth: `.dark` is the night,
  its absence the day. Components and scenes read it through `lib/theme/mode.ts` (`readMode`,
  `subscribeMode`; a MutationObserver on the class) and `hooks/use-theme-mode.ts`, never through
  the library's own state.
- The button is `components/theme-toggle.tsx`. Its sun and moon are one SVG
  (`components/theme-icon.tsx`) whose shape is `calc()` over the CSS variable `--theme-p` (0 the
  sun, 1 the moon): CSS sets it from the class, so the icon is right at the first paint, and
  Motion (`components/theme-toggle-motion.tsx`, a lazy chunk that loads after the scene start
  rule) animates the variable inline. Under `prefers-reduced-motion` it jumps. If the chunk fails
  to load the still icon stays (`SceneErrorBoundary`). Its label is `Theme.toggle`, in all three
  languages. Its click stops CSS transitions for the switch (`lib/theme/pause-transitions.ts`);
  next-themes' own `disableTransitionOnChange` stays off, because it also ran on every page load and
  made the browser restyle the whole page twice.
- The 3D scenes ease one number, the day (0 night to 1 day), toward the class
  (`components/three/atmosphere.tsx`: `useDayRef`, `DayEasing`, `useLook`). Everything the scene
  shows follows it by mutation in the frame: lights (`SceneLights`), the stars and clouds
  (`Stars`, `Clouds`), the sky and fog of the game (`SkyBackdrop`, `SkyFog`, `Dome`), the glow of
  islands, paths, fragments and portal. The scene is never rebuilt; `data-day` on the canvas is
  how a test sees the progress. The two looks are plain data in `lib/theme/atmosphere.ts` (`looks`,
  `blendLook`, `glowAt`, `easeDay`), with no Three.js, so the hero's server-drawn picture shades
  its faces from the same numbers.

Pages:

- The layout (`app/[locale]/layout.tsx`) mounts the messages, `Providers` and the one
  `SiteHeader`. Every page is a `PageShell`
  (`components/page.tsx`): the `<main>`, its width, its padding and the gap between its sections,
  with `PageHeader`, `PageTitle` and `PageLead` for its top. See "Styling" for the rest of the
  design system.
- `app/[locale]/error.tsx` stands in for a page that fails while rendering; the layout, with the
  header, stays. `app/global-error.tsx` stands in for a failure of the layout itself, so it brings
  its own document, styles and fonts (`app/fonts.ts` serves both documents), and is built from plain
  elements: whatever it imported from the app would be downloaded twice.
  `app/[locale]/not-found.tsx` is the only 404 page. All three are a `ProblemPage`. The error pages
  take `retry`, which fetches the failed part again; `reset` only renders it again.
- An unknown track or lesson answers 200 on its first request and 404 afterwards: Cache Components
  sends the page's shell before the page can say that it does not exist. Next.js marks it
  `noindex` either way.
- No route has a `loading.tsx`, and none should get one. Every page is prerendered and arrives
  whole; a `<Suspense>` boundary around a page (which is what a `loading.tsx` is) makes React
  send the fallback in the page's place and the page in a hidden block that a script moves in,
  and a lesson then cannot be read without JavaScript. `tests/e2e/loading.spec.ts` fails when any
  page is served that way.
- Instead nothing waits. A link to a track or a lesson is a `CourseLink`
  (`components/tracks/course-link.tsx`): the site's `Link` with `prefetch`, which fetches the link's
  own page while it is on screen, so that a click opens it at once. A plain link would fetch only
  what every address of a route shares. Both routes export `instant = false`, which tells
  Next.js that they have no such shell on purpose; without it `next dev` reports an error on every
  visit. Build the addresses with `trackPath` and `lessonPath` (`lib/tracks.ts`).
- What the browser itself waits for keeps its place as a `Skeleton` (`components/ui/skeleton.tsx`):
  the figures of saved progress before it is read, the game lobby's choices, the account's numbers.

Content and routes:

- `content/schema.ts` defines Track → Module → Lesson → Task. The course exists once per language:
  `content/<language>/` holds the four tracks, and `tracksIn(locale)` (`content/index.ts`) gives
  them. A lesson is two files in `content/<language>/<track>/<module>/`: `<lesson>.ts` (tasks and
  quiz) and `<lesson>.mdx` (theory). A module's `index.ts` lists its lessons, and a track's
  `index.ts` lists its modules. See "Course Content" below.
- `lib/tracks.ts` holds pure lookups over that data. `app/[locale]/tracks/` has the catalog, the
  track page and the lesson page, all prerendered through `generateStaticParams`. The lesson page
  imports its `.mdx` dynamically by language, track, module and lesson slug, so a new lesson needs
  no other registration than its module's `index.ts`, in each language.
- `content/directions.json` and `lib/content.ts` only feed the four islands of the home-page hero
  (`components/hero/`). They are not the tracks.

Progress:

- Progress is stored as **facts**, never totals (`lib/progress/data.ts`): solved tasks,
  completed lessons, passed and flawless quizzes, won levels of the game and of the worlds,
  opened last hints (each with its first time), and active days. XP, levels and streaks are
  derived by pure functions in `lib/progress/`: lesson 50 XP, task 20 XP, flawless quiz 30 XP,
  game stage 40 XP and world level 60 XP, each less 20 for each of its challenges whose last hint
  was opened (never below 0, and never from anything else), level = floor(sqrt(xp / 100)). Facts only ever grow, so two devices
  merge by set union without conflicts.
- `store/progress-store.ts` is the Zustand store, persisted to `localStorage` with
  `skipHydration`: the server renders empty progress, and `components/progress/store-hydration.tsx`
  loads the saved copy after the first render. Components read it through `hooks/use-learner.ts`.
  `store/draft-store.ts` keeps what learners typed in the editors, in this browser only.
- Progress is keyed by lesson and task id, so ids must be unique across the whole course and the
  same in every language (tests enforce both). A learner who changes the language keeps
  everything.
- Stores are module singletons that every server request shares. Call actions only from browser
  event handlers and effects.
- `components/providers.tsx` holds what every page mounts: the store hydration, then the sync
  manager. Their order matters. Anything added there ships to every visitor; a test keeps
  TanStack Query out of it. `lib/query-client.ts` creates the query client for the one component
  that queries (the server one per call, the browser one for the visit).

Sync and sign-in:

- `components/progress/sync-manager.tsx` loads supabase-js lazily and runs
  `lib/sync/controller.ts`: it uploads a little after progress changes, one round at a time, and
  merges what the account already has (`lib/sync/sync.ts`; `supabase-remote.ts` talks to
  Supabase). Without the variables of `.env.example` (copied to `.env.local`) nothing syncs and
  the app still works.
- It starts only for a browser that has signed in before (the saved progress has an `ownerId`,
  or supabase-js keeps a session cookie) or that comes back from a magic link
  (`lib/sync/start-policy.ts`). Anyone else sees the sign-in form at once, and the form loads
  supabase-js when it is used, so an anonymous visit downloads none of it. A tab that shows the
  form starts as soon as another tab has signed in: a magic link often opens in a new tab, and its
  progress reaches the first tab through storage.
- With Supabase out of reach the app keeps working on the progress saved in the browser. A round
  that fails is tried again after 15 s, 30 s, 1, 2 and then every 5 minutes, and at once from the
  card's "Retry now". `store/sync-store.ts` holds what the card shows; its status is
  `unavailable` when the code that synchronises could not even be loaded or started, and the card
  then offers to start over. `lib/sync/problems.ts` turns a failed sign-in request, or a magic
  link that came back with an error, into a kind of problem that the card has a message for; the
  raw error goes to the console.
- The tables, Row Level Security policies and the `progress_stats` view are in
  `supabase/migrations/`. The view repeats the XP rules, and `tests/lib/sync/migration.test.ts`
  fails when it drifts from `lib/progress/xp.ts`. Only select and insert policies exist, on
  purpose: facts are never edited.
- Sign-in is an email magic link, started by `components/progress/sync-card.tsx` through the
  browser client. The link leads to `/tracks`, without a language: the proxy adds the one this
  browser read last, and the Supabase project has one address to allow. There is no callback
  route, and `proxy.ts` does not touch the session, because nothing reads it on the server.
- `lib/supabase/client.ts` is the only Supabase client, because every use is in the browser. A
  Server Component that reads the session will need a server client, and `proxy.ts` will have to
  refresh the session as well as choose the language.
- `lib/sync/account-stats.ts` reads the `progress_stats` view for the signed-in card, through
  TanStack Query. The sign-in tests compare what it shows with what the browser counted, so they
  are also the test of the view's arithmetic on real rows.
- `lib/supabase/database.types.ts` is written by hand to match the migration. Once a project is
  linked, replace it with the output of `npx supabase gen types typescript --project-id <id>`.

Checking tasks:

- `lib/sandbox/` runs the learner's code in Web Workers. `client.ts` is the page's side and
  enforces the time limits (5 s per run). `compiler.worker.ts` holds esbuild-wasm and lives for
  the whole visit. `runner.worker.ts` is created per run and terminated afterwards, which also
  stops infinite loops. `run-code.ts` and `run-sql.ts` hold the logic, so Node can run it in
  tests. `dom.ts` and `react.ts` give DOM and React tasks a linkedom document inside the worker.
- esbuild-wasm, sql.js and linkedom load inside the workers when a learner first presses the
  check button, so they are not in any page's initial bundle. Keep them out of the pages.
- HTML and CSS tasks cannot run in a worker (no DOM, no computed styles). `lib/checks/web.ts`
  renders the learner's page in a hidden `sandbox` iframe without `allow-scripts` and judges
  elements and computed styles. Choice, input, number and order tasks are compared in
  `lib/checks/answers.ts`.
- The sandbox protects the page from the learner's own mistakes. It is defence in depth, not a
  security boundary: reference solutions and tests ship to the browser, and progress is trusted
  as the browser reports it.

3D scenes:

- The hero is `components/hero/`. `lib/hero/` describes its islands once, as data and pure
  functions: layout, motion, camera, procedural geometry (boxes, spheres, tori and a custom
  `BufferGeometry` rock), paths and glow. On the server, `lib/hero/illustration.ts` projects that
  geometry through the scene's resting camera into SVG paths, cached at build time with
  `use cache`. `components/three/islands-scene.tsx` renders the same data in the same pose, so the
  canvas cross-fades in over the picture without a jump. There are no model files.
- No scene starts while the page loads: with three.js running at startup, the home page scored 74
  to 76 on mobile Lighthouse instead of 92 to 96. `hooks/use-deferred-scene.ts` (timing in
  `lib/scene-start.ts`) sets `hasStarted` once the element is on screen and the visitor has
  interacted, or 4 seconds after `load`; `isActive` is true while the element is on screen in a
  visible tab. A scene mounts on `hasStarted` and renders with `frameloop="always"` while active
  and `"demand"` otherwise. The XP crystal uses the same hook; so should any new scene.
- The illustration holds both themes in its markup (the night's and the day's faces, stars and
  clouds), and CSS shows the one that matches the class, so a visitor who chose the day never
  sees the night first, scripts or not. `lib/hero/sky.ts` places the hero's stars and clouds by
  the rays of the resting camera, once, for the picture and the canvas alike.
- The illustration stays, and the page keeps working, without WebGL 2 (`lib/webgl.ts`), under
  `prefers-reduced-motion`, after a lost WebGL context, and when the scene's scripts fail to load
  (`components/three/scene-error-boundary.tsx`).
- Only `components/three/` and Server Components import Three.js code. Client Components elsewhere
  take only types, and the Three-free `lib/hero/layout.ts`, from `lib/hero/`. A browser test keeps
  the scripts that the hero scene downloads under 1.5 MB (`tests/e2e/hero-scene.spec.ts`).

The worlds:

- `content/world-schema.ts` defines World → Level → Challenge. The worlds exist once per
  language: `content/<language>/worlds/` holds a world's `index.ts` and one file per level, and
  `worldsIn(locale)` (`content/worlds.ts`) gives them. A level names its reference lesson
  (`lessonId`); `levelForLesson` (`lib/worlds.ts`) and `findLessonById` (`lib/tracks.ts`) link the
  two pages both ways. Build the addresses with `worldPath` and `levelPath` (`lib/worlds.ts`);
  `sitePaths` puts them in the sitemap, so they join the Lighthouse gate and the page sweeps.
- `app/[locale]/play/` has the hub, the map and the level page, prerendered like the course
  pages and with `instant = false`. The level page renders the level as text on the server
  (`components/world/level-text.tsx`): without JavaScript it reads as a short lesson.
  `components/world/level-player.tsx` replaces it with play once the browser runs: the scene, the
  HUD (`world-hud.tsx`), the mentor's beats (`mentor-panel.tsx`), then the challenges
  (`challenge-panel.tsx`), each with its hints (`hints.tsx`). The page hands `World`, `Lesson`
  and `Sandbox` to the browser (`worldNamespaces`); the hub and the map hand over nothing, so the
  map's client parts take their words as props.
- A challenge is one of three kinds. `blocks` (`blocks-challenge.tsx`): tags dragged from a tray
  into a bridge with pointer events, or moved with the keyboard (Enter or Space picks up and
  drops, the arrows move and nest, Escape cancels) and with 44 px buttons; every move is
  announced. `web` (`web-challenge.tsx`): the lesson's editor and `checkWebTask`; while the
  learner types, the source is measured in the hidden frame and the scene follows. `code`
  (`code-challenge.tsx`): JavaScript run in the runner worker with the world API
  (`lib/world/commands.ts`), whose calls are only recorded and replayed in the scene. Code runs
  only on "Check", never while typing. Drafts are kept under `world:<challenge id>`.
- `store/world-store.ts` holds the level being played (its step, the scene, the hints open) and
  is not saved. Progress learns two facts from it: a level was won (`winWorldLevel`, item
  `world-<world>-<level>`) and a last hint was opened (`openLastHint`, item `<challenge id>`, kind
  `hint_opened`). The third hint asks first, with its price; on a level already won, or for a
  hint already paid, it opens at once and costs nothing.
- `lib/world/` holds the worlds without Three.js: the blocks' rules (`blocks.ts`), the scene's
  state and what each kind of challenge makes of it (`scene-state.ts`, `mappings.ts`), what the
  live region says about a change (`scene-notes.ts`), the diorama's layout (`diorama.ts`) and the
  map (`map.ts`: the islands, and which level is won or next; nothing is locked).
- The scenes are `components/three/level-scene.tsx` (two islands and the gap the learner bridges,
  the mentor, the character that crosses once the level is won) and
  `components/three/world-map-scene.tsx` (a chain of islands with a beacon each). Both load
  through `next/dynamic`, start with `useDeferredScene`, and stand on a still picture drawn from
  the same numbers with the theme's tokens (`level-picture.tsx`, `world-map-picture.tsx`), in a
  box that never changes size. The scene is the feedback, never the gate: a level is won without
  WebGL, and a visually hidden live region (`scene-status.tsx`) says what the scene did. The
  map's scene is decoration, hidden from assistive technology: its list is the navigation.
- The HUD is opaque: over a canvas axe cannot judge text on a translucent background. Colours a
  learner writes pass through a 2D canvas's `fillStyle` before Three.js sees them, so a name the
  browser does not know falls back instead of warning.

The islands' games:

- `lib/games/module.ts` is the contract of a game: `GameModule { id, stages, mount, unmount,
evaluate, hint }`. A game mounts its own React root into the element the host gives it, under a
  `NextIntlClientProvider` with the messages the host hands it, and reports changes, its progress
  toward the goal and a check asked for from inside it. `lib/games/registry.ts` maps an island to
  a dynamic `import()` of its game, so each game is a chunk of its own; `lib/games/islands.ts`
  lists the islands that have one (`gameIslands`) and builds their addresses (`gamePath`).
- `app/[locale]/game/[island]/page.tsx` is prerendered for each of them, with `instant = false`.
  The server renders the opening stage's briefing (`components/games/stage-briefing.tsx`), the
  game's still picture and the list of its stages, so without JavaScript the page reads as the
  game's syllabus. The page hands `Game`, `Blocks`, `Hints`, `Lesson` and `Sandbox` to the
  browser (`islandNamespaces`).
- `components/games/game-host.tsx` owns what every game shares: the stage (`?stage=N`, else the
  first not won), the HUD (`game-hud.tsx`: stages, crown on the boss, reward after paid hints, the
  boss's clock, the progress bar), Check and its verdict, the hints (`HintLadder`,
  `components/challenge/hint-ladder.tsx`, shared with the worlds) and the facts. The boss's clock
  is announced at 60, 30 and 10 seconds, starts the stage over when it runs out, and can be
  switched off ("No time limit"); the win counts the same.
- A stage won is `winGameLevel(quest-<island>-<n>)`, the boss being 4 (`BOSS_LEVEL`,
  `lib/game/ids.ts`); its paid last hint is `openLastHint(<that id>, <that id>-1)`. The rule of the
  price is stated in `lib/games/hints.ts`: 20 XP off that stage's 40, never below 0, never off
  anything else, and nothing for a stage already won or a hint already paid. Badges are derived
  from the same facts (`lib/game/rewards.ts`); the boss earns an island's crown.
- A stage's words are course material: `content/<language>/games/<island>.ts` (title, goal, the
  mentor's beats, success, three hints), through `gameWordsIn` (`content/games.ts`). Its rules,
  starters and solutions are the same in every language: `content/games/<island>.ts`.
  `tests/content/games.test.ts` checks every language: four stages, beats, hints that are questions
  and hold none of the solution's key lines.
- World Builder (`components/games/web/`, `lib/games/web/`): a 480 by 270 world. Under it, the
  backdrop is an SVG in the theme's tokens; over it, the target is a sketch of dashed outlines. The
  learner's page is drawn between the two in a sandboxed iframe without scripts, patched in place
  so CSS transitions animate. Images get a transparent GIF and their look from CSS, so the world
  holds no text. The frames keep `color-scheme: normal`: a frame whose scheme differs from the
  page's gets an opaque canvas and hides the backdrop.
- Its check renders the learner's page and the solution in hidden frames of the world's size with
  transitions off, measures every piece (`snapshot.ts`: box relative to `#world`, background
  colour normalised through a canvas) and compares them by parent and key (`compare.ts`: 3 px and
  8 steps of colour of tolerance). Each difference becomes a sentence of `Game.web.problems`. The
  same comparison, debounced, feeds the HUD's bar. `tests/e2e/web-game.spec.ts` plays every stage
  in every language and the same check at four densities and widths in both themes.
- Neuro-Pet Trainer (`components/games/ai/`, `lib/games/ai/`): the same 480 by 270 units, an SVG in
  the theme's tokens (`pet-world.tsx`): the plot of fruit over the pet's opinion, its brain (a line
  per weight) and the pet. `network.ts` is the network, without imports: 0 to 16 `tanh` hidden
  neurons, a sigmoid output, cross-entropy, full-batch gradient descent from seeded weights, so a
  training is the same everywhere. It trains in `train.worker.ts`, one worker per run, stopped
  after 5 s (`trainer.ts`). A stage's draft is its settings as JSON (`source.ts` reads back only
  what the stage's controls offer); stage 1 is judged as it is, the others train in the check and
  show that training. `judge.ts` measures the goal and the HUD's bar; `trendOf` tells a loss still
  falling from one that bounced, for the verdict. The stages' data and their measured numbers are
  in `content/games/ai.ts` and the design document; `tests/lib/games/ai/stages.test.ts` trains
  every starter and solution, `tests/e2e/ai-game.spec.ts` plays every stage in every language.
- Server Dispatcher (`components/games/backend/`, `lib/games/backend/`): the same 480 by 270 units,
  an SVG in the theme's tokens (`server-room.tsx`): clients, the stage's router, cache and database,
  balancer or limiter, servers with their queues, and requests as dots that travel tick by tick;
  lost ones pile in a bin of three rows and the rest are counted. `simulate.ts` is the room, pure
  and deterministic: seeded traffic (`traffic.ts`, a tick is 100 ms), and the learner's functions
  (`route`, `handle`, `pick`, `allow`) compiled once per run in strict mode and given copies. It
  runs in `dispatch.worker.ts` after the sandbox's `lockDown` (`lib/sandbox/lock-down.ts`), one
  worker per run, stopped after 5 s (`dispatcher.ts`); an error is explained with the `Sandbox`
  messages, which the game's page hands over too. The check shows its run in the room; `judge.ts`
  turns a run into the verdict's problems and the HUD's bar. The stages' measured numbers are in
  the design document; `tests/lib/games/backend/stages.test.ts` runs every starter, solution and
  likely half-fix, `tests/e2e/backend-game.spec.ts` plays every stage in every language.
- Physics Lab (`components/games/game-dev/`, `lib/games/game-dev/`): a robot runs a course of
  platforms and a beam, seen from the side and a little above. `physics.ts` is the engine, without
  imports: the stage's rules or the learner's code change the robot's speeds and position, then the
  course's own rules land it, stop it at walls and bump it on beams; a run is the same everywhere.
  `view.ts` is one orthographic camera as plain numbers, which the SVG picture (`lab.tsx`) and the
  3D scene (`components/three/physics-lab-scene.tsx`) share, so the scene takes over without a
  jump; `lab-view.tsx` starts it with `useDeferredScene`, and leaves the picture without WebGL 2
  and under reduced motion. The verdict comes from the run, never the scene. Stages 1 and 2 are
  sliders (the draft is their settings as JSON, `source.ts`) and run on the page; stages 3 and 4
  are code (`move`, then the boss's whole `update`), compiled by `lib/games/compile.ts` as Server
  Dispatcher's is, and run in `lab.worker.ts` after `lockDown`, one worker per run, stopped after
  5 s (`runner.ts`). Stage 3 runs at 30, 60 and 120 steps a second and must land at the same
  moment at each. `judge.ts` turns runs into the verdict and the HUD's bar, and
  `components/games/game-dev/sentences.ts` into words. `tests/lib/games/game-dev/stages.test.ts`
  runs every starter, solution and half-fix; `tests/e2e/game-dev-game.spec.ts` plays every stage in
  every language.
- A new kind of fact needs a migration: the database checks `kind`, and its view repeats the XP
  rules. Apply the migration to a hosted database before deploying the code that sends the kind.
  `supabase/migrations/20261208000000_game_hints.sql` charges game stages for paid hints; its undo
  is in `supabase/rollbacks/`.
- The lobby (`components/game/game-lobby.tsx`) is "Choose your island", a carousel
  (`island-carousel.tsx`). Its layout, spring, snap, the panel's summary, the recommended island
  and `LOCK_ISLANDS` (false: every island is open; true locks each behind the boss of the one
  before) are `lib/game/carousel.ts`, without React or Three.js. One number, the position, moves;
  the pictures and the scene read it every frame, and React renders only when the island in the
  centre changes. Still SVG pictures (`island-picture.tsx`) show first;
  `components/three/island-carousel-scene.tsx` takes over with `useDeferredScene`: one
  orthographic canvas for all four islands, in the pictures' own units so the cross-fade does not
  jump, each island a full preview in the centre and a low one at the sides
  (`code-islands/previews.tsx`, with the toon material of `toon.tsx`), the sides darkened through
  the material's `dim` uniform. The panel is `island-info.tsx`; when all of an island's stages are
  won, "Play" opens `stage-picker.tsx`. The bloom (`postprocessing`, `code-islands/bloom.tsx`) is
  a lazy chunk of the scene; the effects switch (off by default under `prefers-reduced-motion`)
  turns it off.
- The pointer reaching "Play", or focus on it, starts loading the island's game chunk and
  prefetches its page; pressing it flies the carousel's camera into the island, then opens the
  game. A browser test keeps Three.js out of the lobby until the start rule and the game's chunk
  out until "Play" is reached for.
- `lib/game/sky.ts` places a dome of stars and clouds round a camera; the worlds' scenes use it.

### Styling

- Tailwind CSS 4 is configured in `app/globals.css`; there is no `tailwind.config`. Design
  tokens are CSS variables, exposed as utilities through `@theme inline`: `bg-primary`,
  `text-success`, `font-heading`.
- Colours are written in oklch, in `app/globals.css` only: the day's block is `:root`, the night's
  is `.dark`, and `@custom-variant dark` makes `dark:` follow the class. A component takes a token
  (`bg-card`, `text-muted-foreground`), never a colour of its own. Code that cannot read CSS (the
  3D scenes) mirrors the few values it needs in `lib/design-tokens.ts` (hex), and a test fails
  when a mirror drifts. The four islands' colours (`--island-<slug>`, `-side`, `-rock`) are the
  same in both themes, in `:root`; the game's biomes, the carousel and the robot's island paints
  take them. `tests/app/theme-contrast.test.ts` reads both blocks and fails when a
  text token falls under 4.5:1 on the background, the card, its tint or the sky in either theme.
- The root layout puts `dark` on `<html>`. A first visit is dark (`defaultTheme="dark"`); the
  button sets `light` or `dark` explicitly, and a saved choice wins on every later visit. To
  override a `dark:` utility inside a shadcn/ui component, use a `dark:` class as well.
- The palette has five colors: `primary` (electric blue `#2563eb`, the main accent), `secondary`
  (violet), `success`, `warning`, and `destructive`. Their hex values are the night's. By day
  `success`, `warning` and `destructive` are darker, so that they read as text on the page; keep
  the hex in `lib/design-tokens.ts` for Three.js.
- As text on the dark background, `primary` and `secondary` fall short of the 4.5:1 contrast that
  small text needs. Use them for fills, borders, and large text.
- Inter (`font-sans`) sets body text and Unbounded (`font-heading`) sets headings; `h1` to `h6`
  use the heading font by default. Unbounded comes in one static weight, 600 (`app/fonts.ts`): the
  variable file is 82 KB against 33, and it is preloaded on every page. Both have the Uzbek signs ʻ (U+02BB) and ʼ (U+02BC) in their
  `latin` subset (checked in the files Google serves), and both have a `cyrillic` subset, so
  every language's headings are set in Unbounded. A browser test fails if a font without them
  takes their place (`tests/e2e/home.spec.ts`). Headings are sized by fluid `clamp()` tokens:
  `text-display` (the hero), `text-title` (a page's `h1`), `text-heading` (a section, a card).
- Add shadcn/ui components with `npx shadcn@latest add <name>`. They land in `components/ui/`
  and build on Base UI (see `components.json`). `tw-animate-css` and `shadcn/tailwind.css`, both
  imported by `app/globals.css`, are what those components animate and vary with: keep them.
- Two widths, as tokens in `app/globals.css`: `max-w-page` (72rem) for the header and every page,
  so that their edges line up, and `max-w-reading` (48rem) for lesson theory.
- The visual language is soft (`docs/superpowers/specs/2026-12-07-soft-visual-language-design.md`):
  pastel washes and glow, large radii, layered shadows in the ink's hue, a faint grain over the
  page (`body::before`). Each direction has a colour: `dir-web` (blue), `dir-ai` (violet),
  `dir-backend` (emerald), `dir-game-dev` (amber) set `--dir`, `--dir-ink` and `--dir-soft` on an
  element, read as `bg-dir`, `text-dir-ink`, `bg-dir-wash`. `directionLook`
  (`components/tracks/direction-look.ts`) gives a track's class and icon.
- A bordered surface is `cardVariants` (`components/card.ts`), with `roomy`, `compact` or no
  padding; `surface` `solid` (the card), `wash` (a direction's wash with a gradient edge) or
  `glass`; and `interactive` for a card that is a link (it lifts and glows on hover). A row that
  holds a radio or a checkbox is a `ChoiceRow` (`components/choice-row.tsx`).
- Glass only where nothing but the page lies behind it: the header and `surface: "glass"`, never
  over a canvas. The game HUD and the worlds' HUD stay opaque. `.glass` is a solid colour first
  and blurs only under `@supports (backdrop-filter)`, and the axe scan judges its text.
- Radii: `rounded-3xl` for cards, `rounded-2xl` for insets, panels, editors and fields,
  `rounded-lg` for small chips, `rounded-full` for buttons and pills, `rounded` for inline code.
- Shadows: `shadow-soft` (a resting surface), `shadow-lifted` (a popover, a hovered card) and
  `shadow-glow` (the hero's call to action); nothing else.
- Effects are small components in `components/fx/`: `Aurora` (drifting colour clouds behind a
  header; its text is listed in `tests/e2e/helpers/axe.ts` with a worst case worked out by hand),
  `BorderBeam`, `Marquee`, `TextReveal`, `BentoGrid`, `WaveDivider`, `Particles`, `Magnetic`,
  `TiltCard`, `AnimatedNumber`, `CursorFollower` (mouse only), `PageTransition` (React's
  `<ViewTransition>`), `SmoothScroll`. `lib/celebrate.ts` is a win: the sound and the confetti.
- Motion: CSS animates only transform and opacity (or `translate`, `scale`, `rotate`), and every
  animation and transition sits inside `@media (prefers-reduced-motion: no-preference)`; Motion
  components sit under `MotionRoot` (`reducedMotion="user"`). Scroll reveals are CSS scroll-driven
  animations (`.reveal` slides a card without fading it, so its text never drops under 4.5:1 while it
  is half in view), which leave content whole where the browser has none.
  `tests/app/motion.test.ts` enforces all three. GSAP is not used.
- Lenis (`SmoothScroll`) runs only on reading pages, the home page and the catalog. It loads by
  the scene start rule (`whenSceneMayStart`) and not at all under reduced motion; never mount it
  near the carousel, an editor or a game canvas.
- Sounds (`lib/sound.ts`, Web Audio tones, no files) are off by default; the header's button
  turns them on (`store/sound-store.ts`, saved in this browser).
- The app's own buttons take `size="touch"` (or `icon-touch`): 44 px, a finger's target. Text
  fields are 16 px on a phone (`text-base sm:text-sm`), because iOS zooms the page for less.
- `tests/app/design-system.test.ts` reads the source and fails on a radius or a shadow outside
  the scales above, a colour, radius or shadow written as an arbitrary value, a card surface or
  glass outside `components/card.ts` (and the header), a third page width, or a page without
  `PageShell`. `tests/app/theme-contrast.test.ts` also judges muted text on the glass, the
  direction washes, the aurora's worst overlap and the gradient text's stops, in both themes.

### Next.js 16

- `cacheComponents` and `partialPrefetching` are on. Data is dynamic by default: read
  `cookies()`, `headers()`, `params`, `searchParams`, or uncached data inside `<Suspense>`, or
  cache the work with `use cache`.
- APIs may differ from what you remember. Read the matching guide in `node_modules/next/dist/docs/`
  before using a framework API.
- `next dev` manages the marked block in `AGENTS.md`; commit its changes rather than reverting.

## Directory Structure

All of these folders sit at the repository root (no `src/`).

```
app/                The sitemap, the icon, and the page that replaces a failed layout
app/[locale]/       Routes: the layout and every page, once per language
app/[locale]/tracks/ Catalog, track page and lesson page: the reference
app/[locale]/play/  The hub of the worlds, a world's map and a level
components/         UI components; page.tsx, card.ts and choice-row.tsx are what pages are built from
components/ui/      shadcn/ui components, added with the shadcn CLI
components/lesson/  The lesson page: editor, task cards, quiz, MDX callouts
components/progress/ XP badge, sync manager, sign-in card
components/theme-*.tsx The theme provider, the header's sun/moon button, its icon and its animation
components/tracks/  Track cards, breadcrumbs, lesson states, and the link to a course page
components/hero/    The home-page hero: layout, SVG illustration, call to action
components/game/    The islands' lobby: carousel, pictures, info panel, stage picker, dialogs
components/games/   The islands' games: the host, HUD and briefing they share, and each game (web/, ai/, backend/, game-dev/)
components/challenge/ What the worlds and the games share: the blocks board, the hint ladder
components/world/   The worlds outside the canvas: the level player, its panels, hints, HUD, pictures
components/three/   3D scenes (React Three Fiber); code-islands/ holds the carousel's island parts
hooks/              React hooks shared by components (use-theme-mode.ts reads the page's theme)
lib/                Application logic, design tokens, Supabase and query clients
lib/hero/           The hero's islands as data and pure functions (shared by SVG and 3D)
lib/game/           The lobby as data and pure functions: islands, ids, carousel, badges, sky
lib/games/          The games: their contract, registry, hints rule, clock, and each game (web/, ai/, backend/, game-dev/)
lib/world/          The worlds as data and pure functions: blocks, scene state, diorama, map
lib/theme/          The page's mode, and the night's and the day's look of the 3D scenes as data
lib/progress/       XP, levels, streaks and the facts model (pure functions)
lib/sandbox/        Web Workers that compile and run the learner's code
lib/checks/         HTML/CSS and answer checks
lib/sync/           Synchronising progress with Supabase
content/            Course material: schema.ts, index.ts, <language>/<track>/<module>/<lesson>,
                    and the worlds: world-schema.ts, worlds.ts, <language>/worlds/<world>/<level>,
                    and the games: game-schema.ts, games.ts, games/<island>.ts, <language>/games/
i18n/               The languages: routing, navigation, request config, which messages a browser gets
messages/           The words of the interface: uz.json, ru.json, en.json
proxy.ts            Sends an address without a language to the right one
store/              Zustand stores
supabase/config.toml The local Supabase of the sign-in tests
supabase/migrations/ SQL for the progress tables, policies and the stats view, in order
types/              Ambient type declarations
docs/superpowers/specs/ Design documents
.github/workflows/  CI: the checks, the browser tests, and Lighthouse on every page
scripts/lighthouse/ The Lighthouse gate's page list and results summary
scripts/ci/         Helpers for CI steps
scripts/i18n/       The comparison of the message files
tests/              Unit tests, grouped by the folder they cover
tests/content/      The rules every lesson follows, and its solutions
tests/e2e/          Browser tests (Playwright)
tests/e2e/supabase/ Browser tests that sign in, against a local Supabase
```

- Course material (lessons, quizzes, the worlds' levels) lives in `content/`, and the words of the interface in
  `messages/`. Neither is hardcoded in components.
- Lesson theory is MDX, compiled at build time through `@next/mdx` (configured in
  `next.config.ts`; plugins are named as strings, which Turbopack requires). The elements and the
  `<Callout>` component come from `mdx-components.tsx`, which Next.js requires.
- Load 3D scenes with `next/dynamic` and `ssr: false` to keep Three.js out of the initial bundle
  (see `components/three/lazy-progress-scene.tsx`), and start them with `useDeferredScene` (see
  "3D scenes" above). Make that call from a Client Component: Next.js rejects `ssr: false` in
  Server Components.

## Course Content

- Every lesson exists in every language, with the same ids, slugs, kinds of task, correct answers
  and checks; only the words differ, and what a check looks for when it looks for words.
  `tests/content/locales.test.ts` compares each language with Russian, in which the course was
  written. Change a lesson in all three.
- Uzbek is written in Latin script, in natural Uzbek: keep the terms people use (kod, dasturlash,
  maʼlumotlar bazasi, brauzer, server), and do not calque Russian sentences. Write oʻ and gʻ with
  ʻ (U+02BB) and the glottal stop with ʼ (U+02BC), never with a typewriter apostrophe, and quote
  with “ ”. The closing section is `## Главное` in Russian, `## Eng muhimi` in Uzbek and
  `## Key points` in English.
- Ids: a lesson id is `<track>-<slug>`, with the prefixes `web`, `ai`, `backend` and `game`
  (Game Development lessons are `game-<slug>`). Task ids are `<lesson id>-<n>`. Never rename an
  id after release: progress is saved under it.
- Theory is more than 3000 characters with at least three `##` sections and a closing
  `## Главное`; the page already has the `<h1>`, so never use `#`. Callouts are
  `<Callout type="analogy" | "tip" | "warning">` with blank lines around the text. In prose, a
  bare `{` or `<` is read as code: put it in backticks. Escape `|` inside table cells. A broken
  `.mdx` fails `npm run build`.
- Write for a reader who has never coded: define every term at its first use, and start with an
  everyday analogy.
- Write currency in words («руб.», “soʻm”), and keep Latin letters within Latin-1, the two Uzbek
  signs aside. One ₽, or a letter such as ā, makes the page download Inter's latin-ext font (85 KB);
  `tests/content/fonts.test.ts` enforces it.
- Each lesson has three or more tasks and exactly five quiz questions. Every `code` and `sql`
  task has a starter and a solution, and `tests/content/solutions.test.ts` runs them in Node with
  the real esbuild, sql.js, linkedom, React and three: the solution must pass every test and the
  starter must not. `web` tasks get the same check in a real browser in
  `tests/e2e/web-tasks.spec.ts`.
- Test snippets are strings that run after the learner's code, in the same scope. In template
  literals, escape backticks and `${`. Shell heredocs collapse backslashes, so write such text
  with the Edit tool. Prefer binary-friendly numbers (`0.125`, not `0.1`) or `toBeCloseTo`, and
  compare with `toBeCloseTo(0)` where `-0` is possible.
- Game Development tasks build original games only, and use the Three.js APIs of the
  "Prohibited" table (`Timer`, `PCFShadowMap`, `SRGBColorSpace`) in both theory and tests.
- After writing a lesson, run `npx prettier --write content`, then the content tests.

Levels of the worlds (`content/<language>/worlds/`) follow the same rules of language, ids and
writing, and their own (`tests/content/worlds.test.ts`):

- A level id is `world-<world>-<slug>`, a challenge id `<level id>-<n>` from 1. Never rename
  either: wins and paid hints are saved under them.
- A level has a goal of one sentence, the reference lesson it is based on (`lessonId`), three to
  six beats of at most 280 characters (1200 in all), and one to three challenges. A `try` beat may
  show only what the scene has.
- Every challenge says what success is, in words, and has exactly three hints: questions (each
  ends with "?") that lead to the answer without containing the solution's key line.
- `tests/content/world-solutions.test.ts` runs the code challenges' solutions and starters in
  Node and checks that a blocks challenge's reference arrangement is accepted;
  `tests/e2e/web-tasks.spec.ts` plays every web challenge in a real browser, in every language.
  `tests/content/locales.test.ts` compares each language's worlds with Russian.

## Conventions

- TypeScript with `"strict": true`; import across folders with the `@/` alias.
- File names are kebab-case: `lesson-list.tsx`, `progress-store.ts`.
- React component names are PascalCase: `lesson-list.tsx` exports `LessonList`.
- Prettier formats every file: 100 columns, Tailwind classes sorted. The husky pre-commit hook
  runs ESLint and Prettier on the staged files through lint-staged.

## Quality Rules

Every PR must pass all six checks:

```bash
npm run typecheck
npm run lint
npm run format:check
npm run knip
npm run test
npm run test:e2e
```

- Every page must reach Lighthouse Performance 90, Accessibility 95, Best Practices 95 and SEO 90
  on the mobile preset. CI measures every page of every pull request (see "Continuous
  integration"). By hand, measure a production build (`npm run build`, then `npm run start`),
  never the dev server.
- No `any` in TypeScript, including `as any` and `any[]`. Use `unknown` with narrowing,
  generics, or generated Supabase types. ESLint enforces this.
- ESLint runs the `strictTypeChecked` and `stylisticTypeChecked` presets of typescript-eslint.
  They flag deprecated APIs too, so fix those rather than disabling the rule.
- knip must report nothing: no unused file, export or dependency. An exception goes into
  `knip.jsonc` together with its reason.
- `tests/e2e/languages.spec.ts` covers the languages: the first visit, the switcher by mouse, by
  keyboard and without scripts, the cookie, `lang`, `hreflang`, the sitemap, the fonts, numbers,
  and that no page in any language shows a message's key or, outside Russian, a Cyrillic letter.
  The flows of the other specs run in Russian (`tests/e2e/helpers/site.ts`); the sweeps of every
  page (accessibility, loading) and the HTML and CSS tasks run in every language.
- Unit tests (`tests/**/*.test.ts`) run in a Node environment; rendering components in them
  needs new dev dependencies. Anything that needs a browser goes in `tests/e2e/*.spec.ts`.
- `tests/e2e/responsive.spec.ts` opens one page of each kind, and the game, at 375, 768 and
  1440 px: nothing scrolls sideways, every button is 44 px tall, and no text field makes a phone
  zoom. It also holds back the scripts and then the fonts at seven widths, and the header must
  be as tall at each of those moments: when its height changes, the whole page jumps. That is
  why the badge has a row of its own on a phone instead of wrapping when it does not fit.
- `tests/e2e/accessibility.spec.ts` scans every page with axe-core, in the night theme and in the
  day theme: the WCAG A and AA rules, and 4.5:1 contrast for all text, large text included. Text whose contrast axe cannot judge, over an
  image, a canvas or a gradient, fails the scan unless `tests/e2e/helpers/axe.ts` lists it with a
  worst case worked out by hand (one for the night's glow, one for the day's sky).
  `tests/e2e/keyboard.spec.ts` walks pages with Tab, in both themes: every stop needs a focus
  indicator with 3:1 contrast, and focus must come back around.
- `tests/e2e/theme.spec.ts` covers the theme: the script that comes before the first element, a
  saved choice and a system one, the button, the label in three languages and the reduced-motion
  jump; `tests/e2e/helpers/theme.ts` (`startIn`) starts a page in a theme, and
  `tests/e2e/helpers/color.ts` reads a computed colour or the mean colour of a part of the
  screen. The hero and the game each have a test that the theme changes their sky on the same
  canvas, with the run going on.

## Continuous integration

`.github/workflows/ci.yml` runs on Node 26 for every pull request, whatever its base branch, and
for every push to `main`. Its jobs:

- `checks`: `typecheck`, `lint`, `format:check`, `knip` and `test`. Each runs even when an
  earlier one failed, so one run shows every problem.
- `e2e`: the Playwright suite.
- `critical-path`: the browser tests that sign in (`tests/e2e/supabase/`), against a local
  Supabase that the job starts with the Supabase CLI at the version pinned in the workflow.
- `lighthouse (1)` to `lighthouse (12)`: Lighthouse CI on every page of the site in every language,
  split across twelve jobs. `@lhci/cli` runs through `npx` at the version pinned in the workflow.

A failing step writes the end of its log as an annotation (`scripts/ci/explain-failure.sh`), so the
reason shows on the pull request.

The Lighthouse gate:

- It measures every page in `/sitemap.xml`. `app/sitemap.ts` builds it from the content
  (`sitePaths` in `lib/tracks.ts`), so a new page joins the gate on its own.
  `scripts/lighthouse/pages.ts` fails the job when the sitemap and the pages the build prerendered
  disagree. The 404 page is not measured.
- It measures a production build with placeholder Supabase variables, as a site with sign-in
  runs: the catalog shows the sign-in form. An anonymous visit downloads no supabase-js either way.
- The matrix's list of shards is the only place that sets their number; each job reads the total
  from `strategy.job-total`.
- Lighthouse keeps its default mobile settings. Each page gets five runs, and the median run must
  reach the thresholds in `lighthouserc.json`. (Three runs at first; one page's median fell from
  92 to 86 on unchanged code, so the rule below raised them to five.)
- `scripts/lighthouse/summary.ts` writes a table of the shard's pages to the job summary, and one
  annotation that names every shortfall, a page without a result included. The reports are kept as
  artifacts for 14 days.
- Two steps judge each shard: the summary, on the run that Lighthouse CI marks as representative,
  and `lhci assert`, on its own median run. Either one fails the job. On a page near a threshold
  they can pick different runs and disagree; the stricter one decides.
- Fix the page, never the gate. Do not change Lighthouse's settings or the thresholds, leave a page
  out, or rerun a failed run until it passes. If a page's median swings across a threshold on
  unchanged code, raise `numberOfRuns` to 5 for every page.
- Lighthouse CI 0.15 runs Lighthouse 12.6, so its numbers can differ a little from Lighthouse 13 run
  by hand. A laptop under load scores far lower than CI's runners; the gate's numbers are the ones
  that count.
- The scripts in `scripts/lighthouse/` run as they are, through Node's type stripping: they import
  only `node:` modules and use only TypeScript that erases.

## Prohibited

### Deprecated Three.js APIs

The project uses `three` 0.187 and `@react-three/fiber` 9; never go below r160. Upgrade `three`
and `@types/three` together. Before using a Three.js API, check it against the installed source
(`node_modules/three/src`) or the official migration guide.

| Do not use                                           | Use instead                                                |
| ---------------------------------------------------- | ---------------------------------------------------------- |
| `Clock`                                              | `Timer`                                                    |
| `<Canvas shadows>`, `shadows="soft"`                 | `<Canvas shadows="percentage">`                            |
| `PCFSoftShadowMap`                                   | `PCFShadowMap`                                             |
| `Geometry`, `Face3`                                  | `BufferGeometry`                                           |
| `outputEncoding`, `texture.encoding`, `sRGBEncoding` | `outputColorSpace`, `texture.colorSpace`, `SRGBColorSpace` |
| `physicallyCorrectLights`, `useLegacyLights`         | Nothing: physically correct lighting is the default        |
| Imports from `three/examples/js`                     | Imports from `three/addons`                                |
| `BufferAttribute.updateRange`                        | `BufferAttribute.addUpdateRange()`                         |
| `WebGL1Renderer`                                     | `WebGLRenderer` (WebGL 2)                                  |

One browser warning comes from inside a library, not from project code:
`THREE.Clock: This module has been deprecated` from `@react-three/fiber`.

### Unexplained dependencies

Never add a dependency without explaining why. State in the PR description what it solves, why
existing code or dependencies are not enough, and how it affects the client bundle.

Rapier went with the platformer and does not come back: Game Dev's physics lab uses a small physics
of its own, or a tiny library loaded only on its route, whose size and licence the user approves
first (`docs/superpowers/specs/2026-12-07-island-games-design.md`).

`postprocessing` (the carousel's bloom: an effect composer that merges bloom and tone mapping into
one pass) is justified in `docs/superpowers/specs/2026-12-07-code-islands-design.md`. It loads
only with the carousel's scene; `@react-three/postprocessing` is not needed, the scene drives the
composer itself (`components/three/code-islands/bloom.tsx`).

The dependencies of the learning tracks (`esbuild-wasm`, `sql.js`, `linkedom`, `@next/mdx`,
`@mdx-js/loader`, `@types/mdx`, `remark-gfm`) are justified, with their bundle impact, in the
design document under `docs/superpowers/specs/`. `@mdx-js/react` is not needed (Next.js reads
`mdx-components.tsx`), and `types/sql-js.d.ts` declares the parts of sql.js that are used, so do
not add `@types/sql.js`.

`react` and `react-dom` are pinned to exact versions because `@react-three/fiber` 9.8 supports
React below 19.4. Check that range before upgrading either.

`lenis` (smooth scrolling on the home page and the catalog, about 6 KB gzipped) loads as a lazy
chunk by the scene start rule, so no page's first load includes it; scrolling by CSS alone cannot
ease the wheel.

`lint-staged` stays on version 16: version 17 requires Node.js 22.22.1 or newer.

`knip` is a development tool, the one behind `npm run knip`; it reaches no bundle.

`next-intl` (the three languages: routing, messages, links) is justified, with its measured cost
in the browser, in `docs/superpowers/specs/2026-12-05-i18n-design.md`. Its messages are compiled
at build time (`precompile` in `next.config.ts`); keep that on, or its ICU parser ships to every
visitor. Vitest loads it through Vite (`vitest.config.mts`), because Node alone cannot resolve its
imports of `next/navigation`.
