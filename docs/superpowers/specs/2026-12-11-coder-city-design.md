# Coder City: design

On 2026-12-10 the user handed over a brief with four new games, one per direction, and decided:
the new games **replace** the island games of `2026-12-07-island-games-design.md` one at a time,
at the same addresses (`/game/<island>`), from the same lobby; the rest of the site keeps its XP,
levels and streaks; **Web comes first**. This document covers Web's game, Coder City ("Сити
Кодеров", "Koderlar shahri"), which replaces World Builder.

> Superseded on 2026-12-11: the site has no XP, levels, streaks or badges any more; old
> `quest-web-*` facts stay as facts, and the Chaos Troll earns only the Web island's crown
> (`2026-12-11-no-points-design.md`).

## The brief, in short

- A low-poly 3D city on a floating island, grey and "unstyled" at first. The learner repairs and
  builds it with real HTML, CSS and JavaScript: the city on the left, a small editor on the right,
  and the city follows the code as it is typed.
- `<section>`, `<nav>`, `<footer>` raise buildings and roads; `display: flex / grid` lines houses
  up into streets and blocks; `color`, `border-radius`, `transform`, `transition` paint, round,
  turn and ease them; JavaScript events light lamps, switch traffic lights and lift lifts.
- Four worlds: Ruins (tags and structure), Paint Quarter (CSS, selectors, the cascade), Flex City
  (Flexbox, Grid, a layout that changes with the width of the window), Living City (the DOM,
  events, then a small React component).
- A check reads the resulting DOM, never the text of the code, so different solutions pass. A
  "bug inspector" mode: a broken district, someone else's code, find the mistake. A ladder of hints
  without penalties. The boss, the Chaos Troll, breaks the layout every 20 seconds until the
  learner writes CSS that holds.
- Evening neon, tilt-shift, soft bloom, fireflies; the camera circles the city on a success.
- No sounds, no XP, no levels, no HP, no streaks inside the game: progress is the missions done,
  kept in this browser. 60 FPS: instancing, one canvas, `dpr` 1 to 1.5, no real-time shadows,
  lazy loading, less on weak devices and under `prefers-reduced-motion`.

## What changes around the game

- **Its own host.** World Builder ran inside `GameHost` (four stages, XP, a paid third hint). Coder
  City has sixteen missions in four worlds, free hints and no XP, so it has a host of its own,
  `components/games/city/city-game.tsx`. The other three islands keep `GameHost` until their own
  games replace them. `lib/games/registry.ts` no longer loads a game for `web`; the island's page
  renders the city instead.
- **Progress.** `store/city-store.ts` keeps the missions done, `{ [missionId]: first time }`, in
  `localStorage` under `play-learn:city`. It is not a fact of `lib/progress/`: it gives no XP and
  is not synced, as the brief asks. A learner's old `quest-web-*` facts stay, with the XP they
  earned; nothing is taken away.
- **Ids.** A mission is `city-<slug>`; never rename one, progress is saved under it.
- **The lobby.** `lib/game/carousel.ts` reads an island's stages through `islandStages`: for Web,
  the sixteen missions and the city store; for the others, `quest-<island>-1..4` and the facts.
  The Web panel says "7 of 16 missions" and shows no XP; its crown, and the badge, come from
  beating the Chaos Troll. "Play" opens `/game/web?stage=N` on the first mission not done, as for
  every island (`N` counts missions from 1).
- **Words.** A mission's words (title, goal, the mentor's beats, success, three hints, one
  sentence per check) are course material in `content/<language>/games/city.ts`; its code
  (starter, solution, the checks) is the same in every language, in `content/games/city.ts`. The
  interface's words are `Game.city` in `messages/`.

## How the code becomes a city

1. **The plot.** The learner's HTML goes inside `<div id="city">` in a page 480 by 320 CSS pixels
   (`lib/games/city/plot.ts`), after a base CSS that gives the city's kit its sizes (`.house`,
   `.tower`, `.tree`, `.lamp`, `.light`, `.fountain`, `.lift`) and gives `header`, `main`,
   `section`, `nav`, `footer` a minimum height, so that a bare structure is already a grey city.
   The frame has a policy that refuses every request, and no scripts.
2. **The snapshot.** A hidden, sandboxed frame (`allow-same-origin`, no `allow-scripts`) renders
   the page; `lib/games/city/snapshot.ts` reads every element under `#city`: tag, id, classes,
   parent, box, background, text colour, largest corner radius, rotation, longest transition,
   `display`; and, for each selector the mission's checks name, which elements it matches.
   The snapshot is plain data, so everything after it runs in Node tests.
3. **The checks.** `lib/games/city/rules.ts` judges a snapshot against the mission's rules:
   `count`, `order`, `has`, `style`, `distinct`, `row`, `column`, `grid`, `gap`, `inside`,
   `apart`. A rule can ask for another width of the plot (`width: 300`) or a troll's attack; the
   frame is measured once for each. Each rule has a sentence, and the panel shows them as a
   checklist that ticks while the learner types. The same judgement is the verdict of "Check".
4. **The city.** `lib/games/city/model.ts` turns a snapshot into buildings: the box seen from
   above is the footprint (20 CSS pixels are one unit); an element with children is a plot of
   land, a leaf a building whose kind comes from its class or tag (a link in a `nav` is a street
   lamp, a `nav` a road, `h1` a monument); `background` paints the walls (none: grey concrete),
   `color` lights the windows, `border-radius` rounds the roof and, at half the width, the whole
   building, `transform: rotate()` turns it, and its `transition` is how long the scene takes to
   move it (none: it jumps). Whatever stands outside the plot falls off the island.

**JavaScript missions** run in the sandbox's runner worker, as the lessons' code tasks do
(`lib/sandbox/`): the checks are test snippets in a fresh page per test, and an extra run
captures the page after the learner's code (and after any clicks made in the scene) as HTML,
which the plot then shows. Code runs only on "Run" or "Check", never while typing, and never in
the visible page. The React mission compiles JSX with the sandbox's esbuild.

## The missions

| World         | Mission (id `city-…`) | What the learner does                                    |
| ------------- | --------------------- | -------------------------------------------------------- |
| Ruins         | `foundations`         | `header`, `main`, `footer` in that order                 |
|               | `streets`             | a `nav` of three links, two `section`s with an `h2` each |
|               | `ruins-bug` (bug)     | a misspelt tag and a `section` never closed              |
| Paint Quarter | `paint`               | background colours, a different tower, rounded roofs     |
|               | `turn`                | `transform: rotate()`, `transition`, glowing windows     |
|               | `cascade`             | lit houses gold while the others stay grey: specificity  |
|               | `paint-bug` (bug)     | a misspelt property, a missing colon, a wrong selector   |
| Flex City     | `street`              | a row of houses with `display: flex` and a gap           |
|               | `block`               | three columns and two rows with `display: grid`          |
|               | `adaptive`            | a row when wide, a column at 300 px: a media query       |
|               | `flex-bug` (bug)      | `display: flexbox` and houses too wide for the street    |
| Living City   | `lamps`               | `querySelectorAll`, `forEach`, `classList.add`           |
|               | `traffic-light`       | `addEventListener("click")` switches red and green       |
|               | `fountains`           | a React component with `useState`, mounted three times   |
|               | `lift-bug` (bug)      | a listener called instead of passed                      |
| Boss          | `chaos-troll`         | CSS that holds against four attacks                      |

The Chaos Troll's attacks (`lib/games/city/chaos.ts`): the plot shrinks to 300 px; three more
houses arrive; thick walls (`border` and `padding` on every house); a giant house twice as wide.
Every 20 seconds the next attack hits the city on screen, and what no longer fits falls off the
island. "Check" measures the city under each attack; the troll is beaten when every house stays on
the plot, inside its street, and apart from the others under all four. CSS that holds uses
`flex-wrap`, `box-sizing: border-box`, `max-width` and flexible widths. There is no clock to lose
against: the troll only keeps attacking.

## The screen

- The HUD (opaque, as every game HUD): the four worlds and the boss, a chip per mission with its
  state, "7 of 16 missions". No XP anywhere in the game.
- On the left, the city (`city-view.tsx`): an SVG picture of the same model first
  (`city-picture.tsx`), then the 3D scene (`components/three/coder-city-scene.tsx`) by the scene
  start rule; the picture stays without WebGL 2 and under reduced motion. A live region says what
  changed in the city. For the adaptive mission and the boss, a slider sets the plot's width.
- On the right, the briefing (the mentor's beats; a "bug inspector" badge on bug missions), the
  editor with a tab per language the mission lets the learner change and the fixed code to read,
  the checklist, "Check", "Run" for JavaScript, "Start over", and the free hints.
- A mission done: the camera circles the city once, the verdict offers the next mission.

## The scene

- One canvas, `dpr` 1 to 1.5, `frameloop` "demand" while off screen. Buildings are a few
  `InstancedMesh`es (walls, round towers, roofs, windows, lamps, trees, ground plots), updated
  in place; nothing is rebuilt as the learner types. No shadows: the light is baked into vertex
  colours and an ambient and a hemisphere light. Fireflies are one `Points`.
- Bloom and tilt-shift come from `postprocessing` (already a dependency), in one effect pass of a
  lazy chunk, only with effects on: the lobby's effects switch, off by default under reduced
  motion. When frames run slow (`PerformanceMonitor` from drei, already a dependency), the scene
  drops the effects and the fireflies and lowers `dpr` to 1.
- The scene follows the site's theme like the other scenes (`useDayRef`): an evening of neon by
  night, a golden evening by day.

## Tests

- `tests/lib/games/city/` — rules on hand-made snapshots, the model, the troll's attacks, the
  plot's document, the store's parsing, the lobby's reading of the missions.
- `tests/content/city.test.ts` — every language: sixteen missions, ids, beats, three hints that are
  questions and hold none of the solution's key lines, one sentence per check.
- `tests/content/city-solutions.test.ts` — the JavaScript missions' starters fail and solutions
  pass in Node, with the real esbuild, linkedom and React.
- `tests/e2e/city-game.spec.ts` — every HTML and CSS mission in a real browser: the starter fails
  and the solution passes; the JavaScript missions and the boss in every language; the scene and
  the picture.
