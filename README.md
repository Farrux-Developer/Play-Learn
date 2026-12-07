# Play-Learn

[![CI](https://github.com/Farrux-Developer/Play-Learn/actions/workflows/ci.yml/badge.svg)](https://github.com/Farrux-Developer/Play-Learn/actions/workflows/ci.yml)

Play-Learn teaches IT from the first HTML tag to a professional level, as a game. The way in is a
learning world: a map of floating islands, one level each. On a level, a small lantern robot
explains the idea in a few short lines, and the learner then builds the way to the next island.
They arrange HTML blocks into a bridge, shape a platform with CSS, or place planks with
JavaScript, and the 3D scene shows the result as they work. The written lessons stay as the
reference: theory, tasks the browser checks on the spot, and a quiz. Everything earns XP, levels
and day streaks. Each direction also has an island with a game of its own, chosen in a carousel of
live 3D previews: on the Web island, World Builder, the learner builds a little world of HTML and
CSS until it matches a dashed sketch, and the boss is a broken layout to fix against the clock; on
the AI island, Neuro-Pet Trainer, they teach a real little neural network to tell ripe fruit from
unripe, and the boss is overfitting; on the Backend island, Server Dispatcher, they write the
JavaScript a small server room runs on, routing, a cache and a load balancer, and the boss is a DDoS
wave; on the Game Dev island, Physics Lab, they tune gravity and friction, then write the code that
moves a robot frame by frame through a 3D course, and the boss is a broken engine. The
site and the whole course are in Uzbek, Russian and English, and written for someone who has never
coded.

**Live:** <https://play-learn-woad.vercel.app>

![The home page: four floating islands, one for each track, above the learner's progress](docs/screenshots/home.webp)

- **Learning by doing.** The Web world has five levels: the skeleton of a page, styles, layout,
  variables and loops. Each has a mentor, one to three challenges and three hints that ask
  questions instead of giving the answer; the third costs XP. Blocks can be dragged, or moved
  with the keyboard alone, and every move is announced to screen readers.
- **A whole reference.** Four tracks (Web, AI and machine learning, Backend, Game Development) of
  three modules and five lessons each: 60 lessons, 208 tasks and 300 quiz questions.
- **Three languages.** Uzbek first, then Russian and English: the interface, the theory, every
  task and every message of the checker. A learner can change the language on any page and keeps
  all progress.
- **Checked in the browser.** JavaScript, TypeScript and React tasks are compiled and run in Web
  Workers, SQL runs on SQLite compiled to WebAssembly, and HTML and CSS are judged in a sandboxed
  frame. No server ever runs a learner's code, and feedback takes a moment.
- **No account needed.** Progress lives in the browser. An email magic link, with no password,
  syncs it between devices, and two devices merge without conflicts.
- **Day and night.** A sun and moon button in the header switches the whole site, the 3D scenes
  included: stars and a dark sky at night, a warm sunset and soft clouds by day. The choice is
  remembered and applied before the page paints, so it never flashes the other theme, and both
  themes are checked for 4.5:1 text contrast on every page.
- **Fast and readable everywhere.** Every page is prerendered HTML, and a lesson can be read with
  JavaScript turned off. The 3D scenes load only when they are wanted.
- **Held to its numbers.** CI measures every page of every pull request: Lighthouse on mobile
  (Performance 90, Accessibility 95, Best Practices 95, SEO 90) and the WCAG A and AA rules.

## Screenshots

| A lesson: the task, an editor, a live preview and the checks        | World Builder's boss: a broken layout to fix against the clock               |
| ------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| ![A solved CSS task with its preview](docs/screenshots/lesson.webp) | ![The boss stage, its clock and three bugs](docs/screenshots/game-boss.webp) |

| A track with three lessons passed                    | World Builder: the world, its dashed sketch and the mentor                       |
| ---------------------------------------------------- | -------------------------------------------------------------------------------- |
| ![The Web track's page](docs/screenshots/track.webp) | ![A world, its dashed sketch and the mentor's beats](docs/screenshots/game.webp) |

Neuro-Pet Trainer's boss, Overfitting: the pet judges 39 of its 40 examples right but only 71 of 100
new fruit, because it learned the examples by heart.

![The pet's fruit over its opinion, its brain of sixteen neurons, and the numbers](docs/screenshots/game-ai.webp)

Server Dispatcher's boss, the DDoS Wave: a limiter of four requests a second per address turns
away 128 of the two bots' 160 requests, and all 36 of the users' are served.

![The server room: users and bots, the limiter, the balancer and three servers](docs/screenshots/game-backend.webp)

Physics Lab's third stage, Frame rate, a moment into a run: three robots run the same code at 30,
60 and 120 frames a second. Moving by a sixtieth of the speed every frame, they trace the same jump
but land at 4.1, 2.0 and 1.0 seconds; multiplied by `dt`, all three land together.

![The lab: platforms, the beam, the flag and three robots at three frame rates](docs/screenshots/game-physics.webp)

![On a phone: the catalog, a quiz, and World Builder](docs/screenshots/phones.webp)

## Run it

Node.js 22.12 or newer is the only requirement.

```bash
git clone https://github.com/Farrux-Developer/Play-Learn.git
cd Play-Learn
npm install
npm run dev
```

Open <http://localhost:3000>. That is the whole app: without Supabase it keeps progress in the
browser, and only the sign-in card is missing.

### Sync between devices (optional)

1. Create a project at [supabase.com](https://supabase.com).
2. Apply the two migrations of `supabase/migrations/`, in order: paste them into the SQL editor,
   or run `npx supabase link --project-ref <ref>` and `npx supabase db push`.
3. Copy `.env.example` to `.env.local` and fill in the project's URL and publishable key. Both
   reach the browser by design: Row Level Security is what protects the data.
4. Under Authentication → URL Configuration, add `http://localhost:3000/tracks` to the redirect
   URLs (and the same path of the deployed site). That is where a magic link brings the learner.

### Commands

| Command                     | What it does                                            |
| --------------------------- | ------------------------------------------------------- |
| `npm run dev`               | Development server on port 3000                         |
| `npm run build`             | Compare the message files, then build for production    |
| `npm run start`             | Serve the production build                              |
| `npm run typecheck`         | Generate route types, then `tsc --noEmit`               |
| `npm run lint`              | ESLint; a warning fails too                             |
| `npm run format:check`      | Prettier, without writing                               |
| `npm run knip`              | Unused files, exports and dependencies                  |
| `npm run test`              | Unit tests (Vitest)                                     |
| `npm run test:e2e`          | Build, then the browser tests (Playwright)              |
| `npm run test:e2e:supabase` | The sign-in tests, against a local Supabase (see below) |
| `npm run analyze`           | Bundle reports in `.next/analyze/`                      |
| `npm run i18n:check`        | Fail when the three message files disagree              |

The browser tests need Chromium once per machine: `npx playwright install chromium`.

## Architecture

```mermaid
flowchart TB
  subgraph build["Build time"]
    content["content/<br/>4 tracks, 60 lessons, 1 world of 5 levels<br/>in 3 languages, typed data + MDX theory"]
    messages["messages/<br/>uz, ru, en"]
    prerender["Next.js 16 + next-intl<br/>prerenders every page<br/>in every language"]
    content --> prerender
    messages --> prerender
  end

  subgraph browser["The learner's browser"]
    pages["Pages<br/>static HTML, React 19<br/>Tailwind CSS 4, shadcn/ui"]
    sandbox["Sandbox<br/>Web Workers: esbuild-wasm, sql.js, linkedom<br/>a frame without scripts: HTML and CSS"]
    stores["Zustand stores<br/>progress as facts"]
    storage[("localStorage")]
    scenes["3D, loaded on demand<br/>React Three Fiber"]
    sync["Sync manager<br/>supabase-js, loaded on sign-in"]
    pages -- "the learner's code" --> sandbox
    sandbox -- "checks passed" --> stores
    pages <--> stores
    stores <--> storage
    stores --> scenes
    stores <--> sync
  end

  subgraph cloud["Supabase"]
    auth["Auth<br/>email magic link"]
    database[("Postgres<br/>Row Level Security<br/>facts, progress_stats view")]
  end

  prerender -- "HTML, pages fetched ahead" --> pages
  sync <--> auth
  sync <--> database
```

**The course is data.** A lesson is two files in `content/<language>/<track>/<module>/`: a
TypeScript file with its tasks and quiz, typed by `content/schema.ts`, and an MDX file with its
theory. Nothing about the course is known only at run time, so Next.js prerenders all 222 pages,
and a mistake in a lesson fails the build or a test instead of reaching a learner: Vitest runs
the reference solution of every code and SQL task against that task's own tests, and requires the
starter code to fail them.

**The worlds are data too.** A level is one typed file per language in `content/<language>/worlds/`:
the mentor's lines, the challenges with their checks and hints, and the size of the gap to
bridge. The page renders it as text on the server, so it reads as a short lesson without
JavaScript, and the browser then turns it into play. The scene is the feedback, never the gate:
a level can be won without WebGL, and a hidden live region says what the scene just did. The
rules of the worlds (which levels are won, what an arrangement of blocks builds, where the
islands stand) are pure functions in `lib/world/`, tested in Node.

**Three languages, one course.** Every address names its language (`/uz`, `/ru`, `/en`); one
without a language goes to the last one read, or to Uzbek. The words of the interface are in
`messages/<language>.json`, typed, and compiled at build time; a script compares the three files
before every build, and lint rejects text written in a component. The course is a tree per
language, because a lesson's language is not only in its prose: starter pages, expected output
and what a check looks for are in it too. A test holds the trees together: the same lessons, ids,
answers and checks. Progress is saved by id, so it is the same in every language.

**Progress is facts, never totals.** The store keeps what happened and when it first happened:
this task was solved, this quiz was passed, this level was won, this hint was paid for, this day
was active. XP, levels
and streaks are pure functions of those facts (`lib/progress/`). Facts only ever grow, so two
devices merge by set union and there is no conflict to resolve; the database accordingly allows
inserts and reads but no updates. A view repeats the XP arithmetic in SQL, and a test fails when
the two drift apart.

**Learners' code runs where the learner is.** One long-lived worker holds esbuild-wasm and
compiles; each run gets a fresh worker that is terminated afterwards, which is also what stops an
infinite loop. SQL tasks get SQLite (sql.js) and compare results; DOM and React tasks get a
linkedom document inside the worker, with React running for real. HTML and CSS cannot be judged
without layout, so they render in a hidden frame whose `sandbox` never allows scripts. All of it
loads on the first press of "Check", so no page pays for it up front.

**Nothing waits.** Pages arrive whole, and every link to a track or a lesson fetches its page
ahead while it is on screen (5 to 11 KB each), so a click opens it without asking the network.
That is why no route has a `loading.tsx`: a skeleton there would replace prerendered HTML with a
placeholder that needs a script to go away. Skeletons stand only where the browser itself has to
wait, such as the figures of saved progress before they are read.

**3D is an enhancement.** The hero's islands are described once, as data and pure functions
(`lib/hero/`). The server projects them into an SVG; React Three Fiber draws the same data in the
same pose once the visitor interacts, and cross-fades in. Without WebGL 2, with reduced motion, or
after a lost context, the picture simply stays. The islands' lobby shows the four islands as
pictures first, then as live previews on a single canvas under the same start rule as the hero.
Each island's game is a chunk of its own, behind one small contract (`lib/games/module.ts`); it
starts loading when the pointer reaches "Play", and its page is readable as a syllabus without
JavaScript. World Builder needs no 3D at all: its world is a sandboxed frame without scripts, and
its check measures the learner's page against the solution's, piece by piece, with a tolerance of
3 px. The world holds no text, so fonts cannot move it, and a browser test gets the same answers at
four pixel densities in both themes. Neuro-Pet Trainer's network is under 200 lines of its own, with
no library: it trains in a Web Worker from seeded weights, so every device, and every test, sees
the same pet. Server Dispatcher runs the learner's own JavaScript in a locked-down Web Worker that is
stopped after 5 seconds, over traffic generated from a seed, so a run gives the same numbers
everywhere. Physics Lab has a physics engine of about 240 lines instead of a library: its verdict
comes from that simulation, so it is won the same without WebGL, and the 3D course loads only on
its own page, after the visitor shows interest.

**Sync is optional at every step.** An anonymous visit downloads no Supabase code at all. When
Supabase cannot be reached the app keeps working on the browser's copy, says so in the learner's
language, and tries again by itself, at growing intervals.

`CLAUDE.md` describes all of this in the detail a contributor needs, and
`docs/superpowers/specs/` holds the design document of each part, with the alternatives that were
turned down and why.

## Why these technologies

- **Next.js 16** (App Router, Cache Components). The course is static data, so the right output
  is prerendered HTML with a little client code on top. Server Components keep everything that is
  not interactive out of the bundle, and each route ships only its own code.
- **TypeScript**, strict, with typescript-eslint's `strictTypeChecked`. Sixty lessons are typed
  data. A task with a missing solution or a quiz with four questions is a compile error or a
  failed test, not a broken page. There is no `any` anywhere.
- **MDX.** Theory is prose with a few components (callouts, tables, code). It compiles at build
  time, so a lesson's text costs the reader no JavaScript.
- **next-intl.** Routing by language, typed messages and links that keep the language, made for
  the App Router. Messages are compiled while the site is built, so the browser gets no ICU
  parser: the home page's scripts grew by 2.4 KB (gzip) for all of it.
- **next-themes.** Day and night. Its inline script puts the theme's class on `<html>` before the
  page paints (about 0.7 KB of HTML on a page), which is the part that is easy to get wrong by
  hand: a script that runs before any element, reads the saved or the system choice, and survives
  a restart without a flash. Its provider costs about 1 KB (gzip) of client code in the shared
  chunk; the button's animation is the `motion` the hero already ships.
- **Tailwind CSS 4 and shadcn/ui** (on Base UI). One set of design tokens as CSS variables, used
  by the stylesheet and mirrored for the 3D scenes. shadcn/ui copies a component's source into
  the repository, so there is no component library to fight or to ship whole.
- **Zustand.** Progress is read and written outside React as well as inside it: the sync manager
  merges an account into it, the game reports a won level to it, and it saves itself to
  `localStorage`. A small store does that without a provider, and a component re-renders only
  for the part it reads.
- **Supabase.** Sign-in by magic link means no passwords to keep. Postgres with Row Level
  Security lets the browser talk to the database directly, so the app has no API layer to write,
  host or secure.
- **TanStack Query.** For the one piece of server state, the account's numbers in the sign-in
  card. It is mounted there only, in a chunk that anonymous visitors never download.
- **esbuild-wasm, sql.js and linkedom.** They make checking possible without a server: no queue,
  no cost per run, no round trip, and nothing to abuse. Each loads inside a worker on first use.
- **React Three Fiber and three.js.** Scenes are components that share state with the rest of the
  UI. All geometry is procedural: there is not one model file to download.
- **Vitest.** Fast unit tests in Node, including the run of every reference solution with the
  real compilers.
- **Playwright and axe-core.** The browser tests run against a production build: the flows, the
  keyboard, the accessibility rules on every page, three screen sizes, and sign-in against a
  local Supabase.
- **Lighthouse CI.** A budget is kept only if a machine enforces it. Every page of the site is
  measured on every pull request, five runs each, and the median has to pass.
- **knip, ESLint, Prettier and husky.** Nothing unused, nothing unformatted, checked before a
  commit and again in CI.

## Quality gates

Every pull request has to pass six checks, which are also what CI runs:

```bash
npm run typecheck
npm run lint
npm run format:check
npm run knip
npm run test        # 2300+ unit tests
npm run test:e2e    # 500+ browser tests against a production build
```

CI adds two jobs that need more than a laptop usually has ready:

- **Sign-in, end to end.** A local Supabase is started in the job, and a new learner registers by
  magic link, finishes a lesson, signs in from a second browser and finds the same XP there. To
  run it yourself, start Docker and follow "Commands" in `CLAUDE.md`.
- **Lighthouse on every page.** All 67 pages of the sitemap, on the mobile preset, five runs
  each. In the two runs before this was written every page scored between 91 and 98 for
  Performance, and 100 for Accessibility, Best Practices and SEO. The rule in this repository is
  "fix the page, never the gate".

## Project layout

```
app/          Routes, under [locale]/: home, /play (the worlds), /tracks (the reference), /game, errors
components/   UI: world/, lesson/, game/, hero/, progress/, tracks/, three/ (3D scenes), ui/ (shadcn/ui)
content/      The course: <language>/<track>/<module>/<lesson>.{ts,mdx} and <language>/worlds/
messages/     The words of the interface: uz.json, ru.json, en.json
i18n/         The languages: routing, links, which messages reach the browser
lib/          Logic without UI: progress/, sandbox/, checks/, sync/, world/, game/, hero/
store/        Zustand stores: progress, drafts, sync status, the level being played, the game
supabase/     Migrations, and the configuration of the local Supabase for tests
tests/        Unit tests by folder, content rules, and e2e/ for the browser
docs/         Design documents, and the screenshots above
```

## Deploying

The site is a standard Next.js application and deploys to Vercel as it is. For sync, set
`NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in the project's
environment and add the site's `/tracks` address to Supabase's redirect URLs. When a release
brings a migration, apply it to the database first: the database checks the kind of every fact it
is sent, and would refuse one it does not know yet. The learning worlds brought
`20261207000000_world_levels.sql`, for won levels and paid hints.

## Limits, stated plainly

- The sandbox protects a learner's page from the learner's own mistakes. It is not a security
  boundary: reference solutions ship to the browser, and progress is trusted as the browser
  reports it. A leaderboard would need server-side checking first.
- TypeScript tasks are compiled, not type-checked: esbuild only strips the types.
- In Uzbek a number is written as plain digits (`1250`), not grouped the Uzbek way (`1 250`):
  Chrome ships no Uzbek data for `Intl` and would write it the browser's own way instead.
- Headings are set in Unbounded, a wide display face. Its `latin` and `cyrillic` subsets cover
  Uzbek (ʻ and ʼ) and Russian; a long Uzbek word in a heading may break where it must
  (`overflow-wrap: anywhere`) rather than run off a phone's screen.
