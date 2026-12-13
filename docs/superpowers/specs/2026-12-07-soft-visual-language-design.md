# A soft visual language

## Why

The project will be judged by teachers and senior engineers. The main complaint is that the
site looks boring: flat dark blocks with thin borders and identical rectangles. The site has to
look soft, gentle, smooth and premium. It also has to stay as fast, accessible and readable as it
is now, in Uzbek, Russian and English.

## Goals

- First impressions first: the home page and the catalog, then the track pages, the lessons, the
  game screens, and the 404 page and empty states.
- Pastel gradients and soft glows in place of flat dark blocks. Each direction has a colour: Web
  blue, AI violet, Backend emerald, Game Dev amber. The day theme is warm and light, the night a
  deep indigo. The tokens are oklch.
- Depth: layered shadows, glass panels on small surfaces, gradient borders, and a grain of noise
  on the background.
- Shape: large radii, organic blobs and wavy section dividers.
- Type: an expressive display font with fluid sizes, and gradient accents on a few key words.
- Layout: a bento grid in place of identical rectangles, asymmetry and air.
- Many small details: animated icons, hover underlines, magnetic buttons, tilting cards, floating
  particles, an animated XP counter, confetti on a win, skeletons instead of spinners, a custom
  cursor on a desktop, tooltips, page transitions, a designed 404 page and empty states.
- Optional soft interface sounds, off by default.

## Non-goals

- The 3D scenes, the game's rules and the course material do not change. Only the frames around
  them, and their colours where they read tokens, do.
- No new page or route.

## Anti-goals: what would make this a failure even if it looks good

- A page under Lighthouse mobile 90 in any category threshold, or lower than it is now.
- Layout shift: an animation that moves text, or an element that starts hidden and appears late.
- An animation that ignores `prefers-reduced-motion`, or that animates anything other than
  `transform` and `opacity`.
- Text under 4.5:1 contrast, on glass or anywhere else, in either theme.
- Uzbek words spilling out of their boxes: Uzbek runs about 20% longer than English.
- Content that needs JavaScript to be seen: the lessons stay readable without scripts.

## Constraints from the project

- `tests/app/design-system.test.ts` encodes the old language (four radii, borders and no
  shadows). It is rewritten for the new one, not bypassed: a radius scale, a shadow scale, and
  tokens only, with no ad-hoc colour, radius or shadow values in class names.
- Colours live in `app/globals.css` only. `lib/design-tokens.ts` mirrors the hex values that the
  3D scenes need. `tests/app/theme-contrast.test.ts` holds every text pair to 4.5:1, and now the
  glass surfaces as well.
- The registries of Magic UI and Aceternity cannot be reached from the build environment. Their
  components are written here by hand, small, in their spirit.
- Every dependency is justified (CLAUDE.md, "Unexplained dependencies").

## Approaches

**Animation engine.** Three ways were weighed:

1. _Motion and CSS_ (chosen). Motion is already a dependency and is lazy-loaded with
   `LazyMotion`. Scroll reveals use CSS scroll-driven animations (`animation-timeline: view()`)
   inside `@supports` and `prefers-reduced-motion: no-preference`, so a browser without them shows
   the content at once. This costs no new JavaScript.
2. _GSAP with ScrollTrigger everywhere._ That is about 45 KB gzipped on every page that scrolls,
   for effects that CSS already does. It is held back and added, lazily, only if something truly
   cannot be done without it. So far nothing needs it.
3. _Motion for everything, scroll included._ `useScroll` and `whileInView` would ship Motion's
   scroll observers on every page and run reveals on the main thread.

**Smooth scrolling.** Lenis (about 5 KB gzipped) runs only on the reading pages, the home page and
the catalog. It loads by the same deferred rule as the 3D scenes (`whenSceneMayStart`), never
under `prefers-reduced-motion`, and never on pages with the carousel, a code editor or a game
canvas. Those pages do not mount it.

**Components from Magic UI and Aceternity.** Written by hand: border beam, aurora, marquee, text
reveal and bento grid. Each is a small file in `components/fx/`, CSS-first, with no JavaScript
where CSS will do.

**Page transitions.** React's `<ViewTransition>`, which Next.js 16 drives on every navigation
with no configuration (`node_modules/next/dist/docs/01-app/02-guides/view-transitions.md`). It
cross-fades the page's content and leaves the header in place. A browser without the View
Transitions API navigates as before, and a reduced-motion rule turns the animation off.

## The decided parts

### Tokens (`app/globals.css`)

- **Day:** a warm light. The background is a cream (`oklch(0.985 0.01 85)`), cards are near-white
  with a warm tint, the text is a deep indigo ink.
- **Night:** a deep indigo. The background is `oklch(0.16 0.045 278)` and cards are a lighter
  indigo.
- **Directions:** `--dir-web`, `--dir-ai`, `--dir-backend`, `--dir-game`. They are the islands'
  colours, and each has a pastel tint (`--dir-*-soft`) made with `color-mix`.
- **Glass:** `--glass` (a translucent card) and `--glass-solid`, the solid colour a browser
  without `backdrop-filter` gets. The `glass` utility goes only on surfaces with no canvas behind
  them. The game's HUD stays opaque.
- **Shadows:** three steps, as `@theme` tokens: `shadow-soft`, `shadow-lifted` and `shadow-glow`.
  Each is layered (two or three shadows with growing blur and falling opacity), tinted indigo
  rather than black.
- **Radii:** `--radius` grows to 0.875rem. The scale is `rounded` (inline code), `rounded-lg`
  (chips, small insets), `rounded-2xl` (controls, insets, editors), `rounded-3xl` (cards and
  panels) and `rounded-full` (pills, buttons, avatars).
- **Grain:** a small SVG noise (`feTurbulence`) as a fixed, inert layer over the background at 4%
  opacity at night and 3% by day. It is painted once and never animated.

### Type

- **Unbounded** for headings, checked in the font files that next/font serves: its `latin`
  subset has ʻ (U+02BB), ʼ (U+02BC) and the curly quotes, and its `cyrillic` subset has Russian.
  So, unlike Space Grotesk, Russian headings no longer fall back to Inter. Unbounded replaces Space
  Grotesk: the latin file is 21 KB and the Cyrillic one 13 KB, about the cost of what it
  replaces.
- Inter stays for body text.
- Unbounded is wide, so headings take fluid sizes with `clamp()` (`text-display`, `text-title`,
  `text-heading`), set as tokens in `@theme`. Headings get `text-wrap: balance` and
  `overflow-wrap: anywhere`, so that a long Uzbek word breaks rather than overflows.
- Gradient accents: a message marks its key words with `<accent>` (next-intl rich text), and the
  `GradientText` component paints them with `background-clip: text`. The colour behind the text is
  the gradient's darkest stop, which the contrast test measures.

### Motion rules

- Only `transform` and `opacity` animate. A hover underline is a `::after` scaled on the x-axis.
- Everything sits behind `prefers-reduced-motion: no-preference`, either in CSS or through
  `MotionConfig reducedMotion="user"`.
- Nothing above the fold starts hidden. Scroll reveals use `animation-range: entry`, so an element
  that is already on screen at load is shown whole.
- Pointer effects (magnetic, tilt, custom cursor) run only under `(hover: hover) and
(pointer: fine)`.

### Small details

> Superseded on 2026-12-11: the XP counter and the sounds were removed (`2026-12-11-no-points-design.md`).

| Detail             | How                                                                            |
| ------------------ | ------------------------------------------------------------------------------ |
| Animated icons     | CSS keyframes on lucide icons when their parent is hovered or focused          |
| Hover underline    | `link-underline` utility: `::after` with `scale-x` from 0 to 1                 |
| Magnetic buttons   | `Magnetic` (Motion springs, pointer: fine only)                                |
| Tilt cards         | `TiltCard` (Motion, perspective, ±6°)                                          |
| Floating particles | `Particles`: a few CSS-animated dots in the hero and bento                     |
| XP counter         | `AnimatedNumber` (Motion `animate` on a text node) in the badge and summary    |
| Confetti           | `confetti.ts`, a canvas burst of about 80 pieces, imported lazily on a win     |
| Skeletons          | `Skeleton` with a shimmer (transform on a pseudo-element)                      |
| Custom cursor      | `CursorFollower`: a soft ring that trails the pointer; the system cursor stays |
| Tooltips           | `Tooltip` from Base UI (already a dependency), written in the shadcn style     |
| Page transitions   | `<ViewTransition>` around the page in the layout                               |
| 404, empty states  | `EmptyState`: a blob illustration in SVG, title, text and a way out            |
| Sounds             | `lib/sound.ts`: soft tones made with Web Audio, no files; a header toggle, off |

### Layout of the home page

The hero is unchanged in what it does (the islands, the SVG picture, then the 3D scene) and gains
an aurora behind it, a gradient accent in the lead, a magnetic call to action with a border beam,
and floating particles. Under it, a wavy divider, then a bento grid:

```
┌───────────────────────────┬─────────────┐
│ Progress (crystal + XP)   │ Play: worlds│
│                           ├─────────────┤
│                           │ Game islands│
├──────────┬────────────────┴─────────────┤
│ Web      │ AI           │ Backend │ Game│   the four tracks, Web wider
├──────────┴──────────────┴─────────┴─────┤
│ marquee of topics (HTML · CSS · SQL ...) │
└──────────────────────────────────────────┘
```

On a phone the cells stack in reading order.

## Measurement

- **Lighthouse:** before and after, on a production build with CI's placeholder Supabase
  variables, Lighthouse 12.6 (the version CI's 0.15 runs), three runs, median. Twelve pages: home
  in three languages, the catalog, a track, a lesson, the hub, a map, a level, the lobby, the game
  and the 404 page. The gate on CI still measures every page.
- **Screenshots** after each section: 375, 768 and 1440 px, night and day, uz, ru and en, with a
  check that no element is wider than its parent (Uzbek overflow).

## Files

New:

- `components/fx/aurora.tsx`: the aurora background (CSS gradients, transform-animated)
- `components/fx/border-beam.tsx`: a light that runs along a border
- `components/fx/marquee.tsx`: an infinite strip, with its copy hidden from screen readers
- `components/fx/gradient-text.tsx`: the accent on key words
- `components/fx/text-reveal.tsx`: words that rise into place
- `components/fx/bento.tsx`: `BentoGrid` and `BentoCell`
- `components/fx/wave-divider.tsx`: the wavy divider between sections
- `components/fx/particles.tsx`: floating dots
- `components/fx/magnetic.tsx`, `components/fx/tilt-card.tsx`: pointer effects
- `components/fx/animated-number.tsx`: the XP counter
- `components/fx/cursor-follower.tsx`: the custom cursor, mounted lazily on a desktop
- `components/fx/smooth-scroll.tsx`: Lenis, lazy, on the home page and the catalog
- `components/fx/page-transition.tsx`: `<ViewTransition>` around the page
- `components/fx/empty-state.tsx`: 404 page and empty states
- `components/ui/tooltip.tsx`: the tooltip
- `components/sound-toggle.tsx`, `lib/sound.ts`, `store/sound-store.ts`: sounds, off by default
- `lib/confetti.ts`: the confetti burst
- `tests/app/motion.test.ts`: keyframes animate only transform and opacity, under reduced motion
- `tests/e2e/visual.spec.ts`: overflow at three widths in three languages, and glass contrast
- `scripts/screenshots/capture.mjs`: the screenshot sheets

Changed:

- `app/globals.css`: tokens, shadows, radii, glass, grain, type scale, keyframes, utilities
- `app/fonts.ts`: Unbounded in place of Space Grotesk
- `lib/design-tokens.ts`: the mirrors of the new values
- `components/card.ts`: the new surface (radius, shadow, gradient border, glass variant)
- `components/ui/button.tsx`, `components/ui/skeleton.tsx`: shape, shadow, shimmer
- `components/page.tsx`: fluid titles, the reveal on sections
- `components/site-header.tsx`: glass bar, hover underlines, sound toggle, tooltips
- `components/hero/*`: aurora, accent, particles, magnetic call to action with a border beam
- `app/[locale]/page.tsx`: the bento grid, the divider and the marquee
- `app/[locale]/tracks/page.tsx`, `components/tracks/*`: the catalog as a bento of direction
  cards with tilt and colour
- `app/[locale]/tracks/[slug]/page.tsx`: the track page's header and module list
- `components/lesson/*`, `mdx-components.tsx`: callouts, code, task cards and quiz in the new
  surfaces, confetti when a lesson is completed
- `components/progress/*`: the animated counter, skeletons
- `components/game/*`, `components/games/*`, `components/world/*`: panels and buttons in the new
  surfaces (the HUD stays opaque), confetti on a win
- `app/[locale]/not-found.tsx`, `app/[locale]/error.tsx`, `components/problem-page.tsx`: the
  designed problem pages
- `messages/{uz,ru,en}.json`: accents, the sound toggle, the empty states
- `tests/app/design-system.test.ts`, `tests/app/theme-contrast.test.ts`, `tests/e2e/helpers/axe.ts`,
  `tests/e2e/home.spec.ts`: the new rules
- `CLAUDE.md`, `README.md`: the new language
- `package.json`: `lenis`

## Left to the builder

- The exact oklch values, provided the contrast test passes.
- Which words each message accents (one or two per message, never a whole sentence).
- The tones and volume of the sounds.
