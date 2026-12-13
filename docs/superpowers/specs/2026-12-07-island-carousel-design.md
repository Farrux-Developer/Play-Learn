# The island carousel of the Code Islands lobby: design

The user described the screen on 2026-12-07 and settled its open questions in a second message.
What neither message states is Claude's call, marked **(call)**.

## Intent

"Choose your island" comes before the game. The lobby's grid of four radio cards becomes a
carousel: one large island in the centre, its neighbours partly visible at the sides, smaller,
dimmed and turned a little. Each island is a live, slowly turning 3D picture of its biome, so the
choice itself shows what the island is. An info panel under it says what the learner gets, and
"Play" flies into the island and on into the game.

## Goals

- Swipe or drag, the arrow keys, or on-screen arrows switch islands, with inertia and a spring,
  snapping to the nearest island.
- The previews: Web blue, floating browser windows and HTML tags; AI purple, a glowing network of
  nodes; Backend emerald, server blocks with blinking LEDs; Game Dev amber, a gamepad and
  crystals. Procedural, low-poly and toon, soft glow, bloom.
- One shared canvas, not four WebGL contexts. Islands away from the centre render at low detail.
- The info panel, in uz, ru and en: name, difficulty, number of stages, estimated time, a progress
  bar ("2 of 3 stages"), XP earned (removed on 2026-12-11, `2026-12-11-no-points-design.md`), one line of what the island teaches, and, as a small second
  line, the matching track's lessons done (it is one count over data the page has).
- "Play" starts the first unfinished stage; on an island whose stages are all won it opens a
  stage picker.
- A "Recommended" badge on the next suggested island, a crown on islands whose boss is beaten.
- The game's biomes take the carousel's colours from shared tokens.

## Non-goals

- No new content: an island still has three stages.
- No hard locks: every island is open, so evaluators can see everything. `LOCK_ISLANDS = false`
  in `lib/game/carousel.ts` switches on sequential locking (an island opens when the boss of the
  one before it is beaten), with its lock and its requirement in the panel, without refactoring.

## Anti-goals

- The lobby must not get slower: mobile Lighthouse on `/game` may not fall below its value before
  the change. Measured before and after, five runs a page, medians reported.
- No text over the canvas: what is read is in the panel, where contrast can be judged.

## Constraints

- The site's scene rule: a still picture first, the 3D scene once the visitor has interacted or 4
  seconds after `load` (`useDeferredScene`). The pictures stay without WebGL 2, under reduced
  motion, and when the scene fails.
- Three.js only in `components/three/`; Rapier only in the game's chunk.
- Every string in three languages; Uzbek must fit the panel and the button at 375 px.

## Approaches

1. **One scene with the four islands on an arc (chosen).** The camera stays; the islands move to
   the places the carousel's position gives them. One context, one bloom pass over everything,
   and the fly-in is the camera moving into the centre island.
2. **drei `<View>` per island.** Four scissored views on one canvas. A bloom pass per view does
   not compose with scissoring, and the neighbours' turn and fade are harder to do across view
   borders.
3. **Four canvases.** Four WebGL contexts: ruled out by the request.

## Design

- **Motion (call).** One number, the position (a fractional island index), with a velocity.
  Dragging moves it by the pointer's distance over the slide width; release keeps the pointer's
  speed for a quarter of a second to choose the island to snap to (inertia), and a spring
  (stiffness 170, damping 26) carries it there. The carousel wraps, so each island has a
  neighbour on both sides. Under reduced motion it jumps. The pictures and the scene read the
  number each frame; React renders only when the centre island changes.
- **Layout by offset from the centre (call).** Offset 0: full size and bright. Offset 1: 40%
  wide off the centre, 60% of the size, turned 25 degrees towards the centre, dimmed to 45%.
  Beyond 1.6 an island is hidden.
- **Still pictures (call).** One SVG per island: the island in its three colour tokens and a
  flat sign of its preview (a browser window, three linked nodes, a server rack, a gamepad).
- **Scene (call).** Each preview has a full version and a low one: the full one turns, animates
  its pieces and glows; the low one has fewer faces and is still. Which one shows follows the
  offset. Bloom only while the effects are on and the frame rate holds. The scene is decoration,
  hidden from assistive technology; a live region names the island in the centre.
- **Accessibility (call).** The carousel is a focusable region with the carousel role
  description: arrow keys and 44 px buttons. Clicking a side island brings it to the centre.
- **Recommended (call).** The island of the stage won last, if its boss is not beaten; else the
  first island, in the order of the tracks, whose boss is not beaten. None once all are beaten.
- **Difficulty and time (call).** Web easy, AI medium, Backend medium, Game Dev hard; about 15,
  20, 20 and 25 minutes for the three stages.
- **Colours (call).** Three tokens per island, `--island-<slug>`, `-side` and `-rock`, in
  `app/globals.css`, mirrored in `lib/design-tokens.ts`; a test keeps them in step. The biomes,
  the previews, the pictures and the island paints of the robot use them.
- **Fly-in (call).** The camera moves into the centre island in 0.9 s while the others sink and
  fade, the viewport fades to the sky, and the game takes over. The island's content and the
  game's scene load while it flies. Under reduced motion, or without the scene, the game starts
  at once.

## As built

- **Spacing.** At 62% off the centre a neighbour stood wholly outside a phone's carousel, so the
  side islands stand 40% off it: partly visible at every width.
- **The scene.** An orthographic camera whose unit is one unit of the still picture, worked out
  from the canvas's size the same way CSS fits the picture, so the canvas cross-fades in over the
  pictures in place. The islands are lit with white light in both themes (softer by day): the
  game's warm sunset turned the purple island pink. The side islands are darkened through a `dim`
  uniform that every toon material of an island shares (`components/three/code-islands/toon.tsx`),
  the scene's version of the pictures' CSS brightness. The centre island shows its full version
  (moving pieces, glowing parts for the bloom) and turns; the sides show a low one, still, of a
  few faces. The bloom is a lazy chunk, loaded only while the effects are on and the frame rate
  holds.
- **Fly-in.** The camera's zoom grows sevenfold in 0.9 s while the other islands sink and go dark;
  the sky fades in over the view from 0.7 s, and at 1 s the game takes over from it, its island
  and scene having loaded during the flight. A flight whose island fails to load puts the view
  back.
- **Before saved progress is read** the carousel shows the first island and the panel keeps the
  place of the progress with a skeleton; once it is read, the carousel jumps (it does not slide)
  to the recommended island, and announces nothing until the learner moves it.

## Left to the builder

The exact shapes of the previews, the panel's layout, and the wording in the three languages.
