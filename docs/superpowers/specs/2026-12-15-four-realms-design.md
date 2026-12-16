# Four Worlds: the redesign of every page

Date: 2026-12-15. Replaces the look of `2026-12-13-diorama-design-system.md` and the 3D home hero of
`2026-12-11-redesign-design.md`, section 3. Nothing else changes: the routes, the three languages,
the games' logic, progress and its sync, the course.

## 1. The idea

Each direction of learning is a world of its own, with an illustrated picture, a name and two
colours:

| Direction | World     | Colour 1  | Colour 2  | Uzbek / Russian / English                            |
| --------- | --------- | --------- | --------- | ---------------------------------------------------- |
| Web       | `web`     | `#5ab7ff` | `#ffc9a8` | Samoviy qalʼa / Небесная цитадель / Sky Citadel      |
| AI        | `ai`      | `#a98bff` | `#f08cff` | Neyron bogʻ / Нейронная роща / Neural Grove          |
| Backend   | `backend` | `#36d6a0` | `#e0903c` | Chuqur temirxona / Глубокая кузница / Deep Forge     |
| Game Dev  | `game`    | `#ff6a4d` | `#ffb547` | Piksel chegarasi / Пиксельный рубеж / Pixel Frontier |

The words are in `messages/*.json`, namespace `Realms` (`place`, `mood`, `label`).

- The home page is a panorama of the four worlds. Its headline has one fragment in the gradient, its
  one button leads to `/play`, and each world's name stands on the panorama where the world lies, a
  link to its track.
- A track's page is its world, full-screen: the picture sharp, the header on a dark scrim.
- Every other page stands on a world's picture, soft (as if blurred by 24 px), darkened, fixed, under a veil and a
  vignette, and takes its colours. A page of no world (the catalog, the hall, the errors) stands on
  the map of the hub and takes coral to amber, `#ff7a59` to `#ffb547`.
- Moving between worlds is a journey: the old world's picture pans out and the new one pans in (view
  transitions with the class `realm-pan`), and a catalog card's title travels into the track page's
  title (`RealmShare`, a shared `<ViewTransition>`).

## 2. How a page names its world

`lib/realms.ts` lists the worlds and maps a slug to one (`game-dev` is `game`). `PageShell realm`
puts `data-realm` on `<main>`. CSS reads it with `:root:has(main[data-realm=…])`, so the colours are
right in the server's markup, before any script; `RealmSync` copies it to `<html data-realm>` for
code and for browsers without `:has`. React keeps the previous page's `<main>` in the DOM, hidden
with an inline `display: none`, after a navigation; the selector skips it, or the last world's
colours would stay.

A world sets `--realm-1`, `--realm-2`, `--realm-bg`, and from them the key (`--primary`), the accent
(`--wood`) and the focus ring.

## 3. The pictures

The files are in `Maps/` under the names of the brief: `hero-panorama`, `realm-web`, `realm-ai`,
`realm-backend`, `realm-game`, `hub-map`. `components/realm/realm-images.ts` imports them
statically, which gives next/image their sizes and a blurred placeholder, and serves them as AVIF
or WebP. To change a picture, replace its file under the same name. A phone version (9:16) is an
optional `mobile` entry, drawn through `<picture>`; the panorama's depth layers are optional
`layers`, which scroll at their own speed. The pictures supplied are 1344 × 756 (the panorama
1728 × 576); none is a phone version, and the panorama has no layers yet.

`RealmBackground` draws a picture in two ways: `scene` (sharp, in its box) and `ambient` (fixed,
blurred, darkened). Every picture is decoration: `aria-hidden` and `data-decoration`, which the
accessibility scan hides. Only the panorama is fetched first (`fetchPriority="high"`).

The softness costs nothing to draw: the backdrop is fetched about 48 px wide and the browser
stretches it over the screen. The first version blurred it with CSS (`filter: blur(24px)
brightness(0.5)`); that filter is redrawn on every frame of every animation of the page, and in
headless Chrome, which draws on the CPU as a cheap phone does, it held the headline's 640 ms rise
to five seconds. The darkening moved into the veil (84 % by night, up from 66 %, for the same
darkness over a picture that is no longer dimmed). The picture and the grain are layers of their
own (`will-change: transform`), drawn once.

## 4. The design system

- The night is the default: background `#0a0d1c`, text `#f4f1ff`, muted text at 68 %. The day is a
  dawn over the same worlds: a light veil over the pictures, dark inks.
- Glass: a fill of white at 7 %, a blur of 18 px, an edge of 1 px at 14 %, light along the top edge.
  `scrim` is a dark pane for text over a sharp picture.
- Radii: cards 26 px, buttons 999 px (pills), chips 12 px.
- The gradient fills two things only: the main button (`realm-key`) and one fragment of a headline
  (`text-realm`). By day the fragment is the world's ink, plain.
- Fonts: Unbounded for headings, Onest for text, `latin` and `cyrillic`. Both `latin` files hold ʻ
  and ʼ. Their `latin-ext` and `cyrillic-ext` files (Cyrillic Uzbek among them) are declared and
  load only for a page that writes one of their letters; the site's Uzbek is Latin.
- The hero headline is `clamp(2.6rem, 7vw, 6.5rem)`, line-height 1.
- An SVG grain at 6 % lies over every picture. No neon glow.

## 5. Contrast

Text must reach 4.5:1 everywhere. The worst cases, worked out from the tokens and checked by
`tests/app/theme-contrast.test.ts`:

- Glass over the veiled picture, taking the picture as white by night and black by day under the
  veil: muted text and every world's ink stay at 4.5:1 or more. That is why the night's AI and Game
  Dev inks are lighter (`#bba4ff`, `#ff9278`) and the day's inks darker than the worlds' colours.
- The scrim over pure white: the night's text and muted text stay above 4.5:1.
- The key: the night's ink on either end of every world's gradient, 6.8:1 at the worst (`#ff6a4d`).
- The gradient fragment by night: its darkest end on the lightest sky behind a headline, 6.1:1.

axe cannot judge text over the pictures or a gradient; `tests/e2e/helpers/axe.ts` lists the key and
the fragment with these worst cases. A world's band on a card is a border image, not a background,
so that axe goes on judging the text inside the card. A HUD over a canvas is opaque (`hud`).

## 6. What was removed

The 3D home hero (`components/hero/`, `components/three/lazy-islands-scene.tsx`) and its tests. The
islands' model (`lib/hero/`, `lib/landmarks/`, `components/three/islands-scene.tsx`) stays: the tour
uses it. The header no longer sticks to the top: over the home page's night panorama, the dawn's
glass header would have carried dark text on a dark picture.
