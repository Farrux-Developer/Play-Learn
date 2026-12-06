# Design system: directions, glass, depth and motion

Date: 2026-12-06. Replaces the look of "one kind of dark card everywhere" with a design system in
which each learning direction has a colour of its own, surfaces have depth, headings carry the page,
and the page answers what the learner does. The intro carousel and the progress logic are not
changed; only the design system and the layout of the pages are.

## What was asked

1. Tokens: a palette per direction (Web blue, AI violet, Backend emerald, Game Dev amber), each
   with a gradient and a glow; radii, shadows, depth.
2. Type: expressive headings with Cyrillic and Uzbek Latin, large fluid sizes with `clamp()`, a
   clean grid.
3. Cards: glass (with care for performance), a light tilt toward the cursor, a gradient border,
   animated direction icons.
4. Background: grain and soft gradient patches, parallax; no video.
5. Motion: sections appear on scroll (Motion's `whileInView`), the XP bar animates, confetti for a
   new level, optional sounds that are off by default.
6. Nothing that looks like a template: the empty card beside "Your progress" (a lone crystal)
   becomes a live profile preview; no identical rectangles, no small grey text.
7. One style for both themes and three languages; Uzbek text is longer, so check for overflow.

## Tokens

All colours stay in `app/globals.css`, in oklch, day in `:root` and night in `.dark`.

| Token                                  | What it is                                                         |
| -------------------------------------- | ------------------------------------------------------------------ |
| `--web`, `--ai`, `--backend`, `--game` | The base colour: fills, borders, dots                              |
| `--<dir>-from`, `--<dir>-to`           | The direction's gradient (tiles, bands, bars)                      |
| `--<dir>-glow`                         | Its light, with alpha: the hover glow and the border's halo        |
| `--<dir>-ink`                          | Its shade that reads as small text on the page, the card and glass |
| `--game-foreground`                    | Text on an amber fill (white on amber falls under 4.5:1)           |
| `--elevation-rest/raised/float`        | Three depths, as `shadow-rest`, `shadow-raised`, `shadow-float`    |
| `shadow-glow`                          | A hovered card in its direction's light                            |
| `--glass`                              | How much of the card's colour glass keeps: 72 % night, 78 % day    |
| `--blob-strength`                      | How strong the backdrop's patches are: 26 % night, 22 % day        |
| `--backdrop-worst`                     | The worst colour the backdrop can show through glass               |

The night's base colours are the old palette (`#2563eb`, `#7c3aed`, `#10b981`, `#f59e0b`), so the
islands of the carousel keep their colours; `lib/design-tokens.ts` mirrors them as
`directionPalette` for Three.js and the confetti, and a test fails when the mirror drifts.

`tests/app/theme-contrast.test.ts` checks every ink on the background, the card and glass over
the worst backdrop colour, in both themes, at 4.5:1.

## Type

Headings moved from Space Grotesk to **Unbounded**: wide, round, with Latin, the Uzbek ʻ and ʼ, and
Cyrillic in one family. Space Grotesk has no Cyrillic, so Russian headings were set in Inter and
the three languages looked like two sites. With Unbounded the stand-in that next/font adds (a
local font with its metrics) can stay on: Unbounded covers every letter, so nothing falls through.

The cost: the pages preload Unbounded's latin and cyrillic files, 51 KB and 31 KB (82 KB in
all, measured in `.next/static/media`), in place of Space Grotesk's one latin file. They load with `display: "swap"` behind a metric-matched
stand-in, so text shows at once and the page does not move when they arrive.

Fluid sizes are tokens in `@theme`: `text-display` (the hero's title, 34 to 68 px),
`text-title` (a page's title), `text-section`, `text-subhead` (a card's title) and `text-lead`.
`text-subhead` is not called `text-card`: Tailwind would read `text-card` as the card colour.

## Surfaces

`cardVariants` gained two variants. `surface: "glass"` mixes the card's colour with what lies
behind it, and blurs it with `backdrop-filter` only from 48rem up: the blur costs a phone's GPU
on every scroll frame, and on a phone the page is one column over a quiet part of the backdrop.
`direction` draws a gradient border in the direction's colours with a `::before` mask (so the
card keeps its own radius and background), and its glow on hover.

Small parts that sit on a card (number rings, tiles, chips) take `bg-card` with a control's or a
pill's radius. `tests/app/design-system.test.ts` fails when a box with a card's radius, a border
and a background is built without `cardVariants`, or when a shadow is not a token.

## Background

`components/backdrop.tsx`: four radial patches in the directions' colours and a layer of grain (an
SVG `feTurbulence` as a data URI, a few hundred bytes), fixed behind every page. The parallax is a
CSS scroll-driven animation (`animation-timeline: scroll(root)`): no script, no listener, and a
browser without it shows the patches still. axe cannot judge text over gradients, so the scans
paint the backdrop in its worst colour, the same one the contrast test uses.

## Motion

- Tilt: a card with `data-tilt` leans up to 5° toward a fine pointer. One delegated
  `pointermove` listener for the page sets two CSS variables; nothing runs for touch, and nothing
  under `prefers-reduced-motion`.
- Reveal: `components/reveal.tsx` wraps Motion's `m` components in `LazyMotion`, whose features
  load after the page, as the theme toggle's already did. Sections rise into view once. Without
  scripts a CSS rule (`@media (scripting: none)`) shows them at once.
- The XP bar grows from where it was, with a light running along it while it grows.
- A new level: a note that names the level and the rank, confetti in the four colours (a canvas,
  loaded with the first level, gone after 2.8 s, never under reduced motion) and a sound. Only a
  change that one action can make is celebrated; a merge from another device is not.
- Sounds: three short tones synthesised with Web Audio (task, lesson, level), so there are no
  files to download. Off until the learner turns them on with the switch in the profile card; the
  choice is kept in `localStorage`.
- The directions' icons each move one part (a browser's cursor blinks, a network's nodes pulse,
  a server's lights flicker, a gamepad bobs), faster on hover.

## Pages

- Home: the hero's title at display size; "How it works" as three steps on a line of light that
  climbs; the four directions as glass cards with a gradient band, a moving icon and their modules
  as stops; then the profile card beside the progress summary.
- The profile card replaces the empty crystal card. The crystal is now the learner's avatar, in a
  ring that fills toward the next level, with the rank (novice to pro, `lib/progress/rank.ts`), the
  level and XP, progress in each direction, the way on, and the sound switch.
- The progress summary: four figures on gradient tiles, the XP bar, and the last seven days as a
  strip of lit squares.
- Track page: each module opens with its number on a gradient tile; its lessons are glass cards in
  two columns with a number ring in the direction's ink.
- Lesson page: tasks and quiz in glass with gradient tiles; the reward is an amber chip; hints and
  labels are no smaller than `text-sm`.
- Game lobby: glass groups with tiles, the directions' icons in the choices.
- 404 and error pages: a sign in a ring of the four colours.

## Checked by

- `tests/app/theme-contrast.test.ts`: inks, glass and the backdrop in both themes.
- `tests/app/design-system.test.ts`: radii, shadows as tokens, cards through `cardVariants`.
- `tests/e2e/accessibility.spec.ts`, `keyboard.spec.ts`, `responsive.spec.ts`: every page, both
  themes, 375 to 1440 px, with the backdrop at its worst.
- `tests/e2e/home.spec.ts`: Unbounded first in the heading font list, its stand-in, then Inter.

## Known limits

- The confetti and the tilt follow `prefers-reduced-motion`; the scroll-driven drift of the
  backdrop is turned off under it as well.
- 60 frames per second of the scenes and of the tilt cannot be measured in this environment's
  software renderer; Lighthouse in CI is the gate for the pages' performance.
