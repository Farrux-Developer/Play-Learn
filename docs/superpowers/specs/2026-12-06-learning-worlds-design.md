# Learning worlds: learning happens inside the game (design)

The user asked on 2026-12-06 to redesign the product so that learning happens in the game, and
settled the questions below in conversation. Everything the conversation did not settle is
Claude's call, marked **(call)**.

## Intent

Today the course is text: a lesson is a long MDX page, tasks, and a quiz, and the game
(Code Quest, `/game`) only repeats finished lessons through multiple-choice questions.

In the user's words, long texts hurt engagement and completion. So the game becomes the main way
in: each track is a **world** (a map of levels), and each lesson is a **level**. A level opens with
a short interactive explanation by a mentor character inside the world, then gives a challenge
that the player solves by acting in the scene: arranging blocks, changing CSS, or writing two to
five lines of code, and seeing the result in 3D at once.

The text lessons stay as a **reference** (documentation). That keeps their search traffic, their
Lighthouse scores and their readability without JavaScript.

This is a vertical slice: **five levels of the Web world**. The other worlds come later, on the
same model; nothing else changes now.

Success looks like: a newcomer opens the site, presses "Start learning", and finishes the five Web
levels without reading a long text, with every level checked automatically and the XP in the
shared progress.

## Goals

1. "Tracks" and "Game" leave the header navigation. The game is the main entry.
2. A world map for Web with five levels, and a hub that shows all four worlds.
3. Each level: a short mentor dialogue (the theory), then one to three challenges solved by
   action, each with a goal, a success criterion and a test.
4. Web mechanics: HTML blocks are dragged into place to build a bridge to the next island; CSS
   properties change how a platform physically looks; code written in the editor shows in the 3D
   scene at once.
5. The editor is the existing lightweight `CodeEditor` (`components/lesson/code-editor.tsx`); code
   is checked by the existing sandbox: Web Workers for JavaScript, the hidden iframe for HTML and
   CSS.
6. Socratic hints: three per challenge, none of which gives the answer away. Opening the last one
   costs XP.
7. XP, levels and streaks stay in the shared store and are shown in a game HUD.
8. Everything is in Uzbek, Russian and English.

## Non-goals

- The AI, Backend and Game Development worlds. (Their mechanics are recorded under "Scaling to the
  other worlds" so that the model fits them, but none is built.)
- Changing the reference lessons' content, ids or pages, apart from the links described below.
- Changing Code Quest itself.
- Monaco or any other editor library (decided: keep the current editor).
- Free movement, physics or jumping inside a level (decided: approach B below).

## Anti-goals

These would make the slice a failure even if it works technically:

- A level that a learner who understood the idea cannot finish, because of dexterity, a flaky
  scene, or a missing WebGL. The panel is the source of truth; the scene is feedback.
- Theory that is a long text again. The mentor's lines are short, and the depth lives in the
  reference.
- A hint that gives the answer away.
- Losing what the site has: a page under the Lighthouse thresholds, an axe failure, Three.js in
  the initial bundle of any page, or progress that two devices cannot merge.
- Drag and drop that works only with a mouse.

## Constraints

Everything in `CLAUDE.md` applies. These matter most here:

- Every page is prerendered, in the sitemap, and in the Lighthouse gate (Performance 90,
  Accessibility 95, Best Practices 95, SEO 90 on mobile). The new pages join the gate on their own
  through `sitePaths`.
- No scene starts while the page loads: `useDeferredScene` and `next/dynamic` with `ssr: false`.
  Only `components/three/` and Server Components import Three.js.
- Progress is facts that only grow; XP is derived by pure functions, and the database view repeats
  the rules (`tests/lib/sync/migration.test.ts`). A new kind of fact needs a migration, applied to
  a hosted database before the code that sends it is deployed.
- Ids are saved in progress: never rename one after release.
- No text in components; messages in all three files; Uzbek numbers as digits, not ICU.
- axe (WCAG A and AA, 4.5:1 for all text) in both themes; Tab walks with visible focus; 44 px
  buttons; no sideways scroll at 375 px; the header's height does not change while loading.
- Both themes: the scenes follow the day number (`components/three/atmosphere.tsx`).
- No new dependency without a written reason. None is needed by this design.

## Approaches

Three ways to build a level were considered:

- **A. A platformer on Code Quest.** The character runs through the level with Rapier physics,
  meets the mentor, opens a challenge panel; the solution changes the scene and the player walks
  across. Most game-like, and much exists already. But every level would load Rapier (about 2 MB),
  a learner who solved the challenge could still fail a jump, which works against completion, and
  phones and keyboards are harder.
- **B. A diorama where the challenge is the gameplay.** Each level is a small 3D scene without
  physics: islands, a gap, the mentor. Beside it, an HTML panel with blocks, CSS or the editor.
  Each action changes the scene at once, and after success the character crosses to the next
  island by itself. Light (it reuses the hero's islands, its day and night and its deferred
  start), playable in full on a phone and with a keyboard, and axe sees ordinary HTML.
- **C. 2D/SVG only, no Three.js.** Lightest, but it drops the 3D result the user asked for.

**The user chose B.** A free "bonus run" on the same scene may be added later; it is not part of
this work.

## Design

### Navigation and pages

- The header loses "Tracks" and "Game". **(call)** It gets two links instead: "Learn" (`/play`)
  and "Reference" (`/tracks`). The reference needs a crawlable link, and the header is where a
  reader looks for documentation. The catalog page at `/tracks` is retitled "Reference" in all
  three languages; its addresses do not change, so search engines keep them.
- New routes, all prerendered, all in `sitePaths`:
  - `/[locale]/play`: the hub. Four worlds as cards. Web is playable. The other three say "coming
    soon" and link to their reference track. **(call)** Code Quest stays at `/game`, linked from
    the hub as a review mode, and stays in the sitemap.
  - `/[locale]/play/[world]`: the world map. `generateStaticParams` yields `web` only; any other
    world is the site's 404, as an unknown track is.
  - `/[locale]/play/[world]/[level]`: a level.
  - Both dynamic routes export `instant = false`, as the track routes do, and links to them
    prefetch the way `CourseLink` does.
- The hero's "Start learning" button leads to `/play` instead of `/tracks`.
- A reference lesson that a level covers gets a link "Play this as a level", and the level gets a
  link "Read more in the reference". The mapping is the level's `lessonId` (below).

### The five levels

**(call)** The slice covers both ways the sandbox checks code, so that it proves the model for the
worlds to come, whose challenges are mostly JavaScript. Each level is based on one reference
lesson:

| #   | Level slug  | Reference lesson       | Challenges, and what the scene shows                                                                                                                                                                                                                                                                          |
| --- | ----------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `skeleton`  | `web-first-page`       | **Blocks:** drag `<!DOCTYPE html>`, `<html>`, `<head>`, `<title>`, `<body>`, `<h1>` (and two blocks that do not belong) into order and nesting; each block in the right place is a plank of the bridge, a wrong one a cracked plank. **Code:** write the `<h1>` text; it appears as a sign on the far island. |
| 2   | `styles`    | `web-css-basics`       | **Code (CSS):** two to five declarations on `.platform`: `width` stretches the platform across the gap, `background-color` gives it the colour the mentor names, `border-radius` and `padding` change its shape and its edge. Second challenge: a class selector, so that only one of two platforms changes.  |
| 3   | `layout`    | `web-flexbox-grid`     | **Code (CSS):** `display: flex`, `justify-content` and `gap` on a row of stepping stones; the real layout of the boxes places the stones in the scene, and the path is crossable when they line up with the landing points.                                                                                   |
| 4   | `variables` | `web-variables-types`  | **Code (JS):** declare `let length = …` and `const color = "…"`; the bridge is built to that length and colour. Second challenge: change a `let`, read a `const` by mistake, and see the error that comes back.                                                                                               |
| 5   | `loops`     | `web-conditions-loops` | **Code (JS):** a `for` loop that calls `placePlank(i)` eight times builds the bridge plank by plank, animated in order; an `if` inside makes every other plank a different colour.                                                                                                                            |

The exact steps, numbers and wording of each level are content, written by the builder within
these lines and the rules below.

### What a level is (content model)

A new schema, `content/world-schema.ts`, next to `content/schema.ts`:

- **World:** `id` (`web`), `slug`, `title`, `description`, `levels`.
- **Level:** `id` (`world-web-<slug>`), `slug`, `title`, `goal` (one sentence: what the player will
  be able to do), `lessonId` (the reference lesson it is based on), `mentor` (the theory beats),
  `challenges` (one to three), and `scene` (what the diorama needs: the gap, the islands, the
  starting platform; plain numbers, no Three.js).
- **Beat** (the theory): `say` (one line of the mentor, at most about 280 characters) or `try`
  (a line plus a one-click change that the scene shows, such as "press to set `width: 8em`").
  **(call)** A level's beats come to at most about 1200 characters in a language: the point is
  that the theory is short. Three to six beats.
- **Challenge:** `id` (`<level id>-<n>`), `goal` (what to do, one or two sentences),
  `success` (the criterion in words, shown to the player: "the bridge reaches the far island"),
  `kind`, `starter`, `solution`, the machine check, and exactly three `hints`.
- Kinds of challenge for Web:
  - `blocks`: the blocks (each an HTML fragment with an id), the accepted arrangements (a list of
    block ids, each with its nesting depth), and the distractors. The check is a pure function
    over the arrangement, so it runs in Node.
  - `web`: an HTML and CSS source and `WebCheck`s, exactly as `WebTask` in `content/schema.ts`.
    The learner edits the part the challenge opens (the CSS, or one element); the rest is fixed.
    Checked in the hidden iframe by `lib/checks/web.ts`.
  - `code`: JavaScript and `TestCase`s, exactly as `CodeTask`, plus the **world API** that the
    learner's code may call (`placePlank`, and so on). Checked in the runner worker.
- The course exists once per language: `content/<language>/worlds/web/index.ts` and one file per
  level, `content/<language>/worlds/web/<slug>.ts`. Ids, slugs, kinds, solutions and checks are
  the same in every language; only the words differ, and what a check looks for when it looks for
  words. This is the rule the reference course already follows.
- **(call)** No MDX: the beats are short strings with the same `backticks` convention as task
  prompts, rendered by `components/lesson/rich-text.tsx`.

### The level page

- A Server Component renders the level's text: title, goal, every beat, each challenge's goal and
  success criterion, and the link to the reference. Without JavaScript it reads as a short lesson
  with a note that the game needs JavaScript, and nothing is hidden in a `<Suspense>` block
  (`tests/e2e/loading.spec.ts` keeps it so).
- With JavaScript, a Client Component (`components/world/level-player.tsx`) turns that into play:
  - The mentor speaks one beat at a time in a speech panel ("Next" moves on; `try` beats have
    their button). A "Skip to the challenge" link is always there.
  - Then the challenges, one at a time, each with its panel, its live result, a "Check" button,
    and its hints.
  - On success the scene plays the crossing, and the level is won (see XP). A "Next level" button
    leads on.
- Layout: on a phone the scene is on top (a fixed aspect ratio, so nothing jumps) and the panel
  below; from `md` up the scene is on the left and the panel on the right.
- The scene's box is reserved from the first paint and shows a still picture of the diorama in
  its starting state until the canvas fades in. **(call)** The picture is drawn on the server from
  the level's `scene` data, the way `lib/hero/illustration.ts` draws the hero, both themes in the
  markup; if that turns out too costly for the slice, a plain themed placeholder of the same size
  is acceptable, but the box size may not change either way.
- The scene is the feedback, never the gate. A visually hidden live region says what the scene
  just did ("Bridge: four of six planks in place"), and every challenge can be completed without
  WebGL, under `prefers-reduced-motion`, and when the scene fails to load
  (`SceneErrorBoundary`).

### The challenge panels

- **Blocks.** Two lists: the tray and the bridge. Each block is a button.
  - Mouse and touch: drag with pointer events, between and within the lists. Dragging left or
    right in the bridge changes the nesting.
  - Keyboard: Tab reaches each block; Enter or Space picks it up, the arrows move it (up and down
    for order, left and right for nesting), Enter or Space drops it, Escape cancels. A focused
    block also shows buttons (up, down, nest, unnest, back to the tray), which serve touch too.
    Every move is announced in a live region.
  - The scene updates on every move: a correct plank solid, a wrong one cracked, an empty place a
    gap. The check runs on "Check" and on every move; the challenge is won when the arrangement
    is one of the accepted ones.
  - **(call)** No drag-and-drop library: pointer events and the keyboard model above are enough,
    and a library would need a reason and add to the bundle.
- **Web (HTML or CSS).** The `CodeEditor`, starting with the starter. While the learner types, the
  page renders the source in the hidden iframe (debounced, about 300 ms) and the scene reads
  from it: the computed styles and the box of the target element for a platform, and the boxes
  of the children for a flex row. "Check" runs the `WebCheck`s. A pure function maps the measured
  boxes and styles to the scene's numbers, so it is tested in Node.
- **Code (JS).** The `CodeEditor`. "Run" (and Ctrl or Cmd with Enter) sends the code to the
  runner worker with the world API. The API only records commands (`placePlank(3)`), and the
  worker returns them with the test outcome, so the page can replay them in the scene. The
  existing time limit (5 s) applies. **(call)** JavaScript runs only on "Run", not while typing:
  half-typed code would run loops and throw errors at every key.
- Drafts are kept per challenge in `store/draft-store.ts`, as the lesson editors' are.

### Hints

> Superseded on 2026-12-11: all three hints are free, with no confirmation and no fact recorded (`2026-12-11-no-points-design.md`).

- Exactly three per challenge, each a question that points the learner's own thinking (the first
  at the idea, the second at where to look, the third at the step that is missing), and none
  contains the answer. A content test fails when a hint does not end with a question mark or
  contains the solution's key line (normalised).
- Hints open in order. The first two are free. Opening the third asks for confirmation, with its
  cost in XP, and records a `hint_opened` fact for the challenge.
- **(call)** On a level already won in this browser's progress, the third hint opens without
  confirmation and records nothing: replaying to revise is never punished.

### XP and progress

> Superseded on 2026-12-11: XP and its hint penalty were removed; the `world_level` fact stays and `hint_opened` is no longer recorded (`2026-12-11-no-points-design.md`).

- Two new kinds of fact, through one migration
  (`supabase/migrations/20261207000000_world_levels.sql`):
  - `world_level`, item `world-web-<slug>`: the level was won, the first time.
  - `hint_opened`, item `<challenge id>`: the third hint of that challenge was opened.
- `ProgressData` gains `completedWorldLevels` and `openedHints`, merged by union like the others.
  **(call)** Opening a hint does not mark the day as active: it is not progress.
- `lib/progress/xp.ts`: `WORLD_LEVEL_XP = 60` and `HINT_PENALTY = 20`. A won level gives
  `max(0, 60 - 20 × the number of its hint_opened facts)`. A level has at most three challenges,
  so the floor of 0 is reached with all three last hints. A `hint_opened` fact of a level not won
  gives nothing and takes nothing.
- **(call, the user left it to Claude)** The rule does not compare times. The database keeps the
  time of whichever device uploaded a fact first (`upsert` with `ignoreDuplicates`, and facts are
  never edited), while browsers keep the earliest time, so any rule that compares times would let
  the browser and the account card disagree. Without times both count the same facts and agree.
  The price, accepted: a third hint opened on one device while a win on another has not synced yet
  still costs XP. The rule above that a level won on this device records no hint makes that rare.
- **(call)** Accepted as well: a sync can now lower XP, and with it the level, when a hint opened on
  another device arrives later. Until now XP only rose. The badge and the crystal must show a
  lower number without breaking (no animation that assumes growth, no "level up" for a fall).
- The `progress_stats` view repeats exactly this, and `tests/lib/sync/migration.test.ts` is
  extended so that it fails when the two drift.
- `lib/sync/` sends and reads the two kinds. The migration is applied to the hosted database
  before the code that sends them is deployed.
- A won level does not complete the reference lesson, and the reference lesson does not win the
  level: they are different facts with their own XP. The reference page shows that the level is
  won, and the world map shows that the reference lesson is completed. **(call)**
- **(call)** Nothing is locked. The map marks the levels won, highlights the next one (the first
  not won), and every level opens from its address. A hard lock would strand a learner whose
  progress has not synced yet.

### The HUD

> Superseded on 2026-12-11: the HUD shows only the step; XP, the level ring and the streak were removed (`2026-12-11-no-points-design.md`).

Over the scene on the world map and on a level, as HTML: total XP, the level ring and the streak
(from `hooks/use-learner.ts`, like the header's badge), and on a level the step (beat or
challenge k of n) and the hint cost when the third hint is next. Before the saved progress is
read, its figures keep their place as `Skeleton`s.

### Scenes

- `lib/world/`: the worlds' scenes as data and pure functions, without Three.js: the map's island
  chain, each level's diorama, and the mappings from a challenge's state to what the scene shows
  (an arrangement to planks, measured boxes to platforms, recorded commands to objects).
- `components/three/world-map-scene.tsx`: five islands in a chain, joined by glowing paths, the
  next level glowing brighter. `components/three/level-scene.tsx`: the diorama, the mentor and
  the character. Both reuse `lib/hero/island-geometry.ts` (rock and parts), the glow paths, and
  `components/three/atmosphere.tsx` for night and day. No model files: the mentor and the
  character are procedural, like the Code Quest capsule. **(call)** The mentor is an original
  character, a small floating lantern robot.
- Both start with `useDeferredScene`, render with `frameloop="always"` only while active, and load
  through `next/dynamic` with `ssr: false`. No Rapier. A browser test keeps the scripts each scene
  downloads under 1.5 MB, as the hero's test does.
- The crossing after a win is an animation along the built bridge or stones, not physics.

### Languages

- The interface's words are a new namespace, `World`, in `messages/<language>.json`; the hub's and
  map's texts too. The level page hands `World` and `Sandbox` to the browser through
  `PageMessages` (a new `worldNamespaces` in `i18n/messages.ts`).
- The level content is in Uzbek, Russian and English from the start, written natively (the
  Uzbek rules of `CLAUDE.md`: Latin script, ʻ and ʼ, “ ” quotes, digits for numbers).
- `tests/content/` gains a locales test for worlds that compares each language with Russian.

### Tests

- Unit (`tests/`):
  - Level rules: ids unique and well-formed, one to three challenges, exactly three hints, each a
    question without the solution, beats within the length, `lessonId` naming an existing lesson.
  - Solutions: every `blocks` and `code` solution passes and every starter fails, in Node, as
    `tests/content/solutions.test.ts` does for tasks.
  - The mappings in `lib/world/`.
  - XP: the penalty, its floor, a hint of a level not won, and merging.
  - The migration test, extended to the two kinds and the penalty.
  - `sitePaths` includes the new pages.
- Browser (`tests/e2e/`):
  - The five levels played through in Russian, by mouse, and level 1's blocks by keyboard only.
  - Every `web` challenge: solution passes and starter fails in a real browser, in every
    language, as `web-tasks.spec.ts` does.
  - A level without JavaScript reads its theory; a level without WebGL can be won.
  - The third hint's confirmation and its XP, shown in the HUD.
  - The theme changes the level scene's sky on the same canvas.
  - The scene's download budget, and Three.js absent from the hub's and level's initial scripts.
  - The existing sweeps (axe in both themes, keyboard, responsive, loading, languages) cover the
    new pages once they are in the sitemap; they must pass, not be bypassed.
- The Lighthouse gate measures the new pages through the sitemap.

## Scaling to the other worlds

Not built now; recorded so that the schema leaves room. Each world adds challenge kinds with its
own panel, mapping and check, and keeps beats, hints, XP and the HUD as they are:

- AI: `train`, a "pet network" whose data and parameters the player changes, watching its
  behaviour improve; checked by a pure function over a tiny model run in a worker.
- Backend: `route`, packets routed across servers and databases, fixing bottlenecks; a pure
  simulation of throughput.
- Game Development: `physics`, gravity and friction tuned while the level changes; the existing
  `lib/game/motion.ts` style of pure motion functions.

## Left to the builder

- The exact beats, challenges, numbers and wording of the five levels, within the table and rules
  above, in all three languages.
- The visual design of the panels, the map and the dioramas, within the design system.
- The shape of the world API for levels 4 and 5, and how the runner worker returns recorded
  commands (an extension of `lib/sandbox/protocol.ts`).
- Whether the still picture is a projected SVG or a plain placeholder (see "The level page").
- How `components/world/` is split into files.

## Decided while building

What the build settled differently from the text above, and why:

- **The still pictures are drawn, not projected.** A level's picture (`components/world/level-picture.tsx`)
  is a side view and the map's (`components/world/world-map-picture.tsx`) an oblique one, both
  drawn from the same `lib/world/` numbers as the scenes and coloured with the theme's tokens, so
  they follow the theme from the first paint without holding both themes' faces. The boxes never
  change size, so the canvas fading in changes the view but moves nothing. The map's box is 2:1 at
  every width, the shape of its picture, so the scene fills it as the picture does.
- **One "Check" button for every challenge.** Code challenges use the same "Check" (and Ctrl or
  Cmd with Enter) as the web ones, instead of a separate "Run": it runs the code and checks it in
  one action, and the scene replays the commands. JavaScript still never runs while typing.
- **The HUD is on the level only.** On the map, the header's badge already shows XP, the level
  and the streak; the list marks each level "won" or "up next" in words, and the scene shows the
  same with its beacons. The scene is decoration and hidden from assistive technology.
- **The map's paths are its own.** The hero's `GlowPath` is tied to the hero's four directions,
  so the map draws its arcs with drei's `Line` directly: lit and flowing from a won level, dim
  ahead of it.
- **The level page hands over `Lesson` as well** (`worldNamespaces` is `World`, `Lesson` and
  `Sandbox`): the challenge panels reuse the lesson's check buttons and results.
- **The reference lesson says when its level is won**, beside its "Play this as a level" link.
