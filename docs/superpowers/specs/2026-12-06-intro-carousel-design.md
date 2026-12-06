# The intro carousel: design

The user asked for it on 2026-12-06: the home page's hero becomes a 3D carousel of the four
directions, and the page around it is laid out again so that a newcomer understands it at once.
The scope, in the user's words: do not break the intro scene with the islands or the progress
logic; change only the design system and the layout. Everything below that the request does not
state is Claude's call, marked **(call)**.

## Intent

In the middle of the hero, four large procedural objects stand on a ring that turns slowly:

- Web: a floating browser window with live tags.
- AI: a neural network of glowing nodes and links.
- Backend: a stack of server blocks with blinking lights.
- Game Dev: a gamepad over a crystal.

The style is low-poly, glass and glow, with `@react-three/postprocessing` for Bloom and a light
Vignette and nothing else.

How it behaves:

1. It turns by itself. A drag or a swipe turns it with inertia. Hovering an object highlights it
   and shows its name and a short description.
2. A click flies the camera to the object. The others move away and fade, the scene takes the
   direction's colour, and the page changes to the direction's page without a seam (View
   Transitions). Going back plays the same flight in reverse.
3. The arrow keys turn it and Enter opens the direction in front. A list of four links under the
   canvas does the same.
4. On a phone the scene is lighter: fewer particles, a device pixel ratio of 1.5 at most, and
   swipe.
5. The scene loads after the first paint, so the heading and the button are static HTML and the
   LCP element. It is a dynamic import, renders on demand outside interaction, and
   `PerformanceMonitor` lowers the pixel ratio and turns Bloom off when frames are slow.
6. Without WebGL, a CSS carousel of four cards does the same, with the same transitions.

The page around it, in the user's words: in five seconds a newcomer understands "learn IT by
playing". Without signing up, the first action leads to a first task that takes 30 to 60 seconds,
and the first XP comes within the first minute. The page shows the path from zero to professional:
four directions, levels and progress. It must feel well made, with no empty cards. The design
system continues the islands' language (glow, depth, the direction colours), and the cards below
must not look like a template.

Done means: no white flash between the intro and a direction's page; 60 FPS on a mid-range laptop;
no empty blocks; text at 4.5:1 or better; CLS 0; Lighthouse no worse than before; and the six checks
of CLAUDE.md pass.

## Non-goals

- New progress rules. XP, levels and the facts model stay as they are; the page only shows them.
- A mini-level made for the home page. The "first mini-level" is the first task of the first
  lesson, which already exists and is checked in the browser **(call)**: it gives 20 XP in about a
  minute and needs no new content in three languages.
- Model files. Every object is built from Three.js primitives in code, like the islands before.

## Approaches

### What stands in for the scene

The old hero drew its islands on the server as an SVG, projected through the scene's resting
camera. That picture cannot turn, so it cannot stand in for a carousel. **(call)** The stand-in is
four HTML cards placed by the same projection: `lib/hero/camera.ts` projects a point exactly as
Three.js's `Vector3.project` would (a unit test compares the two), and `lib/hero/ring.ts` turns a
slot's angle into a CSS transform. The cards are drawn by the server at the ring's resting pose, so
a page without scripts shows the carousel, and the scene, once ready, cross-fades in over cards
that stand where its objects stand.

The stage has a size of its own (an aspect ratio per breakpoint, `@container-size`) and the cards
move by `cqw` and `cqh` transforms, so nothing the carousel does can move the page: CLS stays 0.

### One motion for both

The ring's motion is one plain object, `CarouselDriver` (`lib/hero/driver.ts`), with no React and
no Three.js: the spin with its inertia (`lib/hero/spin.ts`), the flight (`lib/hero/flight.ts`),
the island under the pointer and the island in front. The cards' requestAnimationFrame loop ticks
it while the scene is not shown, and the scene's `useFrame` ticks it once it is. Drag, keys,
hover and click all talk to the driver, so the cards and the scene can never disagree, and the
scene can take over in the middle of a turn without a jump. React reads only what it shows (the
island in front, the one hovered) through `useSyncExternalStore`.

### The transition to a direction's page

React 19.3's `<ViewTransition>` with a shared name **(call)**. During the flight a veil in the
direction's colour rises over the page (`components/hero/direction-veil.tsx`); the track page has
a band in the same colour at its top (`components/tracks/track-band.tsx`), and both carry the name
`direction-veil`. When the router commits the new page, the browser morphs the veil into the band.
The old and new roots do not cross-fade (`:active-view-transition-type(intro-enter)` turns their
animation off), so the only thing that moves is the colour, and no frame shows a bare background:
there is no white flash in either theme.

Going back is the same morph the other way. A track page watches for a traversal while it is
shown (`lib/hero/return-trip.ts`); the home page that renders next opens at the island, in the
direction's colour, and flies back out. It listens to the Navigation API's `navigate` event,
which comes before `popstate`: the router hears `popstate` first and hides the track page at once,
which removes a listener that waits for `popstate`. Browsers without the Navigation API fall back
to `popstate`. The trip is kept in memory, so a page loaded afresh starts at rest.

### Post-processing

`@react-three/postprocessing` (with `postprocessing`) for Bloom and Vignette, as the request names
it. The glow comes from materials that are not tone-mapped and are brighter than 1, so a Bloom
threshold of 1 picks out exactly them and leaves the rest of the scene untouched. On a phone, and
whenever `PerformanceMonitor` reports slow frames, the composer is not rendered at all.

## The design

### The hero

From the top: the site's name, the heading ("Learn IT by playing" in each language), one sentence,
and the call to action, "First task", which leads straight to the first task of the first lesson
of the Web track, with the note "about a minute · +20 XP · no sign-up". Then the stage, then the
caption (the name and description of the island in front or under the pointer, in a box of fixed
height), then the four links, each with its direction's dot.

The stage is a group with the role description "carousel" and a hint that names the keys. The
island that comes to the front is announced through a polite live region once the arrow keys have
turned it, and no longer once the stage loses focus, so the automatic turning does not talk over
the page.

### The scene

`components/three/carousel-scene.tsx` and `components/three/carousel-objects.tsx`:

- The four objects stand on low-poly rocks (`lib/hero/island-geometry.ts`, under 120 triangles
  each) on a ring of radius 3.2, with a faint path between them, the stars and clouds of
  `lib/hero/sky.ts`, and sparkles (24 on a phone, 70 elsewhere).
- Glass is `MeshPhysicalMaterial` at 38% opacity; glow is `MeshBasicMaterial`, not tone-mapped,
  pulsing.
- Hovering an object scales it a little and brightens its glow. The cursor is a pointer there and
  a grab hand elsewhere. A drag that moved more than 6 px is not a click.
- The flight: the camera moves from its resting pose to just in front of the island in 1.1 s
  (ease-in-out cubic), the other islands move out, shrink and fade, and the sky takes the
  direction's colour. The veil starts at 0.45 of the flight.
- The day and the night are the same scene, eased by `DayEasing` like every scene of the site.
- The pixel ratio is 1 to 2, 1.5 at most on a phone, and 1 with low quality.

### What the page holds below the hero

- **How it works**: three steps (pick a direction, solve a task in a minute right in the browser,
  earn XP and levels and review in Code Quest), each a card with its number.
- **The path**: the four tracks, each card topped with its direction's colour and icon, listing its
  modules in order, so that the page shows the way from the first lesson to the last.
- **The crystal and your progress**, as before.

### The track page

The header of a track's page sits on its direction's band (the end of the morph), and holds a
"first step" card: the first task the learner has not solved yet, with its lesson and its XP, and
a button that leads to it. With every task solved it suggests the game. It is always three lines
high, so it never jumps when saved progress arrives.

### Direction colours

`components/tracks/direction-style.ts` gives each direction its token (Web `primary`, AI
`secondary`, Backend `success`, Game Dev `warning`), its icon, its border and its tint. Cards, the
links, the veil, the band and the scene all take them from there, and the scene mirrors the same
colours through `lib/design-tokens.ts`.

## Tests

- Unit: the projection against Three.js, the ring, the spin, the flight, the driver, the motion,
  the rock geometry and the sky (`tests/lib/hero/`).
- Browser: `hero.spec.ts` (the first screen, the call to action leading to the first task, the
  keys, the caption under the pointer), `hero-scene.spec.ts` (the deferred start, the skeleton,
  reduced motion, a lost context, scripts that fail, rendering only while visible, drag, resize,
  the 1.5 MB budget, the theme, no console errors), and `hero-flight.spec.ts` (the flight and the
  band, the reverse flight on Back, the reduced-motion shortcut, and no white flash: the mean
  brightness of the window, picture by picture, stays dark there and back at night).
- The accessibility sweep checks the page in both themes. Only the names on the carousel's cards
  are checked by hand, because the cards overlap and axe gives up on covered text.

## What the numbers cost

Measured on a production build: the scene downloads 1.09 MB of scripts once it starts (the
budget is 1.5 MB). Its own chunk, with the objects, drei's sparkles and the post-processing, is
140 KB (47 KB gzipped). Nothing of the scene is in the page's initial scripts.

## What is left to the builder

- 60 FPS on a mid-range laptop could not be measured here: the test browser draws WebGL on the
  processor. The scene is built for it (a few hundred triangles per object, one composer pass with a
  mipmap blur, rendering on demand when idle, `PerformanceMonitor` as the fallback),
  but it needs a look on real hardware.
