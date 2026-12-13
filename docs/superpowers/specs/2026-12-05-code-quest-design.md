# Code Quest, a 3D platformer that repeats what was learned: design

> Replaced on 2026-12-07 by Code Islands (`2026-12-07-code-islands-design.md`). Its ids
> (`quest-<track>-<n>`), its XP and its fixed-step physics stay; its levels became the islands'
> stages, and its quiz questions gave way to mini-challenges. The justification of
> `@react-three/rapier` below still holds.

The user described the game on 2026-12-05 and, asked what it is for, answered "do what is best".
Everything below that the request does not state is Claude's call, marked **(call)**.

## Intent

A mini-game at `/game`: a 3D platformer on React Three Fiber and Rapier physics. The character
collects "code fragments" on a level. Each fragment is a question from the learner's track. A
right answer keeps the fragment; with every fragment kept, a portal opens to the next level.

**(call)** What the game gives that a lesson does not: a reason to come back to finished lessons.
A lesson is passed once; the game asks its questions again, mixed, under a timer. So the game
repeats, it does not teach: it has no new material, and a wrong answer shows the lesson's own
explanation.

In the user's words, done means: the game can be played from start to finish, it runs at 60 FPS
on average hardware, and its XP reaches the profile correctly.

## Goals

1. `/game` holds a playable game of three levels of rising difficulty.
2. The character is a procedural capsule with a simple animation; no model files.
3. Controls: WASD or arrows, Space to jump, on-screen buttons on touch devices.
4. Physics through `@react-three/rapier`: gravity, collisions, moving platforms, a fixed timestep.
5. Questions come from the lessons the learner has passed in the chosen track.
6. A HUD over the game shows the question, a timer and the score. Escape pauses.
7. Questions and the HUD are HTML over the canvas, never drawn inside it.
8. The game's code loads only on `/game`, and only when the learner presses "Играть".
9. Game state lives in its own Zustand store. Finishing a level adds a fact to learning progress,
   which gives XP and syncs like every other fact.

## Non-goals

- Tasks that need an editor (code, SQL, HTML). Only quiz questions are asked. **(call)**: a
  question must be answerable in seconds, from a phone, without leaving the game.
- Saving a run in progress, leaderboards, sound, a level editor, more than three levels.
- A rotating camera or mouse look.

## Anti-goals

- XP that can be farmed by replaying. It would break "facts only ever grow, and merge by union".
- A heavier first load of any page, `/game` included.
- A game that cannot be used without a keyboard, or that traps keyboard focus.

## Constraints

- CLAUDE.md: Three.js only inside `components/three/`; no deprecated Three.js APIs; no `any`; the
  five checks; every page in the sitemap passes Lighthouse, axe and the Tab walk.
- Progress is facts. The database accepts a fixed list of fact kinds, and its view repeats the XP
  rules; tests keep both in step with the app.
- One new dependency, `@react-three/rapier` 2.2 (peers: React 19, three 0.159+, fiber 9). It
  brings `@dimforge/rapier3d-compat` (the physics engine as WebAssembly, about 2 MB before
  compression) and `three-stdlib`. They sit in the game's own chunk and reach no other page.

## Approaches

**A. Rapier with a dynamic capsule (chosen).** The character is a dynamic body with locked
rotation; each physics step sets its horizontal velocity from the input and keeps the vertical
one; a short ray downwards says whether it stands, and on what. Moving platforms are kinematic
bodies whose position is a pure function of the step count. Simple, and the engine does what the
request asks of it: gravity and collisions.

**B. Rapier's kinematic character controller.** Exact control over slopes and steps, but gravity
and platform carrying become hand-written code, which is most of what the request wants from the
engine. Worth it for slopes and stairs; the levels have neither.

**C. Hand-written physics without Rapier.** The smallest download, and the easiest to test, but
the request names Rapier.

## Design

### Page and loading

- `app/game/page.tsx` is a prerendered Server Component under the site header: a heading, two
  lines on how to play, and the client component `GameLobby`. `/game` joins `sitePaths`, so the
  sitemap, Lighthouse, axe and the Tab walk cover it. The header gets a link "Игра".
- `GameLobby` (`components/game/`) shows the track choice (four radio buttons; **(call)** the
  default is the track of the learner's latest fact, else the first), the three levels with
  their state (locked, open, passed), and "Играть". It contains no Three.js.
- "Играть" loads two things: the scene (`components/three/quest-scene.tsx`, through
  `next/dynamic` with `ssr: false`) and the chosen track's content (a dynamic `import`). Until
  then the page downloads neither. Without WebGL 2 the lobby says so instead of starting. A
  failed scene shows a message and a way back (`SceneErrorBoundary`).
- **(call)** The scene starts on a click, so `useDeferredScene` is not needed: the click is the
  interaction it waits for. The canvas renders `frameloop="always"` while playing and `"demand"`
  while paused, during a question, or in a hidden tab.

### Questions

- `lib/game/questions.ts`, pure: `questionPool(track, progress)` returns the quiz questions of the
  track's lessons whose quiz is passed, each with its lesson's title and slug.
- **(call)** A learner who has passed nothing in the track plays with the first lesson's
  questions, and the lobby says so and links to that lesson. A locked game would be a dead end
  for exactly the people it should draw in.
- A run shuffles the pool once. A wrong answer or a timeout brings the next question, and the
  pool repeats when it runs out.

### Rules

`lib/game/session.ts` is a pure reducer; `store/game-store.ts` wraps it in Zustand (not
persisted). States: `lobby`, `playing`, `question`, `paused`, `level-won`, `finished`.

| Level | Fragments | Seconds per question | Platforms             |
| ----- | --------- | -------------------- | --------------------- |
| 1     | 3         | 30                   | still, wide           |
| 2     | 4         | 25                   | two moving            |
| 3     | 5         | 20                   | four moving, narrower |

- Touching a fragment opens a question and stops the physics. A right answer keeps the fragment
  and gives 100 points plus 2 per second left. A wrong answer or a timeout costs 25 points (never
  below zero), shows the explanation, and puts the fragment back.
- With every fragment kept the portal opens. Entering it wins the level.
- Falling off returns the character to the level's start; nothing else is lost.
- Escape, or a tab that goes hidden, pauses: physics and the question timer stop. The pause is a
  dialog with "Продолжить" and "Выйти в меню"; focus moves into it and back.
- Level 2 opens when level 1 of that track is passed, level 3 after level 2. Passed levels can
  be replayed.

### XP

> Superseded on 2026-12-11: XP was removed; the `completedGameLevels` fact stays (`2026-12-11-no-points-design.md`).

- A new fact: `completedGameLevels`, id `quest-<track slug>-<level>` (twelve in all), recorded
  the first time a level is won. `GAME_LEVEL_XP = 40`. **(call)** XP is given per level, once,
  and not per point of score: replaying then gives practice and a better score, never more XP,
  and two devices still merge by union. All twelve give 480 XP, about a tenth of the course.
- `store/progress-store.ts` gets `winGameLevel(id)`; `lib/progress/` (data, rules, xp) and
  `courseXp` learn the new fact; `lib/sync/rows.ts` maps it to kind `game_level`.
- A new migration widens the `kind` check and replaces `progress_stats` with a view that counts
  `game_level` as 40. **The migration must be applied to a hosted database before this code is
  deployed:** the old check rejects the new kind, and the rejected upload would hold back the
  other facts sent with it.
- The game store never holds XP. It calls `winGameLevel` once, on `level-won`.

### Scene

- `lib/game/levels.ts`: three levels as data (platforms, movers with axis, distance and period,
  fragments, start, portal, the fall line). `lib/game/motion.ts`: pure functions for a mover's
  position and velocity at a step, and for how far and how high a jump reaches.
- `components/three/quest-scene.tsx`: `<Physics timeStep={1 / 60}>` with gravity −20; the canvas
  caps the pixel ratio at 1.5 and draws no shadows. Movers are positioned in
  `useBeforePhysicsStep` from the step count, so a slow frame cannot change the level.
- The character: a capsule with eyes, which leans into its run and stretches in the air.
  Walking 5 m/s, jump speed 8 m/s (1.6 m high, 4 m far). A jump is accepted up to 0.1 s after
  leaving an edge. On a mover the character takes the mover's velocity.
- Fragments and the portal are sensors. The camera follows from behind and above at a fixed
  angle, so "forward" is always away from the camera.
- Input (`lib/game/input.ts`): one object written by the keyboard and by the touch buttons, read
  each physics step. Keys act only while playing, and Space and the arrows do not scroll the
  page then. Touch buttons (four directions and a jump) show on coarse pointers.
- With `prefers-reduced-motion` the camera stops easing and the character's squash is off.

### Tests

- Unit: the reducer (every transition, scoring, the timer, the pool running out); the question
  pool; the new fact through rules, XP, rows, merge and the migration; `sitePaths`.
- Unit, "every level can be finished": each level names its route, and the test checks every
  step of it against the jump's reach with a fifth to spare, movers at their nearest.
- Browser: the lobby from the keyboard; "Играть" starts the scene and shows the HUD; Escape
  pauses and resumes; walking forward reaches level 1's first fragment and opens a question; a
  right answer raises the score; the touch buttons show on a phone; winning a level (the store
  driven to `level-won`) adds XP to the header badge. The page's scripts before "Играть"
  contain neither three.js nor Rapier.
- A full run by hand, and FPS, are measured on the user's machine: CI draws WebGL in software.

## Left to the builder

The exact layout of the levels, the colours (from the palette), the wording of the Russian text,
and the shape of the touch buttons.
