# Performance and accessibility audit with a CI gate: design

Draft for the user's approval, 2026-12-05.

## Intent

The user asked for an audit and optimization of Play-Learn's performance, and for a gate that
keeps the result: GitHub Actions run lint, typecheck, tests and Lighthouse on every pull request,
and CI fails when a page falls short. In the user's words, done means that all CI checks are green
and Lighthouse scores at least 90 on every page.

This work also closes the open finding of the hero plan
(`docs/superpowers/plans/2026-12-01-hero-islands.md`): mobile Lighthouse Performance on the home
page is under 90 on the user's laptop.

## Goals

1. Every pull request runs typecheck, lint, the format check, the unit tests, the browser tests and
   Lighthouse CI in GitHub Actions. Any failure fails CI. (The request names lint, typecheck, test
   and Lighthouse; CLAUDE.md requires all five checks on every pull request.)
2. Lighthouse CI measures every page of the site, 66 today: the home page, the track catalog, four
   track pages and 60 lessons. Each page must reach Performance 90, Accessibility 95, Best
   Practices 95 and SEO 90.
3. Every page reaches those scores on CI.
4. Every interactive element works from the keyboard, shows a visible focus indicator, and has an
   accessible name. Text contrast is at least 4.5:1. Tests enforce all of it.
5. A browser test walks the critical path: registration, choosing a track, completing a lesson,
   receiving XP.
6. The practices the request names hold everywhere, and tests keep them holding:
   - images go through `next/image`, and only the LCP image is preloaded;
   - heavy parts (3D, the code editor) load dynamically;
   - routes are prefetched through `next/link`;
   - data that waits streams through Suspense;
   - fonts come from `next/font` with `display: "swap"`.

## Non-goals

- Field data: real-user monitoring, Vercel Speed Insights.
- Lighthouse against Vercel previews or production (approach B below, not chosen).
- The desktop preset.
- Connecting a real Supabase project to the Vercel deployment. The deployed site has no Supabase
  variables, so it has no sign-in today (see "What exists today"). That step is the user's.
- Visual changes beyond what contrast and focus need.
- Merging PR #1 (`nextjs-app` into `main`) and deploying: the user decides.

## Anti-goals

- Gaming the gate. That includes:
  - changing Lighthouse's throttling or any other setting;
  - serving Lighthouse a lighter page;
  - leaving pages out of the list;
  - lowering a threshold;
  - rerunning until a run passes.

  If a page cannot reach a threshold, the builder stops and brings the numbers to the user.

- Winning points by removing what the user asked for earlier: the 3D hero, its illustration, the
  deferred start of the scene, lesson content.
- A gate that fails at random: a flaky gate teaches everyone to ignore it.
- A registration test that passes on mocks while real sign-in is broken.
- New code in the client bundle whose only purpose is the gate.

## Constraints

- The rules of CLAUDE.md hold:
  - the five checks;
  - no `any`;
  - Prettier;
  - every new dependency is explained in its pull request;
  - the matching guide in `node_modules/next/dist/docs/` is read before a Next.js API is used.
- The hero keeps every guarantee its tests check: the deferred start, the fallbacks, and the 1.5 MB
  script budget. It also keeps the promise of its design that the server draws the illustration,
  so it is there in the first paint.
- The existing browser tests have never run on CI. Making them pass there (WebGL in headless
  Chromium on Linux, for example) is part of the first pull request, and must not weaken them.
- The repository is public. GitHub Actions minutes on standard runners are free, and the gate needs
  no secrets.
- The cloud session that builds this cannot install packages, so it cannot run the toolchain itself.
  Checks run on CI: the session pushes a branch, then reads the results (logs, annotations,
  artifacts) through the GitHub API. It opens pull requests through the API as well.
- PR #1 (`nextjs-app` into `main`) is open. Until it merges, the audit's pull requests are stacked
  on `nextjs-app`.
- Merging into `main` deploys production on Vercel, and required checks are a repository setting.
  Both need the user's OK.
- `npm run test:e2e` must keep working on a machine without Docker.

## What exists today

Measured on the user's laptop (Lighthouse 13.7.0, mobile, 2026-12-04) and read from the code.

**Scores**

- Performance is the only weak category:
  - home page: median 88 on a quiet machine, 74 under load;
  - `/tracks`: median 85 under the same load;
  - `/tracks` beat the home page in every interleaved pair, by 4 to 11 points.
- Accessibility, Best Practices and SEO score 100 on both pages.
- LCP is 0.8 to 1.1 s and CLS is 0. Total Blocking Time is what costs the points.
- The laptop's benchmarkIndex swings between 815 and 1546 with load, so its numbers cannot settle a
  threshold of 90. CI hardware will.

**Where the time goes**

- The longest task on every page is the start of React and Next.js: about 220 to 250 ms at 4x CPU
  in a local bench, of which react-dom's module evaluation alone is 45 to 62 ms.
- The home page adds a cost of its own. The inline hero illustration is 718 of the page's 864
  elements, and about 150 KB of its HTML and RSC payload.
- Replacing the illustration with an `<img>` moved LCP to 3.8 s, and that change was reverted.

**The request's practices today**

- Images: the app renders none. Both `<img>` tags in lessons sit inside code examples. Next.js 16
  deprecates the `priority` prop of `next/image` in favor of `preload`, and its docs prefer
  `loading="eager"` or `fetchPriority="high"`. ESLint flags deprecated APIs.
- Dynamic imports:
  - the 3D scenes load through `next/dynamic` with `ssr: false`, and start only once the visitor
    shows interest;
  - the code editor is 97 lines over a `<textarea>`, with no heavy library;
  - esbuild-wasm, sql.js and linkedom load in Web Workers on a learner's first check.
- Prefetching: navigation in the app uses `next/link`. Links in lesson theory render as plain
  `<a>`, but no theory links to a page of the site.
- Streaming: every page is prerendered, and nothing waits for data on the server.
- Fonts: Inter and Space Grotesk come from `next/font/google`. `display` defaults to `"swap"`.

**Other findings**

- Providers: the root wraps every page in TanStack Query's `QueryClientProvider`, and nothing uses
  it.
- Sync: with Supabase variables set, every page downloads and starts supabase-js after hydration
  (`SyncManager`). The Vercel project has no environment variables, so the deployed site never
  downloads that code, and it offers no sign-in.
- Keyboard: in the editor, Tab indents, and Escape then Tab leaves it. The base style colors
  outlines with the ring color at 50% opacity; only shadcn/ui components set rings of their own.
- Contrast on the background `#0b1120`:
  - foreground, muted text, links, success and warning are 7:1 or more;
  - destructive is 5.1:1 on the background, 4.7:1 on cards, and 4.0:1 on muted surfaces;
  - primary and secondary are 3.6:1 and 3.3:1. The only text in primary is the unused `link`
    variant of `Button`.
- Browser tests: 41 tests in four files. None covers sign-in or completing a lesson.
- There is no CI in the repository.

## Approaches

**A, chosen.** Lighthouse runs in GitHub Actions against the pull request's own production build,
served by `next start` on the runner.

- It measures exactly the code being merged, needs no secrets or outside services, and starts at
  once.
- Its costs: the runners' shared CPUs make scores wobble by a few points, which a median of three
  runs damps. And `next start` compresses with gzip where Vercel uses brotli, so absolute numbers
  differ slightly from production.

**B.** Lighthouse runs against each push's Vercel preview, from the runner or through PageSpeed
Insights.

- It measures what visitors get (the CDN, brotli, HTTP/2), and PageSpeed's hardware is steady.
- Its costs: the check waits for Vercel's build (2 to 3 minutes), and a Vercel outage or limit
  blocks merges. PageSpeed also needs a Google API key; a request without one was refused.

**C, dropped.** Optimize first and add the gate at the end. We would steer by the laptop, whose
numbers cannot separate the home page's own cost from the machine's load.

The user chose A on 2026-12-05. It was recommended because the gate should judge the code being
merged and depend on nothing outside the repository.

## Design

Choices marked "Call" are Claude's, made where the request left them open, for the user to check.

### The gate

- One workflow, `.github/workflows/ci.yml`, runs on every pull request, whatever its base branch,
  so stacked pull requests are checked too. It also runs on pushes to `main`.
- It has three kinds of jobs: the checks (typecheck, lint, format check, unit tests), the browser
  tests, and Lighthouse. They run in parallel where they can.
- Call: Node 26, the version Vercel builds with.
- Lighthouse CI (`@lhci/cli`) runs through `npx` at a pinned version, so `package.json` does not
  change. Lighthouse keeps its default mobile settings, with nothing overridden.
- Each page gets three runs, and the median run is judged against the thresholds: Performance 0.9,
  Accessibility 0.95, Best Practices 0.95, SEO 0.9. Any page under any threshold fails the job.
- The page list comes from the content, the same data that `generateStaticParams` reads, so a new
  lesson joins the gate on its own. A test checks that the list matches the pages the build
  prerenders.
- Call: all 66 pages on every pull request, split across four parallel jobs. That takes about 15
  minutes per pull request.
- Call: the 404 page is left out, since no link leads a visitor there.
- Call: Lighthouse measures a build with the Supabase variables set. A configured site downloads
  supabase-js and an unconfigured one does not, so the configured build is the heavier of the two,
  and it is the state the site will be in once a project is connected. If it passes, the
  unconfigured build passes too. The measured pages must make no failing requests, since Best
  Practices counts console errors.
- Results:
  - a table in the job summary: each page's four scores, LCP, TBT and benchmarkIndex;
  - an annotation for every page that fails;
  - the full reports as artifacts.
- Call, on flakiness: if a page's median swings across a threshold on unchanged code, every page
  gets five runs instead of three. A failed run is never retried on its own.
- When everything is green, the builder asks the user before making the jobs required on `main`.

### Performance

The fixes follow the numbers the gate reports. These are the candidates known now, in the order to
look at them:

1. The home page's own cost: the DOM, HTML and RSC payload of the inline illustration. The fix must
   not make the illustration the LCP element, and must not change how it looks or that its pose
   matches the scene.
2. supabase-js starting on every page of a configured site. Call: download it only when this
   browser has signed in before, when the URL brings a magic-link sign-in, or when the learner
   starts to sign in.
3. The unused `QueryClientProvider`. Call: remove it from the root. `lib/query-client.ts` and the
   package stay, and the provider goes where the first query appears. CLAUDE.md changes to match.
4. Fonts: `display: "swap"` written out. It is the default; writing it records the decision.

Guards for what already holds:

- A test keeps a plain `<img>` out of components and rendered theory (theory may still show
  `<img>` inside code). A future image goes through `next/image`, with `preload` (the Next.js 16
  replacement for `priority`) only on an image that Lighthouse reports as the LCP element.
- Internal links in theory, should one appear, render through `next/link`.
- A browser test checks that a lesson page requests none of esbuild-wasm, sql.js and linkedom
  before the first check.

### Accessibility

- axe-core scans every page, and also the states that appear only after an action:
  - an answered quiz;
  - checked tasks with their results;
  - the sign-in form and its statuses;
  - opened help;
  - the hero after the 3D scene has taken over.

  It runs through `@axe-core/playwright`, a new dev dependency that does not reach the client
  bundle.

- Keyboard tests cover each kind of widget:
  - the header and its navigation;
  - the hero's call to action;
  - track and lesson links;
  - the editor: Tab indents, Escape then Tab leaves, Ctrl+Enter checks;
  - answer tasks: choice, input, number and order;
  - the quiz;
  - the sign-in form.

  Each widget is reached with Tab, works with the keys its role calls for, and shows a focus
  indicator. A walk through each page type with Tab checks that every focusable element shows one.

- Focus: one global `:focus-visible` style (a solid outline in the ring color, with an offset)
  replaces the outline at 50% opacity. Components keep their own rings. A test checks that the
  indicator is there and has at least 3:1 contrast with the page background.
- Contrast, Call: 4.5:1 for all text, large text included, because the request says so; WCAG AA
  itself asks only 3:1 for large text. Both checks run in the browser, on every page and state
  that axe scans:
  - axe's `color-contrast` rule holds normal text to 4.5:1;
  - axe's `color-contrast-enhanced` rule asks 4.5:1 of large text (and 7:1 of normal text, which
    is not required here), so only its findings on large text count.
- Names: axe enforces accessible names. Icons next to visible text stay `aria-hidden`.

### Critical path

- Call: the test registers for real, against a local Supabase that CI starts in Docker.
  - The Supabase CLI comes in through its GitHub Action, so `package.json` does not change.
  - `supabase/config.toml` is added, with the redirect URLs the test needs and a higher email rate
    limit.
  - The test reads the magic link from local Supabase's test mailbox.
- The test runs in its own Playwright project, against a build configured for that Supabase:
  1. It opens the home page and follows "Начать обучение" to `/tracks`.
  2. It registers: enters a new email address in the sync card, opens the magic link, and comes back
     signed in.
  3. It chooses the Web track and opens its first lesson, `first-page`.
  4. It solves every task with the lesson's reference solutions and passes the quiz without a
     mistake.
  5. It sees "Урок пройден! +50 XP", and the header shows the XP the rules give: 140, that is
     50 for the lesson, 3 × 20 for the tasks and 30 for the flawless quiz.
  6. Call: it opens a second, fresh browser, signs in with the same address and sees the same XP.
     This proves the XP is saved in the account, not only in the first browser.
- Locally, without Docker, the test skips itself with a message that names what it needs. On CI it
  never skips.
- The rest of the browser suite keeps running against a build without Supabase, so the path where
  the app works without Supabase stays covered.

### Order of work

Stacked pull requests, each checked by the same gate:

1. CI and the Lighthouse gate. This shows the baseline on CI hardware, and it stays red until the
   pages pass. This design and its plan go into it.
2. Performance fixes, by the numbers.
3. Accessibility: axe, keyboard tests, the focus style, and the fixes they call for.
4. The critical path test with local Supabase.
5. With the user's OK: required checks on `main`.

The stack merges in order once its top pull request is green. Every merge waits for the user's
OK.

## Left to the builder

- The job layout: build once and share the build, or build in each job; caching (see the CI build
  caching guide in `node_modules/next/dist/docs/`).
- Pinned versions of the actions, `@lhci/cli` and the Supabase CLI. If Lighthouse CI runs a
  Lighthouse older than 13, the pull request says so.
- How the pages split across the four jobs.
- The layout of the summary table.
- Which optimizations to make, as long as the numbers justify them and the anti-goals hold.
- The structure of the tests and their helpers.

## Verification

- CI on the top pull request of the stack is green: every job, every page.
- The Lighthouse summary shows every page at or above the thresholds, judged by the median of the
  runs.
- The axe, keyboard, focus and contrast tests pass.
- The critical path test passes against local Supabase, including the second-browser check.
- The gate is shown to bite. A throwaway commit that adds a heavy script to one page makes the
  Lighthouse job fail, and then the commit is reverted.
