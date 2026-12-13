# The islands' games: design

The user asked on 2026-12-07 to replace the Code Islands platformer
(`2026-12-07-code-islands-design.md`) with four different games, one per direction, where the
learner learns by doing: no multiple choice. This document covers what the four share and the first
game, Web's World Builder. The other three follow it one at a time, each with its own section added
here when it is built.

On 2026-12-11 Coder City replaced World Builder as the Web island's game
(`2026-12-11-coder-city-design.md`); its code and tests were removed, and the section below stays as
the record of what it was.

## Intent

The request, in short:

- **Shared by all four:** XP, levels and streaks as before; three stages and a boss per island; uz,
  ru and en; one HUD; three Socratic hints per stage, the third costing XP.
- **WEB, "World Builder":** HTML and CSS pieces are physical, CSS changes them live, the goal is a
  sketch checked by comparing the DOM, and the boss is "broken layout" against a clock.
- **AI, "Neuro-pet trainer":** a real small neural network in a Worker with its weights drawn; the
  boss is overfitting.
- **BACKEND, "Server dispatcher":** route packets through a cache, a load balancer and a database;
  the boss is a DDoS wave.
- **GAME DEV, "Physics lab":** tune physics with two to five lines of code; the boss is a broken
  engine.

Technically:

- an interface `GameModule { id, mount(), unmount(), evaluate(), hint() }`;
- 2D or 2.5D for Web, AI and Backend, 3D only for Game Dev and the flight into an island;
- each game a separate chunk, loaded only on its route;
- the learner's code run in a Worker with a timeout;
- tests for each game, and the words in three languages.

The order: Web whole, shown, then the others one at a time.

## Decisions the user made

> Superseded on 2026-12-11: stages give no XP and every hint is free; the stage facts, the boss's crown and the migration stay (`2026-12-11-no-points-design.md`).

1. **The boss is stage 4** (`quest-<island>-4`, 40 XP), and only the boss earns the island's
   crown. Stages 1 to 3 keep the ids they had, so a learner keeps the stages they won.
2. **The third hint costs 20 XP from that stage's reward alone**, never below 0, and never from XP
   earned elsewhere. The rule is stated in `lib/games/hints.ts` and tested in
   `tests/lib/games/hints.test.ts`. As in the worlds, a hint opened on a stage already won, or one
   already paid for, costs nothing.
3. **The migration is reversible:**
   - `supabase/migrations/20261208000000_game_hints.sql` changes only the `progress_stats` view;
   - `supabase/rollbacks/20261208000000_game_hints.down.sql` restores the previous view;
   - it is tested on a copy first, applied after a backup, and applied before the code is deployed;
   - the user is told before it reaches production.
4. **Rapier is removed**, and Physics lab will not bring it back. Any library it needs is a small
   one loaded only on its route, and its size and licence go to the user first.
5. **The platformer is removed on its own branch** (`claude/four-games`). The commit before it is
   tagged, so a rollback is one checkout.
6. **The start rule stays:** a still picture first, and a game loads only on its route.
   Lighthouse is reported before and after.

## The shared scaffold

### The route and the chunk

- `/game` stays the lobby: the carousel of the four islands, as before
  (`2026-12-07-island-carousel-design.md`). "Play" flies into the island, then opens
  `/<locale>/game/<island>?stage=N` on the first stage not won.
- An island without a game yet says so and links to its track.
- `app/[locale]/game/[island]/page.tsx` is prerendered for every island that has a game
  (`gameIslands`, `lib/games/islands.ts`) and joins the sitemap, the Lighthouse gate and the page
  sweeps on its own.
- On the server the page renders:
  - the briefing of the opening stage (`StageBriefing`);
  - the still picture of the game (`GamePicture`);
  - the list of all its stages (`GameStages`, with a `<noscript>` line).
- Without JavaScript the page reads as the game's syllabus.
- `lib/games/registry.ts` maps an island to a dynamic `import()` of its game, so each game is its
  own chunk. The lobby starts the import when the pointer or focus reaches "Play"; the game page
  starts it at once.

### The module and the host

`lib/games/module.ts` defines the contract:

```ts
type GameModule = {
  id: string;
  stages: readonly { timeLimit?: number }[];
  mount(target: HTMLElement, context: MountContext): void; // the stage, from the saved draft
  unmount(): void;
  evaluate(): Promise<{ isSolved: boolean; problems: string[] }>;
  hint(stage: number, level: 1 | 2 | 3): string;
};
```

The module owns what is inside `target`. It mounts its own React root, under a
`NextIntlClientProvider` with the messages the host hands it. It reports:

- every change (`onChange`);
- how close the work is to the goal (`onProgress`, the HUD's bar);
- a check asked for from inside it (`onCheck`, Ctrl or Cmd with Enter).

The host (`components/games/game-host.tsx`) owns everything the four games share:

- **The HUD** (`game-hud.tsx`): the stage buttons, with a crown on the boss and a mark on stages won;
  the stage's reward after paid hints; the boss's clock; the progress bar.
- **Check**, and the verdict: a list of what does not match yet, or the win with its XP and the way
  on.
- **The hints**, through `HintLadder` (`components/challenge/hint-ladder.tsx`, shared with the
  worlds): the third asks first, with its price.
- **The boss's clock.** It is announced at 60, 30 and 10 seconds. When time is up, the stage starts
  over from its broken starter. A "No time limit" checkbox turns the clock off, and the win counts
  the same (WCAG 2.2.1).
- **The facts:** a win is `winGameLevel(quest-<island>-<n>)`, and a paid hint is
  `openLastHint(quest-<island>-<n>, quest-<island>-<n>-1)`. XP is derived from the facts, as
  everywhere else, so a replay adds nothing and two devices merge by union.

The words of a game's stages are course material: `content/<language>/games/<island>.ts`. Each
holds the title, goal, mentor beats, success criterion and three hints per stage, and
`gameWordsIn(locale, island)` returns them. The rules are shared across languages and live in
`content/games/<island>.ts`. `tests/content/games.test.ts` checks every language:

- four stages;
- three to six beats;
- hints that end with a question mark and never contain the solution's key lines.

The lobby's badges (first stage, each island's boss, all four) remain, derived from the facts.
Paints for the robot went with the robot.

## World Builder (Web)

### What the learner sees

The learner sees a small world, 480 by 270 units, scaled to fit:

- a sky, two shores and a chasm with water, drawn as an SVG in the theme's tokens
  (`world-backdrop.tsx`);
- the mentor robot on the near shore;
- the target as a sketch over everything: dashed outlines of where each piece belongs. It can be
  hidden.

The learner's page is drawn between the two layers, in a sandboxed iframe (no scripts, `img-src
data:` only). Its pieces are "physical": planks, a lever and an island, drawn by class with CSS
backgrounds, so they look like what they are.

The live frame is patched in place (its style text and `#world`'s markup). A change of CSS therefore
animates through CSS transitions; under reduced motion it jumps.

### The stages

1. **The bridge's frame (blocks).** The learner builds `<div class="bridge">` with four planks inside
   and a lever beside it, from a tray, with the blocks board the worlds use (`BlocksBoard`, by
   pointer or keyboard, every move announced). The CSS is given.
2. **Flex bridge (CSS).** `display: flex` and `gap: 8px` lay the planks across the chasm, and
   `background-color: #4caf50` greens the far island.
3. **The platform in place (CSS).** `position: absolute` with `left` and `top` moves the platform
   onto the far shore.
4. **Boss: broken layout (HTML and CSS, two minutes).** There are three bugs: a plank outside the
   bridge, `dispaly: flex`, and the platform's `position: relative`.

### The check: the DOM against the sketch

The learner's page and the target are each rendered in a hidden frame at the world's size, with
transitions off. Every piece is recorded by `snapshotWorld`:

- its key (tag and class) and its parent's key;
- its box relative to `#world`, from `getBoundingClientRect`;
- its background colour, normalised through a 1×1 canvas, so `green`, `#008000` and
  `rgb(0 128 0)` agree.

`compareSnapshots` (`lib/games/web/compare.ts`) groups the pieces by parent and key, sorts each group
by position, and pairs them in that order. It reports:

- a missing piece or an extra one;
- a piece in the wrong parent;
- a place or size more than **3 px** off;
- a colour more than **8** steps off in any channel.

Each problem becomes a sentence such as "`<img class="plank">` is in the wrong place: it should be
48 px to the right and 16 px higher." The same comparison, run on every edit (debounced 300 ms),
feeds the HUD's bar.

**Why it is stable:**

- The world holds no text, so no font can move a piece: images are given a transparent GIF and
  their look comes from CSS backgrounds.
- Every box is measured in CSS pixels of a frame of fixed size. The page's zoom and the screen's
  density only scale the frame from outside (`transform: scale`), which `getBoundingClientRect`
  inside the frame does not see.
- Rounding of sub-pixel layout is far below 3 px.

`tests/lib/games/web/compare.test.ts` feeds jitter and rounding. `tests/e2e/web-game.spec.ts` plays
the solutions and the starters of stages 3 and 4 in these eight setups, with the same answer in
each:

| Width   | Density | Themes        |
| ------- | ------- | ------------- |
| 375 px  | ×3      | night and day |
| 768 px  | ×1.5    | night and day |
| 1280 px | ×2      | night and day |
| 1440 px | ×1      | night and day |

## Neuro-Pet Trainer (AI)

### What the learner sees

A pet that wants to tell ripe fruit from unripe, in the same 480 by 270 units, drawn as an SVG in
the theme's tokens (`components/games/ai/pet-world.tsx`):

- on the left, a plot of fruit: across is the colour (green to red), up the softness (hard to
  soft); amber dots are ripe, green ones are not. Under them a 24 by 24 grid shades the pet's
  opinion of every point, stronger where it is surer. A fruit the pet judges wrong is ringed. Fruit
  it never trained on are small hollow dots;
- on the right, the pet's brain: two inputs, the hidden neurons, the output. Each line is a weight:
  thicker is stronger, solid adds (primary) and dashed takes away (secondary);
- under the brain, the pet itself, whose smile follows the share of examples it judges right.

Under the world: the legend in words, the numbers (examples right, the loss, new fruit right), the
stage's controls, "Train the pet", and once it has trained, a chart of the loss along the training:
a solid line on the examples, a dashed one on new fruit, the goal as green dashes. The picture is
decoration (`aria-hidden`); everything it shows is also said in text, and a status region
announces the end of a training. A training plays out over 1.2 s through about 24 frames of its
weights; under reduced motion it jumps to the end.

### The network

`lib/games/ai/network.ts`, without imports, so Node tests it and a worker runs it: two inputs, 0 to
16 hidden neurons with `tanh`, one output with a sigmoid, cross-entropy loss, full-batch gradient
descent. The starting weights come from a seeded generator (mulberry32), so a training gives the
same result on every device and in the tests. A training returns its final weights, frames for the
animation and about 60 points of each loss curve.

It runs in `lib/games/ai/train.worker.ts`, one worker per training, terminated when it answers or
after 5 s (`trainer.ts`). The longest training of the game, 16 neurons for 5000 steps on 40 fruit,
takes a fraction of a second. The learner writes no code here: what they change are numbers, and
the worker is there so that a slow phone never freezes the page.

### The stages

The data are generated, not drawn by hand (`lib/games/ai/fruit.ts`), and the numbers below are what
the tests measure (`tests/lib/games/ai/stages.test.ts`).

1. **A neuron by hand.** No training: three sliders, the weight of colour, the weight of softness
   and the bias, from −4 to 4 in steps of 0.1, and the shading follows at once. Twelve fruit, ripe
   ones red. The starter (softness 1 alone) gets 7 right; colour 2, softness 1, bias −0.2 gets all 12. Goal: every fruit right.
2. **Learning rate.** One neuron, 50 steps, and the rate is the only control, on a slider of nine
   notches from 0.01 to 100. Eighteen fruit, two of them odd, so the loss cannot reach zero. Goal:
   loss 0.22 or below. Measured: 0.03 (the starter) 0.75, 1 gives 0.24, 3 gives 0.19, 10 gives 0.17,
   30 gives 0.16, and 100 overshoots and bounces, 0.57.
3. **Hidden layer.** Twenty-four fruit with the ripe ones in a ring round the unripe: no straight
   border separates them. Rate 3 and 500 steps are fixed; the control is the number of hidden
   neurons, 0 to 8. Right: 14 with none, 19 with one, 21 with two, all 24 from three. Goal: all 24.
4. **Boss: Overfitting (two and a half minutes).** Forty examples, four of them labelled wrong, and
   a hundred new fruit to judge. The pet starts with 16 neurons and 5000 steps: 39 of 40 examples
   right, but only 71 of 100 new fruit. The controls are the neurons (1 to 16) and the steps (nine
   notches, 50 to 5000). Goal: 88 new fruit right. 16 neurons for 300 steps give 92, for 1000 steps
   90; 3 neurons for 5000 steps 90; 4 for 500, 91.

The learner's settings are the stage's draft (JSON), so a stage reopens as it was left, and only
values the controls offer are read back (`lib/games/ai/source.ts`).

### The check

Stage 1 is judged on the weights as they are. Stages 2 to 4 train in the worker with the learner's
settings and show that training on the stage. The verdict says what stands between the pet and
the goal:

- fruit still judged wrong, and how many;
- a loss above the goal, and why: the loss was still falling at the last step (too small a rate, or
  too few steps) or it bounced up and down (too big a rate);
- new fruit judged right short of the goal, and, when the examples are nearly all right, that the
  pet has learned them by heart.

The HUD's bar is the stage's goal: fruit right of how many, or for a loss goal the way from an
untrained pet's loss, ln 2, down to the goal.

### Why there is no new dependency

The network is under 200 lines: two inputs and at most sixteen hidden neurons need no library. The
game's chunk is about 7.4 KB gzipped and its worker 1.1 KB. It draws in SVG, so no Three.js.

## Server Dispatcher (Backend)

### What the learner sees

A small server room in the same 480 by 270 units, drawn as an SVG in the theme's tokens
(`components/games/backend/server-room.tsx`): the clients on the left (the users in the Backend
island's colour, two bots in violet on the boss), what the stage is about in the middle (a router,
a server with a cache and a database, a load balancer, a limiter in front of it), and where
requests end on the right. Every request is a dot that travels the room tick by tick. A request
answered wrong is ringed; one that was lost or turned away is red and falls into a bin under the
middle, the limiter's marked 429. A bin holds three rows of dots and counts the rest beside it
("+110"), so a flood stays inside the room. A server's queue shows as four slots beside it, lit as
they fill; the slow server is dashed.

Under the room: the legend in words, the numbers of the last run, what the learner's functions
receive and must return, the editor, and "Run the traffic". The room is decoration (`aria-hidden`):
everything it shows is said in the legend and the numbers, and a status region announces the end of
a run. A run plays out at 90 ms a tick, six seconds at most; under reduced motion it jumps to the
end. A run of other code no longer describes the room, so editing the code clears it.

### The simulation

`lib/games/backend/simulate.ts`, pure and deterministic: a tick is 100 ms, the traffic of every
stage is generated from a seed (`traffic.ts`, mulberry32), and requests that arrive in the same tick
come in an order shuffled by the seed, so that no one is always first. The learner's code is
compiled once per run, in strict mode, and hands back the functions the stage asks for; each
function receives copies, so what it changes cannot change the simulation, and state it keeps
starts afresh with each run.

It runs in `lib/games/backend/dispatch.worker.ts`, one worker per run, after the sandbox's
`lockDown` (`lib/sandbox/lock-down.ts`, shared with the lesson runner): no network, no storage, no
nested workers. `dispatcher.ts` terminates the worker after 5 s, so a loop that never ends is
stopped and the learner is told so. An error the code throws is explained with the sandbox's own
sentences (`describeError`), which is why the game's page hands `Sandbox` to the browser too.

### The stages

The numbers below are what the tests measure (`tests/lib/games/backend/stages.test.ts`).

1. **Routing.** `route(request)` names the service of each of twelve requests: `"menu"`,
   `"orders"` or `"notFound"`. The starter knows only `/menu` and routes 4 right. Only `GET` reads
   the menu: a router that looks at the path alone routes 11, because `POST /menu` must be
   `notFound`. Goal: all 12. The expected answers come from running the stage's solution.
2. **Cache.** `handle(request, cache, db)` answers thirty requests for three pages. `db.query(path)`
   takes 400 ms and the database answers one query at a time; `cache` is a `Map`. The starter asks
   the database every time: 30 queries, 4850 ms on average. With a cache, 3 queries and 163 ms.
   Goal: every answer right and 300 ms or less. A cache that keeps everything under one key is fast
   but answers wrong, and the verdict shows which.
3. **Load balancer.** `pick(servers, request)` chooses one of three servers for 48 requests; two
   take 200 ms a request and the third, an old one, 600 ms. A server holds four requests, the one it
   works on included; more are dropped. The learner sees `waiting` and `speed` of each. Always 0
   drops 21; taking turns drops 5 at the slow server; the server with the fewest waiting drops none.
   Goal: none dropped.
4. **Boss: DDoS Wave (three minutes).** Six users send a request now and then (36 in six seconds),
   while two bots send twenty a second each for four seconds (160). The starter has three bugs: the
   limiter counts by address over the whole run instead of per second, it lets everything in, and
   `pick` chooses the busiest server. Goal: 34 of the 36 users' requests served. Fixing any two
   is not enough; a limit of 3 or 4 a second serves all 36, a limit of 5 or more lets the bots fill
   the servers (30), and a limit per address over the whole run turns real users away.

The editor holds the stage's draft, so a stage reopens as it was left.

### The check

The host's check runs the traffic in the worker with the learner's code and shows that run in the
room. The verdict says what stands between the run and the goal, with up to three examples of a
kind and a count of the rest:

- a function the code does not declare, or the error it threw;
- a request routed or answered wrong: which request, what it got and what it should have;
- an average above the goal, with the number of database queries for the number of requests;
- `pick` naming no server (with what it returned), and how many were dropped at which server;
- on the boss: users served of the goal, how many of theirs the limiter turned away, how many were
  dropped at full servers.

The HUD's bar is the stage's goal: requests routed or served of all, for the cache the right
answers times how close the average is to the goal, for the boss the users served of 34.

### Why there is no new dependency

The simulation is about 250 lines and draws in SVG, so no library and no Three.js. The learner's
code runs in a plain worker with the sandbox's lock-down, not in the lessons' runner, because the
game calls the learner's functions thousands of times per run and needs no esbuild, no test
harness and no DOM.

## Physics Lab (Game Dev)

### What the learner sees

A course seen from the side and a little above: platforms in the Game Dev island's colours, a violet
beam overhead on the stages that have one, a flag over a green strip where the robot must come to
rest, and dashed lines across the platform where the robot jumps and where it lets go of "run". The
robot runs the course on its own; the learner changes only the rules it moves by. The dashed path of
the last run stays on the course.

The course is the only part of the four games in 3D, as the user asked. One orthographic camera,
pitched down 20°, is plain numbers in `lib/games/game-dev/view.ts`; the server draws the course
through it as an SVG (`components/games/game-dev/lab.tsx`, also the game's still picture), and
`components/three/physics-lab-scene.tsx` renders the same course through the same camera, so the
scene takes over without a jump. The scene starts by the site's rule (`useDeferredScene`), and stays
away without WebGL 2, under reduced motion and after an error: the picture then plays the run
instead. The verdict is read from the simulation, never from the scene, so the game is won the same
without it. Its canvas is clear and decoration (`aria-hidden`); the legend says what it shows, a
sentence under it says how each run ended, and a status region announces a run.

Under the lab: the legend, the run's sentences, then two sliders (stages 1 and 2) or what the code
works with and the editor (stages 3 and 4), and "Run the robot". A run plays in real time, ten
seconds at most; under reduced motion it jumps to the end. A run of other work no longer describes
the lab.

### The physics

`lib/games/game-dev/physics.ts`, pure and deterministic, without imports: a robot 0.6 by 0.8 m on a
course of platforms and beams, stepped at a fixed rate. Each step the stage's rules, or the
learner's code, change a copy of the robot's position and speeds; then the course's own rules,
never the learner's, land it on a platform from above, stop it at a platform's side, and bump its
head on a beam. A run ends when the robot stands still for 0.25 s after braking, falls below the
course, flies 40 m away, makes a number that is not a number, or after ten seconds. The robot jumps
once at the course's jump line and lets go of "run" at its brake line once it stands again.

Slider stages run on the page: a run is milliseconds. Code stages run in
`lib/games/game-dev/lab.worker.ts` after the sandbox's `lockDown`, one worker per run, stopped after
5 s (`runner.ts`). The learner's code is compiled as Server Dispatcher's is, by the shared
`lib/games/compile.ts`.

### The stages

The numbers below are what the tests measure (`tests/lib/games/game-dev/stages.test.ts`).

1. **Gravity.** A ledge, a gap under a beam, and a higher platform beyond it. Two sliders: gravity,
   one of four planets (the Moon 1.6, Mars 3.7, the Earth 9.8, Jupiter 24.8 m/s²), and the jump's
   speed, 2 to 12 m/s by halves. The starter, the Moon and 6 m/s, bumps the beam and falls past the
   far platform. The Earth lands with 6.5 to 7.5 m/s, Mars with 3 to 3.5; the Moon and Jupiter never
   do. A jump that touches the beam fails even when it lands.
2. **Friction.** One long platform; the robot lets go at the line and slides. Two sliders: the grip
   of the ground, 0 to 1 by twentieths (the robot loses grip × 9.8 m/s every second), and the run's
   speed, 2 to 10 m/s. The starter, ice at 0.05, slides off the end; 0.5 stops 1.9 m short. At 6 m/s
   a grip of 0.25 or 0.3 stops on the flag, at 8 m/s 0.45 to 0.55; at 4 m/s nothing reaches it.
3. **Frame rate.** The first course again, with the same rules, and the learner writes `move(body,
dt)`, which moves the robot by its speeds and lets gravity pull. Three robots run the code at 30,
   60 and 120 steps a second. The starter steps by a sixtieth: it traces the same path at every rate,
   but lands at 4.07 s, 2.03 s and 1.02 s. The goal adds the moment: within 0.15 s of the rules done
   right at 60 steps (2.03 s). Steps of `dt` land at 2.03 to 2.04 s at every rate; the other order
   of the lines (position before speed) lands at most 0.1 s later and passes too.
4. **Boss: Broken Engine (three minutes).** A gap, then a long platform with the flag near its end.
   The learner gets the whole `update(body, input, dt)` with three bugs: gravity pushes up, friction
   takes a whole step's worth each frame instead of `* dt`, and the robot jumps whenever it is on
   the ground. Left alone, each bug fails on its own: without the gravity fix the robot flies away;
   without the friction fix it stops 2.4 m short; without the jump fix it hops off the far end.
   With only gravity fixed it hops on the far platform until the time runs out. The solution stops
   at 13.2 m, in the goal of 12.5 to 13.5.

A slider stage's draft is its settings as JSON, read back only where a slider offers the value
(`source.ts`); a code stage's draft is its code.

### The check

The host's check runs the stage, shows that run in the lab and says what stands between it and the
goal (`judge.ts`), for each robot, with its rate where there are three: a bump on the beam; how far
before or past the flag it fell or stopped, in metres; that it flew away, never stopped, or made a
number that is not a number; when it landed against when the rules done right land; a function the
code does not declare, or the error it threw. The HUD's bar is the mean of the robots' scores: 100
at the goal, 50 when only the moment is off, down to nothing 8 m from the goal, and nothing for a
robot that flew away, never stopped or broke.

### Why there is no new dependency

The physics is about 240 lines: a robot of one box against platforms and beams needs no physics
library, and the user asked that Rapier not come back. The 3D scene uses Three.js and React Three
Fiber, which the site already has, and loads only on this route, after the start rule.

## What is left to the builder

- Every game whose code is the learner's runs it in a Worker with a timeout. World Builder runs no
  learner code: its HTML and CSS are rendered without scripts. Neuro-Pet Trainer runs no learner
  code either, but trains in a worker with the same kind of limit. Server Dispatcher and Physics
  Lab run the learner's JavaScript in a locked-down worker of their own, stopped after 5 s.
- The lobby keeps its "coming soon" branch for an island without a game; today every island has
  one.
