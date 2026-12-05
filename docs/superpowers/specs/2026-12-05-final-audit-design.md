# Final audit before hand-in: design

The user asked for it on 2026-12-05 and, asked earlier how to settle open questions, answered "do
what is best". Everything below that the request does not state is Claude's call, marked
**(call)**.

## Intent

A last pass over Play-Learn before it is shown to the people who will assess it. In the user's
words, done means that the project can be shown to a senior engineer and no file makes them ask
"why is it written this way?".

The request names six things: one design system on every page; error, not-found and loading
states, and graceful degradation when Supabase cannot be reached; every page and the game at 375,
768 and 1440 px; an English README with screenshots, an architecture diagram, instructions and the
reasons for each technology; no dead code, unused dependencies (knip) or open TODOs; and the full
cycle: build, tests, Lighthouse, a walk through every flow.

## Goals

1. Every page shares one frame: the same header, the same column width, the same paddings, radii
   and separation between surfaces. A test keeps it that way.
2. Every route has an answer to a rendering error, to an address that does not exist and to a
   wait: `error.tsx`, `global-error.tsx`, `not-found.tsx`, a skeleton wherever something is
   waited for, and nothing to wait for wherever that can be arranged instead.
3. With Supabase unreachable the app keeps working, says so in Russian, and recovers by itself.
4. No page scrolls sideways or zooms on a phone at 375, 768 or 1440 px; a test keeps it that way.
5. `README.md` is what a visitor to the repository needs first.
6. knip reports nothing, and CI runs it.
7. Every CI job is green on the result.

## Non-goals

- New features. One exception is deliberate, see "TanStack Query" below.
- A redesign: colours, type and the look of each component stay.
- The choice of the heading font. Space Grotesk has no Cyrillic glyphs, so headings mix it
  (Latin, digits) with Inter (Cyrillic); CLAUDE.md records that as a decision, and it is the
  user's to change. That the mix did not work as decided is another matter: see "Found on the way".

## What the survey found

- The home page and the 404 page have no header, so the game cannot be reached from the home
  page. The game page mounts the header itself; the tracks get it from a layout.
- Three column widths: the hero is 72rem, the header and most pages 56rem, a lesson 48rem. On a
  lesson the header and the text start at different edges.
- Cards pad `p-4`, `p-4 sm:p-5`, `p-5` or `p-4 sm:p-6` for no reason; the game's lobby does not
  use cards at all. Radii and shadows are already consistent, with one stray `rounded-3xl`.
- There is no `error.tsx`. An error while rendering shows Next.js's own page.
- The track and lesson pages read `params` outside `<Suspense>`. With `partialPrefetching` on, a
  link fetches ahead what every address of a route shares (its App Shell), which for these two
  routes is nothing: `next dev` reports that as an error on every visit, and a click on any track
  or lesson but the first on the page waits for the network before anything changes.
- On a phone every page jumps by 20 px while it loads (a layout shift of 0.023 in Lighthouse,
  the same on each page): the header's badge wraps under the links when it does not fit, and
  whether it fits changes as its numbers arrive and again as the fonts do. At 430 px the header
  was 49, then 69, then 49 px tall within one load.
- Russian headings are meant to be set in Inter, because Space Grotesk has no Cyrillic. On a
  machine with Arial they are set in Arial: next/font adds a stand-in for Space Grotesk made of
  the local Arial, in front of Inter, and Arial has those letters. CI's machines have no Arial,
  so no screenshot or test had ever shown it. Measured in CI by installing a font under that
  name and asking Chromium which fonts drew each heading.
- Supabase failures reach the learner as raw English ("Failed to fetch"), a sync that cannot
  start leaves the card on "Проверяю…" for good, an expired magic link is not explained, and
  "повторю попытку позже" is not true: nothing retries until the learner does something.
- `@tanstack/react-query` is installed and nothing queries. `lib/supabase/server.ts` has no
  caller. `tw-animate-css` is imported and none of its utilities is used yet. The database view
  `progress_stats` has no reader, and its SQL has never run against real rows in a test.
- knip: one unused file, six unused exports, five unused exported types.
- No TODO, no `eslint-disable`, no `@ts-ignore` anywhere.
- There is no README.
- On a phone, text fields set in 14px make iOS zoom the page when they take focus. Each row of a
  track's lesson list keeps an empty line for a state most lessons do not have.

## Approaches

**Where errors are caught.** (a) One `error.tsx` per route folder. (b) One at the root, plus
`global-error.tsx` **(chosen)**. A nested boundary earns its place when it keeps a shared layout
alive around the failed part. Once the header is in the root layout there is only one such
layout, so the root boundary already keeps everything that can be kept, and four copies of the
same page would add nothing.

**Loading states.** (a) `loading.tsx` in every route folder. (b) `loading.tsx` on the two routes
that read their address. (c) No route waits at all **(chosen)**.

Every page is prerendered, so the only wait a route could have is the fetch of a page that was
not fetched ahead. `/`, `/tracks` and `/game` have one address each and are fetched ahead whole.
A track or a lesson is not, and (b) was built first: a skeleton for each of the two routes. Two
measurements of the production build ruled it out.

- With a `loading.tsx`, the HTML of every prerendered track and lesson carries the skeleton in
  the page's place, and the page in a hidden block that a script moves in. React does that to a
  `<Suspense>` boundary with much in it (its limit, `progressiveChunkSize`, is 12.8 KB unless
  set), and a lesson is 100 KB of HTML. Without JavaScript the lesson cannot be read at all, and
  the first thing every visitor is sent is a skeleton of a page that was ready.
- The skeleton did not even show where it was meant to: the first link to a route is fetched
  ahead whole, so the click that the test made opened the page at once.

So (c): the pages stay whole, and the wait itself is removed. Every link to a track or a lesson
goes through `CourseLink`, a `next/link` with `prefetch`, which fetches the link's own page ahead
while it is on screen. Measured, that is 5 to 6 KB for a track and 9 to 11 KB for a lesson,
compressed and served from the prerendered files; a click then makes no request for the page,
which was on screen 50 to 70 ms later in the production build.
Lighthouse on `/`, `/tracks`, `/tracks/web`, a lesson and `/game`, five runs each with and
without it: the medians differ by at most two points, in both directions.

`export const instant = false` on the two routes tells Next.js that the missing shell is meant;
it is what ends the error in `next dev`. Skeletons stay where something is waited for in the
browser: saved progress being read, the game loading, the account's numbers.

**TanStack Query.** (a) Remove it: nothing queries. (b) Give it the one piece of server state
the app has **(chosen)**: the account's own numbers. The user's definition of done for the game
says that XP "syncs to the profile", and the only profile is the account behind the sign-in card.
A line there now shows what the account holds, read from `progress_stats` through TanStack Query.
That gives the query library and the view a reader, lets a browser test check the database's own
XP arithmetic (a lesson, and a level of the game) for the first time, and reaches no visitor who
has not signed in. If the user prefers (a), it is one component, one function and the dependency.

## Decisions

### One frame

- `SiteHeader` moves to the root layout. `app/tracks/layout.tsx` goes away.
- Two width tokens in `app/globals.css`: `max-w-page` (64rem) for the header and every page, and
  `max-w-reading` (48rem) for lesson theory. **(call)** 64rem: the hero keeps most of its size,
  and a lesson's editor and preview, side by side, get 120px more each.
- `components/page.tsx`: `PageShell` (the `<main>`, its width, padding and the gap between
  sections), `PageTitle` and `PageLead`. `ProblemPage` builds the 404 and error pages from them.
- `components/card.ts`: `cardVariants`, the one bordered surface, with three paddings (roomy for
  a section, compact for a row or a note, none for a canvas) and an interactive variant for cards
  that are links. `components/choice-row.tsx`: the row of a radio or a checkbox.
- Surfaces are separated by borders. The only shadow is the glow of the hero's call to action.
  Radii: `rounded-xl` cards, `rounded-lg` controls and insets, `rounded-full` pills, `rounded`
  inline code.
- `tests/app/design-system.test.ts` reads the source and fails on any other radius, shadow or
  page width, and on a card that is not built with `cardVariants`.

### Errors and addresses that do not exist

- `app/error.tsx` and `app/global-error.tsx` take Next.js 16.4's `retry` (stable since 16.3;
  `reset` re-renders without fetching again).
- `app/global-error.tsx` brings its own `<html>`, styles and fonts, as it replaces the root
  layout; `app/fonts.ts` holds the fonts for both documents.
- `app/not-found.tsx` stays the only not-found page: it now renders under the header, and its
  text already fits a lesson that moved. An unknown track or lesson answers 200 on its first
  request and 404 afterwards (Cache Components sends the shell before the page can say "not
  found"); Next.js adds `noindex` either way. A proxy that checks the slug first would put a
  function in front of every static page, so it is not added.

### Waiting

- No `loading.tsx` anywhere, and a browser test that fails if any page is served with a part
  waiting for a script (`tests/e2e/loading.spec.ts`). The same file follows a link to a track, to
  a lesson and to the next lesson with the network refusing: each must open at once.
- `components/tracks/course-link.tsx`, and `trackPath` and `lessonPath` in `lib/tracks.ts` for
  the addresses that six files used to spell out.
- `components/ui/skeleton.tsx` comes from the shadcn CLI. While saved progress is read it holds
  the place of the header badge, the progress summary's figures, the lesson's completion box, and
  the game lobby's choices (which no longer show the first track and level 1 before jumping to
  the learner's own).
- Nothing may move once it is drawn. On a phone the header's badge has a row of its own at every
  width, so its place no longer depends on what fits. A browser test holds back the scripts and
  then the fonts at seven widths, and the header must be as tall at each moment
  (`tests/e2e/responsive.spec.ts`); Lighthouse's layout shift went from 0.023 to 0 on the three
  pages measured.

### Supabase out of reach

- `lib/sync/problems.ts`, pure: what went wrong with a sign-in request (by the error's `code` and
  `status`), and what a magic link brought back in the address.
- Sync status gains `unavailable` (the code could not be loaded or started; the card offers
  "Попробовать снова", and the page tries again when the connection returns) and loses its raw
  message: the card says what happened in Russian, and the cause goes to the console.
- A failed round is retried after 15 s, 30 s, 1, 2 and then every 5 minutes, and at once on
  "Повторить сейчас".
- A sign-out that fails is reported.

### Dead code

- Removed: `lib/supabase/server.ts`, the chart and sidebar tokens, the exports and types knip
  lists, and the `as Route` casts, which did nothing: typed routes are not turned on.
- **(call)** `tw-animate-css` stays. It is half of the stylesheet that `shadcn init` writes, and
  the components that the shadcn CLI adds (a dialog, a popover) animate with its utilities.
  Tailwind emits only the utilities that are used, so today it adds nothing to the CSS.
- knip becomes a development dependency, `npm run knip` and a step of the `checks` job.
  `knip.jsonc` says why each exception is there.

### Found on the way

- Headings: `app/fonts.ts` gives Space Grotesk no stand-in (`fallback: []` and
  `adjustFontFallback: false`; under Turbopack the second alone still writes one). With a font
  called Arial installed, Chromium then draws Russian headings in Inter and Latin ones in Space
  Grotesk, under Turbopack and under webpack. The heading font itself stays the user's to change.
- The home page's two cards, the crystal and the progress summary, stand side by side from
  768 px and were 6 to 17 px apart in height. The crystal's card now stretches to the row.
- The app's buttons had three horizontal paddings. `size="touch"` gives them one, `px-4`: with
  more, "Проверить" and "Начать заново" no longer share a row at 375 px.

### Verification

- The pull request's CI: typecheck, lint, format, knip, unit tests, browser tests, the sign-in
  tests against a local Supabase, Lighthouse on every page.
- The session has no browser and cannot install packages, so "by hand" means this: a script in
  CI walks every flow at three widths and takes screenshots, and Claude reads each one. The same
  runs measured what the decisions above rest on: the HTML that is served, what links fetch, what
  a click shows with the network held back, what moves while a page loads, and what `next dev`
  prints for each page.
- Four browser tests pin what was decided by measuring: pages served whole, links that open at
  once, the header's height, the fonts of a heading. Each was also run against the code without
  its change, and failed there.
- Not verified, and said so in the report: frames per second, and anything on a real phone.
