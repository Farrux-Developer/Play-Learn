# Day and night: design

The user asked for it on 2026-12-06 as the second of seven stages and, as before, said to do what
is best. Everything below that the request does not state is Claude's call, marked **(call)**.

## Intent

Play-Learn has one theme, and it is dark. It gets a second, for the day: a button in the header
switches between them, the choice is remembered, and the page is in the right theme from its first
paint. The request, in short:

1. `next-themes` with `attribute="class"`, `defaultTheme="dark"`, `enableSystem` and
   `suppressHydrationWarning` on `<html>`. Its inline script runs before the page paints, so
   nothing flickers.
2. Every colour a CSS variable in oklch, both themes in one place, and Tailwind's `dark:` variant
   on the class.
3. A sun/moon button in the header that morphs between the two with Framer Motion. Its label is in
   the three languages, and the animation respects `prefers-reduced-motion`.
4. The 3D scenes follow the theme. At night: stars, a neon glow, a dark sky. By day: a warm sunset
   light, soft clouds, a pale sky gradient. Lights, background and fog move by interpolation; a
   scene is never rebuilt.
5. Text at 4.5:1 or better in both themes, checked by axe-core in Playwright.
6. Nothing that is still loading is hidden: the theme is on the page before it paints.

Done means: the six checks of CLAUDE.md pass, every page passes the axe sweep in both themes, and
the Lighthouse gate still passes on every page.

## Goals

- A visitor who chose the day sees day on the first paint of every page, with scripts held back
  too: no frame in the other theme, no hidden content waiting for a script.
- The dark theme looks as it did. Its colours are the same numbers, written in oklch.
- One place for colours. `app/globals.css` holds both themes; code that cannot read CSS (the 3D
  scenes) mirrors the few values it needs, and a test fails when the mirror drifts.
- The scenes change theme without a rebuild: the same canvas, the same meshes, the same materials,
  with their lights, sky, fog and glow eased from one look to the other.
- The illustration under the hero, which a visitor sees first and which stays for people without
  WebGL or with reduced motion, shows the day too, and matches the canvas that replaces it.

## Non-goals

- A third, "system" button state, or a settings page. See "Which theme first".
- A theme per page, or a scheduled switch by the time of day.
- Per-theme course content or images. The lesson preview frame stays white in both themes, as a
  page of the web does.
- Post-processing (bloom) for the neon. A dependency for a glow that sprites and emissive colours
  already give.

## Anti-goals

Each of these would make the work a failure even if every test passed:

- A flash of the wrong theme on load, or a button that is missing until a script has run.
- A scene that is destroyed and made again when the theme changes (a visible stall, a lost WebGL
  context, a restarted game).
- A light theme that is the dark one with the lightness turned up: text that passes by luck on the
  page background and fails on a tinted box, a hover state or the sky.
- Passing the gate by changing it: the Lighthouse thresholds, the axe rules and the list of text
  checked by hand stay as strict as they are.
- The day look bought with the dark look: no change to what the dark pages show.

## Constraints

- Next.js 16.4 with `cacheComponents` and `partialPrefetching`; every page prerendered and served
  whole, no `loading.tsx`. The header and the theme are part of that shell, so nothing in them may
  read the request.
- No dependency without its reason (CLAUDE.md). `next-themes` is the user's choice; what it costs
  is measured below. Framer Motion is already here as `motion`.
- Every text in `messages/`, in the three languages, with Uzbek's ʻ and ʼ and no ICU numbers in
  Uzbek.
- The scenes start late (`useDeferredScene`), and only `components/three/` and Server Components
  import Three.js. Nothing in this stage may start a scene earlier, or add Three.js code to a page
  that has none.
- Text contrast is 4.5:1 for all text in both themes. Non-text parts the palette is used for (focus
  rings, 3:1) hold as well.

## Approaches

### How the page knows the theme

1. **The class on `<html>`, set by next-themes' inline script** (`attribute="class"`). The script
   runs first in `<body>`, reads `localStorage`, falls back to `defaultTheme`, and sets the class
   before the first paint. CSS reads the class. **Chosen:** it is what the request asks for, and the
   only way that needs no script to have run to be right on the second visit.
2. A cookie read on the server. It would make every page dynamic, which `cacheComponents` and the
   prerendering rule out.
3. `prefers-color-scheme` alone. It would ignore a visitor's choice.

### Which theme first

`defaultTheme="dark"` with `enableSystem` is the request's own pair, and it means: no saved choice
means dark; a saved choice, `light`, `dark` or `system`, wins. Nothing in the interface sets
`system`, so `enableSystem` only lets a stored `system` resolve. **(call)** The button is a plain
two-state switch: it sets `light` or `dark` explicitly, and the first visit is dark, the look the
site has always had, which also keeps Lighthouse and the browser tests on the theme they measure.

### Where a component reads the theme

1. `useTheme()` from next-themes. Its `theme` is `undefined` on the server and until the provider
   has mounted, so every use needs a "not yet" branch, and it does not reach a React Three Fiber
   canvas, which is a separate React root.
2. **The class on `<html>` itself, as a tiny external store** (`lib/theme/mode.ts`): `readMode()`
   and a `MutationObserver`-based `subscribeMode()`. `useSyncExternalStore` gives components a
   value that is `undefined` on the server and right on the client without a mismatch, and a scene
   reads `readMode()` inside `useFrame` with no React state at all. **Chosen (call).** next-themes
   stays the one writer; the class is the one source of truth.

### How the sun turns into the moon

1. Two icons that cross-fade. Not a morph, and the request says morph.
2. Framer Motion animating SVG attributes (`r`, `cx`) from `animate` props. The server cannot know
   the theme, so the first paint would be the wrong icon until a script has run, or the markup
   would carry a state it has to guess.
3. **One SVG whose shape is a function of one CSS variable, `--theme-p` (0 the sun, 1 the moon),
   with Framer Motion animating that variable.** **Chosen (call).** `.theme-toggle-icon` sets the
   variable from the class (`0`, and `1` under `.dark`), so the right icon is drawn by CSS on the
   first paint with no script and no `hidden` state. Motion, loaded after the first interaction
   like the scenes, then tweens the variable between the two when the class changes. If Motion has
   not arrived, or the visitor asked for less motion, the icon jumps; it is never wrong.

### Where the button sits

The header has two rows on a phone, and the second, the progress badge and the languages, is
already near the width of a 375 px screen. The button does not fit beside them. **(call)** It goes
at the end of the first row, after the links, and on a desktop at the far right after the
languages. In the document it follows the languages, so Tab reaches it where the eye does on a
desktop, and `order` moves it up on a phone. The links' gaps shrink on a phone so that the first row
still fits in Uzbek, whose "Yoʻnalishlar" is the longest word.

### The label

An icon button needs a name; the request asks for `aria-label` in three languages. **(call)** One
name that does not change, "Night mode" / "Ночной режим" / "Tungi rejim", and `aria-pressed` for
the state (pressed is dark). A name that flipped with the state would read "Switch to day" before
a script has run and then something else; a toggle button keeps its name and says whether it is on
(WAI-ARIA authoring practices).

### How a scene changes its look

1. A `key` on the `Canvas`. It rebuilds the scene. Rejected by the request and the anti-goals.
2. Props that change the lights. Each change re-renders React components and, for materials and
   fog, creates objects.
3. **An `Atmosphere` inside the canvas that owns a progress number, 0 (night) to 1 (day), eased
   towards the theme's target each frame (`MathUtils.damp`), and writes it into the lights, the
   background, the fog and the opacity of stars, clouds and glows by mutation.** **Chosen (call).**
   Nothing is created after mount. Under `frameloop="demand"` it asks for another frame while the
   number is on its way, and when the class changes. Under reduced motion the number jumps.

The look of each end lives in `lib/theme/atmosphere.ts` as data and pure functions, free of
Three.js, so a unit test can hold it. The colours of the sky are the CSS tokens `--sky-top` and
`--sky-horizon`, mirrored in `lib/design-tokens.ts` like the palette.

### What a transparent canvas shows

The hero's canvas is clear over the page, and the page's sky is CSS: the page flips at once with
every other colour, and the islands' lights ease over a short time after it. **(call)** That is the
price of one theme switch that is atomic for the page (`disableTransitionOnChange`, so axe and the
eye never see a half-switched page). The game's canvas is opaque and draws its own sky, so there
the whole sky eases.

## The design

### Colours

`app/globals.css` has two blocks of tokens. `:root` is the day; `.dark` is the night. Every colour
is oklch, with `color-scheme` set for each. The dark values are the old hexes converted to oklch,
so the dark pages are the same to the eye (the mirror test allows one step of 8-bit rounding).
Tailwind's variant becomes `@custom-variant dark (&:where(.dark, .dark *))`, so `dark:` also
matches the root itself.

The five palette colours keep their hues. In the light theme the three that are used as text
(`success`, `warning`, `destructive`) are darker, because `#10b981` on white is 2.5:1; they and
their tints (`bg-success/10`, `hover:bg-destructive/20`) are held to 4.5:1 by the unit test. The 3D
scenes keep the original palette as the colour of their materials: light changes with the theme, a
material's colour does not. `--ring` is a light tint of the primary on dark and a darker shade of
it on light, so the focus outline and `text-ring` links hold 4.5:1 on both. `--glow`, the radial
glow at the top of every dark page, becomes the page's `--backdrop` image: the same glow at night,
and by day a gradient from `--sky-top` through `--sky-horizon` into the page colour.

| Token (day / night)             | Day                                                                           | Night                                                                                       |
| ------------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| background                      | `oklch(0.9842 0.0034 247.86)`                                                 | `oklch(0.1802 0.0325 266.62)`                                                               |
| foreground                      | `oklch(0.2077 0.0398 265.75)`                                                 | `oklch(0.9683 0.0069 247.90)`                                                               |
| card                            | white                                                                         | `oklch(0.2204 0.0416 264.83)`                                                               |
| muted                           | `oklch(0.9378 0.0126 255.51)`                                                 | `oklch(0.2795 0.0368 260.03)`                                                               |
| muted-foreground                | `oklch(0.4455 0.0374 257.28)`                                                 | `oklch(0.7107 0.0351 256.79)`                                                               |
| success / warning / destructive | `oklch(0.50 0.107 162.5)` / `oklch(0.52 0.12 62)` / `oklch(0.493 0.197 16.4)` | `oklch(0.6959 0.1491 162.48)` / `oklch(0.7686 0.1647 70.08)` / `oklch(0.6450 0.2154 16.44)` |
| primary, secondary              | as at night                                                                   | `oklch(0.5461 0.2152 262.88)` / `oklch(0.5413 0.2466 293.01)`                               |
| sky top / horizon               | `oklch(0.88 0.05 245)` / `oklch(0.93 0.055 55)`                               | `oklch(0.1413 0.0257 264.81)` / `oklch(0.28 0.0783 265.58)`                                 |

The unit test parses both blocks and checks every pair that text and the focus outline can meet:
the foregrounds on the background, the card, the muted surface and the sky's darkest end, and the
three status colours on those and on their 10% and 20% tints.

### The provider and the root

`app/[locale]/layout.tsx` renders `<html lang className="… dark" suppressHydrationWarning>` and, as
the first node in `<body>`, `<ThemeProvider attribute="class" defaultTheme="dark" enableSystem
disableTransitionOnChange>`. The `dark` class in the server's markup is what a visitor without
scripts, and a visitor whose theme is dark, gets before the script has run; the script then keeps
or swaps it. `app/global-error.tsx` has no provider above it and stays dark **(call)**: it is
shown only when the layout itself failed, and it carries both blocks of tokens anyway.

### The mode, in the browser

`lib/theme/mode.ts` is the store described above; `hooks/use-theme-mode.ts` is
`useSyncExternalStore(subscribeMode, readMode, () => undefined)`. A component must handle
`undefined` (the server, and hydration) by drawing what CSS draws on its own.

### The button

`components/theme-toggle.tsx`: a `Button` (`ghost`, `icon-touch`, 44 px) holding the icon. Its click
calls `setTheme` from next-themes with the opposite of the mode, so the button never writes the
class itself. The icon is the SVG described above: a disc that grows from the sun's size to the
moon's, a mask whose cut-out circle slides in to make the crescent, and eight rays that turn,
shrink and fade out; all of it `calc()` over `--theme-p`. Motion (`LazyMotion` with the features
loaded after the first interaction or four seconds after load, like the scenes, from the chunk the
hero's button already uses) animates `--theme-p` on the wrapper with `duration` about 0.45 s and an
ease-in-out curve, and with `duration: 0` when `useReducedMotion()` is true. The labels are the
`Theme` messages, which the layout hands to the browser (`layoutNamespaces`).

### The scenes

`lib/theme/atmosphere.ts` (pure, no Three.js): the two looks, each with the sky's two colours, the
fog's range, the ambient and sun colour and strength relative to a scene's own base, the sun's
direction, and how much of the stars, the clouds and the glow shows; `lookAt(day)` blends them;
`easeDay(current, target, seconds, snap)` is the damped step. At night the multipliers are 1 and the
colours white, so a night scene is what it was.

`components/three/atmosphere.tsx` is the part inside a canvas. One component per need, all reading
the same progress from a ref that `useAtmosphere()` owns:

- **Lights.** Ambient and directional lights are given by ref and written each frame while the
  progress moves: colour, intensity and, for the hero and the game, the sun's position (sunset is a
  low, warm light from the side).
- **The sky of the game**: a camera-fixed backdrop plane with a two-colour shader, drawn first,
  without depth; fog colour and range eased on `scene.fog`. The hero's and the crystal's canvases
  are transparent and have neither.
- **Stars**: one `Points` object, opacity eased to `stars`; **clouds**: a few soft sprites made
  from the glow texture, opacity eased to `clouds`; **neon**: the islands' glow sprites, the paths'
  glow lines and the game's emissive materials take `glow` as a multiplier of their own base.

The hero's SVG is drawn for both themes at build time, from the same data: each face has its night
fill as the attribute it has had, and its day fill as a custom property that a rule in
`globals.css` uses outside `.dark`; the glow's gradients, a handful of stars and the clouds are
drawn from `lib/hero/sky.ts` through the resting camera, so the picture and the canvas agree. The
shading function takes a look and lights by colour.

### Tests

- Unit: the oklch conversion and contrast helper (`tests/helpers/color.ts`); the tokens' contrast
  in both themes; the mirror of the palette, the neutrals and the sky against the `.dark` and
  `:root` blocks; the atmosphere's looks, blend and easing; the illustration's day and night
  shading; the provider's props in the layout; the three `Theme` messages.
- Playwright: the switch (class, `aria-pressed`, `localStorage`, reload); no flash, with every
  external script held back; the label in each language; the keyboard; reduced motion against the
  icon's variable; axe on every page in the day (one language) and on one page of each kind in
  every language; focus rings in the day; the hero and the game with the same canvas element after
  a switch and a progress that passes through the values between; the header's height at each width
  in each language.

## What the numbers cost

`next-themes` (0.4): the inline script is about 0.7 kB of HTML on every page, and the provider and
`useTheme` are about 1 kB gzipped of client code in the shared chunk. What it replaces is the same
thing written by hand: a script that must run before paint, a store, and the system-preference
listener, all of which it already does and tests. The toggle's Motion code is `LazyMotion`, `m` and
`useReducedMotion` (a few hundred bytes more than the hero button already pays) in the shared
chunk; the features come in the hero button's chunk after the first interaction. The hero SVG grows
by a custom property per face, about 12 kB raw of the page and as much again in the stream. The
Lighthouse gate measures all of it; if a page falls short, the page is fixed.

## What is left to the builder

- The exact path of the sun/moon and the easing curve; the exact day look of the lights (the
  numbers must keep the day's islands readable, and the unit test of the shading keeps both ends
  consistent with the canvas).
- The placement of stars and clouds, within the camera's view and behind the islands.
- Whether the light theme's sky wash needs more or less at the top of non-home pages once it has
  been seen; the gate and a screenshot are the judge, not this document.
