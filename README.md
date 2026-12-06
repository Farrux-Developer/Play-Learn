# Play-Learn

[![CI](https://github.com/Farrux-Developer/Play-Learn/actions/workflows/ci.yml/badge.svg)](https://github.com/Farrux-Developer/Play-Learn/actions/workflows/ci.yml)

Play-Learn teaches IT from the first HTML tag to a professional level, as a game. A learner reads
a short piece of theory, solves tasks that the browser checks on the spot, passes a quiz, and
earns XP, levels and day streaks. Code Quest, a 3D platformer, brings back the questions of the
lessons they have finished. The site and the whole course are in Uzbek, Russian and English, and
written for someone who has never coded.

**Live:** <https://play-learn-woad.vercel.app>

![The home page: "Learn IT by playing", a first task a minute away, and a carousel of four islands, one for each track](docs/screenshots/home.webp)

- **A whole course.** Four tracks (Web, AI and machine learning, Backend, Game Development) of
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

| A lesson: the task, an editor, a live preview and the checks        | Code Quest: a fragment asks a question from a finished lesson            |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| ![A solved CSS task with its preview](docs/screenshots/lesson.webp) | ![A question over the game's stage](docs/screenshots/game-question.webp) |

| A track with three lessons passed                    | The game's second level                                          |
| ---------------------------------------------------- | ---------------------------------------------------------------- |
| ![The Web track's page](docs/screenshots/track.webp) | ![Platforms, fragments and a portal](docs/screenshots/game.webp) |

![On a phone: the catalog, a quiz, and the game with its touch controls](docs/screenshots/phones.webp)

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
    content["content/<br/>4 tracks, 60 lessons, in 3 languages<br/>typed data + MDX theory"]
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
    scenes["3D, loaded on demand<br/>React Three Fiber, Rapier"]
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
theory. Nothing about the course is known only at run time, so Next.js prerenders all 201 pages,
and a mistake in a lesson fails the build or a test instead of reaching a learner: Vitest runs
the reference solution of every code and SQL task against that task's own tests, and requires the
starter code to fail them.

**Three languages, one course.** Every address names its language (`/uz`, `/ru`, `/en`); one
without a language goes to the last one read, or to Uzbek. The words of the interface are in
`messages/<language>.json`, typed, and compiled at build time; a script compares the three files
before every build, and lint rejects text written in a component. The course is a tree per
language, because a lesson's language is not only in its prose: starter pages, expected output
and what a check looks for are in it too. A test holds the trees together: the same lessons, ids,
answers and checks. Progress is saved by id, so it is the same in every language.

**Progress is facts, never totals.** The store keeps what happened and when it first happened:
this task was solved, this quiz was passed, this level was won, this day was active. XP, levels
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

**3D is an enhancement.** The hero's carousel is described once, as data and pure functions
(`lib/hero/`): the ring, its spin and the camera's flight. The server draws it as four HTML cards
placed by the camera's own projection; React Three Fiber draws the same ring in the same pose once
the visitor interacts, and cross-fades in. Both follow one driver, so a drag, a key or a click does
the same in either. Without WebGL 2, with reduced motion, or after a lost context, the cards simply
stay, and a click still flies to the direction's page, which a View Transition morphs into place. Code Quest keeps its rules, levels and physics
maths free of Three.js (`lib/game/`), so a unit test can prove that every level can be finished;
the scene and the Rapier physics engine (about 2 MB of WebAssembly) load when "Play" is pressed.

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
- **@react-three/postprocessing.** The Bloom and the light Vignette of the hero's carousel. The
  glowing parts are brighter than white, so one Bloom pass picks out exactly them. It loads with
  the hero's scene, never with the page: the scene's own chunk, post-processing included, is 47 KB
  (gzip).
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
- **Rapier** (`@react-three/rapier`). A platformer needs real collisions. It runs at a fixed step
  of 1/60 s, so a slow frame cannot change a level.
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
app/          Routes, under [locale]/: the home page, /tracks, a track, a lesson, /game, error pages
components/   UI: lesson/, game/, hero/, progress/, tracks/, three/ (the 3D scenes), ui/ (shadcn/ui)
content/      The course: schema.ts and <language>/<track>/<module>/<lesson>.{ts,mdx}
messages/     The words of the interface: uz.json, ru.json, en.json
i18n/         The languages: routing, links, which messages reach the browser
lib/          Logic without UI: progress/, sandbox/, checks/, sync/, game/, hero/
store/        Zustand stores: progress, drafts, sync status, the game
supabase/     Migrations, and the configuration of the local Supabase for tests
tests/        Unit tests by folder, content rules, and e2e/ for the browser
docs/         Design documents, and the screenshots above
```

## Deploying

The site is a standard Next.js application and deploys to Vercel as it is. For sync, set
`NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in the project's
environment and add the site's `/tracks` address to Supabase's redirect URLs. When a release
brings a migration, apply it to the database first: the database checks the kind of every fact it
is sent, and would refuse one it does not know yet.

## Limits, stated plainly

- The sandbox protects a learner's page from the learner's own mistakes. It is not a security
  boundary: reference solutions ship to the browser, and progress is trusted as the browser
  reports it. A leaderboard would need server-side checking first.
- TypeScript tasks are compiled, not type-checked: esbuild only strips the types.
- In Uzbek a number is written as plain digits (`1250`), not grouped the Uzbek way (`1 250`):
  Chrome ships no Uzbek data for `Intl` and would write it the browser's own way instead.
- Headings are set in Unbounded, which has Latin with the Uzbek signs and Cyrillic, so one font
  sets the headings of all three languages.
