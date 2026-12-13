# Code Islands, the game at `/game`: design

The user asked on 2026-12-07 to replace the platformer of grey tiles and a capsule
(`2026-12-05-code-quest-design.md`) with an attractive 3D game, "Code Islands": an adventure over
floating islands, an island per field of IT. Asked what it is for, they answered "get to work",
so everything the request does not state is Claude's call, marked **(call)**.

## Intent

The request, in short: a stylised low-poly look (soft gradients, rim light, outlines, coloured
shadows, cheap water and cloud shaders, glowing particles, bloom); a procedural robot that idles,
leans into its run, kicks up dust and shows joy and error with its eyes; a biome per direction that
follows the day and the night; knowledge modules that open a mini-challenge (put code blocks in
order, assemble a scheme, find a bug) instead of a four-option question; puzzle platforms and blocks
to push; a bug monster at the end of an island, beaten by solving tasks; XP, cosmetics for the
robot and skill badges; and a budget: instancing, LOD, adaptive quality, the game's code loaded
only on its route, preloaded on hover, under 2 MB of assets, 60 FPS on an average laptop and 30 on a
phone.

Done means: an island can be played from start to finish, its XP syncs, and the game is usable from
the keyboard, with reduced motion and with the effects switched off.

**(call)** The game stays what Code Quest was for: a reason to come back to the course. It repeats,
it does not teach. A wrong attempt explains, and can be tried again at once.

## Goals

1. Four islands, one per track (Web, AI, Backend, Game Dev), each with its own biome. An island is
   three stages; the third ends with the bug monster.
2. Modules of three kinds, all usable with a pointer, a finger or the keyboard alone:
   - **order**: lines of code shuffled, put back in order (dragged, or moved with buttons);
   - **scheme**: parts placed into the slots of a diagram joined by arrows;
   - **debug**: the line with the bug picked, then its fix.
3. Stage 2 has a block to push onto a plate, which raises the bridge to the rest of the stage.
4. The robot: rounded shapes, an idle bob and a blink, a lean into the run, dust at its feet, eyes
   that smile at a solved module and cross at a failed one, in the chosen paint.
5. (Superseded on 2026-12-11: XP and the badges were removed, `2026-12-11-no-points-design.md`.)
   Rewards: the XP of the existing facts; a badge per island beaten, one for the first stage and
   one for all four; a paint per island beaten and a gold one for all four.
6. A switch for the effects (bloom, particles, water motion). It starts off under
   `prefers-reduced-motion`, which also stops the camera easing.
7. Adaptive quality: when the frame rate falls, the pixel ratio drops and bloom goes.
8. A joystick and a jump button on touch screens.

## Non-goals

- New material: modules repeat the course's topics; no lesson changes.
- Saving a run in progress, sound, leaderboards, more than three stages an island.
- Meshes, textures or audio from files: everything is built in code, so the asset budget is the
  game's JavaScript and WebAssembly (Rapier, about 2 MB before compression, as before).

## Anti-goals

- XP from replaying. XP stays per stage, once (`quest-<track>-<stage>`, 40 XP).
- A heavier lobby or any other page: the scene, the physics and the islands' content load on
  "Play" (or a little before, when the button is hovered or focused).
- A challenge that needs fine motor skills: every drag has a button or a key that does the same.

## Constraints

- CLAUDE.md, as for Code Quest: Three.js only in `components/three/`, no deprecated Three.js APIs,
  no `any`, every text in `messages/`, the six checks, Lighthouse on `/game`, axe and the Tab walk.
- **No migration (call).** Stages are the levels of Code Quest under the same ids, so the database,
  its view and the XP rules stay as they are. Badges and paints are derived from those facts, so
  they sync with them. The chosen paint and the effects switch are a preference of this browser,
  kept in `localStorage`.
- One new dependency: `postprocessing` 6.39 (peer `three` from 0.168 to below 0.188) for bloom. It
  has no dependencies of its own and loads only in the game's chunk. **(call)** Not
  `@react-three/postprocessing`: it adds `n8ao` and `maath` for what thirty lines do here.
- drei, already a dependency, gives `PerformanceMonitor`, `AdaptiveDpr`, `Detailed` (LOD) and
  `Outlines`. **(call)** No `Bvh`: the game casts no rays (the ground under the robot is worked out
  from the stage's data). No KTX2: there are no textures to compress; the toon ramp is a 4-pixel
  texture made in code.

## Approaches

**A. Keep the engine of Code Quest and replace what the learner sees and does (chosen).** The
fixed-step Rapier world, the analytic ground, the reducer and the lobby's shape stay; the scene is
rebuilt as islands, the robot replaces the capsule, modules replace fragments, and the reducer
learns challenges and the boss. Proven reachability tests carry over. Smallest risk for the asked
look and features.

**B. A new game with a character controller and free camera.** More freedom of level design, but
it rewrites what already works (fixed step, carrying platforms, tests) and gains nothing the
request asks for.

**C. Modules as full lesson tasks (editor and sandbox).** Closer to the course, but a task needs an
editor and seconds of compiling: wrong for a phone in the middle of a jump.

## Design

### Islands and stages

- `content/island-schema.ts`: an island has its track's slug, its name, its boss (a name and two
  challenges, its phases) and three stages of challenges: two, two and one.
- The content exists once per language, `content/<language>/islands/<track>.ts`, with the same ids,
  kinds and answers (`tests/content/islands.test.ts` compares the languages and checks every
  challenge). `lib/game/load-island.ts` loads one island of one language when a game starts.
- `lib/game/stages.ts`: three stage layouts as data, shared by the islands **(call)**: the biome
  makes them look different; tests prove each can be finished, the bridge raised.
  - Stage 1: still platforms, two modules.
  - Stage 2: two movers, two modules, the block, the plate and the bridge.
  - Stage 3: three movers, one module, the boss on the last platform, the portal behind it.
- Biomes (`lib/game/biomes.ts`): colours of grass, cliff, accent and props per island, for the
  night; by day they are mixed toward white as before. Web is a meadow with round trees, AI a grove
  of glowing crystals, Backend a stone canyon with blinking server monoliths, Game Dev sunset dunes
  with cacti.

### Rules

`lib/game/session.ts`, a pure reducer, replaces the questions with challenges:

| Phase       | What happens                                                                    |
| ----------- | ------------------------------------------------------------------------------- |
| `playing`   | The robot walks. Touching a module or the awake boss opens a challenge.         |
| `challenge` | The physics stops. A check is right or wrong; wrong can be tried again or left. |
| `paused`    | Escape or a hidden tab. Resume goes back to `playing` or `challenge`.           |
| `level-won` | The portal was entered. Stage 3 ends in `finished`.                             |

- **No timer (call).** The challenges take a few moves, not a click, and the game is practice.
- A module solved at the first attempt gives 100 points, later 50; a boss phase 150, later 75. A
  wrong attempt costs nothing: the robot's eyes cross, the explanation shows, and the learner tries
  again or walks away. The module stays where it was.
- The boss sleeps until every module of stage 3 is kept. Touching it then opens its first phase; a
  right answer hits it (it shrinks and flashes) and its second phase follows at once. Two hits and
  it bursts into particles, and the portal opens.
- Falling returns the robot to the start; the block returns to its place when it falls.

### Challenges

`lib/game/challenges.ts` holds the pure checks (and the deterministic shuffle of an order
challenge, never shown already solved). The dialog (`components/game/challenge-dialog.tsx`) is a
`<dialog>` over the canvas, like the questions were:

- **order**: a list of lines. Each is dragged by its handle, or moved with its up and down buttons
  (44 px); every move is announced. A wrong check says how many lines stand in their place.
- **scheme**: the slots in a row (a column on a phone), joined by arrows, and the parts below as
  buttons. A part goes into the first empty slot; a filled slot, pressed, gives its part back.
- **debug**: the code as a radio group of lines, then a radio group of fixes.

### Scene

`components/three/code-islands-scene.tsx` replaces `quest-scene.tsx` (`islands-scene.tsx` is the
hero's), with its parts under `components/three/code-islands/`:

- **Look**: `MeshToonMaterial` with a 4-step ramp, a rim term added in `onBeforeCompile`, drei
  `Outlines` on the robot, the boss and the modules; a hemisphere light with a sky and a ground
  colour per biome, so shading is coloured; blob shadows tinted with the biome's shadow colour.
- **Sky and sea**: the atmosphere of the scenes (`atmosphere.tsx`) as before; a sea of clouds far
  below, one plane with a cheap noise shader; drifting cloud puffs, instanced.
- **Islands**: each platform is a grass slab on an inverted rock (a low-poly cone), props on top,
  instanced per kind, with `Detailed` swapping to fewer faces at a distance. A pond on the first
  platform with a small water shader.
- **Particles**: fireflies (instanced, additive, glowing), the robot's dust, the boss's burst.
- **Bloom**: `postprocessing`'s `BloomEffect` (mipmap blur, a high threshold, so only the glowing
  things bloom), rendered in place of the canvas's own pass while the effects are on.
- **Performance**: `PerformanceMonitor` lowers the quality step by step (bloom off, then the pixel
  ratio from 1.5 to 1); `AdaptiveDpr` drops the ratio while the scene settles after a change.
  The canvas renders `always` while playing and `demand` otherwise.

### Lobby

- Island choice (four radio cards with the biome's name), the stages with their state, the
  rewards (badges earned and to earn; paints, with the locked ones saying what unlocks them), the
  effects switch, and "Play". Still no Three.js.
- Later the same day the island and stage choices became a carousel of live 3D previews, and the
  biomes took the carousel's colours (Web blue, AI purple, Backend emerald, Game Dev amber) from
  shared tokens: `docs/superpowers/specs/2026-12-07-island-carousel-design.md`. Its scene loads
  under the site's start rule; the game's scene, with Rapier, still loads only with "Play".
- Hovering or focusing "Play" starts downloading the scene and the island's content, so the click
  starts sooner. Without WebGL 2 the lobby says so, as before.

### Tests

- Unit: the reducer (every phase, scores, the boss); each stage can be finished, with the bridge
  raised and not without it, and the block can reach the plate; the checks of the three kinds;
  rewards from facts; the settings store's parsing; every island in every language (counts, ids,
  answers in range, the same structure as Russian).
- Browser: the lobby holds no Three.js, Rapier or postprocessing, "Play" brings them; the HUD and
  the pause; a module reached by walking opens its challenge, solved from the keyboard; a wrong
  attempt keeps the module; a won stage shows in the header's XP and unlocks a paint; the theme
  changes the sky in place; the joystick on a phone; the effects switch is kept.

## Left to the builder

The exact layouts, colours of the biomes, the robot's proportions, and the wording in the three
languages.
