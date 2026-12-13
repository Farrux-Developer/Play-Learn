# Koshin: the redesign

On 2026-12-11 the owner asked for a redesign of the whole site. Three art directions were written
and three judges scored them, each through a different lens: distinctiveness against the other
teams, engineering cost, and a first-time learner on a mid-range Android phone. The totals were
Koshin (proposal 1) 23.7, Atlas of Four (proposal 3) 20.1, and Plywood & Clay (proposal 2) 19.5.
This document is the final direction. It is Koshin, with the judges' best ideas from the other two
grafted in, and with a fix for every risk the judges raised. The three new games' briefs are
copied in the appendices and edited to match.

It replaces `2026-12-07-soft-visual-language-design.md` as the site's visual language, and the
look (not the pipeline) of `2026-12-01-hero-islands-design.md`. Those documents stay as history.

## 1. Intent

### The owner's request, in brief

- **The hero** shows four floating islands, one per direction (Web, AI engineering, Backend,
  Game Development). They turn on their own, in rich, detailed 3D, with the direction names
  beneath them. The hero keeps one button, "Oʻqishni boshlash" (Start learning), and nothing
  else. Pressing it leads to the choice of four games.
- **No points.** XP, stars, streaks and every sound leave the whole site.
- **No slop.** "Flying neon" and generic AI-made decoration go. Only distinctive, designed
  styles.
- **Redesign everything.** The site competes for "site of the year" against about 40 other people
  building the same project. It is judged on its games and, above all, on its design, so it must
  look unique and memorable.
- **Four games**, each different, playable in 3D with real control, fun, and teaching by playing:
  Web is Coder City (already built in this branch), AI is Neuro-Forest, Backend is
  Warehouse-Server, and Game Dev is World Workshop, where the learner really builds a game the way
  a developer does. The owner's own specs are `C:/Users/Zen/Downloads/Play-Learn-4-game-prompts.md`.

### The competition, and what decides it

About 40 teams build the same brief: a gamified, Uzbek-first site that teaches IT. Most will reach
for the same kit: a dark indigo page, purple-to-blue gradients, glass, aurora blobs, particles,
bento grids, a geometric display font, and bouncing XP counters. The current branch is that kit
too (`components/fx/`). A juror who has seen 40 of them remembers the one that is about
something.

So three things decide it:

1. **An identity a juror can say in one sentence.** Ours: "the site is glazed tilework, and the
   four directions are four Uzbek landmarks turning on an astrolabe".
2. **Games that are fun and look like one world**, from the hero through the lobby into the game.
3. **Craft that holds up under inspection**: Lighthouse mobile 90, 4.5:1 text in both themes, the
   three languages with ʻ (U+02BB), ʼ (U+02BC) and Cyrillic, no layout shift, and motion that
   respects `prefers-reduced-motion`.

### Hard constraints (from `CLAUDE.md`, unchanged)

Next.js 16 and React 19; `three` 0.187 with `@react-three/fiber` 9; Tailwind 4 with tokens only in
`app/globals.css`; three languages, Uzbek the default; Lighthouse mobile Performance 90 and
Accessibility 95 on every page; 4.5:1 text contrast in night and day; CSS animates only
`transform` and `opacity`, inside `prefers-reduced-motion: no-preference`; every new dependency is
justified with its bundle cost.

## 2. The art direction: Koshin

### Name and idea

**Koshin** (Uzbek _koshin_, glazed tile). The site is a set of glazed tiles laid on a strict
geometric grid. Lapis, turquoise, terracotta, saffron and gilt are set with modernist restraint.
The ornament is the grid itself, so it is never applied over the layout as decoration.

### Why it stands apart

- **It comes from a place, not from a kit.** The site is Uzbek-first. Its story starts with
  al-Khwarizmi of Khorezm, whose name is the root of the word "algorithm", and with Ulugh Beg's
  observatory in Samarkand. Its colours are Samarkand turquoise, Bukhara brick, lapis and suzani
  saffron. No UI kit has them, and a local learner recognises them.
- **It is restrained.** The specificity lives in proportion, colour and geometry. There are no
  souvenir clichés: no arches pasted on cards, no carpet backgrounds, no ornament for its own sake.
  The khatam mark (two squares at 45°) is used in exactly three places (see "The khatam mark").
- **It is cheaper to run than what it replaces.** No glass, no backdrop blur, no grain layer, no
  aurora, no particles, no smooth-scroll library, no confetti, and no bloom on the home page or in
  the lobby.

What the judges changed from the first draft:

| Risk raised                                                            | Fix in this document                                                                                                                                                               |
| ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The CTA (firuza) was the Web island's colour, so the button read "Web" | `primary` is now a neutral glazed tile: bone by night, lapis ink by day. No direction owns it.                                                                                     |
| Backend terracotta sat next to destructive red                         | Destructive moves to a lighter pomegranate by night (L 0.74, hue 15) and every status carries a shape and a word.                                                                  |
| Game Dev saffron was the warning colour                                | Game Dev becomes marigold (hue 72), warning becomes citron saffron (hue 95), and warnings always carry ▲.                                                                          |
| Night background too close to generic indigo                           | Chroma lowered from 0.040 to 0.025: lapis ink, not indigo.                                                                                                                         |
| Khatam everywhere risks kitsch on a phone                              | Capped to the logo, the section rule and the win moment.                                                                                                                           |
| `corner-shape: bevel` is Chromium-only                                 | Guarded by `@supports`; outside it a plain 6 px radius, accepted on purpose. The tile identity is carried by the tile bands, the girih mask and the thread, which work everywhere. |
| The al-Khwarizmi line broke "only the button"                          | It moves to the `/game` page's lead.                                                                                                                                               |
| The AI hero island (an observatory) did not lead into Neuro-Forest     | The AI island is now an observatory courtyard whose gilt armillary rings grow into a tree of nodes; the same tree is Neuro-Forest's boss, the Oracle Tree.                         |
| Coder City is built as "evening neon" with bloom                       | Its repaint into lantern light is an explicit step that the owner approves (step C1).                                                                                              |
| Geologica's ʻ and ʼ were unverified                                    | Step 0 checks the served files with fontTools before any switch; Unbounded 500 is the fallback.                                                                                    |

### Palette

Tokens are oklch, in `app/globals.css` only. `:root` is the day ("ganch", white plaster), `.dark`
the night ("lapis"). The night stays the default. `lib/design-tokens.ts` mirrors the values the 3D
scenes need, as hex, and `tests/lib/design-tokens.test.ts` keeps the mirror in step.

Colour has a strict job list:

- **The four directions** own the chromatic colour: their islands, their tile bands, their
  swatches.
- **Gilt** is the site's one accent: hairline keylines, the focus ring, the active state, the
  khatam mark. Never a fill behind text.
- **Status colours** (success, warning, destructive) mean status and nothing else, and always come
  with a shape and a word.
- Everything else is neutral: bone, ink, plaster, lapis ink.

The contrast figures below are estimates (luminance ≈ L³, conservative for these low-chroma
neutrals). `tests/app/theme-contrast.test.ts` computes exact sRGB and decides.

| Token                       | Night (`.dark`, lapis) | Day (`:root`, ganch)       | Text contrast (est.), night / day          |
| --------------------------- | ---------------------- | -------------------------- | ------------------------------------------ |
| `background`                | `0.18 0.025 262`       | `0.970 0.012 85`           | –                                          |
| `foreground`                | `0.95 0.015 85` bone   | `0.24 0.035 262` ink       | 16:1 / 15:1                                |
| `card`                      | `0.215 0.028 262`      | `0.995 0.004 85`           | fg on card 15:1 / 16:1                     |
| `popover`                   | = card                 | = card                     | –                                          |
| `muted`                     | `0.26 0.030 262`       | `0.930 0.016 82`           | –                                          |
| `muted-foreground`          | `0.80 0.025 85`        | `0.46 0.030 262`           | on bg 10:1 / 6.5:1; on muted 8.3:1 / 5.8:1 |
| `accent` (hover surface)    | `0.28 0.032 262`       | `0.945 0.014 82`           | fg on it ≥ 12:1                            |
| `primary` (glazed tile)     | `0.93 0.020 85` bone   | `0.26 0.040 262` lapis ink | –                                          |
| `primary-foreground`        | `0.20 0.030 262`       | `0.98 0.008 85`            | 14.7:1 / 14.7:1                            |
| `primary-base` (new)        | `0.70 0.025 85`        | `0.14 0.030 262`           | the key's static base; no text             |
| `secondary`                 | `0.28 0.030 262`       | `0.930 0.016 82`           | a neutral second button; fg on it ≥ 12:1   |
| `gilt` (new)                | `0.82 0.090 85`        | `0.50 0.100 75`            | 10.8:1 / 5.5:1                             |
| `ring`                      | = gilt                 | = gilt                     | ≥ 3:1 against bg and card in both          |
| `success` (pistachio)       | `0.78 0.130 150`       | `0.47 0.110 150`           | 9.4:1 / 6.2:1                              |
| `warning` (citron)          | `0.86 0.130 95`        | `0.50 0.120 55`            | 12:1 / 5.5:1                               |
| `destructive` (pomegranate) | `0.74 0.160 15`        | `0.48 0.180 22` ¹          | 8.2:1 / 6.6:1                              |
| `border`                    | `0.95 0.015 85 / 12%`  | `0.24 0.035 262 / 14%`     | –                                          |
| `input`                     | `0.95 0.015 85 / 18%`  | `0.24 0.035 262 / 22%`     | –                                          |

¹ Day `destructive` was `0.50 0.180 22` in the approved draft. Step 2 lowered it to `0.48`, because
the exact contrast test (`tests/app/theme-contrast.test.ts`) failed at 0.50: the destructive
button's 20% hover tint read 4.35:1. At 0.48 it reads 4.66:1 over the background and 4.97:1 over the
card. The night's destructive button also leaves out the 30% hover tint it had (4.1:1 on a card):
it is 10% at rest and 20% under the pointer in both themes.

The islands' colours are the same in both themes (top / side / rock), as today, and the `dir-*`
utilities read them:

| Direction | Landmark                          | Top             | Side            | Rock            | Detail colour         |
| --------- | --------------------------------- | --------------- | --------------- | --------------- | --------------------- |
| Web       | Firuza dome, a turquoise city     | `0.72 0.11 200` | `0.50 0.09 212` | `0.34 0.05 228` | saffron windows       |
| AI        | Ulugʻbek observatory grove        | `0.56 0.16 266` | `0.40 0.14 267` | `0.27 0.07 268` | gilt rings and nodes  |
| Backend   | Karvonsaroy, a brick caravanserai | `0.62 0.13 42`  | `0.46 0.11 38`  | `0.32 0.06 36`  | turquoise dome tiles  |
| Game Dev  | Usta ustaxonasi, a workshop       | `0.80 0.14 72`  | `0.58 0.13 55`  | `0.40 0.08 48`  | madder `0.52 0.16 25` |

The hues sit at 200, 266, 42 and 72, separated from each other by hue and from the status colours
by hue and lightness. As text, a direction is only ever used as its `--dir-ink` step, checked to
4.5:1 in both themes: night `0.80 0.10 200`, `0.78 0.10 266`, `0.78 0.10 42`, `0.84 0.12 75`; day
`0.45 0.09 210`, `0.45 0.15 266`, `0.47 0.12 40`, `0.48 0.11 60`.

The block for `app/globals.css` (abridged to the tokens that change; `card-foreground`,
`popover-foreground`, `secondary-foreground` and `accent-foreground` take `foreground`):

```css
:root {
  --background: oklch(0.97 0.012 85);
  --foreground: oklch(0.24 0.035 262);
  --card: oklch(0.995 0.004 85);
  --muted: oklch(0.93 0.016 82);
  --muted-foreground: oklch(0.46 0.03 262);
  --accent: oklch(0.945 0.014 82);
  --primary: oklch(0.26 0.04 262);
  --primary-foreground: oklch(0.98 0.008 85);
  --primary-base: oklch(0.14 0.03 262);
  --secondary: oklch(0.93 0.016 82);
  --gilt: oklch(0.5 0.1 75);
  --ring: var(--gilt);
  --success: oklch(0.47 0.11 150);
  --warning: oklch(0.5 0.12 55);
  --destructive: oklch(0.48 0.18 22); /* 0.50 failed the exact test; see the palette's note */
  --border: oklch(0.24 0.035 262 / 14%);
  --input: oklch(0.24 0.035 262 / 22%);
  --glaze-light: oklch(1 0 0 / 60%);
  --glaze-dark: oklch(0.24 0.035 262 / 16%);
  --girih-opacity: 0.04;
  /* the islands: the same in both themes */
  --island-web: oklch(0.72 0.11 200);
  --island-web-side: oklch(0.5 0.09 212);
  --island-web-rock: oklch(0.34 0.05 228);
  /* …ai, backend, game-dev as in the table */
}

.dark {
  --background: oklch(0.18 0.025 262);
  --foreground: oklch(0.95 0.015 85);
  --card: oklch(0.215 0.028 262);
  --muted: oklch(0.26 0.03 262);
  --muted-foreground: oklch(0.8 0.025 85);
  --accent: oklch(0.28 0.032 262);
  --primary: oklch(0.93 0.02 85);
  --primary-foreground: oklch(0.2 0.03 262);
  --primary-base: oklch(0.7 0.025 85);
  --secondary: oklch(0.28 0.03 262);
  --gilt: oklch(0.82 0.09 85);
  --success: oklch(0.78 0.13 150);
  --warning: oklch(0.86 0.13 95);
  --destructive: oklch(0.74 0.16 15);
  --border: oklch(0.95 0.015 85 / 12%);
  --input: oklch(0.95 0.015 85 / 18%);
  --glaze-light: oklch(0.95 0.015 85 / 6%);
  --glaze-dark: oklch(0.08 0.02 262 / 40%);
  --girih-opacity: 0.035;
}
```

Tokens that leave `app/globals.css`: `--glass*`, `--accent-from/via/to`, `--glow`, `--grain-opacity`,
`--backdrop` and `--backdrop-worst`, `--tint`, `--aurora-strength/base`, `--wash-glow`,
`--sky-top/horizon` (the hero's sky; the worlds' scenes keep their own sky in
`lib/theme/atmosphere.ts`), `--shadow-near/far` (replaced by the glaze pair).

### Typography

- **Headings: Geologica**, through `next/font/google`, subsets `latin` and `cyrillic`, the weight
  axis only (500 to 700, used at 600). Its chiselled terminals read like carved ganch. The
  sharpness axis (`SHRP`) is not loaded: `next/font` loads only `wght` unless `axes` names more,
  and each extra axis grows every file. Budget: 45 KB per subset file; if the measured file is over
  it, load two static weights (500, 600) instead of the range.
  - **Gate (step 0).** Before the switch, open the woff2 files that Google serves for the `latin`
    and `cyrillic` subsets with fontTools and check the cmap for U+02BB, U+02BC, U+2018, U+2019,
    U+201C, U+201D and U+0400 to U+045F, as the soft-language spec did for Unbounded. Google's
    `unicode-range` lists U+02BB to U+02BC, but that range does not prove the glyphs exist.
  - **Fallback.** If either check fails, keep Unbounded (already verified) at weight 500, with
    -0.01em tracking. The rest of this document holds either way.
- **Body: Inter**, unchanged (`latin`, `cyrillic`). Its glyphs are proven by
  `tests/e2e/home.spec.ts`. Counts, indices and clocks use Inter's tabular figures
  (`font-variant-numeric: tabular-nums`): "03 / 16", "00:47". No mono face is added for them.
- **Code: the system `ui-monospace` stack**, as today. It covers Cyrillic comments, which a
  latin-only web mono would not.
- **Labels**: Inter 12 px, uppercase, 0.12em tracking, for indices ("01 — Veb") and small captions.
  Uzbek runs about 20% longer: labels may wrap to two lines, and are checked at 360 px in all
  three languages.
- **Scale**: major third on a 16 px base, body line height 1.6.
  - `text-display`: `clamp(2.5rem, 1.4rem + 4.6vw, 5.5rem)`, weight 600, tracking -0.025em, line
    height 1.0 (the 404 and the game-won screens).
  - `text-title`: `clamp(1.9rem, 1.4rem + 2vw, 3rem)`, line height 1.05 (a page's `h1`).
  - `text-heading`: `clamp(1.25rem, 1.1rem + 0.6vw, 1.6rem)`, line height 1.2.
  - Headings use `text-wrap: balance` and `overflow-wrap: anywhere`.
- **No Latin Extended letters** outside ʻ and ʼ: "al-Khwarizmi", not "al-Khwārizmī"
  (`tests/content/fonts.test.ts` extends to messages).

### Grid and layout

- 12 columns inside `max-w-page` (72rem), 24 px gutters, an 8 px baseline. `max-w-reading`
  (48rem) stays. No third width.
- The grid follows khatam geometry: every drawn angle is 45° or 90°.
- **Section rule**: a 1 px hairline in `border` with an 8 px khatam at its start, then a folio
  label ("01 — Yoʻnalishlar"), then the section's heading. It replaces the wave dividers.
- Asymmetry comes from column spans (5/7, 4/8), never from bento mosaics.
- **The girih pattern** (one SVG `<pattern>`, a 45° interlace at `--girih-opacity`) appears only
  where it is structural: behind the hero stage, and cut as a mask into the tile bands.

### Radii

| Token          | Value                                                       | Used for                             |
| -------------- | ----------------------------------------------------------- | ------------------------------------ |
| `rounded-xs`   | 2 px                                                        | inline code                          |
| `rounded-sm`   | 6 px                                                        | chips, fields, swatches              |
| `rounded-tile` | 12 px with `corner-shape: bevel` where supported, else 6 px | cards, panels, editors, buttons, HUD |
| `rounded-none` | 0                                                           | rules, bands                         |

`rounded-tile` is one `@utility` in `app/globals.css`:

```css
@utility rounded-tile {
  border-radius: 6px;
  @supports (corner-shape: bevel) {
    border-radius: 12px;
    corner-shape: bevel;
  }
}
```

Borders and focus rings follow `corner-shape`, which `clip-path` would not allow, so no clip-path
chamfer is used. Safari and Firefox users see a 6 px radius: a quieter tile, on purpose. Pills
(`rounded-full`) leave, except the theme button's round hit area. `rounded-lg`, `-2xl`, `-3xl`
leave the scale; `tests/app/design-system.test.ts` enforces the new one.

### Shadows

Two, and nothing else:

- `shadow-glaze` (a resting surface): `inset 0 1px 0 var(--glaze-light), 0 1px 0 var(--glaze-dark)`.
  A glazed tile catches light on its top edge and sits on a hairline of shade.
- `shadow-lifted` (a popover, a menu, the annotation callout): one soft drop in the ink's hue.

`shadow-soft` and `shadow-glow` leave.

### Components

- **Header** (`components/site-header.tsx`): an opaque, solid 64 px bar in `background` with a
  bottom hairline. No glass, no pill, no float.
  - A 3 px **thread** of the four island colours in equal hard-stopped bands runs across the very
    top of the page. It is the site's signature line and needs no script.
  - Left: the khatam mark and the wordmark "Play-Learn" in Geologica 600.
  - Links: "Oʻyinlar" (`/game`) and "Qoʻllanma" (`/tracks`), each with a 1 px gilt underline drawn
    by `scaleX` on hover and focus. `/play` (the worlds) is reached from `/tracks` and from each
    lesson's level link.
  - Right: the language control as a segmented row "UZ · RU · EN" (the current one in gilt with
    an underline, not only colour), and the theme button. Below 640 px three 44 px keys do not fit
    the one row, so the language is one 44 px key with the current code, a `<details>` that opens
    the three (step 3's review). The wordmark shows from 640 px: at 360 px the row has about 48 px
    left in Russian, and Unbounded sets "Play-Learn" 77 px wide even at 12 px.
  - `ProgressBadge` and `SoundToggle` are gone, so the header is **one row at every width**, and its
    height no longer depends on anything the browser hydrates.
- **Buttons** (`components/ui/button.tsx` variants): a glazed key.
  - Primary: `primary` fill, `primary-foreground` text in Geologica 600, `rounded-tile`, a 1 px
    inner gilt keyline. A static base in `primary-base` sits 3 px below the face (a pseudo-element
    that never moves). On `:active` the face moves `translateY(3px)` onto it; on hover the keyline
    brightens (opacity of a pseudo-element). 120 ms, `cubic-bezier(0.2, 0, 0, 1)`, no overshoot,
    inside `no-preference`; under reduced motion the state changes without travel.
  - Secondary: `secondary` fill with a hairline. Ghost: an underline only.
  - Heights: 56 px for the hero's button, 48 px for the lobby's "Oʻynash", 44 px elsewhere
    (`size="touch"` stays the minimum).
- **Cards** (`components/card.ts`, still the only surface): `card` fill, `border` hairline,
  `rounded-tile`, `shadow-glaze`. Variants:
  - `band`: a direction's 6 px **tile band** across the top, in the direction's colour with the
    girih cut as a CSS mask. It replaces the `wash` surface.
  - `interactive`: the border turns gilt on hover and focus-within, and the card rises at most
    2 px. No tilt, no glow.
  - `glass` and `wash` leave.
- **Chips**: `rounded-sm`, `muted` fill, label type, and a 6 px square swatch in the direction's
  colour (a square, not a dot). A done chip carries a check glyph and the word.
- **Editor panels**: the night `card` colour in both themes (code stays dark), a gutter rule in the
  direction's colour, a header strip with the file name in `ui-monospace`, Run and Check on the
  right.
- **HUD** of every game: opaque `card`, a top tile band, the mission index "03 / 16" in tabular
  Inter, the goal in one line, the **tile row** (one tile outline per mission, filled when done),
  the boss clock "00:47" where there is one. No XP, no bar of points.
- **Status, everywhere**: every state carries a shape and a word, never colour alone: pistachio ●
  "Done" / "200", citron ▲ "Check this" / "404", pomegranate ■ "Error" / "500". The verdicts, the
  checklists and the Warehouse's lamps use the same three shapes.
- **Skeletons**: a static ikat-style feathered stripe in `muted`, with a transform-only shimmer
  inside `no-preference`.
- **Focus**: a 2 px gilt outline with 2 px offset, at least 3:1 against background and card in both
  themes (`tests/e2e/keyboard.spec.ts`).
- **Lists**: plain discs in `muted-foreground`. Not khatams.

### Iconography and illustration

- Lucide stays, at stroke 1.5 with square caps, 16 to 20 px.
- Four direction glyphs, drawn on the 45° grid, 24 px SVG components in
  `components/direction-glyph.tsx`: Web, a ribbed dome; AI, an armillary ring with three nodes
  (it reads as a tree of nodes, and leads into Neuro-Forest); Backend, a caravanserai gate;
  Game Dev, a charxpalak water wheel (the game loop). They replace the icons in
  `components/tracks/direction-look.ts`.
- **The khatam mark**: two overlapping squares at 45°, "Play" and "Learn". Used in exactly three
  places: the logo, the section rule, and the win moment.
- Illustrations (the 404, empty states) are flat polygons from the same geometry as the islands.
  The 404 is an unfinished suzani medallion with one loose thread
  (`components/problem-illustration.tsx`, redrawn).

### Texture

No digital grain, no glow, no gradient on text. Texture comes from hairlines, the girih pattern at
3 to 4%, the gilt keyline, the tile bands and the thread. All are static.

### Motion

Motion is a turning astrolabe: measured and constant, with no bounce and no overshoot.

- **UI**: enter 200 ms, hover 120 ms, both `cubic-bezier(0.2, 0, 0, 1)`. Transform and opacity
  only, every animation inside `prefers-reduced-motion: no-preference`.
- **Page transition**: `PageTransition` stays, reduced to a 160 ms cross-fade.
- **3D**: constant angular speeds; camera flights of 1.1 s with the same curve.
- **The win moment** (replaces confetti): the mission's tile is laid (opacity 0 to 1, scale 1.04
  to 1, 200 ms). On the boss, the island's girih star closes: its segments appear by staggered
  opacity, 60 ms apart, and the khatam at its centre is drawn last. Coder City's success flight
  around the city stays, as the owner's spec asks.
- **Reduced motion**: the still pictures, no scene, instant state changes. The existing machinery
  (`useDeferredScene`, the CSS media query, `motion-safe:` on every Tailwind animation, and
  `useReducedMotion` in the theme icon) does it.
- Kept keyframes: `shimmer` (skeleton), `tile-lay`, `star-segment`, `fade-in`, and the theme
  icon's. `tests/app/motion.test.ts`'s "more than 8 keyframes" sanity floor is lowered to 4.

### What is deleted

**`components/fx/`** (every file but `page-transition.tsx`; step 3 deleted `motion.tsx` and its
`MotionRoot` too, as nothing used them once the rest had gone):
`aurora.tsx`, `particles.tsx`, `border-beam.tsx`, `magnetic.tsx`, `cursor-follower.tsx` (and
`use-fine-pointer.ts` if it has no other user), `tilt-card.tsx`, `marquee.tsx`, `text-reveal.tsx`,
`wave-divider.tsx`, `bento.tsx`, `gradient-text.tsx`, `smooth-scroll.tsx` (and the `lenis`
dependency), `animated-number.tsx`.

**Utilities and keyframes in `app/globals.css`**: `text-gradient`, `border-gradient`, `glass`,
`bg-dir-wash`, `lift` and its `::before` glow, `aurora-blob`, `particle`, `beam-gradient`, `.beam`,
`.marquee-track`, `.word-rise`, `.reveal-word`, `.lenis*`, `.float-slow`, `.drift`, `icon-wiggle`,
`icon-nudge`, `icon-pop`, `pop-in`, `hero-glow-core`, the `body::before` grain, the `--backdrop`
radial washes, the hero's star and cloud theme swap (lines 317 to 330 today), `shadow-soft`,
`shadow-glow`, `rounded-lg/2xl/3xl/full` in the app's own components. `link-underline` is rewritten
as the gilt `scaleX` line. `.reveal` (scroll-driven slide) stays for cards, without fade.

**Hero**: the Sparkles eyebrow, the gradient "Learn", the lead, the "Reference" button, the dot
label pills above the islands, `Aurora`, `Particles`, the border beam and the magnetic pull on the
button, drei `<Sparkles>` in `components/three/islands-scene.tsx`, the glowing paths
(`components/three/glow-path.tsx`, `lib/hero/paths.ts`), the island glow sprites
(`lib/hero/glow.ts`), the hero's stars and clouds (`lib/hero/sky.ts`), the pointer parallax rig
(`components/three/stage-rig.tsx`) and `components/hero/motion-features.ts`.

**Home page**: the bento, the XP crystal (`components/three/lazy-progress-scene.tsx`,
`progress-scene.tsx`, `components/crystal-illustration.tsx`), `ProgressSummary`, the two
`WayCard`s, the marquee of lesson titles, the text reveals and the wave divider. The track list
stays, as one section under the hero.

**Site-wide**: `ProgressBadge`, level and streak UI, hint prices, `lib/celebrate.ts` and
`lib/confetti.ts`, `lib/sound.ts`, `store/sound-store.ts`, `components/sound-toggle.tsx` (section
6). `PageHeader`'s `aurora` prop and `ProblemPage`'s aurora.

**3D**: the lobby's bloom (`components/three/code-islands/bloom.tsx`): Koshin's lanterns read
without it. Coder City's "neon rim" and drifting fireflies (step C1, with the owner's approval).

## 3. The hero

### Composition

Full-bleed. Four islands, their names, one button. Nothing else is visible: no eyebrow, no lead,
no visible title, no second link, no caption.

- The `<h1>` "Play-Learn" stays in the markup, visually hidden (`sr-only`), for search engines,
  assistive technology and `tests/e2e/hero.spec.ts`. The wordmark is visible in the header from
  640 px; below that the header has no room for it (section 2, "Components"), so H2 keeps the
  site's name visible on a phone some other way, for example the `<h1>` hidden only from 640 px
  (`sm:sr-only`) and set as a quiet wordmark above the stage.
- The largest contentful paint becomes the button and the names: small HTML text that arrives
  with the document.

### The stage

- **Desktop** (stage wider than 4:3): the four islands stand in a shallow arc on the **rete**, a
  thin gilt astrolabe ring seen at the camera's angle, with a faint disc of the girih pattern
  inside it. The rete replaces the glowing paths. It turns once per 120 s.
- **Narrow** (stage 4:3 or taller): the islands stand in a 2×2 grid on a smaller rete. The choice
  is made **by the stage's aspect, not by a width breakpoint**, from one function in
  `lib/hero/layout.ts` (`arrangementFor(width, height)`, threshold 4:3) that the scene reads from
  its canvas size and the CSS reads as `@media (max-aspect-ratio: 4/3)` (the hero is full-bleed, so
  the viewport's aspect and the stage's agree to within the header).
- **Camera**: a perspective camera with a narrow field (fov 24°) at about 22° elevation, so the
  islands read as miniatures without a blur pass. No pointer parallax.

### The islands

Each island turns a full 360° about its own vertical axis every 48 s, with phases staggered by a
quarter turn, so a different face of each is always toward the viewer. Each bobs 0.06 units on a
6 s period. The positions never translate, so the names below never move. The speeds are
constant (`lib/hero/motion.ts` keeps "a full turn takes at least 20 s" and "the bob stays within
`BOB_HEIGHT`").

Each island is a **cut-away**: a flat-shaded top, then a cliff whose underside shows courses of
brick or tile in the island's side and rock colours, like masonry strata, ending in a small hanging
root of stone. A soft shadow disc lies on the rete plane under each island (a radial-gradient
ellipse in the SVG, a transparent instanced quad in the scene; no blur filter). Each island has one
or two looping details:

- **Web, Firuza dome** (leads into Coder City): a ribbed turquoise dome on a drum; a pishtaq portal
  whose tile panel is a row of flex-like blocks; a street of small houses in a line. At night its
  windows light saffron, one by one, on a 4 s loop.
- **AI, Ulugʻbek observatory grove** (leads into Neuro-Forest): the meridian arc trench of the
  sextant in a courtyard; a lapis drum; three gilt armillary rings that rise from the drum and
  branch into a small **tree of nodes** in three layers, joined by thin gilt rods; a ring of round
  lapis trees around the courtyard. A pulse runs through the node tree layer by layer every 4 s,
  like a forward pass (emissive nodes, `toneMapped={false}`). The same tree is Neuro-Forest's
  Oracle Tree.
- **Backend, Karvonsaroy** (leads into Warehouse-Server): a terracotta brick courtyard with an
  arcade, a sardoba dome, and the gate. Small crates (instanced) ride in through the gate and out
  the far side on a loop. The gate is Warehouse-Server's dock.
- **Game Dev, Usta ustaxonasi** (leads into World Workshop): a charxpalak water wheel turning one
  bucket per beat (the game loop); a loom frame where a pixel sprite is woven row by row; a tiny
  figure hopping between two platforms. The wheel is World Workshop's Game Loop station.

Rendering: `MeshToonMaterial` with the shared three-step gradient map
(`components/three/code-islands/toon.tsx`), vertex colours, a hemisphere light and one key light,
no real-time shadows. Glow only from lanterns, windows and nodes, emissive with
`toneMapped={false}`. No bloom.

Budget: one canvas, `dpr` [1, 1.5], at most 24 draw calls (each island's static geometry merged
into one mesh, plus the moving parts and the instanced crates, nodes and shadow discs), at most
24,000 triangles in all, under the existing 1.5 MB script cap (`tests/e2e/hero-scene.spec.ts`).
`tests/lib/hero/island-geometry.test.ts` replaces "under 900 triangles" with these budgets.

### Names beneath

- Static HTML in a row of four columns aligned to the island slots (2×2 in the narrow
  arrangement), from the same layout data as the scene and the picture. They do not follow the
  camera, so they never overlap and never shift the layout.
- Each name: a 24 px tile swatch with the direction's glyph, then the name in Geologica 600,
  `foreground` on `background`. A small index ("01") sits before it, `aria-hidden`.
- A 1 px leader line in `border` rises from each name to the base of its island's rest pose.
- On hover (fine pointers only), the island above quickens to a 6 s turn for as long as the
  pointer stays, and its gilt trim brightens (a uniform). The names are not links and are not
  focusable: there is one button.
- The words come from messages, `Hero.directions.{web,ai,backend,gameDev}`, in three languages:
  - uz: "Veb-dasturlash", "Sunʼiy intellekt", "Backend", "Oʻyin dasturlash"
  - ru: "Веб-разработка", "AI-инженерия", "Бэкенд", "Разработка игр"
  - en: "Web development", "AI engineering", "Backend", "Game development"

  `content/directions.json` and `lib/content.ts` (English-only titles) are deleted; the stage's
  `aria-label` (`Hero.islands`) lists the four names in the page's language.

### The button

"Oʻqishni boshlash" (ru "Начать обучение", en "Start learning"), centred under the names, 56 px
tall, the primary glazed key. It links to **`/game`**, the choice of the four games
(`components/hero/start-learning-button.tsx`, now a plain `Link` without Motion). Hovering or
focusing it starts loading the lobby's island picture data and prefetches `/game`.

### The server-drawn still

The pipeline stays: `lib/hero/illustration.ts` projects the same geometry through the resting
camera at t = 0 into SVG paths, cached with `use cache`.

- It draws the rete, the girih disc, the shadow discs and all four islands with their details at
  rest, each face with a night colour and a day colour (`--d`), so CSS shows the theme's faces
  with no flash.
- It is drawn twice, once per arrangement (arc and 2×2), and CSS shows the one that matches
  `max-aspect-ratio: 4/3`.
- The still uses a **still LOD** of the same geometry: the same forms without the smallest parts
  (crates, nodes, the sprite), back faces culled, and coplanar faces of one colour merged. Budget:
  at most 1,200 faces per arrangement; a unit test holds it, so the document stays small.
- The canvas cross-fades in over 600 ms in the same pose, under `useDeferredScene`; only the
  turning begins. Without WebGL 2, under reduced motion, after a lost context or a failed chunk,
  the still stays and the page works.

### What else leaves the hero

The eyebrow, the gradient title, the lead with its `<accent>`, the "Reference" link, `Aurora`,
`Particles`, the border beam, the magnetic button, drei's `Sparkles`, the glow paths, the glow
sprites, the stars and clouds, the parallax, the labels above the islands
(`lib/hero/labels.ts`, `LABEL_HEIGHT`) and `components/hero/hero-grid.ts`'s copy column. Below the
hero, the home page keeps one section: the four tracks as tile-band cards (the reference), opened
by a section rule "01 — Yoʻnalishlar".

## 4. The game choice screen (`/game`)

The button leads here. The page keeps the one-canvas carousel, its spring and snap, its `dim`
uniform, its preloading rules and its fly-in, which are tested; it is reskinned.

- **Title**: "Qaysi olamni oʻynaysiz?" (ru "В какой мир сыграете?", en "Which world will you
  play?"), visible, in `text-title`.
- **Lead**, one line: the al-Khwarizmi story moved out of the hero, for example uz "“Algoritm”
  soʻzi xorazmlik olim al-Xorazmiy nomidan kelgan. Toʻrt olamdan birini tanlang." (Uzbek quotes
  with “ ”, as the course does) The words are
  messages, in all three languages.
- **The carousel**: the centre island is a full preview inside a rectangular tile frame (HTML,
  gilt hairline, `rounded-tile`); the side islands are low and dimmed through `dim`. The islands
  are now **the games' own islands**, each carrying its hero landmark, so the story continues:
  Coder City's city round the turquoise dome; Neuro-Forest's night grove round the armillary
  Oracle Tree; Warehouse-Server's yard behind the caravanserai gate; World Workshop's stations
  round the water wheel (`components/three/code-islands/previews.tsx`,
  `components/game/island-picture.tsx`).
- **The panel** (`components/game/island-info.tsx`):
  - the game's name: Koderlar shahri, Neyro-oʻrmon, Ombor-server, Olamlar ustaxonasi (ru Сити
    Кодеров, Нейро-Лес, Склад-Сервер, Мастерская Миров; en Coder City, Neuro-Forest,
    Warehouse-Server, World Workshop);
  - one sentence about the game;
  - three "you will learn" chips (for Web: HTML, CSS, JavaScript);
  - the **tile row**: one tile outline per mission, filled in the island's colour when done; a
    focused tile shows its record (section 8);
  - "7 / 16" in tabular figures, and the word ("missions");
  - "Oʻynash", a 48 px primary key. When every mission is done, it opens the stage picker.
- **Controls**: arrow keys move between islands, Enter plays, swipe on touch, 44 px arrows. The
  pointer reaching "Oʻynash", or focus on it, loads the game's chunk and prefetches its page, as
  today.
- **Pressing "Oʻynash"**: the camera flies into the island over 1.1 s, then the game opens on its
  first unfinished mission (`?stage=N`).
- **Removed**: the bloom, the "Rewards" badges, the XP lines, the reward paragraph.
- **On a phone**: the canvas above, the panel below, nothing scrolls sideways.

## 5. One 3D art direction for the four games: "lantern-lit miniature"

All four games, the hero and the lobby share one look, so that a juror who flies from the hero
into any game feels one world.

- **Look**: low-poly dioramas on floating islands with the hero's cut-away masonry strata.
  `MeshToonMaterial` with the one shared three-step gradient map, vertex colours, the palette
  locked to the tokens through `lib/design-tokens.ts`. No textures beyond the gradient map, except
  data textures that carry learning content (Neuro-Forest's floor map, World Workshop's portal).
- **Light**: a hemisphere light plus one directional key light. No real-time shadows: blob decals
  (instanced transparent quads) and ambient occlusion baked into vertex colours. Linear fog into
  the background colour. The day and the night ease through the existing `useDayRef`,
  `DayEasing` and `SceneLights`.
- **Glow**: only from **diegetic lanterns**, things that are lights in the world (windows, lamps,
  status lamps, nodes, the portal), emissive with `toneMapped={false}`. Never neon tubes, never
  decorative floating particles.
- **Camera**: a three-quarter view at about 30° elevation (orthographic for the floor-plan games,
  Coder City and Warehouse-Server; perspective with fov 25 to 30° where depth teaches, World
  Workshop's play view). One shared rig, `components/three/kit/camera-rig.tsx`:
  - mouse drag orbits within ±30° of yaw, the wheel zooms within the game's clamps;
  - touch: one-finger drag orbits, pinch zooms, and the canvas keeps `touch-action: pan-y` so the
    page still scrolls;
  - keyboard on the focused canvas: Q/E rotate, + and - zoom, 0 resets;
  - a game may ask for quarter turns instead of the clamp (Warehouse-Server);
  - under reduced motion every camera move jumps instead of easing.
- **Mood per game**:
  - Coder City: dusk; saffron windows, turquoise domes, paper lanterns along the streets.
  - Neuro-Forest: a lapis night grove; activations glow firuza and gilt along the branches; the
    day theme is a misty dawn.
  - Warehouse-Server: a terracotta caravanserai yard turned warehouse; lamps by status shape: ●
    pistachio 2xx, ▲ citron 4xx, ■ pomegranate 5xx; heat warms machines from bone to saffron to
    pomegranate, with the load as a number beside it.
  - World Workshop: a daylit courtyard in marigold and madder, with dusk lamps at night.
- **The annotation** (one interaction in every game): clicking or tapping any object, or its row in
  the game's DOM list, draws a gilt hairline leader to a small callout in `card` with
  `shadow-lifted` that names the object and shows the code or parameter that drives it
  (`<section class="row">`, `cache.get(key)`, `learningRate: 0.5`, `gravity: 9.8`). One
  `lib/games/annotate.ts` (pure: an object's id to its label and snippet, per game) and one
  `components/games/annotation.tsx` (HTML over the canvas, positioned by `transform` from the
  projected point, so it causes no layout).
- **Effects**: `postprocessing` stays only in the games, in one shared lazy chunk,
  `components/three/effects.tsx`, generalised from `components/three/city/effects.tsx`: bloom with
  a luminance threshold of at least 0.9 (only lanterns bloom), Coder City's tilt-shift, tone
  mapping. It loads only on a fine pointer with the effects switch on; it is off by default under
  reduced motion and dropped by `PerformanceMonitor` on decline.
- **Budget per game scene**: one canvas, `dpr` [1, 1.5], at most 100 draw calls and 100,000
  triangles (a game may set less), instancing for every repeated actor, `frameloop="demand"` when
  nothing plays, the scene's own chunk at most about 60 KB gzipped on top of the shared three and
  R3F chunks. `PerformanceMonitor` drops the effects, then decorative instances, then sets `dpr`
  to 1.
- **The scene is never the gate**: every game is winnable through its DOM controls without WebGL,
  with a server-drawn SVG picture through the same camera numbers, and a visually hidden live
  region that says what happened.
- **Translating the owner's words** (he approves this in step 0): his specs ask for "evening
  neon", "bioluminescence", "industrial cyberpunk" and "bright cartoon". This direction reads them
  as lanterns at dusk, light from inside the creatures, a brick yard with status lamps, and a sunny
  workshop, so the four games look like one site and keep his own rule against flying neon.

## 6. Removing XP, stars, streaks and sound

### Decisions

1. **Facts stay, totals go.** `ProgressData` (`lib/progress/data.ts`) keeps every field, so saved
   `localStorage`, `lib/sync/rows.ts`, `supabase-remote.ts` and both tables round-trip and no
   migration is needed. `activeDays`, `perfectQuizzes` and `openedHints` become facts nothing
   shows. Lessons, tasks, quizzes, game stages and world levels still drive the interface.
2. **"Level" means two things.** The learner's level (`floor(sqrt(xp / 100))`) goes. World levels
   and game stages are course structure and stay.
3. **Hints are free everywhere.** The price, the confirm dialog, `openLastHint`, `hintPrice`,
   `stageReward` and `stageHintId` go. `openedHints` stays in the data type for old data.
4. **A flawless quiz** gets a plain verdict without a bonus. The Russian text keeps its prefix "Без
   единой ошибки", which three browser tests read.
5. **The account card** no longer reads the `progress_stats` view (it exposes only XP, level and
   streaks). `lib/sync/account-stats.ts` counts the learner's own rows of
   `public.progress_completions` by kind with three HEAD requests
   (`select("item_id", { count: "exact", head: true }).eq("kind", …)` for `lesson`, `game_level`,
   `world_level`). The existing select policy limits them to the learner's rows. The card says
   "In the account: 3 lessons, 1 game stage, 2 world levels". TanStack Query and the lazy
   `AccountStats` stay. The games' missions are kept in this browser only and are not counted; the
   text must not suggest that it counts everything. The view stays in the database and in
   `lib/supabase/database.types.ts`, unused; applied migrations and `supabase/rollbacks/` are not
   edited. Dropping the view later needs a migration applied before the code ships.
6. **Sound** goes completely.
7. **Confetti** goes with this redesign: `lib/celebrate.ts`, `lib/confetti.ts` and their three call
   sites (`components/games/game-host.tsx`, `components/lesson/lesson-completion.tsx`,
   `components/world/challenge-panel.tsx`) are replaced by the tile-lay moment.
8. **Crowns.** The crown on the boss chip and the "Boss beaten" status mark structure and stay;
   the redesign draws them as the khatam centre of the girih star.

### Files

| File                                                                                                                     | Change                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `lib/progress/xp.ts`                                                                                                     | Delete.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `lib/progress/streak.ts`                                                                                                 | Rename to `days.ts`; keep `dayKey`, `isDayKey`; delete `streakInfo`, `StreakInfo`, `addDays`. Update imports in `data.ts`, `rules.ts`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `lib/progress/data.ts`                                                                                                   | Comments only (no XP is derived; `openedHints` kept for old data). Shape unchanged.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `lib/progress/rules.ts`                                                                                                  | Delete `openLastHint`. Keep `quizPerfect`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `store/progress-store.ts`                                                                                                | Remove the `openLastHint` action.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `lib/games/hints.ts`                                                                                                     | Keep `HINT_COUNT` only.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `lib/game/rewards.ts`                                                                                                    | Delete `badges`, `BadgeId`, `hasAnyStage`; move `isIslandBeaten` to `lib/game/stages.ts`; delete the file.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `lib/game/stages.ts`                                                                                                     | Delete `hasXp`, add `isIslandBeaten`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `lib/game/carousel.ts`                                                                                                   | Remove `GAME_LEVEL_XP`, `hasXp`, `IslandSummary.xp`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `lib/tracks.ts`                                                                                                          | Delete `courseXp` and the imports only it used.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `lib/sound.ts`, `store/sound-store.ts`, `components/sound-toggle.tsx`                                                    | Delete.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `lib/celebrate.ts`, `lib/confetti.ts`                                                                                    | Delete; replace the three calls with the tile-lay moment.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `components/lesson/use-check.ts`                                                                                         | Remove `cue("success")`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `hooks/use-learner.ts`                                                                                                   | Delete `useLearnerStats`, `useCrystalGrowth`, `useToday`, `subscribeToClock` (this also removes a per-minute interval on every page). Add `useDoneCounts()` for the slim card.                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `components/progress/progress-badge.tsx`, `components/fx/animated-number.tsx`                                            | Delete.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `components/progress/progress-summary.tsx`                                                                               | Rewrite as a slim "Your progress" card of done counts (lessons X of N, game stages, world levels) on `/tracks` only, above `SyncCard`. Removed from `/` and `/play`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `components/three/progress-scene.tsx`, `lazy-progress-scene.tsx`, `components/crystal-illustration.tsx`                  | Delete.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `components/site-header.tsx`                                                                                             | Remove the badge and the sound button; one row.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `app/[locale]/page.tsx`, `app/[locale]/play/page.tsx`, `app/[locale]/tracks/page.tsx`                                    | Remove the crystal and the summary (slim card on `/tracks`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `components/lesson/task-card.tsx`, `quiz.tsx`, `lesson-completion.tsx`                                                   | Remove `TASK_XP`, `PERFECT_QUIZ_BONUS`, `LESSON_XP` and the reward lines.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `components/challenge/hint-ladder.tsx`                                                                                   | Remove `price`, the confirm dialog and `onPay`; the third hint opens like the others.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `components/world/hints.tsx`, `level-player.tsx`, `world-hud.tsx`                                                        | Remove the price logic, `useLearnerStats`, Star, XP and Flame; keep the step counter.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `components/games/game-host.tsx`, `game-hud.tsx`                                                                         | Remove the reward, the price and `openedHints`; the verdict is `{ state: "won"; isFirst }`. (Both go entirely in step Z.)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `components/game/game-lobby.tsx`, `island-info.tsx`, `stage-picker.tsx`                                                  | Remove the badges section, the reward text and the XP line; reword the picker.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `components/games/city/city-game.tsx`, `city-hud.tsx`                                                                    | Remove the "no XP" line and comments.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `i18n/messages.ts`                                                                                                       | Remove `Sound` from `layoutNamespaces`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `messages/{uz,ru,en}.json` (one edit)                                                                                    | Delete `Sound`; `Progress.level/levelShort/xp/days/streak/levelLabel/xpLabel/streakLabel/towardsNext/toNext/bestStreak/streakAtRisk/crystal/badgeHint`; `Lesson.task.reward`; `Game.lobby.reward`; `Game.carousel.xp/noXp`; `Game.rewards`; `Game.host.reward/rewardTaken/xpWon/xpAlready`; `Game.city.noXp`; `Hints.last/confirmTitle/confirmText/confirm/cancel`. Reword `Progress.empty/title`, `Lesson.task.solved`, `Lesson.quiz.introPassed/perfect/passed`, `Lesson.completion.completed/toFinish/retake`, `Game.carousel.picker.text`, `Game.host.timeUpText`, `Sync.stats` (`{lessons}`, `{stages}`, `{levels}`; Uzbek takes bare digits). |
| `lib/sync/account-stats.ts`, `components/progress/account-stats.tsx`                                                     | Rewrite as decision 5: `{ lessons; stages; levels }`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `scripts/i18n/check-messages.mjs`                                                                                        | A comment's XP example.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `CLAUDE.md`, `README.md`                                                                                                 | Every mention of XP, levels, streaks, the crystal, hint prices, sounds, the badge, `AnimatedNumber`, `celebrate`; the account card's text.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `docs/superpowers/specs/*`                                                                                               | History is not rewritten. One-line "superseded by `2026-12-11-redesign-design.md`, section 6" notes where `learning-tracks-design`, `learning-worlds-design` and `island-games-design` define XP and hint prices.                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `supabase/*`, `lib/sync/rows.ts`, `lib/sync/supabase-remote.ts`, `lib/supabase/database.types.ts`, CI, Lighthouse config | No change.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |

### Order of edits (one agent, step 1)

1. Pure logic: `xp.ts`, `streak.ts` → `days.ts`, `data.ts`, `rules.ts`, `hints.ts`, `rewards.ts`
   into `stages.ts`, `carousel.ts`, `tracks.ts`.
2. Sound and confetti files, `use-check.ts`.
3. Store and hook.
4. Components: hint ladder, then the worlds' hints, player and HUD; game host, HUD, lobby, island
   info, city; lesson task card, quiz, completion; header; delete the badge, `AnimatedNumber`, the
   crystal files; slim the summary; the three pages.
5. Sync: `account-stats.ts` and its component.
6. Messages, all three files in one edit, then `i18n/messages.ts`.
7. Tests (below).
8. `CLAUDE.md`, `README.md`, the superseded notes.

Done when `typecheck`, `lint`, `knip` (every orphan in the same pass: `AnimatedNumber`, the sound
files, the crystal pair, `badges`, `hasXp`, `courseXp`, `stageReward`, `hintPrice`, `stageHintId`,
`openLastHint`, `streakInfo`, `addDays`, `levelProgress`, `growthRatio`, `useToday`), `i18n:check`,
`test` and then `test:e2e` pass.

### Tests

Unit:

- Delete `tests/lib/progress/xp.test.ts`. Rename `streak.test.ts` to `days.test.ts` with the
  `dayKey` and `isDayKey` cases.
- `tests/lib/progress/rules.test.ts`: assert on facts instead of `totalXp`; delete
  `describe("openLastHint")`; keep the merge and parse of `openedHints`.
- `tests/store/progress-store.test.ts`: `totalXp(store())` becomes an assertion on the facts.
- `tests/lib/games/hints.test.ts`: reduce to `HINT_COUNT === 3`.
- `tests/lib/game/rewards.test.ts`: the `isIslandBeaten` cases move to a stages test; the rest go.
- `tests/lib/game/carousel.test.ts`: no `xp` in the expected summaries.
- `tests/lib/tracks.test.ts`: delete `courseXp`.
- `tests/lib/sync/migration.test.ts`: delete "use the same XP numbers as the app"; the rollback
  test takes the literal 40; keep the RLS, policy and `completionKinds` tests.
- `tests/lib/sync/account-stats.test.ts`: the mock answers HEAD requests to
  `/rest/v1/progress_completions` with `content-range: */N`; assert the three `kind=eq.` filters
  and `{ lessons, stages, levels }`; keep "no rows reads as zeros".

Browser:

- `home.spec.ts`: delete the crystal and "starts with no experience" tests; the no-WebGL test
  checks only the hero.
- `errors.spec.ts`: the layout failure was injected through the badge's `Date.prototype.getDate`;
  inject it through `ThemeToggle` → `useThemeMode` → `readMode` (`DOMTokenList.prototype.contains`
  at render, after checking that next-themes' inline script does not call it). Keep the test.
- `languages.spec.ts`: "numbers are written the way X writes them" relied on "1,250 XP". Move it to
  a number the site still formats with `Intl` (Neuro-Forest's accuracy, ru "92 %" and en "92%",
  with the Uzbek form as the code writes it). Keep the test.
- `responsive.spec.ts`: the hydration signal becomes the theme button's state; the header is one
  row; the Uzbek header is as tall as the Russian one.
- `loading.spec.ts`: the lobby's skeleton count drops from 7 to 1; the header has no skeleton.
- `game.spec.ts`, `ai-game.spec.ts`, `backend-game.spec.ts`, `game-dev-game.spec.ts`: banner XP
  becomes "1 of 4 stages" or the boss marked won (the last three are replaced with their games).
- `world-levels.spec.ts`: "60 XP" becomes "Уровень пройден!" or the map state; the third hint
  opens at once with no dialog; the falling-XP test goes; "won in another tab" keeps another
  signal.
- `world-blocks.spec.ts:45`: delete the XP line. `web-tasks.spec.ts:57`: a comment.
- `supabase/critical-path.spec.ts`: no `@/lib/progress/xp`; the new completion text; the lesson's
  "Пройден" state; the account text ("1 урок", "1 этап игры"); the AI island's "1 of 4". Rename the
  tests.

### Risks

- **Overlap.** The hero, the lobby and the games touch the same header, lobby, host and message
  files. Step 1 lands first and alone.
- **Header height.** Without the badge row the mobile header changes; check CLS and Uzbek at
  360 px.
- **Coder City and the new games** are not in the account count; known and stated.
- **The stale view** keeps the XP arithmetic in the database: documentation debt, noted here.

## 7. The three new games

Coder City (Web) is built; its repaint into lantern light is step C1. The other three replace the
island games of `2026-12-07-island-games-design.md`, at the same addresses, each with a host of its
own like Coder City's, free hints, no XP, and missions kept in this browser through one shared
mission store (`store/mission-store.ts`, section 10, step M1). Their old `quest-<island>-*` facts
stay stored and untouched.

- **Neuro-Forest** (Нейро-Лес, Neyro-oʻrmon), AI. A lapis night grove on the AI island, round the
  armillary Oracle Tree from the hero. Glowing creatures learn only from what the learner shows
  them: the learner sorts berries into baskets, drags a line through a cloud of fireflies, sets
  weights and the learning rate and watches a ball roll down a loss valley, then releases the
  flock into a forest it has never seen, where a creature taught on bad data walks to the
  poisonous bush. Fifteen missions in five acts, from averages and nearest neighbours through a
  line, a neuron and a network to overfitting and fairness; the boss is the Oracle Tree, a tiny
  intent classifier the learner trains on the forest's own words in the page's language. Training
  runs in a worker, deterministic and tested. Full brief: **Appendix A**.
- **Warehouse-Server** (Склад-Сервер, Ombor-server), Backend. A brick caravanserai turned
  warehouse, behind the hero's gate. Requests arrive as parcels, one colour per method, and ride
  conveyors through gates, guards, desks, shelves and racks that the learner places on pads and
  programs with real JavaScript and real SQL (sql.js). Answers light status lamps by shape. A robot
  walks every aisle without an index and goes straight to the shelf with one; a race between two
  robots oversells until the learner writes a transaction. Sixteen missions in four worlds, and the
  boss, "Black Friday", plays ten times the traffic, bots, a dying replica and double-clicked
  payments. Full brief: **Appendix B**.
- **World Workshop** (Мастерская Миров, Olamlar ustaxonasi), Game Dev. A daylit workshop round a
  portal and the charxpalak water wheel. Four stations (Physics, Game Loop, Game Design, 3D Studio)
  each teach one part of making a game, and each mission unfolds into a small platformer the
  learner plays at once, switching between a **Scene view** (an editor with gizmos and hitboxes)
  and a **Game view**, like a real engine. Fifteen missions; the boss, the Lag, floods the
  learner's own published game until it stutters, and loses only to object pools and instancing.
  A published game is shared by a link that never reaches a server. Full brief: **Appendix C**.

## 8. Signature details

Each of these is something a juror can describe after one visit, and each is implementable with
the files named.

1. **The astrolabe hero.** Four Uzbek landmarks, each the archetype of a direction, turning on a
   gilt rete; the names on a quiet row below with leader lines; one glazed key. Files:
   `lib/hero/*`, `components/hero/*`, `components/three/islands-scene.tsx`.
2. **Landmark continuity.** Each hero landmark is found again in its game: the turquoise dome at
   the centre of Coder City, the armillary tree as Neuro-Forest's Oracle Tree, the caravanserai
   gate as Warehouse-Server's dock, the water wheel as World Workshop's Game Loop station (it turns
   one bucket per simulated tick). Hero, lobby and game are one world. Files: the four games'
   scenes and `components/three/code-islands/previews.tsx`, from shared geometry in
   `lib/landmarks/` (pure, used by the hero still, the hero scene, the lobby and the games).
3. **Progress as tilework, with a record.** Every mission done lays a glazed tile in the island's
   tile row (lobby panel, HUD, mission list). The tile keeps a **record**: the date, and an excerpt
   of the learner's own solution, at most three lines of 60 characters, taken from the draft at
   the moment of the win (for slider missions, the settings as text: "gravity: 9.8"). Focusing or
   tapping a tile shows it in a small callout. The rim of the island's **girih star** has one
   segment per mission but the boss; beating the boss draws the khatam at its centre. It replaces
   XP, stars, badges and confetti, it is derived from what is already stored, and it is a picture
   people screenshot. Files: `store/mission-store.ts` (the value of a mission becomes
   `{ at, excerpt? }`; the parser still accepts the old number form, so `play-learn:city` needs no
   migration), `components/games/tile-row.tsx`, `components/games/girih-star.tsx`.
4. **The annotation hairline.** In every game, clicking any object draws a gilt leader line to a
   callout naming it and the code or parameter that drives it. It teaches cause and effect and
   ties the four games together. Files: `lib/games/annotate.ts`, `components/games/annotation.tsx`.
5. **The khatam and the thread.** One geometric mark (two squares at 45°) as the logo, the section
   rule and the win moment, and nowhere else; and the 3 px thread of the four island colours along
   the top of every page. Files: `components/khatam.tsx`, `components/site-header.tsx`,
   `components/page.tsx`.
6. **The glazed key.** Every primary action is a tile that presses 3 px into its base: transform
   only, the same from the hero to every HUD. File: `components/ui/button.tsx`.

## 9. Libraries

**Added: none.**

- **Geologica** comes through `next/font/google`, which is not an npm dependency. It replaces
  Unbounded at a similar cost: one file per subset, at most 45 KB each (wght axis only), measured
  in step 0. Inter is unchanged.

**Removed:**

- **`lenis`** (about 6 KB gzipped, a lazy chunk): smooth scrolling is decoration that fights the
  measured motion, and native scrolling suits the reading pages. `components/fx/smooth-scroll.tsx`
  goes with it.

**Kept, with their scope narrowed:**

- **`motion`**: only for the theme icon (`components/theme-toggle-motion.tsx`, which follows the
  visitor's setting with `useReducedMotion`). `MotionRoot` left with `components/fx/motion.tsx` in
  step 3. Magnetic, TiltCard and the hero button no longer use it. `tests/app/motion.test.ts` still
  finds that one user.
- **`postprocessing`**: only in the games' shared effects chunk (Coder City's tilt-shift and the
  lantern bloom), loaded on a fine pointer with the effects switch on. The lobby's bloom is
  removed, so the lobby scene's chunk loses it.
- **`@react-three/drei`**: used where it already is; `Sparkles` and the hero's parallax helpers
  leave.
- `sql.js`, `esbuild-wasm`, `linkedom`, `@tanstack/react-query` (the account card) unchanged.

## 10. Order of work

Each step is sized for one agent. "After" names what must have landed first. Steps on one line of
the parallel table touch disjoint files; where two parallel steps both add a message namespace,
each owns its namespace, and they land one after the other and rebase (the three message files
must stay in step for `i18n:check`).

| Step   | Work                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | After                                       |
| ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| 0      | **Gates and approvals.** fontTools check of Geologica's served `latin` and `cyrillic` woff2 (ʻ, ʼ, curly quotes, Cyrillic) and their sizes; decide Geologica or Unbounded 500. Owner approves: the translation of "neon" into lanterns (section 5), Coder City's repaint, the Oracle Tree as Neuro-Forest's boss, pads instead of a free grid in Warehouse-Server, the 2D play mode under reduced motion in World Workshop, old `quest-*` progress no longer shown. Record the answers in this document.                                            | –                                           |
| 1      | **Remove points, sound and confetti** (section 6).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | –                                           |
| 2      | **Tokens and primitives.** `app/globals.css` (new tokens, `rounded-tile`, `shadow-glaze`, keeping the old utilities in place until step 3), `app/fonts.ts`, `lib/design-tokens.ts`, `lib/theme/atmosphere.ts` looks, `components/card.ts` (`band`), `components/ui/button.tsx` (the key), skeleton, focus ring, `components/khatam.tsx`, `components/direction-glyph.tsx`. Rewrite `tests/app/theme-contrast.test.ts`, `tests/lib/design-tokens.test.ts`, `tests/lib/theme/atmosphere.test.ts`.                                                     | 0, 1                                        |
| 3      | **Strip the decoration and the chrome.** Delete `components/fx/*` (section 2 list) and `lenis`; the old utilities and keyframes; the header (one row, thread, links), layout (`CursorFollower`), `PageTransition` to 160 ms, `components/page.tsx` (section rule, no aurora), `ProblemPage` and the suzani 404; the home page reduced to the current hero plus the track list. Rewrite `tests/app/design-system.test.ts`, `tests/app/motion.test.ts`, `tests/e2e/helpers/axe.ts`, `responsive.spec.ts` (header), `keyboard.spec.ts` (header links). | 2                                           |
| 4      | **Reference pages.** `/tracks`, a track, a lesson (task cards, quiz, completion, editor panel), `/play`, a world's map, a level (`world-hud.tsx`, `mentor-panel.tsx`, pictures): tile bands, chips, status shapes.                                                                                                                                                                                                                                                                                                                                  | 3                                           |
| H1     | **Hero model.** `lib/landmarks/` (the four landmarks' geometry, scene and still LODs), `lib/hero/layout.ts` (`arrangementFor`, arc and 2×2), `lib/hero/motion.ts`, `lib/hero/camera.ts`; delete `paths.ts`, `glow.ts`, `sky.ts`, `labels.ts` and their tests; new budgets in `tests/lib/hero/*`.                                                                                                                                                                                                                                                    | 2                                           |
| H2     | **Hero still and markup.** `lib/hero/illustration.ts` (two arrangements, rete, girih disc, shadow discs, face budget), `components/hero/*` (sr-only h1, names with leader lines, the key to `/game`), `Hero.directions` messages, home page; delete `content/directions.json`, `lib/content.ts`. Update `hero.spec.ts`, `home.spec.ts`, `keyboard.spec.ts` (CTA to `/ru/game$`), `accessibility.spec.ts`, `axe.ts` `checkedByHand`.                                                                                                                 | H1, 3                                       |
| H3     | **Hero scene.** `components/three/islands-scene.tsx`, `island.tsx`, `lazy-islands-scene.tsx`: landmarks, rete, turning, details, hover quickening, `data-day`; delete `glow-path.tsx`, `stage-rig.tsx`. Update `hero-scene.spec.ts` (labels by the new names, script cap).                                                                                                                                                                                                                                                                          | H1                                          |
| M1     | **Mission store and stages.** `store/mission-store.ts` as a factory (`play-learn:<game>` keys, `{ at, excerpt? }` values, old number form accepted); `store/city-store.ts` becomes one instance; `lib/game/stages.ts` maps each island to `{ ids, boss, store }`; `lib/game/carousel.ts` reads it.                                                                                                                                                                                                                                                  | 1                                           |
| L1     | **The lobby.** `app/[locale]/game/page.tsx` (title, lead), `components/game/*` (frame, panel, tile row, record callout, picker), `components/three/island-carousel-scene.tsx` and `code-islands/previews.tsx` (the games' islands with their landmarks), delete `code-islands/bloom.tsx`. Update `game.spec.ts`, `island-carousel.spec.ts`, `loading.spec.ts`.                                                                                                                                                                                      | 2, 3, M1, H1                                |
| G0     | **Shared game kit.** `components/three/effects.tsx` (from `city/effects.tsx`), `components/three/kit/` (toon and lantern materials, blob shadows, `camera-rig.tsx`), `lib/games/annotate.ts`, `components/games/annotation.tsx`, `tile-row.tsx`, `girih-star.tsx`, `checklist.tsx` and `mission-briefing.tsx` moved from `city/`, one `lib/random.ts` (mulberry32) replacing the copies.                                                                                                                                                            | 2, M1                                       |
| C1     | **Coder City repaint.** Lantern dusk instead of neon: remove the neon rim, replace the drifting fireflies with paper lanterns, the turquoise dome at the centre, the shared effects chunk with bloom threshold ≥ 0.9, the shared camera rig, annotations, tile records. Update `city-game.spec.ts` where it reads the look.                                                                                                                                                                                                                         | G0, owner's approval                        |
| F1–F8  | **Neuro-Forest**, Appendix A's build order. F1 to F3 (engines, mission data, words) are pure and may start after step 1; F4 is the wiring step.                                                                                                                                                                                                                                                                                                                                                                                                     | F1–F3 after 1; F4 after M1; F5–F8 after G0  |
| W1–W9  | **Warehouse-Server**, Appendix B's build order. W1 to W4 pure; W5 is the wiring step.                                                                                                                                                                                                                                                                                                                                                                                                                                                               | W1–W4 after 1; W5 after M1; W6–W9 after G0  |
| K1–K12 | **World Workshop**, Appendix C's build order. K1 to K7 pure; K8 is the wiring step.                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | K1–K7 after 1; K8 after M1; K9–K12 after G0 |
| Z      | **Close.** Once the last of F4, W5 and K8 has landed: delete `components/games/game-host.tsx`, `game-hud.tsx`, `game-picture.tsx`, `stage-briefing.tsx` if unused, `lib/games/module.ts`, `lib/games/registry.ts`, `islandNamespaces` leftovers, and anything knip reports. Update `CLAUDE.md` (overview, styling, hero, games, sync), `README.md`, the superseded notes. Run the sweeps: accessibility, keyboard, responsive, languages in both themes; CI's Lighthouse on every page.                                                             | everything                                  |

### Step 0: results (2026-12-11)

- **Font gate: Geologica fails; headings stay Unbounded, at weight 500.** The `latin` woff2 that
  Google serves for Geologica (wght 500 to 700, v5, 23.7 KB) maps U+02BC but **not U+02BB** (ʻ),
  although its CSS lists `U+02BB-02BC` in the `unicode-range`. Every "Oʻ" and "gʻ" in an Uzbek
  heading would fall back to another font. The `cyrillic` file (15.3 KB) has all of U+0400 to
  U+045F. The check read each file's `cmap` with a small Node script (WOFF2 table directory, Brotli,
  formats 4 and 12). The same script finds ʻ, ʼ and the curly quotes in Unbounded's `latin` file
  (49.7 KB), which confirms both the script and the fallback.
- **Approvals.** The owner asked for these choices to be made for him ("do it for me"), so the
  defaults of this document stand, and each is reported back to him:
  - "neon" is translated into lanterns (section 5);
  - Coder City gets the lantern repaint (C1);
  - the Oracle Tree is Neuro-Forest's boss;
  - Warehouse-Server uses pads, not a free grid;
  - World Workshop has a 2D play mode under reduced motion;
  - the old `quest-*` progress is no longer shown.

What can run at the same time:

| Wave | In parallel                             | Why they do not collide                                                                                                                                                                                                                                                                                                           |
| ---- | --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A    | Step 1 · F1–F3 · W1–W4 · K1–K7          | Step 1 edits shared app files; the games' first steps create only new files in their own folders (`lib/games/forest/`, `warehouse/`, `workshop/`, `content/…/forest.ts` etc.).                                                                                                                                                    |
| B    | Step 2 · M1                             | Tokens and primitives vs stores and `lib/game/`.                                                                                                                                                                                                                                                                                  |
| C    | Step 3 · H1 · G0                        | Chrome and `components/fx/` vs `lib/hero/` and `lib/landmarks/` vs `components/three/kit/` and `components/games/` shared parts.                                                                                                                                                                                                  |
| D    | Step 4 · H2 · H3 · L1 · one of F4/W5/K8 | Reference pages vs `components/hero/` vs `components/three/islands-scene.tsx` vs `components/game/` vs one game's wiring. The three wiring steps share `app/[locale]/game/[island]/page.tsx`, `lib/games/islands.ts`, `registry.ts`, `lib/game/stages.ts`, `content/games.ts` and `game-picture.tsx`, so they land one at a time. |
| E    | C1 · F5–F8 · W6–W9 · K9–K12             | Each game works in its own `components/games/<game>/` and `components/three/<game>/`.                                                                                                                                                                                                                                             |
| F    | Z                                       | Needs everything.                                                                                                                                                                                                                                                                                                                 |

## 11. Appendix A: Neuro-Forest (Нейро-Лес, Neyro-oʻrmon)

### Concept and fantasy

A small night forest on a floating low-poly island in the AI island's lapis, round the gilt
armillary Oracle Tree that the hero's AI island shows. Glowing creatures called "neurons"
(нейронники) live there and learn only from what the learner shows them. The learner never writes
a neural network from scratch. They sort berries into baskets, drag a line through a cloud of
fireflies, set weights and the learning rate, watch a ball roll down a loss valley, then release
the flock into a forest it has never seen. Every mistake shows up in the world: a creature taught
on bad data walks to the poisonous bush and eats. Five acts take the learner from averages and
nearest neighbours, through a straight line and a neuron, to a network, overfitting and fairness.
The boss is the Oracle Tree, a tiny chatbot the learner trains on the forest's own words. There is
no XP, no stars, no streaks, no HP and no sound. Progress is the set of missions done, laid as
tiles (section 8).

### What the learner controls in 3D, and how

- **Camera.** One orthographic camera described as plain numbers (`lib/games/forest/view.ts`, the
  same shape as `lib/games/city/view.ts`), so the SVG picture and the scene line up with no jump.
  The shared rig (`components/three/kit/camera-rig.tsx`):
  - drag (mouse) or one finger (touch) orbits within ±30° of yaw;
  - the wheel or a pinch zooms between 0.7× and 1.6×;
  - keyboard: Q/E rotate, +/- zoom, 0 resets the view;
  - the canvas keeps `touch-action: pan-y`, so the page still scrolls on a phone;
  - on "Release the flock" the camera follows the flock's centroid. A won mission circles once, as
    in Coder City.
- **Berries (label and gather missions).**
  - In 3D, pointer-down on a berry (an `InstancedMesh` hit with `instanceId`) picks it up, and
    dropping it onto the "edible" or "poisonous" basket labels it.
  - Each berry also appears in a DOM listbox. There, E or P labels the focused berry, the arrow
    keys move through the list, and 44 px buttons do the same. Every change is announced in the
    live region.
- **Firefly line (regression).** Two handle spheres on the starfield plane can be dragged. They
  mirror DOM sliders for slope and intercept. The fireflies are data points: they hold still.
- **Gather mission.** A firefly drone moves with WASD or the arrow keys, or by tap-to-move (a
  raycast to the ground plane). It collects examples within a radius, and a DOM "collect from
  grove N" button does the same.
- **Peek inside.** Clicking a creature, or its row in the DOM list, opens a 3D view of its network:
  neuron-trees as nodes and edges whose colour and width follow their weights, with pulses
  travelling forward.
- **Annotation.** Clicking a tree, a totem, the line or the valley draws the shared gilt callout
  with the parameter that drives it (`k = 3`, `w = 0.8, b = -0.2`, `learningRate: 0.5`).
- **Rule.** Every action exists as a DOM control. The scene is feedback and never the gate. A
  mission can be won with no WebGL at all.

### Worlds and missions (ids are `forest-<slug>` and must never be renamed)

| #   | id                      | World        | What it teaches                    | What the learner does                                                                                                                             | How it is checked                                                            |
| --- | ----------------------- | ------------ | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| 1   | `forest-sort`           | Clearing     | data and labels                    | labels 12 berries (hue, spots) into two baskets                                                                                                   | labels equal the truth for at least 11 of 12                                 |
| 2   | `forest-centroid`       | Clearing     | the mean as a model                | drags two totems to the mean of each class; creatures choose the nearer one                                                                       | totems within 0.1 of the means; at least 90% held-out accuracy               |
| 3   | `forest-knn`            | Clearing     | k nearest neighbours               | picks k on a noisy set (k=1 learns the noise)                                                                                                     | held-out accuracy ≥ goal; starter k=1 fails                                  |
| 4   | `forest-mislabel` (bug) | Clearing     | bad data makes foolish creatures   | finds and relabels 4 wrong berries in someone else's set                                                                                          | all four fixed, no correct label broken; flock accuracy reached              |
| 5   | `forest-line`           | Starfield    | linear regression, residuals       | drags the line through the firefly cloud (age to height)                                                                                          | MSE ≤ threshold                                                              |
| 6   | `forest-valley`         | Starfield    | gradient descent                   | sets the learning rate; the ball rolls on the loss relief (too high bounces, too low stalls)                                                      | MSE after N epochs ≤ threshold; the curve did not diverge                    |
| 7   | `forest-mse` (code)     | Starfield    | the loss function, in real JS      | writes `function mse(points, w, b)`                                                                                                               | compiled in the worker after `lockDown`; 5 hidden cases within `toBeCloseTo` |
| 8   | `forest-neuron`         | Neuron Grove | one neuron = a line on the floor   | sets two weights and a bias with sliders (or by dragging the boundary in 3D)                                                                      | every training berry right (reuses Neuro-Pet stage 1)                        |
| 9   | `forest-rate`           | Neuron Grove | learning rate                      | trains the neuron in the worker                                                                                                                   | loss ≤ 0.22 (reuses stage 2)                                                 |
| 10  | `forest-ring`           | Neuron Grove | hidden layer                       | poisonous berries ring a glade; adds hidden neurons                                                                                               | 24/24 right (reuses stage 3)                                                 |
| 11  | `forest-features`       | Neuron Grove | features                           | chooses which of hue, spots, size and smell the creatures see (size is noise)                                                                     | held-out accuracy ≥ goal; colour alone fails                                 |
| 12  | `forest-fog`            | Fog Forest   | overfitting, early stopping        | sets epochs and neurons; the flock is released into a new forest                                                                                  | test accuracy ≥ 88/100 (reuses the boss stage)                               |
| 13  | `forest-gather`         | Fog Forest   | more and more varied data          | flies the drone and collects examples from at least 3 groves                                                                                      | test accuracy ≥ goal; one grove only fails                                   |
| 14  | `forest-fair`           | Fair Forest  | data ethics, biased sample         | the sample holds only blue-moss berries, and the red-moss kind is misjudged; the learner balances it                                              | each group ≥ 85% and gap ≤ 10 points                                         |
| 15  | `forest-oracle` (boss)  | Oracle Tree  | a mini chatbot (intent classifier) | sorts phrase cards into 4 intents (greeting, crystals, danger, goodbye), trains a bag-of-words network, and the creatures ask 12 unseen questions | ≥ 10/12 right, in the page's language                                        |

The boss is an intent classifier with canned replies, not a generator. That keeps it honest and
deterministic. Beating it draws the khatam at the centre of the island's girih star.

### The 3D scene

- **Art.** The lantern-lit miniature of section 5: a low-poly diorama island with the hero's
  cut-away strata in `islandColors.ai` rock and side, the gilt armillary Oracle Tree at its edge,
  flat-shaded vertex colours, toon gradient map, a hemisphere light and one key light
  (`SceneLights`), no real-time shadows. The night is a lapis grove whose creatures and nodes glow
  from within (`useDayRef` eases it); the day theme is a misty dawn.
- **Instancing** (one draw call per mesh, capacity in brackets):
  - trees: trunks and canopies (60)
  - berries, with `instanceColor` (≤ 200)
  - creatures, with emissive eyes (≤ 24)
  - crystals
  - fog billboards (≤ 12)
  - fireflies (the regression data): one `Points`, static
- **Floor map.** The forest floor shows the model's opinion. A small `ShaderMaterial` on the ground
  plane reads a 48×48 `DataTexture` of `predict()` and blends between the two classes, giving a
  softly lit boundary ("shader-lit activations").
- **Loss relief.** For missions 5 and 6, one displaced `PlaneGeometry` (48×48) is built from
  `lossSurface()` computed in the worker, and the ball follows the recorded descent path.
- **Network view.** Peek mode uses instanced node spheres and one `LineSegments` for the edges,
  with a `time` uniform for the pulses.
- **Motion.** The flock moves by a pure, seeded, fixed-step boids routine
  (`lib/games/forest/flock.ts`). The outcome (eat or avoid) comes from the prediction, never from
  the physics.
- **Effects.** The shared lazy chunk `components/three/effects.tsx` (bloom threshold ≥ 0.9, no
  tilt-shift), only with the effects switch on and a fine pointer. Fog is `FogExp2` plus
  billboards; there is no real volumetric fog.
- **Mobile budget:**
  - ≤ 40 draw calls and ≤ 60k triangles
  - `dpr` [1, 1.5]
  - `frameloop` "demand" when off screen
  - `PerformanceMonitor` drops the effects, fog sprites and fireflies' glow, halves the flock, and
    sets `dpr` to 1
  - the scene's own chunk ≤ ~60 KB gzipped on top of the three and R3F chunks that are already
    shared
- **Fallback.** `components/games/forest/forest-picture.tsx` is an SVG drawn on the server through
  the same view numbers: island, trees, berries and the floor map (port `OpinionMap` from
  `pet-world.tsx`). It stays without WebGL 2, under reduced motion, and after a scene error
  (`SceneErrorBoundary`). A `role="status"` live region says what the flock did ("9 of 12
  creatures avoided poison").

### Checking and engines (pure, no Three.js, Node-tested)

All of these live in `lib/games/forest/`:

- `lib/random.ts` (shared, step G0): mulberry32, with the duplicate copies in `network.ts` and
  `fruit.ts` removed.
- `network.ts`: generalised from `lib/games/ai/network.ts`. N inputs, 0–16 tanh hidden neurons,
  sigmoid output for 2 classes or softmax for K classes, cross-entropy, full-batch gradient
  descent, seeded initial weights, frames and loss curves.
- `knn.ts`, `centroid.ts`, `regression.ts` (`mse`, `descend`, `lossSurface`), `fairness.ts`
  (per-group accuracy and gap).
- `text.ts`:
  - lowercases text
  - normalises ' ‘ ’ ` to U+02BB or U+02BC for Uzbek, so oʻ/gʻ and the glottal stop survive
  - splits on non-letters and builds the bag of words over the vocabulary of the training phrases
- `berries.ts`: the seeded data sets with groves and groups.
- `judge.ts`: one verdict per goal kind (`labels`, `accuracy`, `testAccuracy`, `mse`, `fairness`,
  `intents`, `code`), plus `progressOf` for the HUD's tile row and checklist.
- `source.ts`: draft JSON narrowed to each mission's controls, as `lib/games/ai/source.ts` does; it
  also writes the tile record's excerpt (the settings as text).
- `flock.ts`, `view.ts`, `protocol.ts`, and the annotation table for `lib/games/annotate.ts`.

Workers:

- `forest.worker.ts` handles training, the loss surface and the `mse` code mission. For code it
  calls `lockDown()` (`lib/sandbox/lock-down.ts`) first, then `compile()` and `codeErrorOf()`
  (`lib/games/compile.ts`).
- `runner.ts` creates one worker per run and terminates it after 5 s, which is the `trainer.ts`
  pattern.

Determinism and timing:

- No `Math.random` anywhere.
- Margins keep every goal at least 2 examples or 5% away from the threshold, because `Math.exp`
  and `tanh` may differ by an ulp between engines. Tests assert those margins.
- Training runs only on "Train" or "Check", never while a slider moves. The one exception is the
  hand-set neuron, which is a pure `predict` on the main thread.

### Reuse from the current game

- **Reuse, moving it into `lib/games/forest/`:**
  - `network.ts`: extend it; its tests carry over.
  - `fruit.ts`: `orchard`, `market` and `ringFruit` become berries for missions 8–12.
  - `trainer.ts`, `train.worker.ts` and `protocol.ts`: the pattern.
  - `judge.ts`: `measure`, `reachesGoal`, `progressOf`.
  - `source.ts`: `snapWeight`, `trendOf`, and the `RATES`/`EPOCHS` steps.
  - The stage data and the measured numbers of the four current stages.
  - `tests/lib/games/ai/stages.test.ts`: becomes part of the missions test.
- **Reuse the drawing:** `OpinionMap` (`pet-world.tsx`) for the picture's floor, and
  `loss-chart.tsx` as the DOM loss chart.
- **From Coder City and the shared kit:**
  - the host structure (`city-game.tsx`, `city-hud.tsx`, `mission-list.tsx`, the `city-view.tsx`
    picture-then-scene shell, `lazy-city-game.tsx`), and the shared `checklist.tsx`,
    `mission-briefing.tsx`, `tile-row.tsx`, `girih-star.tsx`, `annotation.tsx`
  - `HintLadder` with free hints
  - `useDeferredScene`, `supportsWebGL2`, `atmosphere.tsx`, the camera rig and `useGameSettings`
- **Must go:**
  - the GameHost wiring for `ai`
  - `ai-stage.tsx`, `game.tsx` (`createAiGame`), the pet and its picture
  - the `Game.ai` messages
  - old `quest-ai-*` facts stay stored and untouched

### Files to create and delete

**Create:**

- `docs/superpowers/specs/2026-12-11-neuro-forest-design.md`
- Content:
  - `content/forest-schema.ts`: `ForestMission` union
    (`label | centroid | knn | line | descent | code | neuron | train | features | gather | fairness | oracle`),
    `ForestMissionWords` (title, goal, beats, success, hints[3], checks; for the boss, phrases and
    replies per intent)
  - `content/games/forest.ts`: data, starters, solutions, goals, `keyLines`, `forestMissionIds`,
    `BOSS_FOREST`
  - `content/{uz,ru,en}/games/forest.ts`
- Engine, in `lib/games/forest/`: the files listed under "Checking and engines", plus
  `progress.ts`
- Store: a `forest` instance of `store/mission-store.ts` (`play-learn:forest`, `forest-` prefix)
- Host and views, in `components/games/forest/`:
  - `forest-game.tsx`, `lazy-forest-game.tsx`
  - `forest-hud.tsx`, `mission-play.tsx`, `mission-list.tsx`, `forest-view.tsx`,
    `forest-picture.tsx`
  - one control panel per mission kind: `basket-list.tsx`, `line-sliders.tsx`,
    `neuron-sliders.tsx`, `train-panel.tsx`, `feature-picker.tsx`, `gather-panel.tsx`,
    `oracle-panel.tsx`
  - `loss-chart.tsx`, which moves here
- Scene:
  - `components/three/neuro-forest-scene.tsx`
  - `components/three/forest/{trees,berries,creatures,floor-map,loss-relief,network-peek,fog,oracle-tree}.tsx`
    (the Oracle Tree from `lib/landmarks/`)
- Messages: `Game.forest` in `messages/{uz,ru,en}.json`

**Edit:**

- `lib/games/islands.ts` (`HostedIsland` drops `ai`; add an `ownGame` helper)
- `lib/games/registry.ts`, `components/games/game-picture.tsx` and `content/games.ts`: drop `ai`;
  add `forestWordsIn`
- `app/[locale]/game/[island]/page.tsx`: web goes to the city, ai to the forest, the rest to
  GameHost until they leave it
- `lib/game/stages.ts`: the forest's `{ ids, boss, store }` entry
- `components/game/game-lobby.tsx`: rehydrate the forest's store
- `tests/content/games.test.ts`, `tests/e2e/{backend,game-dev}-game.spec.ts` (the "no other
  island's chunk" lists), `tests/e2e/responsive.spec.ts`
- `CLAUDE.md`, `docs/superpowers/specs/2026-12-07-island-games-design.md`

**Delete:**

- `components/games/ai/*`, `lib/games/ai/*`
- `content/games/ai.ts`, `content/{uz,ru,en}/games/ai.ts`
- `tests/lib/games/ai/*`, `tests/e2e/ai-game.spec.ts`
- `Game.ai` in all three message files

### Tests

- **Unit**, in `tests/lib/games/forest/`:
  - `network.test.ts`: gradients against finite differences, softmax, determinism
  - `knn.test.ts`, `regression.test.ts` (descent converges or diverges by rate),
    `fairness.test.ts`
  - `text.test.ts`: Uzbek apostrophe variants, Cyrillic
  - `flock.test.ts`: same seed gives the same path
  - `source.test.ts`, `judge.test.ts`
  - `missions.test.ts`: every starter fails, every solution passes, likely half-fixes fail with the
    right sentence, margins hold
- Also update `tests/lib/game/carousel.test.ts` and the stages test.
- **Content:**
  - `tests/content/forest.test.ts`, for every language: 15 missions, ids, 2–4 beats ≤ 280
    characters, three hints ending in "?" that hold none of the `keyLines`, one check sentence per
    goal, phrases tokenise to a non-empty vocabulary, and no typewriter apostrophe in Uzbek
  - `tests/content/forest-solutions.test.ts`: the `mse` code starter and solution, and the boss
    trained per language reaching ≥ 10/12
- **E2E**, `tests/e2e/forest-game.spec.ts`:
  - every mission in every locale through the DOM controls: the starter is refused, the solution
    wins
  - a mission done is kept and lays its tile
  - keyboard labelling in the listbox
  - one pointer drag of a berry onto a basket in the canvas (instances exposed through `data-*`
    on the canvas wrapper, like `data-buildings`)
  - the scene waits for the start rule, then takes over from the picture
  - peek mode opens; an annotation opens and closes with the keyboard
  - a worker timeout is reported
  - no Three.js before the start rule
  - axe in night and day with the verdict shown
  - without JavaScript the page reads as the syllabus with the picture

### Risks and open questions

- **Boss.** The owner's spec calls the chatbot the finale and overfitting the climax. This brief
  makes the Oracle chatbot the boss and puts overfitting in mission 12. The owner confirms in step 0.
- **Per-language boss data.** The boss's training phrases differ by language, so each language
  needs its own measured solution and its own test. Keep the vocabulary small (≤ 60 words).
- **3D drag on instances** is fiddly on touch, and must not block page scroll. The DOM equivalents
  are mandatory for WCAG anyway.
- **Fog and bloom** risk mobile FPS and Lighthouse; they stay in lazy chunks behind the start
  rule. "Volumetric fog" is faked.
- **Cross-engine float drift:** keep the margins.
- **E2E runtime:** 15 missions × 3 locales; give the training missions small epoch counts.
- **Old progress.** `quest-ai-*` facts stay but no longer show. The owner confirms in step 0.

### Build order (one agent per step)

1. (F1) Design doc; `content/forest-schema.ts`; `lib/games/forest/{network,berries,text}.ts` with
   their unit tests. Port `lib/games/ai/network.ts` and its tests, generalised.
2. (F2) Remaining engines (`knn`, `centroid`, `regression`, `fairness`, `flock`, `judge`,
   `source`) and `content/games/forest.ts` with measured starters and solutions;
   `missions.test.ts`.
3. (F3) Words in `content/{uz,ru,en}/games/forest.ts` and `Game.forest` messages;
   `tests/content/forest*.test.ts`.
4. (F4, wiring) Worker and runner (with `lockDown` and `compile`); the forest's mission store
   instance; `lib/game/stages.ts`, lobby and page wiring; delete the old AI game and its tests; fix
   the backend and game-dev specs.
5. (F5) DOM host: HUD with the tile row, mission play, every control panel, checklist, free hints,
   live region, SVG picture. Fully playable without 3D.
6. (F6) 3D scene: island, trees, berries, creatures, flock, floor-map shader, loss relief, camera
   rig, pointer interactions, annotations, `PerformanceMonitor`, day and night.
7. (F7) Peek mode, the Oracle Tree's scene, the fog and the shared effects chunk, and the "flock
   released" camera follow.
8. (F8) `tests/e2e/forest-game.spec.ts`, plus the responsive, accessibility and keyboard sweeps;
   update `CLAUDE.md` and the island-games doc.

## 12. Appendix B: Warehouse-Server (Склад-Сервер, Ombor-server)

### Concept and fantasy

The learner runs a warehouse built into a brick caravanserai that floats on the Backend island, a
low-poly diorama in the island's terracotta (`--island-backend`), entered through the gate the hero
shows. Customers' requests arrive at the dock as parcels, one colour per HTTP method, and ride
conveyors through gates, guards, desks, shelves and racks. The learner is the backend architect.
They put machines on the floor and program each one with real code: a gate's route, a desk's
JavaScript handler, a rack's SQL, a guard's rule. Then they run a shift and watch it play out.
Answers light status lamps at the dock by shape as well as colour: a pistachio ● for 2xx, a citron
▲ for 4xx, a pomegranate ■ for 5xx, each with its number. A robot either walks every aisle (no
index) or goes straight to the shelf (with index). Overloaded machines warm from bone to saffron to
pomegranate, with their load as a number. Each world ends with the warehouse surviving something
worse, and the boss is "Black Friday". There is no XP, no stars, no streaks and no sound. Progress
is only the missions done, kept in this browser and laid as tiles.

### What the learner controls in 3D, and how

- **Camera.** Orthographic and isometric, from the same numbers as the SVG picture
  (`lib/games/warehouse/view.ts`, modelled on `lib/games/city/view.ts`), through the shared rig in
  its quarter-turn mode.
  - Mouse: drag pans within the floor's bounds, the wheel zooms from 0.75 to 1.6.
  - Keyboard (canvas focused): arrows/WASD pan, `+`/`-` zoom, `Q`/`E` rotate in eased 90° steps,
    `F` focuses the selected machine, `Home` resets.
  - Touch: one finger pans, pinch zooms, and on-screen 44 px buttons rotate and reset.
  - Under reduced motion every camera move jumps instead of easing.
- **Building.**
  - Each mission has a blueprint with marked pads, not a free grid. Pads keep the check
    deterministic and work with the keyboard.
  - The learner picks a machine from the tray (Gate, Guard, Desk, Cache shelf, Queue belt, Worker,
    Balancer, Replica, Rack), then clicks a pad or presses Enter on it. `R` rotates, Delete
    removes.
  - Conveyors join neighbouring pads on their own.
  - Each mission has a budget, for example "at most 3 workers", so the lesson cannot be dodged by
    adding more machines.
  - A DOM twin of the floor is always present: a list of pads (each a `button`, showing what stands
    on it) and the tray as a radio group. Every move is announced (pattern of
    `blocks-challenge.tsx`).
- **Programming.** Clicking a machine in the scene, or its row in the list, opens its inspector in
  the right panel, using the lesson `CodeEditor`. JavaScript for gates, guards, desks, balancers
  and limiters; SQL for racks; plain fields for queue capacity, worker count and cache TTL. The
  shared annotation callout names the machine and shows its current code's first line
  (`cache.get(key)`).
- **Running a shift.**
  - "Run shift" plays the precomputed run as a timeline with play/pause, a scrub slider and speeds
    1×, 2×, 4×.
  - "Follow a parcel" has the camera track one request from dock to answer.
  - Load missions add an RPS slider, which re-runs the simulation.
  - Chaos missions add "Pull the plug" on any machine (the spec's "Chaos monkey").
- **Click a rack** to see its table as an HTML table.

### Worlds and missions

Ids are `warehouse-<slug>`; never rename one. There are 15 missions plus the boss (16, matching
Coder City). "Sim" means the shift simulation in the worker. Each check is a list of rules, each
with one sentence in the checklist.

| #   | id                       | World         | Taught                             | Learner does                                                                                                     | Checked by                                                                                                                                                                     |
| --- | ------------------------ | ------------- | ---------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | `warehouse-first-gate`   | 1 Dock        | request = method + path            | places a Gate on the dock pad, sets `GET /users`, belts it to the Users desk                                     | sim: every `GET /users` gets 200, every other request 404                                                                                                                      |
| 2   | `warehouse-routes`       | 1 Dock        | REST routes, `:id`                 | writes `route(request)` for `GET/POST /orders`, `GET /orders/:id`                                                | sim vs the reference `route` (reuses `routeRun`)                                                                                                                               |
| 3   | `warehouse-status`       | 1 Dock        | 200/201/400/404/500                | writes the desk's `respond(request, db)` returning `{ status, body }`                                            | each request's status equals the expected one                                                                                                                                  |
| 4   | `warehouse-guards`       | 1 Dock        | authentication, tokens, roles      | places a Guard; writes `authorize(request)`: 401 without a token, 403 for a non-admin on `/admin`                | sim: statuses per request; no admin parcel gets past to a customer                                                                                                             |
| 5   | `warehouse-select`       | 2 Racks       | `SELECT … WHERE … ORDER BY`        | rack SQL; the robot fetches the boxes                                                                            | sql.js result vs the reference (`runSqlTask`)                                                                                                                                  |
| 6   | `warehouse-join`         | 2 Racks       | `JOIN`                             | joins orders with customers; the robot walks two racks                                                           | sql.js vs the reference                                                                                                                                                        |
| 7   | `warehouse-write`        | 2 Racks       | `INSERT`/`UPDATE`/`DELETE`         | `POST /orders` writes a row, a cancel deletes one                                                                | `check` query on the final table state                                                                                                                                         |
| 8   | `warehouse-index`        | 3 Rush hour   | `CREATE INDEX`                     | adds an index; the RPS slider shows the rack cooling                                                             | `EXPLAIN QUERY PLAN` says `SEARCH … USING INDEX`; result is still correct                                                                                                      |
| 9   | `warehouse-cache`        | 3 Rush hour   | cache with a `Map`                 | places a Cache shelf; writes `handle(request, cache, db)`                                                        | answers right, average ≤ goal ms (reuses `cacheRun`)                                                                                                                           |
| 10  | `warehouse-invalidate`   | 3 Rush hour   | stale cache, invalidation          | fixes the handler so a `POST` price change deletes the key                                                       | no stale answer after a write                                                                                                                                                  |
| 11  | `warehouse-queue`        | 3 Rush hour   | queues absorb peaks                | places a Queue belt and sets capacity and workers (budget 3)                                                     | peak at 3× capacity: 0 dropped, p95 ≤ goal                                                                                                                                     |
| 12  | `warehouse-balance`      | 3 Rush hour   | load balancing                     | places a Balancer; writes `pick(servers, request)` (least waiting)                                               | 0 dropped, no server over 100% load (reuses `balanceRun`)                                                                                                                      |
| 13  | `warehouse-transaction`  | 4 Reliability | race, atomic update or transaction | two robots grab the last box; learner rewrites the SQL as `UPDATE … WHERE qty > 0` or wraps it in `BEGIN…COMMIT` | `race.ts` runs every interleaving: never oversold                                                                                                                              |
| 14  | `warehouse-retry`        | 4 Reliability | retries, backoff, idempotency key  | writes `send(order, supplier)` against a flaky supplier (seeded failures)                                        | every order goes through, 0 double charges, retries ≤ limit                                                                                                                    |
| 15  | `warehouse-chaos`        | 4 Reliability | replicas, health checks            | adds a Replica; `pick` skips `down` servers; tries pulling plugs                                                 | check drops each node in turn: users served ≥ goal every time                                                                                                                  |
| B   | `warehouse-black-friday` | Boss          | everything                         | combines `allow` (rate limit), cache, queue sizing, health-aware `pick`, idempotency                             | ~60 s of simulated waves at 10× traffic, bots, a DB replica dying at 30 s, double-clicked payments: ≥ 95% of real customers get 2xx, 0 oversold, 0 double charges, p95 ≤ 1.5 s |

The boss plays its waves in the scene. There is no losing clock: "Check" runs the whole shift.
Aggregation (`GROUP BY`) is left out to keep 16; it is open question 4. Beating the boss draws the
khatam at the centre of the island's girih star.

### The 3D scene

- **Art.** The lantern-lit miniature of section 5.
  - The island's cut-away brick strata under a courtyard floor with painted aisle lines, the
    caravanserai arcade and gate as the dock, steel racks, safety stripes in saffron, a sardoba dome
    over the database.
  - Toon gradient map with vertex colours, ambient occlusion baked into vertex colours and blob
    shadows as instanced quads. No real-time shadows.
  - Emissive light only where it carries information: status lamps, heat, the selected pad. No
    decorative neon or floating particles, as the owner asked, so the spec's "industrial
    cyberpunk" is read as a restrained brick yard with working lamps.
  - Follows the theme through `useDayRef`/`SceneLights`: a night shift by lantern light by night, a
    skylit courtyard by day.
- **What moves.**
  - Parcels: one `InstancedMesh`, capacity 512, colour by method.
  - Status lamps: three instanced meshes (● ▲ ■).
  - Conveyor rollers: UV scroll on one material.
  - Robots: at most 6, instanced parts. They follow paths from the SQL plan or the cache and queue
    moves.
  - Machine heat: instance colour, bone, then saffron, then pomegranate, from per-tick
    utilisation; the DOM list shows the load as a number.
  - Machines rise out of the floor when placed (the measured ease of section 2, no back-out
    overshoot). A dropped machine goes dark with a ■ lamp.
- **Mutation, not re-render.** The timeline is mutated in `useFrame` from typed arrays, never
  through React state per frame.
- **Budget.** ≤ 100 draw calls, ≤ 60k triangles, one canvas, `dpr` [1, 1.5]. `frameloop` is
  "demand" when no shift is playing, "always" only while one plays.
  - `PerformanceMonitor`: on decline, drop the effects and lamp glow and set `dpr` to 1 (as in
    `coder-city-scene.tsx`).
  - Effects: the shared lazy chunk, bloom only (threshold ≥ 0.9), no tilt-shift, so it looks
    different from the city.
- **Fallback.** `warehouse-picture.tsx` draws an SVG of the same layout through the same camera
  numbers, with parcels as dots at the scrubbed moment. This reuses the idea in `server-room.tsx`,
  which places dots for one `time`.
  - It is the server-rendered first look, and it stays without WebGL 2, under reduced motion,
    after a lost context, or if the chunk fails (`SceneErrorBoundary`).
  - A visually hidden live region states what happened, for example: "Shift: 48 requests, 45
    answered 200, 3 dropped at server 3 (queue full). Rack users at 96% load."
  - The scene is decoration, `aria-hidden`; the DOM twin is the control surface.

### Checking and engines

All engines live in `lib/games/warehouse/`. They are pure, deterministic and free of Three.js, so
Node tests run them.

- `traffic.ts`: `requests()` moved from the old game (mulberry32 from the shared `lib/random.ts`),
  plus a generator `trafficFor(spec, rps)` with headers (token, role), body and idempotency key.
  `TICK_MS = 100`.
- `layout.ts`: blueprint, pads, pieces, budget, the conveyor graph, and validation (a missing link
  becomes a problem sentence).
- `simulate.ts`: a discrete tick simulation over the graph (gate, guard, router, cache, queue,
  workers or servers, racks). It produces packets with `status`, per-tick utilisation per machine,
  and failures (`down: { node, fromTick }`).
  - Learner functions are compiled with the existing `lib/games/compile.ts` (strict mode) and get
    copies of the request.
  - It generalises today's `routeRun`, `cacheRun` and `balanceRun`.
- `race.ts`: splits each robot's SQL into statements and groups `BEGIN…COMMIT` into atomic units.
  It enumerates every interleaving (two robots with a few units each is small) on a fresh sql.js
  database and checks invariants.
- `sql-floor.ts`: runs a rack mission through `runSqlTask`, then reads `EXPLAIN QUERY PLAN` and
  turns SCAN or SEARCH into the robot's path and the rows it touched.
- `judge.ts`: rules → `boolean[]` for the checklist, problems for the verdict, and progress,
  extending the existing `summarize`, `problemsOf` and `progressOf`. Adds p95, stale answers,
  oversell, double charges and survives-each-failure.
- **Worker.** `warehouse.worker.ts` is one worker per run, terminated after 5 s (`runner.ts`,
  copied from `dispatcher.ts`).
  - SQL missions import `sql.js` and its wasm first, then call `lockDown()`, as
    `lib/sandbox/runner.worker.ts` does: `lockDown` removes `fetch`, which the wasm load needs.
  - The run comes back as compact typed arrays for the timeline. Code runs only on "Run shift" and
    "Check", never while typing.
  - Errors are explained through the `Sandbox` messages (`describeError`).

### Reuse from the current game

Server Dispatcher (`lib/games/backend/`) is reused as follows:

- **Keep and move:**
  - `traffic.ts`: generator, `requests`, the bots idea.
  - `simulate.ts`: the logic of `routeRun`, `cacheRun` and `balanceRun`, the queue model with
    `QUEUE_LIMIT` and `SERVER_SPEEDS`, and `text()`.
  - `judge.ts`: `summarize`, examples with "more", the drop analysis.
  - The `dispatcher.ts` + `dispatch.worker.ts` + `protocol.ts` pattern.
  - The four stage solutions, which become missions 2, 9, 12 and the boss's `allow`.
  - Their stage tests, which become mission tests.
- **Keep as is:** `lib/games/compile.ts`, `lib/sandbox/run-sql.ts`, `lib/sandbox/lock-down.ts`. The
  pattern of `tests/e2e/backend-game.spec.ts`: no Three.js before the start rule, worker stops an
  endless loop, every language.
- **Must go:** GameHost hosting for backend (four stages, the boss clock); `server-room.tsx` as the
  scene; `Game.backend` messages; `quest-backend-*` as stage ids. Old facts stay in storage and
  nothing is taken away, as was done for Coder City.

### Files to create and delete

**Create:**

- `docs/superpowers/specs/2026-12-11-warehouse-server-design.md`
- `content/warehouse-schema.ts`: `WarehouseMission`, a union of `build` / `code` / `sql` / `race` /
  `boss`, with rules and keyLines.
- `content/games/warehouse.ts`: missions, starters, solutions, blueprints.
- `content/{uz,ru,en}/games/warehouse.ts`: title, goal, beats, success, three question hints, one
  sentence per check, pad and machine labels.
- `content/games.ts`: add `warehouseWordsIn`.
- `lib/games/warehouse/{traffic,layout,simulate,race,sql-floor,judge,view,progress,protocol,runner}.ts`
  and `warehouse.worker.ts`.
- A `warehouse` instance of `store/mission-store.ts` (`play-learn:warehouse`, prefix
  `warehouse-`).
- `components/games/warehouse/{warehouse-game,lazy-warehouse-game,warehouse-hud,mission-play,floor-view,warehouse-picture,floor-list,machine-tray,inspector,shift-controls,run-log,mission-list}.tsx`,
  using the shared `checklist.tsx`, `mission-briefing.tsx`, `tile-row.tsx` and `annotation.tsx`.
- `components/three/warehouse-scene.tsx` and
  `components/three/warehouse/{parcels,machines,robots,lamps}.tsx` (the gate from
  `lib/landmarks/`; the camera rig and effects from the shared kit).
- `messages/*.json`: a `Game.warehouse` namespace.

**Edit:**

- `lib/games/islands.ts`: `HostedIsland` drops `backend`.
- `lib/games/registry.ts`: remove `backend`.
- `components/games/game-picture.tsx`: remove `backend`.
- `app/[locale]/game/[island]/page.tsx`: render `LazyWarehouseGame` + `MissionList` for backend.
- `lib/game/stages.ts`: the warehouse's `{ ids, boss, store }` entry.
- `components/game/game-lobby.tsx`: rehydrate the warehouse store.
- `CLAUDE.md`, `README.md`.

**Delete:**

- `components/games/backend/` (`game.tsx`, `backend-stage.tsx`, `server-room.tsx`)
- `lib/games/backend/` (after the move)
- `content/games/backend.ts`, `content/{uz,ru,en}/games/backend.ts`
- `tests/lib/games/backend/`, `tests/e2e/backend-game.spec.ts`
- the backend entries in `tests/content/games.test.ts`

### Tests

- **Unit** (`tests/lib/games/warehouse/`):
  - Traffic determinism.
  - Layout validation and budget.
  - Simulation on hand-made layouts: routing, cache, queue drops, balancer, failures.
  - `race.ts`: the naive SQL oversells on some interleaving; the atomic and transaction versions
    never do.
  - `sql-floor` plan into path.
  - Judge sentences, p95, and the lobby's reading of the missions in
    `tests/lib/game/carousel.test.ts` and the stages test.
- **Content:**
  - `tests/content/warehouse.test.ts`, every language: 16 missions, ids, 2–4 beats ≤ 280
    characters, hints that are questions without keyLines, one sentence per rule.
  - `tests/content/warehouse-solutions.test.ts`: every starter fails, every solution passes, likely
    half-fixes fail, with real sql.js in Node.
- **E2E** (`tests/e2e/warehouse-game.spec.ts`):
  - Every mission is won in every language by typing the solution and placing pieces with the
    keyboard. No starter is accepted.
  - An endless loop is stopped after 5 s.
  - The live region speaks; the picture shows without WebGL and under reduced motion.
  - Every status shows its shape and its number, not only a colour.
  - No Three.js before the start rule.
  - axe in both themes; 44 px targets.
  - Update `responsive.spec.ts`, `game.spec.ts`, `island-carousel.spec.ts`, `helpers/progress.ts`
    and `supabase/critical-path.spec.ts` wherever they use `quest-backend-*`.

### Risks and open questions

1. **Shared mission store.** Decided: one factory, `store/mission-store.ts` (step M1), with
   `play-learn:city` unchanged.
2. **GameHost and the hint rule.** GameHost becomes dead once all four games are replaced; step Z
   deletes it.
3. **Interleaving cost.** Must stay small: cap at 3 units per robot and stop at the first
   oversell.
4. **Mission count.** Aggregation is dropped to keep 16. Add `warehouse-report` if 17 is
   acceptable.
5. **Boss payload.** The boss runs about 3,000 requests: keep the run as typed arrays, not
   objects.
6. **Pads, not a free grid.** A trade-off that keeps checks deterministic and accessible; the owner
   confirms in step 0.
7. **Mobile layout.** The inspector, tray and floor are cramped at 375 px. The floor goes on top
   with the panel below, and the tray scrolls horizontally.
8. **Lighthouse** on `/game/backend`: the page must stay server-rendered text plus the SVG, with
   the scene and sql.js lazy.

### Build order (one agent per step)

1. (W1) Design doc, `content/warehouse-schema.ts`, and `lib/games/warehouse/traffic.ts` +
   `layout.ts` + `simulate.ts` (moved from backend), with unit tests.
2. (W2) `race.ts`, `sql-floor.ts`, `judge.ts`, then `warehouse.worker.ts` + `runner.ts` +
   `protocol.ts`, with unit tests.
3. (W3) `content/games/warehouse.ts` (all 16 missions: starters, solutions, blueprints) plus
   `tests/content/warehouse-solutions.test.ts`.
4. (W4) Words in `content/ru`, then `en` and `uz`, plus the `Game.warehouse` messages, plus
   `tests/content/warehouse.test.ts`.
5. (W5, wiring) The warehouse's mission store instance, `lib/game/stages.ts`, the lobby,
   `islands.ts`, `registry.ts`, `page.tsx`, deleting the old backend game, and fixing the affected
   tests.
6. (W6) The DOM game: host, HUD with the tile row, mission play, floor list, tray, inspector, shift
   controls, run log, live region, SVG picture and `view.ts`.
7. (W7) The 3D scene: floor, machines, parcels, lamps, robots, heat, camera rig in quarter-turn
   mode, annotations, `PerformanceMonitor`, the shared effects.
8. (W8) Chaos mode, RPS slider, follow-a-parcel, and the Black Friday waves in the scene.
9. (W9) E2E spec, axe and responsive passes, `CLAUDE.md`/`README.md` sections, knip clean-up.

## 13. Appendix C: World Workshop (Мастерская Миров, Olamlar ustaxonasi)

### Concept and fantasy

The learner steps onto a warm, daylit workshop island floating in the sky, in the Game Dev
island's marigold and madder. A glowing **portal** stands in the middle, and four **stations** sit
around it on smaller islets joined by plank bridges: Physics, Game Loop (round the charxpalak water
wheel from the hero), Game Design, and 3D Studio. Every station is a workbench where the learner
tunes, assembles or codes one part of a game. Pressing **Play** switches from the **Scene view** to
the **Game view**, like a real engine, and unfolds that work into a small platformer level on the
station's own deck; the learner plays it right away with the lantern robot as the hero. Each
station's work is saved. In the boss, the learner combines all of it into a mini-game of their own,
publishes it into the portal, and then defends it against the **Lag**: a time-monster that floods
the game until the frames stutter, and loses only to real optimisation (object pools, instancing).
Progress is just missions done, laid as tiles. There is no XP, no stars, no streaks and no sound.

### What the learner controls in 3D, and how

- **Scene view (the editor):** a fixed isometric orthographic camera over the island, through the
  shared rig. Drag (mouse or one finger) orbits it within ±30°, and the wheel or a pinch zooms
  between two clamps. Clicking or tapping a station flies the camera to it over 1.1 s. Gizmos show
  each object's position, and **Debug** draws hitboxes, FPS, particle and draw-call counters. The
  required navigation lives in the DOM: the HUD's chips per mission, plus Tab and Enter. The 3D
  clicks are shortcuts, and the canvas is `aria-hidden`.
- **Game view (play):** on desktop, ←/→ or A/D run, Space/W/↑ jump, R restarts, Esc returns to the
  Scene view, and F1/`D` toggles Debug. On touch there are three 44 px buttons (◀ ▶ jump) under the
  view, shown on `pointer: coarse`. A perspective chase camera (fov 28°) follows the hero side-on,
  tilted 20° (the Physics Lab `view.ts` pitch), lerped on x and clamped to the level. Input is
  sampled once per fixed 1/60 s tick and recorded (`{tick, keys}`), so any run the learner plays
  can be replayed exactly by the engine.
- **Placement (stations 3 and 4):** a grid cursor on the deck. Arrows move it, Enter places or
  picks up, Q/E rotate, Delete removes. A palette offers platform, crate, coin, spike, lamp and
  camera. A pointer click on a tile does the same thing, and every move is announced in the live
  region (`aria-live`, the pattern of `components/world/scene-status.tsx`).
- **Annotation:** clicking any object in the Scene view draws the shared gilt callout with the
  parameter or code that drives it (`gravity: 9.8`, `move(body, dt)`, `collider: 1 × 0.5`).
- **Editing panel (right column, the Coder City layout):** sliders (stepped values like
  `KNOB_VALUES`), an ordering board for loop blocks, or `CodeEditor` (TypeScript), together with
  the checklist, Check, Play, Start over and free hints (`HintLadder` with no price).

### Worlds and missions

Ids are `workshop-<slug>` and must never be renamed. `?stage=N` counts missions from 1.

| #   | id                          | Station       | Teaches                            | Learner does                                                                                                                                                                                                            | Checked by                                                                                                                                                                              |
| --- | --------------------------- | ------------- | ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `workshop-gravity`          | Physics       | gravity vs jump speed              | sliders gravity (Moon/Mars/Earth/Jupiter) and jump                                                                                                                                                                      | ghost input script through the engine: lands on the far ledge, no bump on the beam (Physics Lab stage 1 course)                                                                         |
| 2   | `workshop-friction`         | Physics       | friction, momentum                 | sliders grip and run speed                                                                                                                                                                                              | ghost run stops inside the flag stretch (stage 2 course)                                                                                                                                |
| 3   | `workshop-mass`             | Physics       | F = m·a, mass                      | sliders crate mass and push force                                                                                                                                                                                       | crate comes to rest on the pressure plate, and the hero can still push it (a ≥ minimum)                                                                                                 |
| 4   | `workshop-formula`          | Physics       | formulas in code                   | TS: `jumpSpeedFor(height, gravity)` (√(2gh))                                                                                                                                                                            | unit tests on the function plus three runs onto ledges of 1, 2 and 3 m, each landing within 0.1 m of the top                                                                            |
| 5   | `workshop-loop-order`       | Game Loop     | input → update → collide → render  | order four blocks (keyboard ordering board); the water wheel turns one bucket per tick                                                                                                                                  | engine run with that pipeline: no fall-through, input latency ≤ 1 frame; wrong orders show visible artefacts                                                                            |
| 6   | `workshop-delta`            | Game Loop     | delta time                         | TS `move(body, dt)`                                                                                                                                                                                                     | Physics Lab stage 3 rule: runs at 30, 60 and 144 Hz land at the same moment (±`SAME_TIME`)                                                                                              |
| 7   | `workshop-fixed-step`       | Game Loop     | fixed timestep, accumulator, clamp | TS `frame(state, elapsed)` with an accumulator                                                                                                                                                                          | three seeded jittery frame-time traces produce identical tick counts and positions; a 2 s hitch is clamped (no spiral of death)                                                         |
| 8   | `workshop-engine-bug` (bug) | Game Loop     | debugging with hitboxes            | fix someone else's `update` (`\|\|` jump, `+=` gravity, friction without dt)                                                                                                                                            | the Physics Lab boss course and checks, now a debug mission with hitboxes on                                                                                                            |
| 9   | `workshop-feel`             | Game Design   | coyote time, jump buffer           | sliders in ms                                                                                                                                                                                                           | 10 seeded "human" bots (80–140 ms reaction) clear narrow ledges in ≥ 8 runs, and the cheat pit (coyote too long lets you walk on air) is still not crossable                            |
| 10  | `workshop-difficulty`       | Game Design   | difficulty curve, flow             | sliders enemy speed, gap width, checkpoints                                                                                                                                                                             | 40 seeded bots of 3 skill levels: novices finish ≥ 60%, experts ≥ 95%, novices die ≥ 1 time on average, deaths rise section by section, and no single section takes > 50% of all deaths |
| 11  | `workshop-rewards`          | Game Design   | rewards guide the player           | place coins on the grid                                                                                                                                                                                                 | every coin is reachable (engine reachability); a coin-following bot finds the hidden exit; spacing is 2–4 tiles                                                                         |
| 12  | `workshop-camera`           | 3D Studio     | camera, FOV, follow lerp           | sliders fov, height, distance, smoothing                                                                                                                                                                                | pure projection: hero and goal inside the frustum at every sampled frame of the ghost run, and the hero never jumps more than 15% of the screen in one frame                            |
| 13  | `workshop-shader`           | 3D Studio     | light, material, a "shader"        | TS `fragment(u, v, t)` returning `[r, g, b]` for the portal panel, plus a light-direction slider                                                                                                                        | 32×32 samples at t = 0 and 1 match the target pattern within tolerance; the hero's shaded colour keeps ≥ 3:1 luminance against the deck                                                 |
| 14  | `workshop-colliders` (bug)  | 3D Studio     | colliders vs meshes                | Debug on, resize the wrong colliders, place two missing platforms                                                                                                                                                       | the ghost route reaches the goal, and every solid object's collider is within 0.1 m of its mesh bounds                                                                                  |
| 15  | `workshop-time-boss`        | Boss: the Lag | publishing, pools, instancing      | phase A: publish a level built from your saved settings (it must be beatable: replay of your own recorded run, or the solver); phase B: TS `createPool()` with `acquire`/`release`, and mark static scenery `instanced` | deterministic cost model with 500 projectiles: allocations per tick after warm-up = 0, draw calls ≤ 20, and the published level is still beatable under the attack                      |

The Lag escalates every 20 s (more bullets, particles, coins). Its stutter on screen comes from the
cost model, not from real slowness. There is no clock to lose against, as with the Chaos Troll.
Beating it draws the khatam at the centre of the island's girih star.

**Share by link:** a published game is encoded in the hash (`/game/game-dev#play=<base64url JSON>`,
≤ 2 KB, so it is never sent to a server). `lib/games/workshop/share.ts` parses it strictly, and
"Copy link" uses `navigator.clipboard`.

### The 3D scene

- **Style:** the lantern-lit miniature of section 5, in daylight. The island rock comes from
  `createRockGeometry` (`lib/hero/island-geometry.ts`, or its successor in `lib/landmarks/`) with
  the hero's cut-away strata, toon materials from `components/three/code-islands/toon.tsx` and
  vertex-colour shading in the `islandColors["game-dev"]` marigold family, with madder accents, warm
  wood and brass. The portal's glow is the learner's own shader output. No neon and no floating
  particles for their own sake.
- **What moves:** the Game Loop station's charxpalak water wheel turns one bucket per simulated
  tick while playing; the Physics pendulum swings; the Design drafting table's blueprint redraws as
  the level changes; the 3D Studio's turntable turns its material sphere. The portal swirls with
  the learner's shader texture: a 64×64 `DataTexture` refreshed at about 10 Hz from the worker
  output, never GLSL written by the learner. On success the camera circles the station once. The
  scene follows the theme with `DayEasing` and `useDayRef`; lanterns come on at night.
- **Instancing:** one `InstancedMesh` each for tiles (capacity 512), coins (128), spikes, crates,
  projectiles (512) and blob shadows (a transparent quad; no real-time shadows). Particles, which
  are game content in the Lag fight, are one `Points` (≤ 600). Hitboxes are one `LineSegments`
  buffer updated in place. Nothing is rebuilt when sliders move: matrices and colours are mutated
  (`code-islands/mutate.ts`).
- **Budget:** ≤ 60 draw calls, ≤ 80k triangles, `dpr` [1, 1.5], `frameloop` `"demand"` off
  screen. `PerformanceMonitor` drops the effects and particles and sets `dpr` to 1. Effects come
  from the shared lazy chunk `components/three/effects.tsx`, off under reduced motion unless the
  effects switch is on.
- **Fallback:** `workshop-picture.tsx` is an SVG of the same model and camera (the `view.ts`
  projection), server-rendered in a box that never changes size. **The SVG is also a playable 2D
  side view.** Without WebGL 2, under `prefers-reduced-motion`, or after a context loss
  (`SceneErrorBoundary`), the mini-game still runs in SVG from the same engine state, with no
  camera fly-overs or idle animation. A mission is never gated on the scene.

### Checking and engines

All modules below are pure TypeScript with no imports beyond each other and `lib/random.ts`, so
they run in Node tests and in workers.

- `lib/games/workshop/engine.ts`: grows out of `physics.ts` (moved with `git mv`). Fixed-step
  simulation on a tile grid, the hero body, pushable crates with mass, coins, patrolling enemies,
  spikes, a goal flag, coyote and buffer timers, and an `InputScript` (`{tick, keys}[]`) in place
  of `jumpAt`/`brakeAt`. It keeps `simulate`, `reachedGoal`, `missOf`, `movement` and `controls`.
  The engine's own rules (collisions, landing) are never the learner's.
- `lib/games/workshop/loop.ts`: the frame pipelines for mission 5, frame-time traces (seeded
  jitter) and the accumulator harness.
- `bots.ts`: seeded bots by skill, on the shared `lib/random.ts`.
- `reach.ts`: reachability solver over jump arcs.
- `camera.ts`: perspective projection, unit-tested against three's `PerspectiveCamera`.
- `shade.ts`: samples the learner's fragment function.
- `cost.ts`: the Lag's cost model, which counts allocations through a tracked factory and counts
  draw-call groups.
- `judge.ts`: per-kind `problemsOf` and `progressOf`, extended from the Physics Lab judge, so every
  rule becomes one checklist sentence.
- **Code:** the learner writes TypeScript. It compiles with the sandbox's esbuild; add an exported
  `compileSource(source, "typescript")` to `lib/sandbox/client.ts`. The JS then goes to
  `workshop.worker.ts`, which calls `lockDown()`, compiles with `lib/games/compile.ts` in strict
  mode and runs. There is one worker per run, terminated after 5 s (`runner.ts`, the `lab.worker`
  pattern). Slider, placement and ordering missions run on the page; bot sweeps (missions 10–11)
  run in the worker too.
- **Determinism:** no `Math.random` and no wall clock. Seeds are part of the mission data. A
  human's recorded input replays identically.

### Reuse from the current game (Physics Lab)

- `physics.ts` becomes `engine.ts`; the courses `gap`, `slide` and `course` with their starters and
  solutions become missions 1, 2, 6 and 8.
- `run.ts`, `runner.ts`, `lab.worker.ts` and `protocol.ts` become `run.ts`, `runner.ts`,
  `workshop.worker.ts` and `protocol.ts`.
- From `judge.ts`: `outcomesOf`, `problemsOf`, `progressOf`, `SAME_TIME`. From `source.ts`:
  `parseSettings`. From `view.ts`: `project`, `camera`, `boxFaces`, `frameAt`, `pathOf`. From
  content: `KNOB_VALUES`, `PLANETS`, `GRAVITIES`.
- From `physics-lab-scene.tsx`: the robot mesh and the orthographic camera setup. From
  `sentences.ts`: the outcome-to-words mapping.
- The tests `physics.test.ts`, `stages.test.ts` and `view.test.ts` are adapted, and so is the
  slider helper in `game-dev-game.spec.ts`.
- What must go: `GameHost` use, `quest-game-dev-*` as the game's ids, `Game.physics`.

### Files to create and delete

**Create:**

- `content/workshop-schema.ts` and `content/games/workshop.ts` (missions, settings, scripts,
  starters, solutions, `keyLines`, seeds)
- `content/{uz,ru,en}/games/workshop.ts` (title, goal, beats, success, 3 hints, checks)
- a `workshopWordsIn` export in `content/games.ts`
- `lib/games/workshop/{engine,loop,bots,reach,camera,shade,cost,judge,run,source,share,view,model,progress,protocol,runner}.ts`
  and `workshop.worker.ts`
- a `workshop` instance of `store/mission-store.ts` (`play-learn:workshop`; besides `done`, it
  keeps the saved settings per mission for the boss)
- `components/games/workshop/{workshop-game,lazy-workshop-game,workshop-hud,station-panel,play-controls,ordering-board,placement-grid,workshop-view,workshop-picture,debug-overlay,boss-panel,view-toggle}.tsx`
- `components/three/workshop-scene.tsx` and
  `components/three/workshop/{stations,deck,portal,hitboxes,water-wheel}.tsx` (the wheel from
  `lib/landmarks/`)
- `Game.workshop` in all three `messages/*.json`
- `docs/superpowers/specs/2026-12-11-world-workshop-design.md`

**Edit:**

- `app/[locale]/game/[island]/page.tsx`: render the Workshop for `game-dev`
- `lib/games/islands.ts`: `isHosted` excludes `game-dev`
- `lib/games/registry.ts`: drop `game-dev`
- `components/games/game-picture.tsx`: drop the `LabPicture` entry
- `lib/game/stages.ts`: the workshop's `{ ids, boss: "workshop-time-boss", store }` entry
- `lib/game/carousel.ts`
- `tests/content/games.test.ts`, `tests/e2e/game.spec.ts`, `tests/e2e/responsive.spec.ts`
- `knip.jsonc` if the worker needs it
- `CLAUDE.md`

**Delete:**

- `components/games/game-dev/*`
- `components/three/physics-lab-scene.tsx`
- `content/games/game-dev.ts` and `content/{uz,ru,en}/games/game-dev.ts`
- the rest of `lib/games/game-dev/*` once it has moved
- `tests/lib/games/game-dev/*`
- `tests/e2e/game-dev-game.spec.ts`
- `Game.physics` in the messages

### Tests

- **Unit** (`tests/lib/games/workshop/`): engine collisions and an identical replay of a recorded
  input; the accumulator over jitter traces; bots and their seeds; reachability; projection checked
  against three; the shade sampler; the cost model (a naive spawner allocates, a pool does not);
  the judge's sentences; `share.ts` round-trip and rejection of junk or oversize input.
- **Content:** `tests/content/workshop.test.ts` checks, in every language, 15 missions, the ids,
  2–4 beats ≤ 280 characters, three hints that end in "?" and contain no `keyLines`, and one check
  sentence per rule, with Uzbek ʻ/ʼ and no typewriter apostrophe.
  `tests/content/workshop-solutions.test.ts` runs every starter (must fail) and every solution
  (must pass), plus likely half-fixes, in Node with the real esbuild.
- **E2E** (`tests/e2e/workshop-game.spec.ts`): every mission won in every language (sliders,
  ordering by keyboard, placement by keyboard, code); a starter refused; an endless loop stopped at
  5 s; keyboard play reaches the flag on mission 1 and the recorded run is accepted; the Scene and
  Game views switch by keyboard; the SVG fallback is playable with WebGL disabled and under reduced
  motion; three.js is not loaded before the start rule; a share link opens the published game; axe
  in both themes. Also add the game to the `responsive.spec.ts` widths.

### Risks and open questions

- **Shared progress store:** decided, one factory (step M1).
- **`GameHost` and the old stage ids:** step Z deletes GameHost once the last game has its own
  host.
- **Mission 10's "fun" metric** is a proxy. Its thresholds need tuning against real bot sweeps,
  recorded in the design doc as Physics Lab recorded its numbers.
- **Bot sweeps of 40 runs** must stay well under 5 s on a slow phone. Measure in a worker; lower N
  if needed.
- **The shader texture** is updated from a worker at 10 Hz. Watch GC on mobile and reuse one
  `Float32Array`.
- **Touch play** on a 375 px screen beside the editor: the view stacks above the panel. Check that
  the controls do not overlap the editor.
- **Reduced motion:** the owner confirms in step 0 that a 2D SVG play mode stands in for 3D.
  User-driven motion only.
- **Share links** carry no personal data, but a link can contain arbitrary text (the level name).
  Render it as text only, with a length cap.

### Build order (one agent each)

1. (K1) Design doc plus schema: `content/workshop-schema.ts`, the mission table, ids, thresholds.
2. (K2) Engine: `git mv` `physics.ts` to `engine.ts`; add the tile grid, crates, coins, enemies,
   input scripts and replay, with unit tests. Keep the old Physics Lab tests green until K12.
3. (K3) Loop, accumulator, bots, reachability and cost modules, with tests.
4. (K4) Camera projection, shade sampler, `share.ts` and the judge, with tests.
5. (K5) Mission data `content/games/workshop.ts` (starters, solutions, seeds) plus
   `workshop-solutions.test.ts`. Tune the thresholds.
6. (K6) Worker, runner and protocol, plus `compileSource` in `lib/sandbox/client.ts`.
7. (K7) Words: `content/{uz,ru,en}/games/workshop.ts`, `Game.workshop` messages,
   `workshop.test.ts`.
8. (K8, wiring) Host UI: `workshop-game.tsx`, HUD with the tile row, station panel, ordering board,
   placement grid, play controls, the Scene/Game toggle, the store instance, page wiring, lobby
   wiring (`stages.ts`, `carousel.ts`).
9. (K9) SVG picture and the playable 2D view (`view.ts`/`model.ts`, `workshop-picture.tsx`,
   `debug-overlay.tsx`).
10. (K10) The 3D scene: island, stations, the water wheel, deck instancing, portal texture,
    hitboxes, annotations, `PerformanceMonitor`, shared effects chunk.
11. (K11) Boss: publishing, the Lag's escalation, pool and instancing checks, share link.
12. (K12) Remove Physics Lab (files, messages, registry, picture, tests); e2e spec; update
    `CLAUDE.md` and the island-games design doc.

## 14. Appendix D: tests and files a redesign must update

From the design audit, with the decisions of this document applied.

### Hero and home

- `tests/e2e/hero.spec.ts`: the h1 "Play-Learn" inside `getByTestId("hero")` (still there,
  visually hidden); the link "Начать обучение"; `getByRole("img", { name: … })` now with the four
  translated names; the CTA leads to **`/ru/game$`** and the h1 "В какой мир сыграете?" (lines 24 to
  36); the button fits the first screen at 360×640 and 1366×650 with no sideways scroll.
- `tests/e2e/keyboard.spec.ts:87-95`: the CTA by keyboard leads to `/ru/game$`. Lines 97 to 110:
  the header links become "Игры" and "Справочник".
- `tests/e2e/hero-scene.spec.ts`: `data-scene` ready or static, `hero-illustration`,
  `scene-skeleton`; labels found by the new names (line 219) and by title (line 249); lines 86 and
  120 click the home page's track link "Web-разработка с нуля", which stays because the track list
  stays under the hero; scripts under 1.5 MB (line 275); `data-day` easing on the same canvas; no
  console warnings.
- `tests/e2e/home.spec.ts`: delete the crystal tests and "starts with no experience"; dark by
  default; body in Inter, headings in **Geologica** (or Unbounded, per step 0) with Cyrillic and the
  Uzbek signs; the primary CTA painted as the **glazed key** (bone by night, lapis ink by day)
  instead of electric blue; the no-WebGL test checks the hero still and the track link.
- `tests/e2e/accessibility.spec.ts:149`: the hero after the scene takes over.
- `tests/e2e/helpers/axe.ts`: `checkedByHand` drops `[data-direction] > span` and
  `#hero-title, #hero-title ~ p` (the names now sit on the plain background, outside the canvas,
  and the title is hidden) and `[data-testid="server-room"] text` (the old Backend game). The scan
  no longer paints the body as `--backdrop-worst` and no longer hides `body::before`,
  `.border-gradient::after`, `.lift::before` or `.reveal-word`; `[data-decoration]` stays for the
  girih pattern.
- `tests/lib/hero/`:
  - `illustration.test.ts`: names below the islands, outside the picture; the rete and the shadow
    discs drawn; both arrangements drawn; at most 1,200 faces per arrangement. Delete "a glow under
    every island", "every path drawn", "stars and clouds inside the stage".
  - `island-geometry.test.ts`: the new budgets (24,000 triangles in the scene LOD, the still LOD's
    faces), within the island's slot, deterministic.
  - `motion.test.ts`: the resting pose at t = 0; a full turn takes at least 20 s (48 s now); the
    bob stays within `BOB_HEIGHT` (0.06); the rete's turn; no parallax.
  - Delete `labels.test.ts`, `paths.test.ts`, `sky.test.ts`, `glow.test.ts`. Keep
    `camera.test.ts`, updated. Add `layout.test.ts` cases for `arrangementFor`.

### Design system and motion

- `tests/app/design-system.test.ts`: radii `rounded-xs`, `rounded-sm`, `rounded-tile`,
  `rounded-none` (and `rounded-full` only in the theme button); shadows `shadow-glaze`,
  `shadow-lifted`, `shadow-none`; no arbitrary colour, radius or shadow; `bg-card` only in
  `components/card.ts`; no `glass`, `bg-dir-wash` or `border-gradient` anywhere; `max-w-page` only in
  `app/global-error.tsx`, `components/page.tsx`, `components/site-header.tsx`; every page a
  `PageShell` or `ProblemPage`.
- `tests/app/theme-contrast.test.ts`: remove the cases that read `--aurora-strength`, `--tint`,
  `--wash-glow`, `--accent-*`, `--glass*`, `--backdrop-worst` and `--sky-top` (their regexes would
  throw "No --x"). Add: text on the glazed key in both themes, gilt as text and as the ring against
  background and card, the four `--dir-ink` on background and card, status colours on their tints,
  muted text on muted, foreground on the hero's girih disc at its strongest.
- `tests/app/motion.test.ts`: every `@keyframes` animates only transform, opacity, translate, scale
  or rotate; the keyframe floor lowered to 4; every `animation:`/`transition:` inside
  `no-preference` (page view transitions excepted); Motion users still mention `MotionRoot`,
  `reducedMotion="user"` or `useReducedMotion` (only `theme-toggle-motion.tsx` and
  `components/fx/motion.tsx` remain).
- `tests/lib/design-tokens.test.ts`: the hex mirrors of the new palette, neutrals, gilt and island
  colours.
- `tests/lib/theme/atmosphere.test.ts`: the new night and day looks; "stars at night, clouds by
  day" stays for the worlds' scenes (`Dome`), which keep their skies.

### XP, streak and sound

- `tests/e2e/responsive.spec.ts:145-192`: the header keeps its height while loading at seven
  widths, with the theme button's state as the hydration signal instead of
  `header.getByText(/XP/)`; the Uzbek header is as tall as the Russian one; one row.
- `tests/e2e/languages.spec.ts:352-370`: the number-format test moves to a number the site still
  formats (section 6).
- `tests/e2e/loading.spec.ts:100-118`: the lobby's skeletons (1), the slim summary's skeletons on
  `/tracks`, no header skeleton.
- `tests/e2e/game.spec.ts:69`, `:88`; `tests/e2e/world-levels.spec.ts:103`, `:120`, `:241`;
  `tests/e2e/city-game.spec.ts:68`; `tests/e2e/web-tasks.spec.ts`; `tests/e2e/world-blocks.spec.ts`;
  `tests/e2e/ai-game.spec.ts`, `backend-game.spec.ts`, `game-dev-game.spec.ts` (until their games
  are replaced): no XP or reward text.
- `tests/e2e/supabase/critical-path.spec.ts:21`, `:68`: rename and re-check as section 6 says.
- Unit: `tests/lib/progress/xp.test.ts`, `streak.test.ts`, `rules.test.ts`,
  `tests/lib/sync/account-stats.test.ts`, `tests/lib/sync/migration.test.ts`,
  `tests/store/progress-store.test.ts`, `tests/lib/games/hints.test.ts`,
  `tests/lib/game/carousel.test.ts`, `tests/lib/game/rewards.test.ts`,
  `tests/scripts/check-messages.test.ts` (section 6).
- Sound has no browser test. Its removal is `lib/sound.ts`, `store/sound-store.ts`,
  `components/sound-toggle.tsx`, the `Sound` messages in all three files and its entry in
  `layoutNamespaces`.

### Other gates

- `tests/app/i18n.test.ts`: every namespace a Client Component reads is handed to the browser, and
  no Cyrillic appears in code. The hero's names are rendered on the server and passed as props, as
  the labels are today; the new games' namespaces (`Game.forest`, `Game.warehouse`,
  `Game.workshop`) are handed over by `islandNamespaces` or its successor.
- knip: every file left unused is deleted in the same pass (the `components/fx/` list,
  `lib/confetti.ts`, `lib/celebrate.ts`, the sound files, `lib/hero/{paths,glow,sky,labels}.ts`,
  `components/three/glow-path.tsx`, `stage-rig.tsx`, `code-islands/bloom.tsx`,
  `content/directions.json`, `lib/content.ts`), and `lenis` leaves `package.json`.
- `app/sitemap.ts` and `sitePaths` in `lib/tracks.ts`: no route is added or removed, so the
  Lighthouse gate measures the same pages.
- Docs: `CLAUDE.md` (the overview's hero and game paragraphs, "Styling", "3D scenes", the header,
  progress, sync's account card, sounds, `celebrate`), `README.md`, and one-line "superseded"
  notes in `2026-12-07-soft-visual-language-design.md` and `2026-12-01-hero-islands-design.md`.
