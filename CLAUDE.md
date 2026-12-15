# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Play-Learn is a gamified platform that teaches IT from zero to professional level. Four tracks
(Web, AI and machine learning, Backend, Game Development) hold three modules of five lessons
each. A lesson is MDX theory, three or more tasks that the browser checks automatically, and a
quiz of five questions, written for someone who has never coded. The site is in Uzbek, Russian
and English, the course included; Uzbek is the default.
Progress (what is done: lessons, tasks, quizzes, game stages, world levels) is kept in
`localStorage` and synced to Supabase after an email magic-link sign-in. The design and its reasons
are in `docs/superpowers/specs/2026-12-01-learning-tracks-design.md`. The site has no points: no
XP, no learner's level, no stars, no streaks, no reward badges and no sound, and every hint is free
(`docs/superpowers/specs/2026-12-11-no-points-design.md`).

The game is the way in. The header and the hero's button lead to the hall of the games (`/play`),
which also leads to the learning worlds (`/play/<world>`) and to the engine's test scene
(`/play/lab`); each lesson's level link leads to its world as well. A world is a track played as
a game, with a map of levels, and a level teaches what one reference lesson teaches, by doing. A mentor, the lantern robot, gives the theory in short beats, then the learner solves
challenges whose result shows in a 3D diorama: building a bridge of HTML blocks, shaping a
platform with CSS, placing planks with JavaScript. Each challenge has three Socratic hints, all
free. Only the Web world exists, with five levels. The lessons stay as the reference: prerendered, readable
without JavaScript, and indexed. The design is in
`docs/superpowers/specs/2026-12-06-learning-worlds-design.md`.

The site is Four Worlds: each direction is a world of its own, with a picture, a name and two
colours. Web is the Sky Citadel, AI the Neural Grove, Backend the Deep Forge, Game Dev the Pixel
Frontier. The home page is its opening alone: the headline, one line and "Start the journey" (to
`/play`), and the wheel of the four worlds, four 3D islands turning on a gilt ring. Pressing an
island (or its name under the wheel) brings it forward, larger, repaints the opening in that
world's colours and picture, and opens a panel with its game, how a game is played in three steps,
"Play" and the world's lessons. Fireflies and bits of code drift behind it. The guide robot
(`components/guide/`, mounted by the layout) comes with the visitor's first move, and a hidden seed
lies on the page. Each game's page opens with "How to play" (`components/games/how-to-play.tsx`):
four steps for that game and its key word explained, for someone new to IT. A
track's page is its world, full-screen. Every page stands on a world's picture, blurred and
darkened, and takes that world's colours. The design is
`docs/superpowers/specs/2026-12-15-four-realms-design.md`.

Each direction is played as a game of its own: four islands, one per direction
(Web, AI, Backend, Game Dev), learned by doing, never by choosing an answer. A game lives at
`/game/<island>`. All four exist. Web's, Coder City: a grey low-poly city on a floating island that
the learner builds and brings to life with real HTML, CSS and JavaScript, in sixteen missions over
four worlds (Ruins, Paint Quarter, Flex City, Living City) and a boss, the Chaos Troll, who breaks
the layout every 20 seconds until the CSS holds. It keeps its own progress, in this browser only;
its design is in `docs/superpowers/specs/2026-12-11-coder-city-design.md`, and it replaced World
Builder. The other three have three stages and a boss (stage 4), and their stages won sync with
the rest of the progress. AI's, Neuro-Pet Trainer: the learner teaches a real little neural
network, trained in a worker, to tell ripe fruit from unripe, and the boss is overfitting.
Backend's, Server Dispatcher: the learner writes the JavaScript a small server room runs on
(routing, a cache, a load balancer), traffic runs through it in a worker, and the boss is a DDoS
wave. Game Dev's, Physics Lab: the learner tunes gravity and friction with sliders, then writes the
code that moves a robot frame by frame, and the boss is a broken engine; the course is the only 3D
of the four. Their design is in
`docs/superpowers/specs/2026-12-07-island-games-design.md`; it replaced the Code Islands platformer
(`docs/superpowers/specs/2026-12-07-code-islands-design.md`), whose stage ids it keeps.

`/play` is the hall: four cards, each with a live 3D preview, the time a game takes and "Play"; an
island of the learner's own, where each game has a quarter that stays a marked plot until the game
is begun, then a foundation, then its landmark once the game is finished; and a collection of four
keepsakes, one per game. It replaced the lobby of the islands, and `/game` redirects to it. The hall
also brings the engine that the new 3D games are built on: one shell, one physics setup, one camera,
one settings panel. No game uses it yet but the test scene. The design of both is in
`docs/superpowers/specs/2026-12-13-play-hall-engine-design.md`.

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
npm run test -- tests/lib/progress/rules.test.ts                   # one file
npm run test -- tests/lib/progress/rules.test.ts -t "winGameLevel" # matching tests in it
npm run test -- tests/content/solutions.test.ts -t "game-motion"   # one lesson's tasks
npm run test:e2e -- web-tasks                                      # one browser spec file
npm run test:e2e -- -g "counts a stage won in a game"              # matching browser tests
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
- English and Russian messages write numbers and plurals with ICU (`{ms, number}`,
  `{count, plural, ...}`). Uzbek messages must not: Chrome has no Uzbek data, and `Intl` there
  silently answers in the browser's own language. An Uzbek message takes a number as its digits
  (`{ms}`), and a test keeps it so.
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
  languages.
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
  the figures of saved progress before it is read, the account's numbers.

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

Progress:

- Progress is stored as **facts**, never totals (`lib/progress/data.ts`): solved tasks,
  completed lessons, passed and flawless quizzes, won levels of the game and of the worlds,
  opened last hints (each with its first time), and active days. Nothing is derived from them but
  what is done: no points, levels or streaks
  (`docs/superpowers/specs/2026-12-11-no-points-design.md`). Flawless quizzes, opened last hints
  and active days are still recorded and synced, though nothing shows them: the format of saved
  progress and of the tables stays as it was. Facts only ever grow, so two devices merge by set
  union without conflicts.
- `useDoneCounts` (`hooks/use-learner.ts`) counts the lessons, world levels and game stages done
  for the catalog's card "Your progress" (`components/progress/progress-summary.tsx`), each out of
  all there are; the stages counted are the hosted islands' own, so facts of the removed World
  Builder (`quest-web-*`) are not.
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
  `supabase/migrations/`. Only select and insert policies exist, on purpose: facts are never
  edited. The view still repeats the XP rules the app had, but nothing reads it any more; it is
  left in the database (and in `database.types.ts`) because dropping it would need a migration
  applied before the code ships.
- Sign-in is an email magic link, started by `components/progress/sync-card.tsx` through the
  browser client. The link leads to `/tracks`, without a language: the proxy adds the one this
  browser read last, and the Supabase project has one address to allow. There is no callback
  route, and `proxy.ts` does not touch the session, because nothing reads it on the server.
- `lib/supabase/client.ts` is the only Supabase client, because every use is in the browser. A
  Server Component that reads the session will need a server client, and `proxy.ts` will have to
  refresh the session as well as choose the language.
- `lib/sync/account-stats.ts` counts the account's rows of `progress_completions` for the
  signed-in card, through TanStack Query: three HEAD requests with an exact count, one per kind
  (`lesson`, `game_level`, `world_level`), which the select policy limits to the learner's own
  rows. The sign-in tests compare what it shows with what the browser counted. Coder City's
  missions are not synced, so the account cannot count them, and the card does not claim to.
  Its `game_level` count includes any old `quest-web-*` rows, so it can be higher than the
  catalog's.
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

- The worlds' pictures are files in `Maps/` (`hero-panorama`, `realm-<world>`, `hub-map`),
  imported statically in `components/realm/realm-images.ts`, so next/image serves them as AVIF or
  WebP with a blurred placeholder. Replace a file under the same name to change a picture; a phone
  version (9:16) and the panorama's depth layers are optional entries there. No other code names a
  file.
- `RealmBackground` (`components/realm/realm-background.tsx`) draws a world's picture: `scene`, sharp
  in its box (a track's first screen, a catalog card), or `ambient`, fixed behind the page, soft and
  dark under a veil and a vignette. Its softness is its size: the picture is fetched about 48 px
  wide and stretched, never blurred with CSS `filter`, which redraws the whole screen on every frame
  of every animation (it held a 640 ms headline to five seconds in headless Chrome). The layout mounts `RealmBackdrop`, the hub and the
  four ambient pictures, and CSS shows the page's one. All of them are decoration (`aria-hidden`,
  `data-decoration`).
- A page names its world with `PageShell realm` (`lib/realms.ts`: `web`, `ai`, `backend`, `game`;
  `realmOf` maps a track's or an island's slug). `<main data-realm>` sets `--realm-1`, `--realm-2`
  and `--realm-bg` through `:root:has(main[data-realm=…])` before any script runs, and `RealmSync`
  copies it to `<html data-realm>`. The selector skips a `<main>` that React keeps hidden after a
  navigation (`display: none`), or the last world's colours would stay.
- Moving between worlds is a journey: the backdrops have view-transition names, so the old world's
  picture pans out and the new one pans in, and `RealmShare` (`components/realm/realm-share.tsx`)
  carries a catalog card's title into the track page's title.
- The opening (`components/home/home-hero.tsx`) is a Server Component and follows the theme (a
  night veil or a dawn one, `--hero-ink`): the panorama is fetched first (`fetchPriority="high"`),
  and each world's picture, fetched 160 px wide, fades in when its island is chosen
  (`data-chosen` on the section). The wheel is `components/home/hero-carousel.tsx` (the names, the
  panel, the drag) over `components/three/home-worlds-scene.tsx`; its motion is plain numbers in
  `lib/hero/carousel.ts`, after main's carousel. Until the scene starts, and without WebGL, four
  soft discs stand where the islands will, and the names still open the panel.
- No scene starts while the page loads: with three.js running at startup, the home page scored 74
  to 76 on mobile Lighthouse instead of 92 to 96. `hooks/use-deferred-scene.ts` (timing in
  `lib/scene-start.ts`) sets `hasStarted` once the element is on screen and the visitor has
  interacted, or 4 seconds after `load`; `isActive` is true while the element is on screen in a
  visible tab. A scene mounts on `hasStarted` and renders with `frameloop="always"` while active
  and `"demand"` otherwise. Every scene of the worlds and the games uses the same hook; so should
  any new scene.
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
  is not saved. Progress learns one fact from it: a level was won (`winWorldLevel`, item
  `world-<world>-<level>`). The three hints open one after another, all free and without a
  question; opening one records nothing.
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
  first not won), the HUD (`game-hud.tsx`: stages, crown on the boss, the boss's clock, the
  progress bar), Check and its verdict, the hints (`HintLadder`,
  `components/challenge/hint-ladder.tsx`, shared with the worlds) and the facts. The boss's clock
  is off until the learner switches it on (unticks "No time limit"); then it is announced at 60,
  30 and 10 seconds and starts the stage over when it runs out. The win counts the same. Each code
  stage's starter is its solution less one line (the bosses: less two fixes), so a newcomer writes
  one line at a time.
- A stage won is `winGameLevel(quest-<island>-<n>)`, the boss being 4 (`BOSS_LEVEL`,
  `lib/game/ids.ts`); winning it again records nothing new. Every hint is free (`HINT_COUNT`,
  `lib/games/hints.ts`, is all that is left of their rules). The boss earns an island's crown
  (`isIslandBeaten`, `lib/game/stages.ts`).
- A stage's words are course material: `content/<language>/games/<island>.ts` (title, goal, the
  mentor's beats, success, three hints), through `gameWordsIn` (`content/games.ts`). Its rules,
  starters and solutions are the same in every language: `content/games/<island>.ts`.
  `tests/content/games.test.ts` checks every language: four stages, beats, hints that are questions
  and hold none of the solution's key lines.
- Coder City (`components/games/city/`, `lib/games/city/`, `components/three/coder-city-scene.tsx`)
  is the Web island's game and does not run in `GameHost`: the page renders `LazyCityGame`, a chunk
  of its own, for `web` only (`isHosted` in `lib/games/islands.ts` names the others). Its missions
  are `content/games/city.ts` (code, rules, the same in every language) and
  `content/<language>/games/city.ts` (words, through `cityWordsIn`), with ids `city-<slug>`; its
  interface words are `Game.city`. A mission done is kept in `store/city-store.ts`
  (`play-learn:city`, this browser only, never synced), and every hint is free. The hall
  reads Web's stages as these missions through `lib/game/stages.ts` (`stageIdsOf`, `bossIdOf`,
  `isIslandBeaten`), so the panel says "7 of 16 missions", Play opens `?stage=N` on mission N, and the
  Chaos Troll earns the Web island's crown.
- A page mission is judged on the learner's own page, never by comparing it with the solution:
  `plot.ts` draws it in a hidden sandboxed frame of 480 by 320 without scripts, `snapshot.ts`
  measures it, and `rules.ts` holds what must be true (counts, order, styles, rows, columns, grids,
  gaps, containment), in one or more views (a narrower plot, or a level of the Chaos Troll's
  attacks, `chaos.ts`). The checklist ticks as the learner types. `model.ts` turns a snapshot into
  buildings (20 px is one unit) and `parts.ts` into instanced pieces, which the SVG picture
  (`city-picture.tsx`) and the 3D scene share through `view.ts`. A JavaScript mission runs on "Run"
  and "Check" only, in the sandbox's runner worker; `capture` in `lib/sandbox/run-code.ts` clicks the
  learner's targets and returns the page, which the city then shows.
- `tests/lib/games/city/` covers the rules, the model, the attacks and the plot;
  `tests/content/city.test.ts` the words of every language; `tests/content/city-solutions.test.ts`
  runs the JavaScript missions with the real esbuild; `tests/e2e/city-game.spec.ts` plays every
  mission in every language.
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
- A new kind of fact needs a migration: the database checks `kind`. Apply the migration to a
  hosted database before deploying the code that sends the kind. Never edit an applied migration:
  `supabase/migrations/20261208000000_game_hints.sql` once charged game stages for paid hints in
  the now unused view, and its undo is in `supabase/rollbacks/`.
- `lib/game/sky.ts` places a dome of stars and clouds round a camera; the worlds' scenes use it.

The hall and the 3D games' engine:

- The hall is `components/play/play-hall.tsx`; what it shows is worked out in `lib/play/hall.ts`
  (`PartState`: `empty`, `begun`, `raised`) from three places: the stages won
  (`lib/game/stages.ts`), Coder City's missions, and `store/play-progress-store.ts`, where the games
  on the engine record their levels (`play-learn:play-progress`, this browser only). The previews and
  the shared island (`components/three/play/game-preview.tsx`, `shared-island.tsx`) are the hero's
  landmarks, start with `useDeferredScene`, and stand over the still picture
  (`components/game/island-picture.tsx`).
- `GameModule` (`lib/play/module.ts`) is what a game gives the engine: `id`, `title(locale)`,
  `levels`, `Scene`, `Hud`, `onLevelComplete`. `GameShell` (`components/play/game-shell.tsx`) owns
  the rest: the full-screen dialog, the canvas, the physics world, the HUD, the tutorial, the pause,
  the settings, the finish. A new game is a module, a line in `lib/play/registry.ts`, its words in
  `content/<language>/play/`, and a page that renders `GameShell`. The test scene is the example:
  `lib/play/lab.ts` (its levels as data), `components/three/play/lab-scene.tsx`,
  `components/play/lab-module.tsx`.
- The physics is Rapier, at a fixed step of 1/60 with interpolation. Every number of it is in
  `lib/play/physics.ts`: the tuning that the settings panel shows, the surfaces, the collision groups,
  the cap on bodies. The character is `lib/play/character.ts` (coyote time, jump buffer, variable
  height; no Rapier in it) driven by `character-driver.ts`. Build a scene from the parts of
  `components/three/play/parts.tsx`: dynamic bodies have simple colliders, never a trimesh. Never
  hand Rapier a JavaScript filter that asks a collider anything: Rapier holds its colliders while it
  calls the filter, and the world can then never be freed. Use its filter flags.
- The camera is a spring arm (`lib/play/spring-arm.ts`, `components/three/play/camera-rig.tsx`). The
  look is `studio.tsx` (ACES filmic, sRGB, a warm studio environment built in code, soft shadows, the
  contact shadow) and `play-effects.tsx` (N8AO, a slight depth of field, grain). No bloom.
- The settings are `lib/play/settings.ts` and `store/play-settings-store.ts`: quality low, medium,
  high or auto (`PerformanceMonitor`), and the rest of the panel
  (`components/play/settings-panel.tsx`). Read them through `hooks/use-play-settings.ts`.
- A shell gets its messages in every language (`shellNamespaces`) and has a provider of its own, so
  the language changes while the game runs; leaving the game opens the hall in the language chosen.
- `tests/lib/play/` walks the test levels in a real Rapier world in Node; `tests/e2e/play-hall.spec.ts`
  and `tests/e2e/play-lab.spec.ts` cover the hall and the shell in a browser.

### Styling

- Tailwind CSS 4 is configured in `app/globals.css`; there is no `tailwind.config`. Design
  tokens are CSS variables, exposed as utilities through `@theme inline`: `bg-primary`,
  `text-success`, `font-heading`.
- Colours are written in oklch, in `app/globals.css` only: the day's block is `:root`, the night's
  is `.dark`, and `@custom-variant dark` makes `dark:` follow the class. A component takes a token
  (`bg-card`, `text-muted-foreground`), never a colour of its own. Code that cannot read CSS (the
  3D scenes) mirrors the few values it needs in `lib/design-tokens.ts` (hex), and a test fails
  when a mirror drifts. The four islands' colours (`--island-<slug>`, `-side`, `-rock`) are the
  same in both themes, in `:root`; the game's biomes, the hall and the robot's island paints
  take them. `tests/app/theme-contrast.test.ts` reads both blocks and fails when a
  text token falls under 4.5:1 on the background, the card, its tint or the sky in either theme.
- The root layout puts `dark` on `<html>`. A first visit is the night (`defaultTheme="dark"`); the
  button sets `light` (the dawn over the same worlds) or `dark` explicitly, and a saved choice wins
  on every later visit. To override a `dark:` utility inside a shadcn/ui component, use a `dark:`
  class as well.
- The look is glass over illustrated worlds: the night `#0a0d1c`, text `#f4f1ff` and muted text at
  68 %, panes of glass (`glass`: a 7 % white fill, a blur of 18 px, a 1 px edge at 14 %, light along
  the top edge), an SVG grain at 6 % over the pictures, no bright neon glow. `scrim` is a dark pane
  for text over a picture.
- Colour: each world owns two colours (`--island-<slug>` and `-2`, the same in both themes), and the
  page's world sets `--realm-1` and `--realm-2`, which the key, the accent (`wood`), the focus ring
  and the section rule's peg take. A page of no world takes coral to amber (`#ff7a59` to
  `#ffb547`). The gradient fills only the main button (`realm-key`) and one fragment of a headline
  (`text-realm`, the gradient by night, the accent ink by day). `success`, `warning` and
  `destructive` mean status and nothing else, and always come with a shape and a word.
- Onest (`font-sans`) sets text and its tabular figures; Unbounded (`font-heading`) sets headings,
  and `h1` to `h6` use it by default, with hyphenation so that a long word never overflows a card.
  Both load `latin` and `cyrillic`, which hold the Uzbek signs ʻ (U+02BB) and ʼ (U+02BC) and the
  Russian alphabet; their other files load only for a page that writes one of their letters. A
  browser test checks the signs (`tests/e2e/home.spec.ts`). Headings are sized by fluid `clamp()`
  tokens: `text-display` (the panorama's headline, `clamp(2.6rem, 7vw, 6.5rem)`, line-height 1),
  `text-title`, `text-heading`; `text-label` sets the folios in capitals. The `cn` package does not
  know these sizes or `rounded-tile`, so `lib/utils.ts` sets them aside before it merges: import
  `cn` from there, never from the package.
- Add shadcn/ui components with `npx shadcn@latest add <name>`. They land in `components/ui/`
  and build on Base UI (see `components.json`). `tw-animate-css` and `shadcn/tailwind.css`, both
  imported by `app/globals.css`, are what those components animate and vary with: keep them.
- Two widths, as tokens in `app/globals.css`: `max-w-page` (76rem) for the header and every page,
  so that their edges line up, and `max-w-reading` (48rem) for lesson theory. Asymmetry comes from
  column spans of a 12-column grid (5/7, 4/8), never from bento mosaics.
- Each direction has a class, `dir-web`, `dir-ai`, `dir-backend`, `dir-game-dev`, which sets
  `--dir` (its colour, `bg-dir`) and `--dir-ink` (the step of it that reads as text in the theme,
  `text-dir-ink`) on an element. `directionLook` (`components/tracks/direction-look.tsx`) gives a
  track's class and its glyph (`components/direction-glyph.tsx`: a dome, an armillary tree, a
  caravanserai gate, a water wheel).
- Lucide's icons take the site's stroke from one rule of `app/globals.css` (`.lucide`: 1.5 wide,
  square caps, mitred joins), so an icon needs no stroke prop.
- Status colours (`success`, `warning`, `destructive`) mean status and nothing else, and a status
  is a shape and a word, never colour alone (`components/games/status-shape.tsx`: ● done, ▲ check
  this, ■ error). A track's difficulty is a neutral chip, and a track's progress bar takes its
  direction's colour (`ProgressBar` with `tone="direction"`).
- A bordered surface is `cardVariants` (`components/card.ts`), with `roomy`, `compact` or no
  padding; `surface` `solid` (glass), `band` (glass with its world's 6 px band of two colours across
  the top: the card or its parent names the direction), `hud` (an opaque pane with the band, for a
  HUD over a picture or a canvas) or `scrim` (dark glass, with `dark` on the card, for an editor);
  and `interactive` for a card that is a link (its edge takes the accent and it rises by 4 px). A
  row that holds a radio or a checkbox is a `ChoiceRow` (`components/choice-row.tsx`).
- Every page section opens with `SectionRule` (`components/page.tsx`): a hairline with a peg in the
  world's two colours at its start, then the folio. `PageHeader` draws it only with a `folio`.
- Radii: `rounded-xs` (6 px) for inline code, `rounded-sm` (12 px) for chips, fields and swatches,
  `rounded-tile` (26 px) for cards, panels, editors and HUDs, `rounded-full` for buttons (pills) and
  round marks, `rounded-none` for rules and bands. Tailwind's own scale is cleared
  (`--radius-*: initial`), so `rounded-lg` and the rest make nothing.
- Shadows: `shadow-glass` (a resting pane: light along its top edge, a soft shadow under it) and
  `shadow-lifted` (a popover, a menu, a callout); Tailwind's own scale is cleared too.
- The primary button is the key (`realm-key`, `components/ui/button.tsx`): a pill in the world's
  gradient with the night's ink, which reads at 6.8:1 or more on every world's gradient.
- `components/fx/` holds `PageTransition` alone: React's `<ViewTransition>`, a 160 ms cross-fade.
  A win is the tile laid (`tile-lay`: the success notice of a lesson, a level or a stage), never
  confetti.
- Motion is a turning astrolabe: enter 200 ms, hover 120 ms, both on `ease-astrolabe`
  (`cubic-bezier(0.2, 0, 0, 1)`), no bounce and no overshoot. CSS animates only transform and
  opacity (or `translate`, `scale`, `rotate`), and every animation and transition sits inside
  `@media (prefers-reduced-motion: no-preference)`; a component that animates with Motion follows
  the visitor's setting (`reducedMotion="user"` or `useReducedMotion`). The keyframes are
  `shimmer` (the skeleton), `tile-lay` and `star-segment` (the win moment), `fade-in` (`.appear`),
  `slide-up` and the page transition's. Scroll reveals are CSS scroll-driven animations (`.reveal`
  slides a card without fading it, so its text never drops under 4.5:1 while it is half in view),
  which leave content whole where the browser has none. `tests/app/motion.test.ts` checks the
  stylesheet (the keyframes, transform and opacity only, no overshoot, every animation and
  transition inside `no-preference`), that every Tailwind `animate-*` and `transition*` class of a
  component carries `motion-safe:` (or a `motion-reduce:` override), that nothing spins, bounces or
  pings, and that Motion follows the visitor's setting; the durations are not checked. GSAP is not used, and the page scrolls natively: no smooth-scrolling library.
- The site makes no sound.
- The app's own buttons take `size="touch"` (or `icon-touch`): 44 px, a finger's target. Text
  fields are 16 px on a phone (`text-base sm:text-sm`), because iOS zooms the page for less.
- `tests/app/design-system.test.ts` reads the source and fails on a radius or a shadow outside
  the scales above, a colour, radius or shadow written as an arbitrary value, glass outside
  `components/card.ts`, the key outside the button, gradient text outside the panorama and the
  track page, a grain other than 6 %, a third page width, or a page without `PageShell`.
  `tests/app/theme-contrast.test.ts` judges every text token on the background, on glass over the
  veiled picture in its worst case, and on the scrim, the inks of the four worlds, the accent as
  text and as the focus ring, and the key's ink on both ends of every world's gradient, in both
  themes.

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
components/progress/ The catalog's progress card, sync manager, sign-in card
components/theme-*.tsx The theme provider, the header's sun/moon button, its icon and its animation
components/tracks/  Track cards, breadcrumbs, lesson states, and the link to a course page
components/home/    The home page: the opening and the wheel of the four worlds
components/guide/   The guide robot, the secrets and the hidden seeds
components/realm/   The worlds' pictures, the backdrop behind every page, the world's colours
components/play/    The hall of the games, and the 3D games' shell: HUD, pause, settings, touch controls
components/game/    What the hall and the games share: the islands' still pictures, dialogs
components/games/   The islands' games: the host, HUD and briefing they share, and each game (web/, ai/, backend/, game-dev/)
components/challenge/ What the worlds and the games share: the blocks board, the hint ladder
components/world/   The worlds outside the canvas: the level player, its panels, hints, HUD, pictures
components/three/   3D scenes (React Three Fiber); play/ holds the 3D games' engine and the hall's previews
hooks/              React hooks shared by components (use-theme-mode.ts reads the page's theme)
lib/                Application logic, design tokens, Supabase and query clients
lib/hero/           The islands as data and pure functions (the tour's 3D scene)
lib/game/           The islands as data and pure functions: islands, ids, stages, sky
lib/play/           The 3D games' engine without Three.js: module, physics, character, camera, input, settings
lib/games/          The games: their contract, registry, hint count, clock, and each game (web/, ai/, backend/, game-dev/)
lib/world/          The worlds as data and pure functions: blocks, scene state, diorama, map
lib/theme/          The page's mode, and the night's and the day's look of the 3D scenes as data
lib/progress/       The facts model and the rules that record them (pure functions)
lib/sandbox/        Web Workers that compile and run the learner's code
lib/checks/         HTML/CSS and answer checks
lib/sync/           Synchronising progress with Supabase
content/            Course material: schema.ts, index.ts, <language>/<track>/<module>/<lesson>,
                    and the worlds: world-schema.ts, worlds.ts, <language>/worlds/<world>/<level>,
                    and the games: game-schema.ts, games.ts, games/<island>.ts, <language>/games/,
                    and the words of the 3D engine's games: play.ts, <language>/play/
i18n/               The languages: routing, navigation, request config, which messages a browser gets
messages/           The words of the interface: uz.json, ru.json, en.json
Maps/               The worlds' pictures: the panorama, one per world, the map of the hub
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
  (see `components/world/lazy-level-scene.tsx`), and start them with `useDeferredScene` (see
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
  either: wins are saved under them (and, from before every hint was free, paid hints).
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
  be as tall at each of those moments: when its height changes, the whole page jumps. The header is
  one row at every width, 68 px tall (the 3 px thread, the 64 px bar, its hairline), as sent, with
  scripts and with fonts, at seven widths in both themes. At 360 px, in every language, the mark,
  both links, the language key and the theme button sit on one line, each at least 44 by 44 px,
  without overlap and inside the screen; below 640 px the language is one key that opens the three
  (a `<details>`, which works without scripts), and from 640 px a row of three.
- `tests/e2e/accessibility.spec.ts` scans every page with axe-core, in the night theme and in the
  day theme: the WCAG A and AA rules, and 4.5:1 contrast for all text, large text included. Text whose contrast axe cannot judge (over
  the hero's canvas, or too short to judge) fails the scan unless `tests/e2e/helpers/axe.ts` lists
  it with its worst case worked out by hand in both themes. The decorative rails beside the module
  and level lists (`data-decoration`) are hidden for the scan.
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

`@react-three/rapier` (MIT) and `@dimforge/rapier3d-compat` (Apache-2.0; the same version as the
binding's own, named so that the tests can run it in Node) are the physics of the 3D games' engine,
about 844 KB gzipped with the WebAssembly inside. `n8ao` (ISC, about 107 KB) is its ambient
occlusion. Both load only on an engine's page, with the first reach for a level; `n8ao` only at
medium and high quality. They are justified in
`docs/superpowers/specs/2026-12-13-play-hall-engine-design.md`, and a browser test keeps the physics
out of the hall and of a page on which nobody plays. Physics Lab (`/game/game-dev`) keeps its small
physics of its own.

`postprocessing` (an effect composer that merges the effects into one pass) is justified in
`docs/superpowers/specs/2026-12-07-code-islands-design.md`. It loads only with a scene that has
effects (`components/three/kit/lazy-effects.tsx`, `components/three/play/play-effects.tsx`);
`@react-three/postprocessing` is not needed, the scenes drive the composer themselves.

The dependencies of the learning tracks (`esbuild-wasm`, `sql.js`, `linkedom`, `@next/mdx`,
`@mdx-js/loader`, `@types/mdx`, `remark-gfm`) are justified, with their bundle impact, in the
design document under `docs/superpowers/specs/`. `@mdx-js/react` is not needed (Next.js reads
`mdx-components.tsx`), and `types/sql-js.d.ts` declares the parts of sql.js that are used, so do
not add `@types/sql.js`.

`react` and `react-dom` are pinned to exact versions because `@react-three/fiber` 9.8 supports
React below 19.4. Check that range before upgrading either.

`lint-staged` stays on version 16: version 17 requires Node.js 22.22.1 or newer.

`knip` is a development tool, the one behind `npm run knip`; it reaches no bundle.

`next-intl` (the three languages: routing, messages, links) is justified, with its measured cost
in the browser, in `docs/superpowers/specs/2026-12-05-i18n-design.md`. Its messages are compiled
at build time (`precompile` in `next.config.ts`); keep that on, or its ICU parser ships to every
visitor. Vitest loads it through Vite (`vitest.config.mts`), because Node alone cannot resolve its
imports of `next/navigation`.
