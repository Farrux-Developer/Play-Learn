# World Workshop (Мастерская Миров, Olamlar ustaxonasi): the Game Dev island's game

Date: 2026-12-11. Status: steps K1 to K5 of the redesign's Appendix C are done (this document,
`content/workshop-schema.ts`, which holds the mission table, the ids, the goals with their
thresholds, the level format and the sliders' steps, the engine, `lib/games/workshop/engine.ts`,
the loop, bots, reachability and cost modules beside it, the camera, shade, share and judge
modules, and the fifteen missions' data in `content/games/workshop.ts` with the check that runs
them, `lib/games/workshop/check.ts`, measured in section 3). Steps K6 to K12 follow the build
order at the end.

World Workshop replaces Physics Lab (`docs/superpowers/specs/2026-12-07-island-games-design.md`)
at the same address, `/game/game-dev`. The redesign that asks for it is
`docs/superpowers/specs/2026-12-11-redesign-design.md` (sections 1, 5, 7 and 10, and Appendix C,
which this document carries out). Where the two disagree, this document records the decision and
the reason (section 9).

## 1. The game in one paragraph

A warm, daylit workshop island floats in the sky in the Game Dev island's marigold and madder. A
portal stands in the middle, and four stations sit round it on smaller islets joined by plank
bridges: **Physics**, **Game Loop** (round the charxpalak water wheel from the hero, which turns
one bucket per simulated tick), **Game Design** and **3D Studio**. Each station is a workbench
where the learner tunes, assembles or codes one part of a game, the way a developer does in a real
engine: a **Scene view** (an editor with gizmos, hitboxes and counters) and a **Game view**, where
"Play" unfolds the work into a small platformer on the station's deck that the learner plays at
once, with the lantern robot as the hero. Fifteen missions take the learner from gravity and
friction through the game loop, delta time and a fixed timestep, to game feel, a difficulty curve,
rewards, a camera, a shader and colliders. In the boss, the learner builds a level of their own
from the settings the stations saved, publishes it into the portal, and defends it against the
**Lag**, a time-monster that floods the game until its frames stutter and loses only to object
pools and instancing. A published game travels as a link that never reaches a server.

There is no XP, no points, no stars, no streaks, no HP, no timer and no sound. The only progress is
the set of missions done, kept in this browser by the shared mission store
(`store/mission-store.ts`, key `play-learn:workshop`; besides what is done it keeps each mission's
winning settings for the boss) and laid as glazed tiles in the HUD's tile row, each with its record
(redesign, section 8). Every hint is free. The old `quest-game-dev-*` facts stay stored and are no
longer shown.

## 2. What the learner controls, in 3D and in the page

Every action exists as a DOM control. The scene is feedback, never the gate: a mission can be won
with no WebGL, under reduced motion, and with a keyboard alone.

- **Scene view (the editor).** An isometric orthographic camera over the island, through the
  shared rig (`components/three/kit/camera-rig.tsx`): drag or one finger orbits within ±30° of
  yaw, the wheel or a pinch zooms between 0.7× and 1.6×, and on the focused canvas Q/E rotate, +
  and - zoom, 0 resets; the canvas keeps `touch-action: pan-y`. Clicking a station flies the
  camera to it over 1.1 s (a jump under reduced motion). **Debug** (a toggle, or F1 and `D` in the
  Game view) draws hitboxes, the FPS, and particle and draw-call counters. The required navigation
  is in the DOM: the HUD's chip per mission, Tab and Enter. The canvas is `aria-hidden`; 3D clicks
  are shortcuts.
- **Game view (play).** ←/→ or A/D run, Space, W or ↑ jump, R restarts, Esc returns to the Scene
  view. On `pointer: coarse` three 44 px buttons (◀ ▶ jump) sit under the view. A perspective chase
  camera (fov 28°, pitched 20° as Physics Lab's `view.ts`) follows the hero side-on, lerped on x
  and clamped to the level. Input is sampled once per fixed tick of 1/60 s and recorded as an
  `InputScript` (`{ tick, keys }[]`), so any run the learner plays replays exactly in the engine.
- **Sliders** (missions 1, 2, 3, 9, 10, 12 and the light of 13): stepped values
  (`KNOB_VALUES`, `content/workshop-schema.ts`). Mission 10's four gap sliders are drawn as the
  bars of a difficulty curve.
- **The ordering board** (mission 5): four blocks in a list; Enter or Space picks a block up, the
  arrows move it, Enter drops it, Escape cancels, with 44 px buttons too (the pattern of the worlds'
  blocks board); every move is announced.
- **The placement grid** (missions 11, 14, the boss): a grid cursor on the deck. The arrows move
  it, Enter places or picks up, Q/E turn, Delete removes; a palette offers platform, crate, coin,
  spike, lamp and camera (`pieceKinds`). A pointer click on a cell does the same. Every move is
  announced in the live region (the pattern of `components/world/scene-status.tsx`). Mission 14
  adds collider handles: a selected solid's four edges move in steps of 0.25 m with the arrows and
  Shift.
- **The editor** (missions 4, 6, 7, 8, 13 and the boss): the lessons' `CodeEditor`, in TypeScript.
- **The panel** (the right column, Coder City's layout): the mission's goal, the controls, the
  checklist (one line per goal, ticking as it holds), Check, Play, Start over, and the free hints
  (`HintLadder` with no price).
- **Annotation.** Clicking any object in the Scene view, or its row in the DOM list, draws the
  shared gilt callout (`lib/games/annotate.ts`) with what drives it: `gravity: 9.8`,
  `move(body, dt)`, `collider: 1 × 0.5`, `coyote: 120 ms`, `fov: 30`, `instanced: true`.

## 3. Stations and missions

Ids are `workshop-<slug>` and are never renamed: progress is saved under them. `?stage=N` opens the
Nth mission, from 1. The table, the kinds and the goals with their thresholds are
`workshopTable` in `content/workshop-schema.ts`; a mission's data (`content/games/workshop.ts`,
step K5) spreads its row and adds the level, the rules, the starter and the solution. Each goal is
one checklist sentence.

"Carried" numbers are Physics Lab's, measured again for this document with
`lib/games/game-dev/physics.ts` on 2026-12-11; K2's engine must reproduce them. "Proposed" numbers
are this design's, to be measured and tuned in K3 to K5 and recorded here, as Physics Lab
recorded its own.

| #   | id                    | Station   | Kind             | Learner does                                               | Starter → solution                                             | Goals (thresholds)                                                                                   |
| --- | --------------------- | --------- | ---------------- | ---------------------------------------------------------- | -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| 1   | `workshop-gravity`    | Physics   | `tune`           | gravity (four planets) and jump speed                      | Moon, 6 m/s → Earth, 7 m/s                                     | reach; no bump                                                                                       |
| 2   | `workshop-friction`   | Physics   | `tune`           | grip and run speed                                         | grip 0.05 → 0.3, at 6 m/s                                      | reach (rest on the flag)                                                                             |
| 3   | `workshop-mass`       | Physics   | `tune`           | crate mass and push force                                  | 2 kg, 100 N → 20 kg, 100 N (proposed)                          | plate; push ≥ 0.5 m/s²                                                                               |
| 4   | `workshop-formula`    | Physics   | `code`           | `jumpSpeedFor(height, gravity)`                            | `Math.sqrt(gravity * height)` → √(2gh)                         | cases to 3 digits; ledges 1, 2, 3 m within 0.1 m                                                     |
| 5   | `workshop-loop-order` | Game Loop | `order`          | order input, update, collide, render                       | render, input, collide, update → the order                     | latency ≤ 1 frame; no sinking; no fall-through                                                       |
| 6   | `workshop-delta`      | Game Loop | `code`           | `move(body, dt)`                                           | steps of 1/60 → steps of `dt`                                  | reach at 30, 60, 144 Hz; same time within 0.15 s                                                     |
| 7   | `workshop-fixed-step` | Game Loop | `code`           | `frame(state, elapsed)` with an accumulator                | one step per frame → accumulator and clamp                     | steady over three traces; a 2 s hitch runs ≤ 15 steps                                                |
| 8   | `workshop-engine-bug` | Game Loop | `code`, bug      | fix someone else's `update(body, input, dt)`               | three bugs → fixed                                             | reach                                                                                                |
| 9   | `workshop-feel`       | Design    | `tune`           | coyote time and jump buffer, in ms                         | 0, 0 → 120, 120 (proposed)                                     | ≥ 8 of 10 bots clear; the cheat pit stays uncrossable                                                |
| 10  | `workshop-difficulty` | Design    | `tune`           | four gap widths (the curve), enemy speed, checkpoints      | 3, 3, 3, 3 m, 3 m/s, 0 → 1.5, 2, 2, 2.5 m, 1 m/s, 3 (proposed) | novices finish ≥ 60 %; experts ≥ 95 %; novices die ≥ 1 each; rising; no section > 50 %               |
| 11  | `workshop-rewards`    | Design    | `place`          | place coins on the grid (at most 12)                       | a trail to the dead end → a trail to the exit                  | every coin reachable; the coin bot finds the exit; spacing 2 to 4 cells                              |
| 12  | `workshop-camera`     | 3D Studio | `tune`           | fov, height, distance, smoothing                           | 20°, 0, 8 m, 1 → 30°, 2, 16 m, 0.15 (measured)                 | in frame; hero moves ≤ 15 % of the screen a frame; hero ≥ 7 % of the screen tall                     |
| 13  | `workshop-shader`     | 3D Studio | `shader`         | `fragment(u, v, t)` and the light's elevation              | a flat colour, 45° → rings, 15° (measured)                     | pattern: 32 × 32 at t = 0, 0.5, 1, mean error ≤ 0.02, max ≤ 0.1; contrast ≥ 3:1                      |
| 14  | `workshop-colliders`  | 3D Studio | `colliders`, bug | resize wrong colliders, place two platforms                | three wrong colliders, no platforms → fixed                    | reach; every collider within 0.1 m of its mesh                                                       |
| 15  | `workshop-time-boss`  | The Lag   | `boss`           | publish a level; write `createPool`; mark groups instanced | no pool, nothing instanced → pool, all instanced               | beatable; 0 allocations after 120 ticks with 500 projectiles; ≤ 20 draw calls; beatable under attack |

### The Physics station

1. **Gravity** (`workshop-gravity`). Physics Lab's first course (`gap`): a ledge, a gap under a
   beam, a higher platform beyond. Rules `{ gravity 9.8, jump 7, run 4, friction 20 }`; the
   pilot jumps at x 4.6 and lets go once it lands. Sliders: gravity (the Moon 1.6, Mars 3.7, the
   Earth 9.8, Jupiter 24.8 m/s²) and the jump, 2 to 12 m/s by halves. Carried: the Earth reaches
   the goal with 6.5, 7 and 7.5 m/s, Mars with 3 and 3.5, the Moon and Jupiter never; the starter
   (the Moon, 6) bumps the beam and overshoots.
2. **Friction** (`workshop-friction`). Physics Lab's second course (`slide`): the hero runs, lets
   go at x 4 and slides. Sliders: grip 0 to 1 by twentieths (it loses grip × 9.8 m/s every
   second) and run speed 2 to 10 m/s. Carried: at 6 m/s a grip of 0.25 or 0.3 stops on the flag,
   at 8 m/s 0.45 to 0.55, at 4 m/s nothing reaches it; the starter, ice at 0.05, slides off the
   end.
3. **Mass** (`workshop-mass`). A crate stands in front of the hero, against it; a pressure plate
   lies ahead. The hero pushes while it holds "run": the crate's speed grows by
   (force ÷ mass − μg) every second, capped at the run speed (4 m/s), with the deck's μ = 0.3
   (μg = 2.94 m/s²); a push weaker than the friction does not move it. The pilot lets go after
   2 m of push, and the crate slides, slowing by μg, to rest. Sliders: mass 1, 2, 5, 10, 20, 50 kg
   and force 20, 50, 100, 200 N. By the formula, every push with force ÷ mass ≥ 7 reaches the cap
   and slides 2.72 m (4.72 m in all), force ÷ mass = 5 travels 3.40 m, = 4 travels 2.72 m, and ≤
   2.5 does not move. Proposed plate: 3.2 to 3.6 m of travel, which 100 N on 20 kg and 50 N on
   10 kg reach and nothing else does; the starter (2 kg, 100 N) shoots past. The second goal,
   force ÷ mass − μg ≥ 0.5 m/s², is the "the hero can still push it" rule: it names the mistake of
   a crate too heavy to move. K5 measures with the engine and moves the plate if the discrete
   steps shift the numbers.

   **Measured (K5).** The yard: a floor of 16 m (top 0), the hero at 1.7 m against a crate of
   1 m at 2 m; the ghost pushes until 3.7 m and lets go. Travels of the crate by the engine: every
   push of 7 m/s² and more 4.69 to 4.75 m, 5 m/s² (50 N on 10 kg, 100 N on 20 kg) 3.433 m, 4 m/s²
   2.74 m, a push weaker than the grip none. The plate holds the crate's middle from 5.7 to 6.1 m
   (a travel of 3.2 to 3.6 m), the goal's stretch too: of the 24 pairs exactly 50 N on 10 kg and
   100 N on 20 kg win. The starter (100 N on 2 kg) stops 1.15 m past the plate with 47 m/s² of
   push; 100 N on 50 kg does not move (−0.94 m/s²), failing both goals.

4. **The formula** (`workshop-formula`). TypeScript:
   `function jumpSpeedFor(height: number, gravity: number): number`. Hidden cases (heights 0, 1,
   2 and 3 m on the Earth, 2 m on Mars and on Jupiter) compared to 3 decimal places, then three
   runs: the hero stands at the foot of a ledge 1, 2 and 3 m high on the Earth and jumps with the
   function's speed. Measured with semi-implicit Euler at 60 Hz (the engine's integration), √(2gh)
   peaks 0.037, 0.052 and 0.064 m under each ledge's top: within the 0.1 m goal. The engine's
   **mantle** rule (`LEDGE_GRAB` = 0.1 m: feet that peak within 0.1 m under the top of a solid
   the hero presses against climb onto it) makes the scene show the climb. The starter, √(gh),
   peaks at half the height (0.47, 0.96, 1.46 m); 2gh flies to 19 m and more. The runs use the
   Earth only: on Jupiter the 3 m peak falls 0.1008 m short, an artefact of the step, not of the
   formula.

   **Measured (K5).** The cases are heights 0, 1, 2 and 3 m on the Earth and 2 m on Mars and on
   Jupiter, right when closer than 0.0005 (`toBeCloseTo` to 3 digits). The ledge runs stand the
   hero at 4.7 m against a ledge from 5 m and press jump at once (`ledgeLevel` in `check.ts`). The
   solution and `Math.pow(2 * gravity * height, 0.5)` pass both goals; the starter,
   `2 * gravity * height` and `Math.sqrt(2 * height / gravity)` fail both;
   `Math.sqrt(2 * 9.8 * height)`, the Earth written in, climbs the ledges and fails the cases on
   Mars and Jupiter.

### The Game Loop station

5. **The loop's order** (`workshop-loop-order`). The learner orders four blocks; the water wheel
   turns one bucket per tick. `lib/games/workshop/loop.ts` runs the pipeline on two scenarios: a
   key pressed at a known tick, and a fall from `drop` metres onto a plank `plank` metres thick
   (proposed 12 and 0.1: about 0.26 m a tick at impact, more than the plank). The collide block
   sweeps from where the body was at the start of the tick, so it catches only a move made earlier
   in the same tick. The three goals, measured over the 24 orders:
   - latency ≤ 1 frame (the press shows in the frame of its own tick) needs input before update
     before render;
   - no sinking (no rendered frame shows the hero inside the floor) needs collide between update
     and render;
   - no fall-through needs collide after update, or the move is never swept and the fast fall
     passes through the thin plank.

   Together they admit exactly one order, input → update → collide → render. The starter, render →
   input → collide → update, fails all three, so the checklist shows three artefacts at once; the
   Game view plays them (the robot lags its key, sinks into the deck, drops through the plank).

   **Measured (K3).** Of the 24 orders exactly one passes. The starter has latency 2, shows the
   hero 0.675 m inside the deck and falls through the plank. Two near misses: input → update →
   render → collide shows the key in time and holds the plank but sinks 0.155 m; update → input →
   collide → render holds and does not sink but is a frame late. Collide before update lets the
   fall through the 0.1 m plank and not through a 1 m one. The key scene presses at tick 10 of 30
   on thick ground; the drop scene runs 180 ticks.

6. **Delta time** (`workshop-delta`). Physics Lab's stage 3 in TypeScript:
   `function move(body: Body, dt: number): void` on the `gap` course, the engine setting the
   speeds, at 30, 60 and **144** steps a second (Physics Lab ran 120; 144 is the common monitor).
   Carried and measured: steps of `dt` land at 2.033 s (30 and 60 Hz) and 2.042 s (144); the other
   order of the lines (position before speed) lands at 2.133, 2.083 and 2.056 s and passes too; the
   starter, steps of a sixtieth, traces the same path but lands at 4.067, 2.033 and 0.847 s, so the
   30 and 144 Hz robots fail the same-time goal (0.15 s of 2.033 s). **K5:** the same numbers come
   out of the learner's TypeScript compiled by esbuild; the half-fix that moves by `dt` but still
   takes gravity per frame (`body.vy -= 9.8 / 60`) misses the platform and fails both goals.
7. **A fixed timestep** (`workshop-fixed-step`). TypeScript:
   `function frame(state: LoopState, elapsed: number): void`, called once per rendered frame with
   the real seconds since the last. `state.step()` advances the simulation one fixed tick of
   `STEP` = 1/60 s; `state.acc` is the learner's; `MAX_FRAME` = 0.25 s is given. The check feeds
   three seeded jittery traces (`TraceSpec`: about 60 Hz ± 30 %, 30 Hz ± 20 % and 144 Hz with
   spikes) of exactly 6 s plus half a step, so the tick count is 360 with no rounding at the
   boundary, and asks for the same tick count and the same positions in all three (the simulation
   is a body running and jumping, so positions are bit for bit the same when the ticks are). A
   fourth trace has one frame of 2 s in the middle: it must run at most 15 steps
   (ceil(0.25 × 60)), the clamp that prevents the spiral of death. The starter calls `state.step()`
   once per frame; the half-fixes, an accumulator without the clamp and a clamp that drops the
   remainder, each fail one goal. A `while` that never lowers `acc` is stopped at 5 s and named.

   **Measured (K3).** The traces are seed 7 at 60 Hz ± 30 %, seed 11 at 30 Hz ± 20 %, seed 13 at
   144 Hz ± 10 % with 5 % of its frames four times as long (`spikes`, added to `TraceSpec`), and
   the hitch trace seed 17 at 60 Hz ± 20 % with one frame of 2 s; each is 6 s and half a step, and
   its frames add up to that within 1e-12. The simulation runs right at 3 m/s and jumps every 50
   ticks. The solution runs 360 ticks on each (360, 182 and 751 frames) to x = 18 m, and at most
   15 steps in the hitch. The starter runs 360, 182 and 751 ticks. Without the clamp it is steady
   but runs 120 steps in the hitch; with `acc = 0` after every frame (the remainder dropped) it
   runs 188, 267 and 38 ticks. Dropping the remainder only after a clamped frame passes both goals,
   which is acceptable (it is a known variant). The loop harness counts steps and stops a frame
   after 1000 of them (`runaway`), well inside the 5 s of the worker.

8. **The broken engine** (`workshop-engine-bug`, bug). Physics Lab's boss in TypeScript,
   `function update(body: Body, input: Input, dt: number): void` on its `course`, with Debug on
   from the start: the hitboxes and the velocity arrow show what goes wrong. The three bugs and
   their carried numbers: gravity pushes up (`+=`, the hero flies away), friction takes a whole
   step's worth each frame (`- FRICTION` without `* dt`, it stops 2.4 m short), and the jump fires
   whenever it is on the ground (`||`, it hops off the far end). The solution stops at 13.2 m, in
   the goal of 12.5 to 13.5. No time limit: the brief's mission is a debugging lesson, not a boss.
   **K5:** in TypeScript, each bug alone still keeps the robot from the flag (it flies, stops or
   falls, as above), and the starter's three together fail too.

### The Game Design station

9. **Game feel** (`workshop-feel`). A run of narrow ledges (1 m wide, gaps that need a jump from
   the edge) and, at the end, the **cheat pit**, too wide for any honest jump. Sliders: coyote time
   0 to 500 ms and jump buffer 0 to 200 ms. Ten seeded "human" bots (`bots.ts`) run the ledges:
   each intends to jump at the edge, but its press arrives after a reaction of 80 to 140 ms (5 to
   8 ticks), less an anticipation of up to 120 ms drawn from its seed; a press before the ground
   is lost without a buffer, a press after the edge is lost without coyote time. Goal one: at least
   8 of the 10 clear the ledges. Goal two: a pit-walker that runs off the pit's edge and presses
   jump on the last tick its coyote time allows must not reach the far side; at 4 m/s, every 100 ms
   of coyote time is 0.4 m of walking on air. An honest jump at 7 m/s on the Earth carries about
   5.7 m at that speed, so the pit is proposed 1 m wider than the farthest jump from its edge, as
   K3 measures it: 300 and 500 ms then cross it, 200 ms and less do not. Proposed solution 120 ms and 120 ms (Celeste's and most
   platformers' range); starter 0 and 0 (proposed 4 or 5 of 10). K3 measures every pair.

   **Measured (K3).** Rules: Earth, jump 7 m/s, run 4 m/s, friction 20. On ledges 1 m wide spaced
   one jump apart, every bot's press and landing come at the same moment relative to one another
   (constant speed, presses by position), so the buffer either helps all ten or none; the level is
   therefore a **wall step**, four times: a gap of 5.6 m down to a floor 1 m wide (top 1 m) at the
   foot of a 1 m wall, which the hero climbs onto a ledge 3.9 m long (top 2 m). A human that lands
   on the floor and presses too early loses the press without a buffer, and stands blocked at the
   wall; it presses again there (`human` re-presses when blocked). The fourth ledge is the goal, 6
   m long, then the pit of 7 m and its far side of 4 m. Solids:
   `[0,4]@2, [9.6,10.6]@1, [10.6,14.5]@2, [20.1,21.1]@1, [21.1,25]@2, [30.6,31.6]@1, [31.6,35.5]@2,
[41.1,42.1]@1, [42.1,48.1]@2 (goal), [55.1,59.1]@2`. The humans are `humansOf(5, 10)`
   (reaction 80 to 140 ms, anticipation 0 to 120 ms, error ± 20 ms). Humans who clear, of 10:

   | coyote \ buffer | 0   | 40  | 80  | 120 | 160 | 200 |
   | --------------- | --- | --- | --- | --- | --- | --- |
   | 0               | 0   | 3   | 5   | 5   | 5   | 5   |
   | 40              | 1   | 4   | 6   | 6   | 6   | 6   |
   | 80 to 500       | 5   | 8   | 10  | 10  | 10  | 10  |

   So both knobs are needed: coyote time ≥ 80 ms and a buffer ≥ 40 ms. The starter (0, 0) clears
   none, the solution (120, 120) all ten. Seeds 1 and 2 reach 8 with coyote time alone, so seed 5
   is fixed (3 also works). The pit walker starts 5 m before the goal's edge; the 7 m pit is
   crossed only at 300 and 500 ms. The farthest honest jump from the edge crosses 6.2 m and not
   6.4 m, so the pit is about 0.7 m wider than it, not 1 m (a 1 m margin would let 300 ms fail).
   Ten humans take about 90 ms in Node.

10. **The difficulty curve** (`workshop-difficulty`). A level of four sections, each with gaps of
    the section's width and enemies walking to and fro. Sliders: the four gap widths (1 to 3 m by
    halves, drawn as a bar chart), the enemies' speed (0.5 to 3 m/s) and the checkpoints (0 to 3:
    how many section starts, from the second on, are checkpoints). Forty seeded bots in three
    skills (`novice` 15, `player` 15, `expert` 10; proposed reactions 200 to 300, 140 to 200 and 80
    to 120 ms, timing error growing with less skill), each with five lives; a death restarts it at
    the last checkpoint. Goals: novices finish ≥ 60 %, experts ≥ 95 %, novices die at least once
    each on average (the level is not trivial), deaths per section never fall from one section to
    the next (the curve rises), and no section holds more than 50 % of all deaths (no wall). The
    starter (a wall at the start: 3 m gaps everywhere, enemies at 3 m/s, no checkpoints) fails the
    novices, the curve and the spread; the solution climbs 1.5, 2, 2, 2.5 m at 1 m/s with three
    checkpoints. The metric is a proxy of "fun": K3 sweeps the bots, K5 tunes the thresholds
    against the sweep and records it here. The sweep must stay well under 5 s on a slow phone in
    the worker; lower the bot count (keeping the shares) if it does not.

    **Measured (K3).** Rules: Earth, jump 5 m/s, run 3 m/s, friction 20, coyote time and buffer
    100 ms (mission 9's lesson); with the jump of 7 m/s a 3 m gap is no harder than a 1 m one.
    `curveLevel(settings, rules)` builds the level: start at (1, 0) on ground of top 0; per
    section a platform of 8 m with an enemy patrolling 3.5 to 5.5 m into it, then a gap of the
    section's width, a 3 m step, a second gap of that width; then a goal platform of 4 m. Each
    enemy's `phase` (now 0 to 2: out, then back) puts it at its far end, turning back, when a hero
    running without a stop arrives, so every section meets its enemy alike. A section's
    checkpoint is 0.5 m into it. The bots: `teamOf({ seed: 10, novice 15, player 15, expert 10 })`;
    reactions as proposed; the timing error, triangular, ± 0.4 s for novices (the proposal's scale
    made novices never die), ± 0.25 s for players and ± 0.1 s for experts, as metres of run at the
    gaps; they see enemies 4 m ahead, wait while one walks away and jump it at the middle of its
    window. Five lives, 60 s. Deaths by section, novices finishing, players, experts:

    | settings                      | deaths by section | novices | players | experts | goals failed           |
    | ----------------------------- | ----------------- | ------- | ------- | ------- | ---------------------- |
    | starter 3,3,3,3, 3 m/s, 0 cp  | 131, 12, 2, 1     | 0 %     | 7 %     | 100 %   | novices, curve, spread |
    | solution 1,1.5,2,2, 1 m/s, 3  | 5, 9, 9, 16       | 73 %    | 100 %   | 100 %   | none                   |
    | proposed 1.5,2,2,2.5, 1, 3    | 5, 12, 13, 28     | 47 %    | 100 %   | 100 %   | novices                |
    | solution, no checkpoints      | 19, 18, 11, 6     | 40 %    | 100 %   | 100 %   | novices, curve         |
    | falling 2,2,1.5,1, 1, 3       | 13, 10, 7, 6      | 93 %    | 100 %   | 100 %   | curve                  |
    | wall at the end 1,1,1,3, 1, 3 | 5, 7, 7, 55       | 27 %    | 100 %   | 100 %   | novices, spread        |
    | 1,1,1,1, 0.5 m/s, 3           | 5, 5, 4, 10       | 93 %    | 100 %   | 100 %   | curve                  |

    The proposed solution keeps too few novices, so the solution is 1, 1.5, 2, 2 m (1, 2, 2, 2
    passes too: 5, 12, 13, 15 and 67 %). The solution's novices die 2.53 times each on average.
    Of the 210 rising curves at 0.5, 1 and 1.5 m/s with three checkpoints, 17 pass every goal as
    written and 23 with a slack of 2 deaths on "rising". Experts finish everywhere, so their goal
    never binds; it stays as the check that the level is not impossible. A flat curve can pass
    (1, 1, 1, 1 at 1.5 m/s: 4, 8, 8, 14), because later sections see their enemy a little later
    in its round. A sweep of the 40 bots takes 60 to 350 ms in Node.

    **Thresholds (K5).** Kept as the table writes them, with no slack on "rising": the solution
    passes it exactly (5, 9, 9, 16), and a slack of one death would let the flat 1, 1, 1, 1 at
    0.5 m/s (5, 5, 4, 10) through. Measured through `check.ts`: the solution's novices finish
    73.3 % and die 2.53 times each, players 100 % (0.07 deaths), experts 100 %; the starter's
    novices finish 0 % (5 deaths each, all their lives), players 6.7 %, experts 100 %, with
    deaths 131, 12, 2, 1. One check (the level built from the sliders, then 40 bots) takes 450 to
    600 ms in Node on this machine.

11. **Rewards** (`workshop-rewards`). A level with an obvious way to the right that ends in a dead
    end, and a hidden exit up a few ledges to the left. The learner places at most 12 coins on the
    grid. A coin bot walks to the nearest coin it can reach (`reach.ts`, over jump arcs) that it has
    not taken, then the next, and with none left in reach it walks right. Goals: every coin is
    reachable from the start; the coin bot ends in the exit; consecutive coins on its way are 2 to
    4 cells apart (Chebyshev), so the trail reads as a trail. The starter's coins lead to the dead
    end.

    **Measured (K3).** Rules: Earth, jump 7, run 4, coyote time and buffer 100 ms. The level is 22
    by 10: a floor from 0 to 20 m (top 0), a wall from 20 to 22 m 4 m high (the dead end, out of
    any jump's reach: the jump peaks 2.5 m), and platforms 0.5 m thick climbing left, two metres
    at a time: 4 to 6 m at 2, 0 to 2 m at 4, 4 to 6 m at 6, 0 to 2 m at 8; the exit is 0 to 1.4 m,
    8 to 9.5 m high; the start is at x = 9. The search finds 115 places at rest (34 cells, on rows
    0, 2, 4, 6 and 8), the goal and the exit, in about 450 ms in Node; `solve` takes about 230 ms.
    The starter's coins (11, 0), (14, 0), (17, 0), (19, 1) are all reachable and lead the coin bot
    to the wall (it ends at x = 19.7). The solution's (5, 2), (1, 4), (4, 6), (1, 8) lead it up and
    out through the exit, taken in order, 4, 3 and 3 cells apart. Two coins (5, 2) and (1, 8) also
    reach the exit but 6 cells apart, which the spacing goal refuses; (5, 6) in place of (4, 6) is
    farther than (1, 8) from (1, 4), so the bot skips it. A coin bot on four coins takes 350 to 500
    ms in Node (one search per coin, sharing the moves already played).

    **Measured (K5).** Through `check.ts` (the search for "reachable", then the coin bot): the
    solution's four coins are all reachable, the bot leaves by the exit, spacing 4, 3, 3; the
    starter's are reachable and spaced 3, 3, 2, but the bot ends at the dead end, so only "guide"
    fails; no coin at all fails "reachable" (nothing to reach); a coin over the dead end's wall
    (21, 6) is out of reach. A whole check takes about 1.2 s in Node on this machine, the slowest
    of the fifteen: K6 must measure it in the worker on a slow phone (section 8).

### The 3D Studio station

12. **The camera** (`workshop-camera`). A short level (about 14 m) whose ghost run goes right,
    over a ledge, then turns back to a flag on a high shelf. The chase camera targets the hero plus
    a look-ahead of 3 m in the direction it runs (`LOOK_AHEAD`, fixed and shown in the annotation)
    and moves `smoothing` of the way to its target each tick. Sliders: fov 15 to 60°, height 0 to
    6 m above the hero, distance 6 to 30 m, smoothing 0.02 to 1. `camera.ts` projects through a
    perspective camera at every tick of the run. Goals: the hero and the goal flag are inside the
    view (5 % inside its edges) at every tick; the hero never moves more than 15 % of the screen
    in one tick; the hero is at least 7 % of the screen tall. The tensions: a rigid camera (1)
    snaps the 6 m look-ahead flip when the hero turns, which moves the hero across the screen in
    one tick (at 16 m and 30°, 6 m is about 40 % of the width); a lazy one (0.02) lets the hero run
    out of the frame; a far or wide camera keeps the flag in view but shrinks the hero under 7 %.
    By the formula, smoothing 0.1 to 0.2 at fov 30° and 14 to 18 m passes; K4 measures.

    **Measured (K4).** `lib/games/workshop/camera.ts`: the view is 16 by 9; the camera aims at the
    middle of the hero plus `LOOK_AHEAD` (3 m) the way it last ran, starts settled on that aim,
    moves `smoothing` of the way each tick, and stands `height` above the aim and `distance` in
    front of the level, looking at it. "Inside" is the hero's four corners and the flag's foot and
    tip (a pole of 1.2 m in the middle of the goal's stretch) within 5 % of every edge; the hero's
    move is its middle's, along the axis it moves most on. The level (K5 copies it): Earth, jump 7,
    **run 3**, friction 20; a tower 0 to 2 m, top 5 (the start at 0.8 on it); the ground 2 to 12 m,
    top 0; the shelf 6 to 8.5 m, 1.7 to 2 m (the goal, at rest). The ghost is a recorded script
    (`TuneMission.script`, added for it, since a pilot only runs right): right from tick 0, left
    from 200, jump at 207, nothing from 268. It drops off the tower, runs under the shelf, turns at
    10.8 m, jumps onto the shelf and stops at 7.2 m after 291 ticks, without a bump. Projection of
    all 292 frames takes about 2 ms.

    | settings (fov, height, distance, smoothing) | in frame   | hero's move | hero's size | goals failed     |
    | ------------------------------------------- | ---------- | ----------- | ----------- | ---------------- |
    | starter 20°, 0, 8 m, 1                      | 0 of 292   | 119.6 %     | 28.4 %      | in frame, smooth |
    | solution 30°, 2, 16 m, 0.15                 | all        | 5.3 %       | 9.1 %       | none             |
    | 30°, 2, 16 m, 1 (rigid)                     | all        | 39.1 %      | 9.2 %       | smooth           |
    | 30°, 2, 16 m, 0.5                           | all        | 19.2 %      | 9.2 %       | smooth           |
    | 30°, 2, 16 m, 0.3                           | all        | 11.3 %      | 9.1 %       | none             |
    | 30°, 2, 14 m, 0.15                          | out at 193 | 6.1 %       | 10.3 %      | in frame         |
    | 20°, 2, 16 m, 0.15                          | 117 of 292 | 8.1 %       | 13.8 %      | in frame         |
    | 40°, 2, 16 m, 0.15                          | all        | 3.9 %       | 6.7 %       | hero's size      |
    | 30°, 2, 25 m, 0.15                          | all        | 3.4 %       | 5.9 %       | hero's size      |
    | 30°, 2, 20 m, 0.15                          | all        | 4.3 %       | 7.3 %       | none             |
    | 30°, 2, 16 m, 0.02 (lazy)                   | all        | 1.4 %       | 8.7 %       | none             |

    Of 2560 settings (every fov, distance and smoothing, heights 0, 2, 4 and 6), 314 pass. A rigid
    camera snaps the look-ahead's 6 m flip across the screen when the robot turns; too near or too
    narrow a view loses the flag (at 14 m, the moment the robot turns back at the far end); too far
    or too wide shrinks the robot. **A lazy camera passes:** its steady lag is 0.82 m for every m/s
    of the robot at 0.02, which the 3 m look-ahead and the view absorb at these speeds (it would
    take about 12 m/s to lose the robot sideways), and a 5 m drop does not lose it either while the
    flag must stay in view. So smoothing has an upper bound here (0.3 passes, 0.5 does not), not a
    lower one; the brief's "a lazy one lets the hero run out of the frame" does not hold.

13. **A shader** (`workshop-shader`). TypeScript:
    `function fragment(u: number, v: number, t: number): [number, number, number]`, the colour of
    the portal panel at (u, v) from 0 to 1 at time t, plus the light's elevation slider (0 to 90°
    by 15°). The target, `rings` in `shade.ts`: marigold to madder rings round the centre that
    drift outwards with time,
    `mix(MARIGOLD, MADDER, 0.5 + 0.5 * sin(12 * d - 3 * t))` with `d` twice the distance from the
    centre. Goal one: sampled on 32 × 32 cell centres at t = 0 and t = 1, every channel within 0.02
    of the target on average and 0.1 everywhere (room for `Math.hypot` against `Math.sqrt`, never
    for another pattern); a value out of [0, 1] or NaN fails. The half-fix without `t` passes t = 0
    and fails t = 1. Goal two: lit by a Lambert light from the front at the slider's elevation, the
    robot's front face and the deck's top keep a contrast ratio of at least 3:1 (WCAG relative
    luminance). At 45° both faces get the same light and the contrast falls under 3; a low light
    (proposed 15°) lights the robot and leaves the deck dim. The portal shows the learner's
    output as a 64 × 64 `DataTexture`, never GLSL the learner wrote.

    **Measured (K4).** `lib/games/workshop/shade.ts`. MARIGOLD is oklch(0.80 0.14 72) and MADDER
    oklch(0.52 0.16 25) in sRGB (0.960, 0.681, 0.293 and 0.701, 0.216, 0.213), exported so the
    worker can hand them and `mix` to the learner's code. The sampler takes cell centres; a sample
    that is not three finite numbers from 0 to 1 counts as an error of 1 on every channel. **The
    times are 0, 0.5 and 1, not 0 and 1:** rings drifting inwards (`+ 3 * t`) match at t = 1 within
    a mean of 0.012 and a max of 0.066 (3 and −3 radians lie 0.28 apart round the circle), so they
    passed; the sample at half a second fails them (max 0.46). Mean errors over the three times: the
    solution 0 (Math.hypot or Math.sqrt alike, under 1e-12), the starter's flat marigold 0.133,
    no `t` 0.095 (0 at t = 0), inwards 0.065, two thirds of the speed 0.042 (max 0.22), the radius
    not doubled 0.10, and `sin` not mapped to 0 to 1 is out of range on 1424 of 3072 samples.
    The light: the robot is brass, oklch(0.78 0.12 85), the deck warm wood, the island's side
    oklch(0.58 0.13 55); a hemisphere share of 0.3 and a Lambert key light from the front give the
    contrasts 4.94, 3.67, 2.80, 2.16, 1.64, 1.20 and 1.23 at 0, 15, 30, 45, 60, 75 and 90°. Only 0°
    and 15° keep 3:1; the starter's 45° does not. `fillTexture` fills one reused `Float32Array` of
    RGBA, black where a sample is not a colour.

14. **Colliders** (`workshop-colliders`, bug). Someone else's level with Debug on: three solids
    whose colliders are wrong (one too short, so the hero drops through its end; one too tall, an
    invisible wall; one shifted, so the hero stands on air beside the mesh), and two platforms
    missing where the ghost's route needs to land. Collider edges move in 0.25 m steps and every
    mesh edge is a multiple of 0.25, so the 0.1 m goal means "on the mesh". Goals: the ghost reaches
    the goal; every solid's collider is within 0.1 m of its mesh, edge by edge (a placed platform
    brings its own right collider).

    **Measured (K5).** Rules: Earth, jump 7, **run 3** (so four jumps fit in 32 m), no coyote time
    or buffer. The level, 32 by 8: a slab 0 to 4 m (top 2, 1 m thick) whose collider ends at
    2.5 m; a slab 12 to 18 m; a sign overhead, 15 to 16 m from 3.5 to 4 m high, whose collider
    reaches down to 2 m (the invisible wall); a slab 26 to 32 m whose collider is 27.5 to 33.5 m;
    the goal 29 to 31 m on the last slab, at rest. The ghost jumps at 3.6, 8.6, 17.6 and 22.6 m and
    brakes at 29.2 m. The two missing platforms are for the gaps 4 to 12 and 18 to 26 m; the
    solution places them in cells (7, 1) and (21, 1) and stops at 29.4 m after 587 ticks. The
    starter (the three wrong colliders, no platform) falls at 5.1 m, 1.5 m off its meshes. With
    the colliders right and no platform the robot falls into the first gap (8.95 m); each wrong
    collider alone, with the platforms placed, stops it: the short one drops it at 5.1 m, the
    sign's walls it at 14.7 m (it runs until its time is out), the shifted one meets its side in
    the air and falls at 27.6 m. A collider stretched to 9 m as an invisible bridge over the first
    gap reaches the flag and fails the collider goal. Of the pairs of platforms in rows 0 to 4, 25
    win with the right colliders.

### The boss: the Lag (`workshop-time-boss`)

**Phase A, publish.** On a deck of 32 by 12 cells, the learner builds a level from the palette and
names it (at most 32 characters, shown as text only). It plays by the settings the stations saved:
gravity and jump from mission 1, grip and speed from 2, coyote and buffer from 9, the camera from
12; a mission not done yet lends its starter's settings, so a learner who skipped Physics publishes
a game on the Moon and sees the consequence. "Publish" requires the level to be beatable: the
learner's own recorded run in the Game view reaches the flag when replayed, or the reachability
solver (`reach.ts`) finds a way. Publishing writes the level, the settings and the name into a
share link (`/game/game-dev#play=<base64url JSON>`, at most 2048 bytes, `SHARE_MAX_BYTES`), which
"Copy link" puts on the clipboard. `share.ts` parses it strictly: a version, known keys only,
numbers in their slider's steps, cells inside the deck, the name's length; anything else opens
nothing.

**The link as built (K4).** The payload is compact JSON, `{"v":1,"n":name,"s":settings,
"p":[[kind,column,row,turn],…],"a":[column,row],"f":[column,row]}`, with a piece's kind as its
index in `pieceKinds`, in UTF-8 and base64url without padding. It carries the start and the flag
as cells of their own (the palette has neither), and the settings of the sliders a published game
plays by: gravity, jump, grip, speed, coyote, buffer, fov, height, distance and smoothing. Reading
checks the alphabet and the length before decoding, refuses bytes that are not UTF-8, stray bits
in the last character, other versions, missing or unknown keys (`__proto__` among them), a value
no slider offers, a piece off the 32 by 12 deck (`DECK_COLUMNS`, `DECK_ROWS`, now in the schema)
or two in one cell, a turn other than 0 to 3, a name over 32 code points or with control or
reordering characters, and any payload that is not exactly the one it would write for the game it
read (one game, one link). With all ten settings and a name of 32 characters, 125 pieces fit in
2048 bytes; `problemOf` names why a game cannot be published (`tooLong` among them).

**Phase B, the Lag.** The Lag floods the published game in waves, one every 20 s
(`ATTACK_SECONDS`): projectiles, particles and coins, up to 500 projectiles at its peak (wave 5).
Its stutter on screen comes from the cost model (`cost.ts`), never from real slowness, and there is
no clock to lose against. The learner writes, in TypeScript:

```ts
function createPool(make: () => Projectile): {
  acquire(): Projectile;
  release(projectile: Projectile): void;
};
```

and marks scenery groups `instanced` (`sceneryGroups`: tiles, coins, spikes, crates, lamps,
projectiles, particles). The cost model runs the attack deterministically from its seed:

- **Allocations**: `make` is a tracked factory; every object it makes is counted, and an object
  `acquire` returns that `make` never made counts as an allocation too. After a warm-up of 120
  ticks, with 500 projectiles in flight, the count per tick must be 0. An object handed out twice
  before its release is a problem of its own ("two bullets share one object").
- **Draw calls**: each group costs one draw call per object, or one in all when instanced, plus a
  fixed few (the hero, the portal, the deck, the sky); at the peak the total must be at most 20.
- **Frame time**: a frame costs a base, a share per draw call and a garbage-collection pause per
  so many allocations (K3 sets the constants). A frame over 1/60 s makes the game read input once
  per rendered frame for all the ticks it runs, which is what a stutter does to a player.
- **Under attack**: the published level's beating run replayed at the peak, with input read once
  per rendered frame by the cost model's frame times, must still reach the flag.

The starter is `acquire() { return make(); }` with an empty `release` and nothing instanced: it
allocates every tick and draws hundreds of calls, and the stutter delays the jumps of the recorded
run until it falls. Beating the Lag draws the khatam at the centre of the island's girih star.

**The cost model as built (K3).** Wave n (1 to 5) is 100 n projectiles, 120 n particles and 10 n
coins; a projectile flies 45 to 75 ticks (seeded) and goes back to `release` when it lands. A
frame costs 4 ms plus 0.04 ms per draw call, plus 80 ms each time 256 objects have been allocated
since the last pause (the warm-up's garbage is collected before counting begins); the fixed draws
are 4. A frame of `ms` runs the next floor(ms ÷ 16.7) ticks, at least one and at most 15 (the
clamp of mission 7). `stuttered(script, frames)` reads the recorded keys once a frame, a press made
between two reads counting at the next. On the peak scene (24 tiles, 62 coins, 6 spikes, 3 crates,
4 lamps, 500 projectiles, 600 particles; 120 ticks of warm-up, then 600):

| pool, instanced | allocations after warm-up | draw calls | frames | worst frame | slow frames |
| --------------- | ------------------------- | ---------- | ------ | ----------- | ----------- |
| starter, none   | 5040                      | 1203       | 164    | 132 ms      | 164         |
| pool, none      | 0                         | 1203       | 193    | 52 ms       | 193         |
| `make()`, all   | 5040                      | 11         | 523    | 84 ms       | 19          |
| solution, all   | 0                         | 11         | 600    | 4.4 ms      | 0           |

Each fix alone still stutters; together the frames are smooth. An object made as a literal counts
5040 allocations and 0 made; a pool that hands one object to everyone is caught at once.
**Open in K3, settled in K5:** on the two sample levels tried (a gap with a beam, and three 1 m
ledges spaced one jump apart with no coyote time), the starter's stutter did not yet make the
recorded run fail: a press read late at a constant speed lands late but still lands.

**The sample and "beatable under attack" (K5).** A press is read late by as many ticks as lie
between it and the next rendered frame's first tick, so the stutter shows only where a press has
no room: the sample is a level whose two jumps must leave in the last tenth of a metre that coyote
time allows. On the deck (no floor of its own: what is not built is a pit), platforms in cells
(0, 1), (2, 1), (4, 1), then one at (13, 3) two metres up, then (22, 5) and (24, 5) two metres up
again, with the flag at (24, 6) and the start at (0, 2); lamps, four coins, five spikes in the
pits and a crate are scenery. It plays by the stations' solutions (Earth, jump 7, grip 0.3 at
6 m/s, coyote time and buffer 120 ms, the solution's camera). At 6 m/s a jump from the first
platform reaches the second only when it leaves between 6.71 and 6.90 m (the last position coyote
time allows), two ticks; the recorded ghost presses at 6.9 and 15.9 m (ticks 64 and 154 of 235),
the last tick each window has. The constants of the cost model are unchanged. On this deck
(6 tiles, 54 coins, 5 spikes, a crate, 3 lamps, 500 projectiles, 600 particles), from the attack's
seed 15, a warm-up of 120 ticks, then the run and 60 ticks more:

| pool, instanced | draw calls | slow frames | worst frame | presses read late by | under attack |
| --------------- | ---------- | ----------- | ----------- | -------------------- | ------------ |
| starter, none   | 1173       | 84 of 84    | 131 ms      | 4 and 5 ticks        | falls        |
| pool, none      | 1173       | 98 of 98    | 51 ms       | 1 and 2 ticks        | falls        |
| `make()`, all   | 11         | 9 of 259    | 84 ms       | 1 and 1 tick         | falls        |
| solution, all   | 11         | 0 of 295    | 4.4 ms      | 0 and 0              | reaches      |

Moving the presses to 6.8 and 15.8 m (a tick of room each) changes none of these outcomes. Only
the big groups instanced (projectiles and particles) leaves 74 draw calls, and with the coins too
21: the goal's 20 asks for nearly every group. `solve` finds no way through jumps this tight, so
without the recorded run the sample is not beatable: "beatable" needs the learner's own run here,
as it would for any level this hard. The starter passes "beatable" only; the pool alone fails the
draw calls and the attack; instancing alone fails the allocations and the attack; a pool that never
takes objects back, one that hands one object to every projectile, and one that builds literals
all fail the allocations.

## 4. Engines (pure, no React, no Three.js, deterministic)

Everything in `lib/games/workshop/` imports only from each other, `content/workshop-schema.ts`
(the level format and the rules) and the shared `lib/random.ts` (mulberry32; until step G0 creates
it, a local copy as `lib/games/workshop/random.ts`, as Neuro-Forest does). No `Math.random`, no
wall clock: seeds are mission data, and a recorded input replays identically.

- **`engine.ts`** grows out of Physics Lab's `physics.ts` (copied in wave A; K12 deletes the old
  one). A fixed-step simulation of the hero (0.6 by 0.8 m) on solids, with pushable crates with
  mass, coins, patrolling enemies, spikes and checkpoints, coyote and buffer timers, the mantle
  rule, and a goal. The hero is driven by a **driver**: `(view, tick) => Keys`, made from an
  `InputScript` (`replay`), a `Pilot` (Physics Lab's ghost) or a bot. Each step the rules (or the
  learner's `move` or `update`) change a copy of the hero; then the engine's own rules, never the
  learner's, collide it with the solids' colliders: land on top, stop at a side, bump a head on a
  bottom. It keeps `simulate`, `reachedGoal`, `missOf`, `movement` and `controls`. A Physics Lab
  platform is a solid from the fall line up to its top, and a beam a solid; K2's tests prove that
  the carried windows of section 3 are unchanged.

  **The engine as built (K2).** `simulate(level, rules, drive, options)`: `drive` makes a fresh
  driver per run at the run's rate (`pilot(plan)`, `replay(script, scriptRate)`, or a bot), and
  `options` holds the rate, the learner's `move` in place of `movement(rules)`, the time limit,
  lives, checkpoints, the enemies' speed, the crates' push (`{ mass, force }`) and whether to keep
  frames (a sweep keeps none). A run returns its frames, its ending (`stopped`, `reached`,
  `exited`, `fell`, `died`, `flew`, `timeout`, `broken`), the bump, the mantle, the feet's peak,
  each jump, `landedAt` and `reachedAt`, the coins in the order taken, each death with its cause and
  section, the crates at the end, and the keys it held as an `InputScript` (`script`), which
  replays it tick for tick. `withPieces(level, pieces)` turns placed pieces into the level (after
  its own solids, so the goal's index holds). Measured on 2026-12-11:
  - **Parity with Physics Lab.** 289 runs compared with `lib/games/game-dev/physics.ts`, with each
    platform a solid from y = −1 up to its top and the beam a solid: every gravity and jump pair
    of mission 1 (84), every grip and speed pair of mission 2 (189), the three step orders of
    mission 6 at 30, 60, 120 and 144 Hz, and the broken engine fixed and with each of its three
    bugs. Every run ended the same, at the same position, with the same landing time, the same bump
    and the same number of frames. The test keeps the windows and times of section 3.
  - **Mission 3** by the engine (the formula's numbers in brackets): force ÷ mass ≥ 7 travels
    4.70 to 4.75 m (4.72), 50 N on 10 kg and 100 N on 20 kg 3.433 m (3.40), 20 N on 5 kg 2.742 m
    (2.72), and a push under the grip none. The proposed plate of 3.2 to 3.6 m still admits exactly
    the two answers.
  - **Mission 4.** √(2gh) climbs the 1, 2 and 3 m ledges by the mantle; √(gh) peaks at 0.474,
    0.963 and 1.455 m; 2gh rises past the top to 19 m and more, and does not climb.

- **`loop.ts`**: the pipeline runner for mission 5, the seeded frame-time traces (`TraceSpec`),
  and the accumulator harness for mission 7 (`LoopState`, steps counted per frame).
- **`bots.ts`**: seeded bots by skill (`botSkills`) and the "human" bots of mission 9: a driver
  each, with a reaction, an anticipation and a timing error from its seed.
- **`reach.ts`**: reachability over jump arcs on the level's cells under given rules: which cells
  the hero can stand on, and a route from the start to the goal, as an `InputScript`.
- **As built (K3).** `loop.ts`: `runPipeline`, `pipelineOutcome(order, drop, plank)` and
  `ordersOf`; `traceOf(spec)` and `runTrace(frame, frames)` with `STEP`, `MAX_FRAME` and the
  runaway stop. `bots.ts`: `jumpPointsOf`, `flightTime`, `humansOf` and `human`, `pitWalker` and
  `crossesPit`, `SKILLS`, `teamOf`, `skilled`, `sweep` with `finishedShare`, `meanDeaths` and
  `deathsBySection`, and `curveLevel`. `reach.ts`: `explore` (a breadth-first search over places
  at rest, with walks of 4, 12 and 30 ticks, jumps holding a direction for 10, 24, 48 and 90
  ticks, and a jump straight up, either way; places 0.25 m apart are one; at most 300 places;
  enemies left out), `replayRoute`, `solve` and `followCoins`. `cost.ts`: `waveOf`, `waveAt`,
  `drawCalls`, `attack`, `stuttered` and `stutterOf`. The randomness is `random.ts` (mulberry32),
  until G0's `lib/random.ts`.
- **As built (K5).** `check.ts`: one check per kind of mission, from the mission's data and the
  learner's draft to `Measured` (`checkTune`, `checkFormula`, `checkStep`, `checkLoop`,
  `checkOrder`, `checkPlace`, `checkShader`, `checkColliders` with `collidersLevel`, and
  `checkBoss` with `Published`), and `rulesOf` (the settings into the hero's rules: grip × 9.8,
  milliseconds into seconds). Code arrives as JavaScript compiled from the learner's TypeScript
  and becomes functions through `lib/games/compile.ts`, afresh for every run; an error comes back
  as a `CodeError`, with nothing measured. K6's worker and the page call it; the tests call it
  with esbuild in Node. `deck.ts`: `deckLevel` (a published game's pieces, start and flag as a
  level, or null when either stands on nothing) and `sceneryOf` (what the cost model draws at a
  wave).
- **`camera.ts`**: the chase camera (target, look-ahead, smoothing) and a perspective projection,
  unit-tested against three's `PerspectiveCamera` in the test only (the module itself imports no
  Three.js).
- **As built (K4).** `camera.ts`: `Pose` (position, target, up, fov, aspect, near, far: what
  three's camera takes), `basisOf`, `projectPoint` (normalised device coordinates and the depth,
  equal to `Vector3.project` to 1e-9), `screenOf`, `LOOK_AHEAD`, `GAME_CHASE` (the Game view's
  camera: fov 28, 2 m up, 16 m away, 0.15), `chaseOf`, `chase`, `flagOf` and `framingOf`.
  `shade.ts`: `MARIGOLD`, `MADDER`, `mix`, `patternOf("rings")`, `colourOf`, `compare` (mean,
  max, invalid samples and the worst one), `fillTexture`, and the light's `ROBOT`, `DECK`,
  `AMBIENT`, `luminance`, `lighting` and `contrastAt`. `share.ts`: `sharedKnobs`,
  `PublishedGame`, `problemOf`, `encodeGame`, `hashOf`, `decodeGame` and `gameOfHash`.
  `judge.ts`: `Measured` (one part per kind of goal), `verdictOf` (one case per `WorkshopGoal`
  kind: the measured value, the threshold, met), `verdictsOf`, `isWon`, `progressOf` and
  `missionProgressOf` (never full before a goal is met), the measures from the engines' results
  (`measureRuns`, `plateOffOf`, `ledgeMissOf`, `measureTraces`, `measureSweep`, `spacingOf`,
  `colliderOffOf`, `fallOf`, `worstShareOf`), and Physics Lab's `outcomesOf` and `problemsOf`
  (a missing function or a thrown error first and alone; a run's rate named when there are
  several).
- **`shade.ts`**: the target patterns, the sampler of the learner's fragment function, and the
  Lambert light with the contrast ratio.
- **`cost.ts`**: the Lag's waves, the tracked factory, the draw-call count and the frame times.
- **`judge.ts`**: one function per goal kind (`WorkshopGoal`), returning a verdict with the
  measured value and the goal, `problemsOf` (an outcome per run, as Physics Lab's, plus a missing
  function or the error it threw) and `progressOf` for the HUD and the checklist.
- **`source.ts`**: a mission's draft, narrowed to its controls: the settings as JSON for a slider
  mission (read back only where a slider offers the value, Physics Lab's `parseSettings`), the code
  for a code mission, the order as JSON, the pieces as JSON, `{ source, light }`,
  `{ colliders, pieces }`, `{ level, source, instanced }` for the boss. Also the tile record's
  excerpt: the settings as text (`gravity: 9.8, jump: 7`), the order (`input → update → collide →
render`), or at most three lines of 60 characters of the code.
- **`share.ts`**: the published game to a link and back, strict, with `SHARE_MAX_BYTES` and
  `NAME_MAX_LENGTH`.
- **`view.ts`** and **`model.ts`**: the camera numbers that the SVG and the scene share (Physics
  Lab's `project`, `camera`, `boxFaces`, `frameAt`, `pathOf`), and the level as drawable parts.
- **`run.ts`, `protocol.ts`, `runner.ts`, `workshop.worker.ts`**: the learner's TypeScript is
  compiled with the sandbox's esbuild (an exported `compileSource(source, "typescript")` in
  `lib/sandbox/client.ts`, K6), then runs in `workshop.worker.ts` after `lockDown()`, compiled by
  `lib/games/compile.ts` in strict mode; one worker per run, terminated after 5 s. Slider,
  ordering and placement missions run on the page (milliseconds); the bot sweeps of missions 9 to
  11 run in the worker too.

## 5. The scene

The lantern-lit miniature of the redesign's section 5, in daylight: the island's rock from
`createRockGeometry` (or its successor in `lib/landmarks/`) with the hero's cut-away strata, toon
materials with the shared three-step gradient map, vertex colours in the `islandColors["game-dev"]`
marigold family with madder accents, warm wood and brass. A hemisphere light and one key light
(`SceneLights`), no real-time shadows (blob decals), linear fog into the background; at night the
lanterns come on. `useDayRef` and `DayEasing` follow the theme; the scene is never rebuilt.

- **What moves:** the water wheel (its geometry from `lib/landmarks/`) turns one bucket per
  simulated tick while a run plays; the Physics pendulum swings; the drafting table's blueprint
  redraws as the level changes; the 3D Studio's turntable turns its material sphere; the portal
  swirls with the learner's shader, a 64 × 64 `DataTexture` refreshed at about 10 Hz from the
  worker into one reused `Float32Array`. On a win the camera circles the station once.
- **Instancing:** one `InstancedMesh` each for tiles (512), coins (128), spikes, crates, projectiles
  (512) and blob shadows. The Lag's particles are one `Points` (≤ 600). Hitboxes are one
  `LineSegments` buffer updated in place. Sliders mutate matrices and colours
  (`code-islands/mutate.ts`); nothing is rebuilt.
- **Budget:** at most 60 draw calls and 80,000 triangles, `dpr` [1, 1.5], `frameloop="demand"`
  when nothing plays or the canvas is off screen; `PerformanceMonitor` drops the effects and the
  particles, then sets `dpr` to 1. Effects from the shared lazy chunk `components/three/effects.tsx`
  (bloom threshold ≥ 0.9, only lanterns and the portal bloom), on a fine pointer with the effects
  switch on, off by default under reduced motion. Three.js loads only after the scene start rule
  (`useDeferredScene`).
- **Fallback, and the 2D play mode:** `workshop-picture.tsx` is an SVG of the same model through
  the same `view.ts` projection, server-rendered in a box that never changes size. It is also a
  playable 2D side view: without WebGL 2, under `prefers-reduced-motion`, or after a context loss
  (`SceneErrorBoundary`), the Game view runs in SVG from the same engine state, with no fly-overs or
  idle animation (approved in step 0). A `role="status"` live region says what each run did ("The
  robot landed on the far ledge at 2.03 s").

## 6. Words

A mission's words are course material, once per language, in
`content/<language>/games/workshop.ts` (step K7): `WorkshopMissionWords` with a title, a
one-sentence goal, two to four beats of at most 280 characters, a success sentence, three free
hints that end in "?" and hold none of the mission's `keyLines`, and one checklist sentence per
goal. The interface's words (the views, Debug, the palette, the blocks, the Lag, "Publish", "Copy
link") are `Game.workshop` in `messages/*.json`. Uzbek is written with ʻ and ʼ, never a typewriter
apostrophe. A level name in a share link is the learner's own text: rendered as text only.

## 7. Tests

- **Unit** (`tests/lib/games/workshop/`): engine collisions, the mantle, crates, coyote and buffer,
  an identical replay of a recorded input, and the carried Physics Lab windows; the pipeline's 24
  orders (exactly one passes); the accumulator over the traces and the hitch; bots and their seeds;
  reachability; the projection against three; the shade sampler and the contrast; the cost model
  (a naive spawner allocates, a pool does not, a pool that hands out an object twice is caught);
  the judge's verdicts; `share.ts` round trip and the rejection of junk and oversize input;
  `source.ts`.
- **Content:** `tests/content/workshop.test.ts` checks, in every language, the fifteen missions in
  the table's order with the table's goals, the ids, the beats, the hints (end in "?", no
  `keyLines`) and one check sentence per goal, with Uzbek ʻ and ʼ and no typewriter apostrophe.
  `tests/content/workshop-solutions.test.ts` runs every starter (must fail), every solution (must
  pass) and the likely half-fixes named in section 3, in Node with the real esbuild.
- **E2E** (`tests/e2e/workshop-game.spec.ts`): every mission won in every language (sliders,
  ordering and placement by keyboard, code); a starter refused; an endless loop stopped at 5 s;
  keyboard play reaches the flag on mission 1 and its recorded run replays to the same end; the
  Scene and Game views switch by keyboard; the SVG fallback is playable with WebGL disabled and
  under reduced motion; three.js not loaded before the start rule; a share link opens the published
  game; axe in both themes; the game in `responsive.spec.ts`'s widths.

## 8. Risks

- **Mission 10's "fun"** is a proxy; its numbers come from bot sweeps, recorded here in K5.
- **Bot sweeps** must stay well under 5 s on a slow phone; measure in a worker, and lower the
  count, keeping the shares, if needed.
- **The shader texture** at 10 Hz: one reused `Float32Array`, watch GC on mobile.
- **Touch play** at 375 px: the view stacks above the panel; the three buttons must not cover the
  editor.
- **Share links** carry no personal data but arbitrary text (the name): text only, capped.
- **The cost model is a model.** It must feel like the real thing: its constants are chosen so the
  stutter is visible with the starter and gone with the solution, and the Debug counters show the
  same numbers the check judges.

## 9. Decisions and deviations from Appendix C

- **The level format lives in the schema.** `content/workshop-schema.ts` defines `WorkshopLevel`,
  `Rules`, `Keys`, `InputScript`, `Pilot` and `Piece`, and the engine reads them from there,
  because a level is content (missions, published games, share links) and K1 comes before the
  engine. Neuro-Forest's schema imports its types from its engine; here the dependency runs the
  other way, which is allowed (Physics Lab's judge already imports from `content/`).
- **The table holds the goals.** `workshopTable` carries each mission's id, station, kind, bug flag
  and goals with their thresholds, so the thresholds are written once; K5's missions spread their
  row, and the content test checks that they match.
- **Solids, not a pure tile grid.** The appendix says "a tile grid". The carried courses have
  edges at 5.5, 8.5 and 5.8 m, which a 1 m grid cannot hold without changing their measured
  windows, so the engine collides with boxes; the placement grid (1 m cells) is how the learner
  authors, and it turns each piece into boxes.
- **The pilot stays beside the input script.** The appendix replaces `jumpAt` and `brakeAt` with
  an `InputScript`. A script by tick would not land at the same moment at 30, 60 and 144 Hz the
  way Physics Lab's position-triggered ghost does, so the ghost of missions 1, 2, 6, 8, 12 and 14
  is a `Pilot` (jumps by position, brakes on landing), and an `InputScript` is what the learner's
  own play and the solver produce. Both are drivers of the same engine.
- **144 Hz in mission 6**, as the appendix says, instead of Physics Lab's 120: measured above, the
  same goal still separates the starter from the solution.
- **The mantle rule** (0.1 m) is new: a jump at exactly √(2gh) peaks up to 0.064 m short of the
  ledge at 60 Hz, so without it the right formula would never climb on.
- **Mission 3's model** (push, then slide with μ = 0.3; the push goal as a minimum acceleration)
  and **mission 7's state** (`state.step()` and `state.acc`, the brief's `frame(state, elapsed)`)
  are this document's reading of one-line rows of the appendix.
- **Mission 12 adds a goal and a look-ahead.** With only "in frame" and "≤ 15 % a frame", a rigid,
  far camera passes everything and smoothing teaches nothing. The 3 m look-ahead makes a rigid
  camera snap when the hero turns (the 15 % goal), and the hero-size goal (≥ 7 % of the screen's
  height) stops "move the camera very far away" from being the answer.
- **No time limit on mission 8.** Physics Lab's boss had three minutes; the redesign removes clocks.
- **The Lag's projectiles do no harm.** The site has no HP; the attack's danger is the stutter,
  which delays a player's input, and "beatable under attack" measures exactly that.
- **The boss lends the starter's settings** for a mission not done yet, rather than the solution's,
  which would give the earlier missions away.

- **K2's engine** (each kept by `tests/lib/games/workshop/engine.test.ts`):
  - `Input.jump` is a press, as in Physics Lab: on the tick it is made, and on the ticks after while
    the buffer keeps it and it has not met the ground. Coyote time shows to the step's rules as
    `body.onGround` being still true, so `movement`, `controls` and a learner's `update` (which
    checks the ground itself, the bug of mission 8) all get it without a new field. With no buffer
    and no coyote time this is Physics Lab's behaviour exactly; braking friction also applies
    during coyote time, for at most 0.5 s and only with no key held.
  - The mantle applies only on the tick a jump peaks (the hero was rising and no longer is). A
    climb at any tick in the 0.1 m band let 2gh, rushing through the band, climb too.
  - `reachedGoal` leaves the bump out: `noBump` is a goal of its own, so one bump does not fail two
    lines of the checklist. Physics Lab's windows are measured with both.
  - A level flies off 30 m outside its own box (Physics Lab: 40 m from the origin, which a level of
    height 10 matches).
  - A death (a fall below y = −1, a spike, an enemy) ends a run with one life (the default), or
    starts the hero again at the last checkpoint passed, on the highest solid there, or at the start.
  - A crate is pushed from either side, up to the rules' run speed, with the deck's grip 0.3 × g;
    crates do not collide with one another. A crate's bottom is its own `y`, or the start's height
    (an optional `y` added to the schema's `Crate`).
  - On the grid a platform takes the top half of its cell, so its top is a whole number and lines up
    with a floor's; upright, it stands 0.5 by 2 m from the bottom of its cell. A spike is the bottom
    half of its cell, a coin its middle, a crate the whole cell.

- **K3's modules** (each kept by its test in `tests/lib/games/workshop/`):
  - The human bot follows the brief (press at the edge plus reaction less anticipation, ± error),
    and also presses again when it stands blocked at a wall. On flat ledges that model makes the
    buffer matter to every bot or to none, so mission 9's level is the wall step of section 3.
  - Mission 9: jump 7, run 4; seed 5; the pit is 7 m, about 0.7 m wider than the farthest honest
    jump rather than 1 m, so that 300 ms crosses it as the brief wants. `TuneMission` gains `pit`
    (its start, edge and far solid) for K5.
  - Mission 10: jump 5 and run 3 so the widths matter; the level of `curveLevel`, with the
    enemies' phases aligned to the hero's arrival; novices' timing error ± 0.4 s, wider than the
    proposal, because at the proposed scale no novice died; the solution 1, 1.5, 2, 2 m in place
    of 1.5, 2, 2, 2.5 (47 % of novices). "Rising" is exact and noisy; K5 may give it a slack of
    one or two deaths. The experts' goal never binds. `Enemy.phase` runs 0 to 2.
  - `TraceSpec` gains `spikes` (the share of frames four times as long) for the 144 Hz trace.
  - `engine.ts` exports `ENEMY_HALF_WIDTH` and `ENEMY_HEIGHT`, which the bots read.
  - Reachability leaves enemies out and replays to verify (`solve`); it is a lower bound, by a
    fixed set of moves. A coin on a move that leaves through the exit ends the coin bot's way.
  - The cost model's constants are in section 3; whether the starter's stutter fails the recorded
    run on the chosen sample level is left to K5.

- **K4's modules** (each kept by its test in `tests/lib/games/workshop/`):
  - Mission 12: run 3 m/s, a recorded script for the ghost (`TuneMission.script`), and a lazy
    camera that passes (section 3): smoothing is bounded from above only.
  - Mission 13: the pattern goal samples t = 0, 0.5 and 1, because rings drifting inwards passed at
    0 and 1. The light's colours (brass, warm wood) and the ambient share of 0.3 are this design's.
  - The share link carries the start and the flag as cells, since the palette has no piece for
    either; `DECK_COLUMNS` and `DECK_ROWS` and `BotSkill` are exported from the schema.
  - The judge's `allocations` goal also fails on an object handed out twice, a mistake no count of
    allocations shows; `spacing` with no gap (one coin or none) holds.

- **K5's missions** (kept by `tests/content/workshop-solutions.test.ts` and
  `tests/lib/games/workshop/deck.test.ts`):
  - The missions' checks live in `lib/games/workshop/check.ts`, a step before K6's `run.ts`, so
    that the content test judges exactly what the game will judge; K6 wraps it in the worker.
  - `TuneMission` gains `humans` (workshop-feel's seed and count), `lives` and `maxSeconds` (the
    bots' sweeps), so the seeds are mission data. Mission 10's `level` is the starter's; the check
    builds the level from the sliders with `curveLevel`.
  - `BossMission.sample` is a whole game on the deck (pieces, the start's and the flag's cells,
    and a ghost) rather than pieces alone, since a level needs a start and a flag. Its settings are
    the stations' solutions, put together by the test, as a learner who did every mission has
    them. The boss's `rules` are the starters' (the Moon, 6 m/s, grip 0.05 at 6 m/s, no coyote
    time or buffer), which the test checks against the missions' starters.
  - The deck has no floor: a pit is what the learner did not build. A deck level's goal is the
    flag's cell, reached by standing there once.
  - Mission 3's plate is 5.7 to 6.1 m (the crate's middle), the proposal's 3.2 to 3.6 m of travel.
  - Mission 14 runs at 3 m/s so that its four jumps fit in the deck's 32 m.
  - The shader's colours and `mix` are written at the top of the starter rather than handed in by
    the worker, so the learner sees what they call; the engine's `Body`, `Input`, `LoopState` and
    `Projectile` are declared at the top of each code starter the same way.
  - No threshold of the table changed. "Rising" stays exact (section 3, mission 10).

## 10. Build order

1. **K1** (done): this document and `content/workshop-schema.ts`.
2. **K2** (done, section 4's "The engine as built"): `engine.ts` from a copy of `physics.ts`: solids and colliders, the mantle, crates,
   coins, enemies, spikes, checkpoints, coyote and buffer, drivers (`InputScript` replay, `Pilot`),
   with unit tests that keep the carried windows. Physics Lab's own tests stay green until K12.
3. **K3** (done, measured in section 3): `loop.ts`, `bots.ts`, `reach.ts`, `cost.ts`, with tests; measure missions 5, 7, 9 to 11
   and the boss's cost constants, and record them here.
4. **K4** (done, measured in section 3): `camera.ts`, `shade.ts`, `share.ts` and `judge.ts`, with
   tests; measure missions 12 and 13.
5. **K5** (done, measured in section 3): `content/games/workshop.ts` (levels, rules, starters,
   solutions, seeds, `keyLines`), `check.ts` and `deck.ts`, and `workshop-solutions.test.ts`; the
   thresholds checked and the numbers recorded in section 3.
6. **K6**: `workshop.worker.ts`, `runner.ts`, `protocol.ts`, `run.ts`, and `compileSource` in
   `lib/sandbox/client.ts`.
7. **K7**: words in `content/{uz,ru,en}/games/workshop.ts`, `Game.workshop`, `workshop.test.ts`.
8. **K8** (wiring): the host UI (`workshop-game.tsx`, HUD with the tile row, station panel,
   ordering board, placement grid, play controls, the view toggle), the store instance, the page,
   the lobby (`lib/game/stages.ts`, `carousel.ts`).
9. **K9**: the SVG picture and the playable 2D view (`view.ts`, `model.ts`, `workshop-picture.tsx`,
   `debug-overlay.tsx`).
10. **K10**: the 3D scene: island, stations, water wheel, deck instancing, portal texture,
    hitboxes, annotations, `PerformanceMonitor`, the shared effects chunk.
11. **K11**: the boss: publishing, the Lag's waves, the pool and instancing checks, the share link.
12. **K12**: remove Physics Lab (files, messages, registry, picture, tests); the e2e spec; update
    `CLAUDE.md` and the island-games design document.
