# The warm diorama: design system (part 1 of 8)

Date: 2026-12-13. The owner asked for one art direction, "a warm premium 3D diorama, an expensive
board game": matte clay, wood and matte plastic, soft daylight, soft shadows, rounded forms, no
neon or glow. It replaces the look of `2026-12-11-redesign-design.md` (Koshin). The hero's islands,
the lobby's carousel and the games are not redrawn here; later parts do that.

## Decisions

- **Colour** (`app/globals.css`): cream and sand with graphite ink by day, warm graphite by night.
  Day is now the default. One accent per direction: coral (Web), deep teal (AI), amber (Backend),
  moss (Game Dev). Wood is the single interface accent (focus, active).
- **Type** (`app/fonts.ts`): Comfortaa 700 for headings, Onest for text. Both have ʻ, ʼ and
  Cyrillic. Nunito draws ʻ away from its letter and Rubik lacks it.
- **Tokens:** radii 5, 10 and 20 px; shadows `clay` (resting) and `lifted`; curves `soft`, `press`
  and `turn`; Tailwind's 4 px spacing step.
- **Parts:** clay keys that lean toward the pointer, a custom cursor with button, card and 3D
  object states (`lib/pointer.ts`, mouse only), lines that rise (`components/fx/rise-lines.tsx`),
  Lenis on the home page and the catalog, a preloader with a CSS 3D character on the home page
  (`lib/preloader.ts`), and the character again on the 404 page.
- **Navigation:** Home, Learn, the language; the day and night switch stays. The reference left the
  header; its routes and lessons stay.
- **Home:** header, name and line, button, the four islands, footer.
- **Removed:** the results block, active days (the streak's record), paid hints (XP's price), and
  the database view that counted XP (`20261213000000_drop_points.sql`, to be applied by hand to a
  hosted database).

## Dependency

`lenis` (about 6 KB gzipped) eases the wheel, which CSS cannot. It is a lazy chunk, loaded by the
scene start rule and never under reduced motion, so no first load includes it.
