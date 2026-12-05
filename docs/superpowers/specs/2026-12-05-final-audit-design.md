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
   wait: `error.tsx`, `global-error.tsx`, `not-found.tsx`, and skeletons wherever something is
   waited for.
3. With Supabase unreachable the app keeps working, says so in Russian, and recovers by itself.
4. No page scrolls sideways or zooms on a phone at 375, 768 or 1440 px; a test keeps it that way.
5. `README.md` is what a visitor to the repository needs first.
6. knip reports nothing, and CI runs it.
7. Every CI job is green on the result.

## Non-goals

- New features. One exception is deliberate, see "TanStack Query" below.
- A redesign: colours, type and the look of each component stay.
- The heading font. Space Grotesk has no Cyrillic glyphs, so headings mix it (Latin, digits) with
  Inter (Cyrillic); CLAUDE.md records that as a decision, and it is the user's to change.

## What the survey found

- The home page and the 404 page have no header, so the game cannot be reached from the home
  page. The game page mounts the header itself; the tracks get it from a layout.
- Three column widths: the hero is 72rem, the header and most pages 56rem, a lesson 48rem. On a
  lesson the header and the text start at different edges.
- Cards pad `p-4`, `p-4 sm:p-5`, `p-5` or `p-4 sm:p-6` for no reason; the game's lobby does not
  use cards at all. Radii and shadows are already consistent, with one stray `rounded-3xl`.
- There is no `error.tsx`. An error while rendering shows Next.js's own page.
- The track and lesson pages read `params` outside `<Suspense>`. With `partialPrefetching` on,
  what is fetched ahead for such a route (its App Shell) is then empty under the layout, and
  `next dev` reports it.
- Supabase failures reach the learner as raw English ("Failed to fetch"), a sync that cannot
  start leaves the card on "Проверяю…" for good, an expired magic link is not explained, and
  "повторю попытку позже" is not true: nothing retries until the learner does something.
- `@tanstack/react-query` is installed and nothing queries. `lib/supabase/server.ts` has no
  caller. `tw-animate-css` is imported and none of its utilities is used. The database view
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

**Loading states.** (a) `loading.tsx` in every route folder. (b) Only where a wait exists
**(chosen)**. `/`, `/tracks` and `/game` do not depend on their address, so their whole page is
in the App Shell that links fetch ahead: there is nothing to wait for, and a `loading.tsx` there
would never show. The track and lesson pages read `params`, so their content arrives after the
click; they get a skeleton each. The other waits are in the browser (saved progress being read,
the game loading, the account's numbers), and get skeletons in the components.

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

### Skeletons

- `components/ui/skeleton.tsx` comes from the shadcn CLI.
- `app/tracks/[slug]/loading.tsx` and `app/tracks/[slug]/[lesson]/loading.tsx`.
- While saved progress is read: the header badge, the progress summary, a track's progress line,
  the lesson's completion box, and the game lobby's choices (which no longer show the first track
  and level 1 before jumping to the learner's own).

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

- Removed: `lib/supabase/server.ts`, `tw-animate-css`, the chart and sidebar tokens, the exports
  and types knip lists.
- knip becomes a development dependency, `npm run knip` and a step of the `checks` job.
  `knip.jsonc` says why each exception is there.

### Verification

- The pull request's CI: typecheck, lint, format, knip, unit tests, browser tests, the sign-in
  tests against a local Supabase, Lighthouse on every page.
- The session has no browser and cannot install packages, so "by hand" means this: a script in
  CI walks every flow at three widths and takes screenshots, and Claude reads each one.
- Not verified, and said so in the report: frames per second, and anything on a real phone.
