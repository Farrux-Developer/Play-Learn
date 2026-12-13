# Neuro-Forest (Нейро-Лес, Neyro-oʻrmon): the AI island's game

Date: 2026-12-11. Status: steps F1 to F3 of the redesign's Appendix A are done (this document,
`content/forest-schema.ts`, `content/games/forest.ts`, the engines of `lib/games/forest/` with
their tests, and the words of `content/{uz,ru,en}/games/forest.ts` with `Game.forest`). Steps F4 to
F8 follow the build order at the end.

Neuro-Forest replaces Neuro-Pet Trainer (`docs/superpowers/specs/2026-12-07-island-games-design.md`)
at the same address, `/game/ai`. The redesign that asks for it is
`docs/superpowers/specs/2026-12-11-redesign-design.md` (sections 1, 5 and 7, and Appendix A, which
this document carries out). Where the two disagree, this document records the decision and the
reason.

## 1. The game in one paragraph

A small night forest on a floating low-poly island in the AI island's lapis, round the gilt
armillary Oracle Tree that the hero's AI island shows. Glowing creatures, the neurons
(нейронники, neyronchalar), live there and learn only from what the learner shows them. The learner
never writes a network from scratch: they sort berries into baskets, drag totems and a line, turn
the learning rate and watch a ball roll down a loss valley, choose what the creatures see, fly a
drone for more data, balance a biased sample, and then release the flock into a forest it has never
seen. Every mistake shows in the world: a creature taught on bad data walks to the poisonous bush
and eats. Fifteen missions in five acts and a boss take the learner from averages and nearest
neighbours, through a line and a neuron, to a network, overfitting and fairness. The boss is the
Oracle Tree, a tiny intent classifier the learner trains on the forest's own words in the page's
language.

There is no XP, no points, no stars, no streaks, no HP, no timer and no sound. The only progress is
the set of missions done, kept in this browser by the shared mission store
(`store/mission-store.ts`, key `play-learn:forest`) and laid as glazed tiles in the HUD's tile row
(redesign, section 8). Every hint is free. The old `quest-ai-*` facts stay stored and are no longer
shown.

## 2. What the learner controls, in 3D and in the page

Every action exists as a DOM control. The scene is feedback, never the gate: a mission can be won
with no WebGL, under reduced motion, and with a keyboard alone.

- **Camera.** One orthographic camera as plain numbers (`lib/games/forest/view.ts`, the shape of
  `lib/games/city/view.ts`), so the server-drawn SVG and the scene line up without a jump. The
  shared rig (`components/three/kit/camera-rig.tsx`): drag or one finger orbits within ±30° of
  yaw; the wheel or a pinch zooms between 0.7× and 1.6×; on the focused canvas Q/E rotate, + and -
  zoom, 0 resets; the canvas keeps `touch-action: pan-y`. On "Release the flock" the camera
  follows the flock's centroid; a won mission circles once. Under reduced motion every move jumps.
- **Berries** (missions 1 and 4). Pointer-down on a berry (an `InstancedMesh`, hit by
  `instanceId`) picks it up; dropping it on the edible or the poisonous basket labels it. The same
  berries are a DOM listbox: the arrow keys move, E labels edible and P poisonous, 44 px buttons do
  the same, and each change is announced in the live region. The instances are exposed as
  `data-berries` on the canvas wrapper for the browser test, like Coder City's `data-buildings`.
- **Totems** (mission 2). Two totems stand on the forest floor; dragging one moves it on the
  floor plane. Two pairs of sliders (hue, spots) mirror them, in steps of 0.05.
- **k** (mission 3). A carved dial at the clearing's edge; a DOM slider over the allowed values.
  Picking a berry draws threads to its k nearest neighbours.
- **The firefly line** (missions 5 and 7). Two handle spheres on the Starfield's plane; sliders
  for slope `w` and intercept `b` (steps of 0.05) mirror them. Each firefly draws its residual as
  a thin vertical thread.
- **The valley** (mission 6). A rate dial (DOM slider over the rate steps) and "Roll". The ball
  rolls on the loss relief along the recorded descent; a rate too large throws it off the valley,
  too small leaves it on the slope.
- **The code stone** (mission 7). The lesson editor (CodeMirror, as the other games) with
  `function mse(points, w, b)`; "Check" runs it in the worker. The line of mission 5 shows the
  learner's own `mse` for the current line, so the code is seen working.
- **The neuron** (mission 8). Three sliders (hue weight, spots weight, bias), or dragging the
  boundary line on the floor; the floor map shows the neuron's opinion at once (a pure `predict`
  on the main thread, the one exception to "training only on Check").
- **Training** (missions 9, 10, 12). Rate, hidden neurons and epochs, as each mission allows, as
  sliders over fixed steps, and "Train". The loss curve is a DOM chart (`loss-chart.tsx`).
- **Features** (mission 11). Four toggles: hue, spots, size, smell.
- **The drone** (mission 13). WASD or the arrow keys on the focused canvas, or tap-to-move (a
  raycast to the ground). It gathers a grove's berries when it comes within its radius. The DOM
  has one "Collect from grove N" button per grove.
- **The sample** (mission 14). One slider shares the sample's 40 berries between blue moss and red
  moss.
- **The Oracle's cards** (mission 15). Phrase cards into four intent hollows at the Tree's roots;
  the DOM has a listbox with keys 1 to 4 and buttons.
- **Peek inside.** Clicking a creature, or its row in the DOM list, opens its network: neuron
  trees as nodes and edges whose colour and width follow the weights, pulses travelling forward.
- **Annotation.** Clicking a tree, a totem, the line or the valley draws the shared gilt callout
  (`lib/games/annotate.ts`) with what drives it: `k = 7`, `w = 0.6, b = 0.2`,
  `learningRate: 0.3`, `hidden: 4`.

## 3. Acts and missions

Ids are `forest-<slug>` and are never renamed: progress is saved under them. Each mission has one
or more goals (`ForestGoal`, `content/forest-schema.ts`), all of which must hold; the checklist has
one sentence per goal. The data sets are the generators of `lib/games/forest/berries.ts`, called
with fixed seeds. The numbers in the last column were measured with `lib/games/forest/network.ts`
on 2026-12-11; those marked "carried" are Neuro-Pet's, and `tests/lib/games/forest/network.test.ts`
keeps them bit for bit. The missions are `content/games/forest.ts`, and
`tests/lib/games/forest/missions.test.ts` measures every starter, solution and likely half-fix
again, with the numbers in its test names.

| #   | id                | Act          | Kind         | Data                                                                                                                                  | Starter → solution              | Goals                       | Measured                                                                                                       |
| --- | ----------------- | ------------ | ------------ | ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- | --------------------------- | -------------------------------------------------------------------------------------------------------------- |
| 1   | `forest-sort`     | Clearing     | `label`      | `clearing` (12, written)                                                                                                              | all unsorted → the truth        | labels ≥ 11                 | starter 0/12; one slip 11 wins, two 10 fail                                                                    |
| 2   | `forest-centroid` | Clearing     | `centroid`   | `clusterBerries(40, 21, 1)`, check `(100, 22, 1)`                                                                                     | crossed → at the means          | means within 0.1; test ≥ 90 | crossed (−0.5, 0.5)/(0.5, −0.5) 44; means (0.5, 0.3)/(−0.35, −0.4) 96; (±0.5, 0) 93 fails the means; swapped 4 |
| 3   | `forest-knn`      | Clearing     | `knn`        | `mislabel(clusterBerries(40, 11, 1), 6, 12)`, check `(100, 13, 1)`                                                                    | k = 1 → k = 7                   | test ≥ 90                   | k = 1 84, 3 87, 5 92, 7 95, 9 to 15 94                                                                         |
| 4   | `forest-mislabel` | Clearing     | `label`, bug | `clusterBerries(24, 31, 0.8)`, 4 turned by seed 32 (berries 6, 9, 19, 20); check `(100, 33, 0.8)`; flock 0 hidden, rate 3, 200 epochs | someone's labels → the truth    | labels 24/24; test ≥ 97     | as given 20/24 and 92, clean 100; one fixed 94 to 99, two 95 to 100, three 98 or 99                            |
| 5   | `forest-line`     | Starfield    | `line`       | `fireflies(30, 51)`                                                                                                                   | w 0, b 0.5 → w 0.6, b 0.2       | MSE ≤ 0.005                 | flat 0.0247; (0.6, 0.2) 0.0030; one step off (0.6, 0.15) 0.0052 fails; least squares (0.642, 0.177) 0.0029     |
| 6   | `forest-valley`   | Starfield    | `descent`    | `fireflies(30, 51)`, from (0, 0), 40 epochs                                                                                           | rate 0.03 → 0.3                 | MSE ≤ 0.006; steady         | 0.01 0.0456, 0.03 0.0118, 0.1 0.0081, 0.3 0.0042, 0.6 0.0030; 1 (1.7e13) and 3 (1.8e64) not steady             |
| 7   | `forest-mse`      | Starfield    | `code`       | five hidden cases                                                                                                                     | returns 0 → the mean of squares | code within 6 digits        | starter 1/5 (the line's case); solution 5/5; the sum 2/5, the absolute miss 1/5, no intercept < 2/5            |
| 8   | `forest-neuron`   | Neuron Grove | `neuron`     | `clearing`                                                                                                                            | (0, 1, 0) → (2, 1, -0.2)        | accuracy 12/12              | carried: 7 → 12                                                                                                |
| 9   | `forest-rate`     | Neuron Grove | `train`      | `meadow` (18), 0 hidden, 50 epochs                                                                                                    | rate 0.03 → 10                  | loss ≤ 0.22                 | carried: 0.753 → 0.167                                                                                         |
| 10  | `forest-ring`     | Neuron Grove | `train`      | `ringBerries(24, 3)`, rate 3, 500 epochs                                                                                              | 0 hidden → 4                    | accuracy 24/24              | carried: 14 → 24                                                                                               |
| 11  | `forest-features` | Neuron Grove | `features`   | `scentBerries(30, 41, 0.7)`, check `scentBerries(100, 42)`; 0 hidden, rate 3, 300 epochs                                              | hue → hue, spots, smell         | test ≥ 90                   | hue 69, hue+smell 85, all four 81, hue+spots+smell 100                                                         |
| 12  | `forest-fog`      | Fog Forest   | `train`      | `ringBerries(40, 31, 4)`, check `ringBerries(100, 32)`; 16 hidden, rate 3                                                             | 5000 epochs → 300               | test ≥ 88                   | carried: 71 → 92 (5000 learns 39/40 by heart)                                                                  |
| 13  | `forest-gather`   | Fog Forest   | `gather`     | `groveBerries(g, 12, 5)` for g in 0–4, check `ringBerries(100, 77)`; 4 hidden, rate 3, 500 epochs                                     | grove 0 → groves 0, 1, 3        | groves ≥ 3; test ≥ 75       | one grove 60 to 70; two 66 to 80; three 79 to 87 (0, 1, 3: 87); four 86 to 97; five 95                         |
| 14  | `forest-fair`     | Fair Forest  | `fairness`   | pools `mossBerries(moss, 40, 21)`, checks `(moss, 50, 22)`; 4 hidden, rate 3, 500 epochs; sample 40 in steps of 4                     | red 0 → red 20                  | each moss ≥ 85 %, gap ≤ 10  | red 0: 100 % and 68 %; 4: 98 and 70; 8: 98 and 96; 12 to 36: 92 and 94 to 96; 40: 82 and 100                   |
| 15  | `forest-oracle`   | Oracle Tree  | `oracle`     | the page language's phrase cards and twelve questions                                                                                 | cards unsorted → sorted         | intents ≥ 10/12             | unsorted 3/12 in every language; sorted 12/12 in ru, en and uz; greetings sorted as goodbyes 8 or 9            |

Notes on the table:

- **Margins.** A count goal stays at least two examples from what the starter and the solution
  reach, on whichever side, because `Math.exp` and `Math.tanh` may differ by an ulp between
  engines (`expectClear` in the missions test). Mission 4's flock goal (97) is five above what the
  given labels reach (92) and three below the clean labels (100); fixing only some berries can
  reach it (three fixed: 98), which is why its first goal is every label right.
- **Mission 2's totems** move in steps of 0.05 within ±0.95; the solution is the means on that
  grid, so it stands 0.03 from them at most. Totems that split the berries well but stand far from
  the means ((0.5, 0) and (−0.5, 0): 93) fail the means goal alone: the mission is about the mean.
- **Mission 5's solution** is the line the fireflies were made from (0.6, 0.2), on the sliders'
  0.05 steps (slope from −1 to 2, intercept from −1 to 1).
- **Mission 6's rate steps** are 0.01, 0.03, 0.1, 0.3, 0.6, 1 and 3. The largest stable rate on
  this cloud is about 0.74 (2 over the largest eigenvalue of the MSE's Hessian): 0.3 and 0.6 win,
  0.1 stays above the goal, 1 and 3 are thrown out. "Steady" fails as soon as a point of the loss
  curve is above the one before by more than 1e-12 (on the valley's floor rounding moves it by
  about 1e-18), or is not a finite number; the descent stops once the error overflows.
- **Mission 7's cases** never hold an empty cloud: a single firefly (0.5, 0.7) at (0.6, 0.2), three
  on the line 0.5x + 0.1 (MSE 0), the Starfield at (0, 0.5) and at (0.6, 0.2), and four fireflies
  below the ground at (−0.5, 0.1). Each case gets a copy of its points, so code that changes them
  cannot spoil the next case. The starter computes each guess and returns 0.
- **Mission 13's goal** holds for every choice of three or more groves: the worst (1, 2, 3) judges
  79, four above the goal of 75; the starter's grove 0 judges 70, five below. Every choice of one
  or two groves fails the groves goal, and one grove alone also fails the new forest.
- **Mission 14's slider** moves in steps of 4 red berries. Both ends are unfair: no red berries
  (or 4) leave the red moss misjudged, a sample of red alone the blue (82 %).
- **The boss** keeps the same settings at the start and in the solution (no hidden layer, rate 1,
  300 epochs; the learner may change hidden neurons, up to 8, and epochs): the sort is what wins.
  With no cards sorted the Tree has no words and answers every question "greeting" (3 of 12 in the
  missions test's English stand-in, which sorted reaches at least 10).

### The boss: the Oracle Tree (`forest-oracle`)

The Tree at the island's edge answers questions, but only as well as it was taught. The learner
gets about 24 phrase cards in the page's language ("Salom!", "Kristallar qayerda?", "Bu yer
xavflimi?", "Xayr!") and sorts them into the four intents at its roots: greeting, crystals, danger,
goodbye (`oracleIntents`). "Train" builds the vocabulary of the sorted phrases (`vocabularyOf`, at
most 60 stems), turns every phrase into a bag of words (`bagOfWords`) and trains a softmax network
with four outputs in the worker (the learner may set hidden neurons and epochs). Then the creatures
come one by one and ask twelve questions it never saw; the Tree classifies each and answers with
the canned reply of the intent it chose (`OracleWords.replies`). It is never a generator: the
replies are words of the game, so the boss stays honest and deterministic.

It is won with at least 10 of the 12 questions answered with the right intent. Winning draws the
khatam at the centre of the island's girih star. The boss's difficulty is in the data, not a clock:
a few cards are near-misses ("Xayrli tong", good morning, is a greeting although it looks like
"Xayr", goodbye), so a careless sort teaches the Tree to say goodbye to a good morning (the stems
differ, `xayrl` and `xayr`, so a right sort can tell them apart), and the creatures' questions use
word forms and spellings the cards do not ("koʻrishguncha" typed `ko'rishguncha`), which the
tokenizer must carry.

Each language has its own phrases, so each language has its own measured solution and its own test
(`tests/content/forest-solutions.test.ts`, step F3). `tests/lib/games/forest/text.test.ts` already
trains a 16-phrase Oracle in each language with 0 hidden neurons, rate 1 and 300 epochs, and it
learns every phrase and answers every unseen question.

## 4. Engines (pure, no React, no Three.js, deterministic)

Everything in `lib/games/forest/` imports nothing from React or Three.js, uses no `Math.random`,
and gives the same result in every engine, so Node tests it and the worker runs it as it is.

### Done in F1

- **`random.ts`**: mulberry32, a local copy until step G0 replaces every game's copy with one
  `lib/random.ts` (a shared file, outside this step's folders).
- **`network.ts`**: generalised from `lib/games/ai/network.ts` (copied; the old file stays until
  F4 deletes it). `Example = { input: number[]; label: number }`; any number of inputs; 0 to 16
  `tanh` hidden neurons; one sigmoid output for two classes or a softmax output per class for more;
  average cross-entropy; full-batch gradient descent from seeded weights; `train(settings,
examples, { check, classes })` returns the weights, 24 frames for the animation and 60-point loss
  curves on the examples and on `check`. `probabilities`, `classify`, `loss`, `correctCount`,
  `initialWeights`. A weight row is the neuron's input weights, then its bias. With two inputs and
  two classes it is Neuro-Pet's network step for step (the same seeds, the same sums in the same
  order), so missions 8 to 12 keep Neuro-Pet's measured numbers exactly.
- **`berries.ts`**: the data. A berry has four features from -1 to 1 (hue, spots, size, smell), a
  label (edible 1, poisonous 0), and for some sets a grove or a moss. `exampleOf(berry, chosen)`
  shows the network the chosen features in a fixed order. The written sets `clearing` and `meadow`
  are Neuro-Pet's orchard and market; `ringBerries` is its `ringFruit` (both verified equal, berry
  for fruit); `clusterBerries` (two bell-shaped clouds), `mislabel` (labels turned by a seed),
  `groveBerries` (five groves on the ring's edge), `mossBerries` (the Fair Forest's V rule),
  `scentBerries` (hue + smell − spots decides; size is noise, and with `misleading` a share of the
  sample is big when edible), `fireflies` (a cloud about height = 0.6 × age + 0.2). Every
  generator uses only `+ − × ÷`, `Math.sqrt` and `Math.abs`, which IEEE 754 rounds exactly in every
  engine, and rounds its numbers to two decimals.
- **`text.ts`**: the Oracle Tree's reading, the same for Uzbek Latin, Russian and English.
  - `normalise`: NFC, lower case, Russian ё read as е; every apostrophe people type (`'`, `‘`, `’`,
    `` ` ``, `ʻ`, `ʼ`) between two letters becomes ʻ (U+02BB) after o or g and ʼ (U+02BC) after any
    other letter, so “o'rmon”, “o‘rmon” and “oʻrmon” are one word and so are “ma'no” and “maʼno”;
    elsewhere it is a quotation mark and goes. Both signs are letters (Unicode Lm) and stay inside
    the word. The rare glottal stop right after o is read as oʻ, the same way every time, which is
    all a bag of words needs.
  - `tokenize`: splits on anything that is not a letter, and cuts each word to its first five
    letters (`STEM_LENGTH`), the crudest stemmer, so that a word's forms meet (“kristall” and
    “kristallarni”, “crystal” and “crystals”, the Russian crystal in any case).
  - `vocabularyOf`: the stems of the training phrases, commonest first (each counted once per
    phrase), ties by code point, at most 60.
  - `bagOfWords`, `phraseExamples`: a phrase as one 0 or 1 per vocabulary stem.
  - The source holds no Cyrillic: ё and е are written by their code points.

### Done in F2

- **`knn.ts`**: `distance2` (squared distance on hue and spots), `nearest` (nearest first, ties
  by the order of the list, so no engine's sort decides), `vote` (majority; an even k that ties
  asks the nearest berry), `knnCorrect`.
- **`centroid.ts`**: `means` (each kind's average place), `nearestMean` (the nearer totem; on the
  line between them, poisonous), `centroidCorrect`, `meansOff` (how far the furthest totem stands
  from its mean, for the `means` goal).
- **`regression.ts`**: `mse` (the reference the learner's code is compared with), `gradient`,
  `leastSquares`, `descend(points, start, rate, epochs)` returning the path and the curve,
  `isSteady`, `lossSurface(points, grid)` for the relief (`RELIEF`: w from −0.6 to 1.8, b from −0.6
  to 1, 48 by 48).
- **`fairness.ts`**: `sampleOf(pools, size, red)`, `percent` (whole per cents), `groupScores`
  (each moss's per cent and the gap).
- **`flock.ts`**: `releaseFlock(berries, eats, { size, steps, seed })`, a fixed-step boids
  routine (seek, separation, a little cohesion, damping, a speed cap, slowing near the berry) from
  seeded places at the den, using only + − × ÷ and the square root; twelve creatures, 240 steps,
  each to a berry spread over the list (`targetsOf`). A creature that eats stops on its berry, one
  that refuses turns for home. `outcomeOf` (fed, poisoned, avoided, missed) and `tally` for the
  live region come from the decision, never the walk.
- **`judge.ts`**: `Measured` (what a run measured), `verdictOf` for every goal kind (`labels`,
  `means`, `accuracy`, `testAccuracy`, `loss`, `mse`, `steady`, `groves`, `fairness`, `intents`,
  `code`) with the measured value and the target, `verdictsOf` (the checklist), `isWon`,
  `progressOf` (one goal, 0 to 1) and `missionProgressOf` (the HUD's bar).
- **`source.ts`**: `ForestAnswer` (one shape per kind), `starterOf`, `solutionOf` (the boss's from
  its cards), `serialise` and `parseAnswer` (the draft as JSON, narrowed to the mission's controls
  and snapped to their grids: `snapWeight`, `snapFloor`, `snapSlope`, `snapIntercept`, `snapRed`;
  anything else is the starter's; the code mission's draft is the code), and `excerptOf` for the
  tile record (`k = 7`, `learningRate: 0.3`, `hidden: 4, learningRate: 3, epochs: 500`).
- **`run.ts`**: `runMission(mission, answer, oracle?)`, which the worker will call on "Check": it
  trains or consults the model, compiles and runs the learner's `mse` with `compile()` and
  `codeErrorOf()` (`lib/games/compile.ts`; the worker calls `lockDown()` first), trains the Oracle
  Tree on the sorted cards, and returns the `Measured` values plus what the page shows: the
  release (berries and decisions), the weights, the training, the descent, the code's cases and
  error, the Oracle's vocabulary and answers.
- **`content/games/forest.ts`**: the fifteen missions with their data, starters, solutions, goals
  and `keyLines`; `forestMissionIds`, `BOSS_FOREST`; the sliders' steps (`RATES`, `EPOCHS`,
  `VALLEY_RATES`, `KS`, `WEIGHT_STEP`, `FLOOR_STEP`, `SLOPE_RANGE`, `INTERCEPT_RANGE`,
  `SAMPLE_STEP`).

### Still to write

- `view.ts` (with the picture, F5), `protocol.ts` (with the worker, F4), the annotation table
  (with `lib/games/annotate.ts`, G0).

### Workers (F4)

`forest.worker.ts` trains, computes the loss surface and runs the `mse` code mission. For code it
calls `lockDown()` (`lib/sandbox/lock-down.ts`) first, then `compile()` and `codeErrorOf()`
(`lib/games/compile.ts`), as Server Dispatcher and Physics Lab do. `runner.ts` creates one worker
per run and terminates it after 5 s. Training runs only on "Train" or "Check", never while a slider
moves.

## 5. The scene

The lantern-lit miniature of the redesign's section 5: a low-poly diorama island with the hero's
cut-away strata in `islandColors.ai`, the gilt armillary Oracle Tree at its edge (its geometry from
`lib/landmarks/`), flat-shaded vertex colours with the shared toon gradient map, a hemisphere light
and one key light (`SceneLights`), no real-time shadows (blob decals), linear fog into the
background. The night is a lapis grove whose creatures and nodes glow from within, firuza and gilt;
the day is a misty dawn. `useDayRef` eases between them; the scene is never rebuilt.

- **Instancing**, one draw call per mesh: trunks and canopies (60), berries with `instanceColor`
  (≤ 200), creatures with emissive eyes (≤ 24), crystals, fog billboards (≤ 12); the fireflies are
  one static `Points`.
- **Floor map**: a `ShaderMaterial` on the ground reads a 48×48 `DataTexture` of the model's
  `probabilities` and blends between the two classes, a softly lit boundary.
- **Loss relief** (missions 5 and 6): one 48×48 displaced `PlaneGeometry` from `lossSurface`,
  computed in the worker; the ball follows the recorded path.
- **Network view** (peek): instanced node spheres and one `LineSegments`, a `time` uniform for the
  pulses.
- **The Oracle Tree**: its rings turn slowly; each answered question lights one of twelve lanterns
  on its armillary, gilt when right, dim when wrong.
- **Effects**: the shared lazy chunk `components/three/effects.tsx`, bloom threshold at least 0.9
  (only lanterns bloom), no tilt-shift, only with the effects switch on and a fine pointer. Fog is
  `FogExp2` and billboards, never volumetric.
- **Budget**: at most 40 draw calls and 60,000 triangles, `dpr` [1, 1.5], `frameloop="demand"`
  when nothing plays or the canvas is off screen; `PerformanceMonitor` drops the effects, the fog
  sprites and the fireflies' glow, halves the flock, then sets `dpr` to 1. The scene's own chunk
  stays under about 60 KB gzipped on top of the shared three and R3F chunks. Three.js loads only
  after the scene start rule (`useDeferredScene`).
- **Fallback**: `components/games/forest/forest-picture.tsx`, an SVG drawn on the server through
  the same view numbers (island, trees, berries, and the floor map, ported from Neuro-Pet's
  `OpinionMap`). It stays without WebGL 2, under reduced motion and after a scene error
  (`SceneErrorBoundary`). A `role="status"` live region says what the flock did ("9 of 12 creatures
  avoided the poison").

## 6. Words

A mission's words are course material, once per language, in `content/<language>/games/forest.ts`
(step F3): `ForestMissionWords` with a title, a one-sentence goal, two to four beats of at most 280
characters, a success sentence, three free hints that end in "?" and hold none of the `keyLines`,
and one checklist sentence per goal; the boss adds `OracleWords` (the cards, the twelve questions
and a reply per intent). The interface's words are `Game.forest` in `messages/*.json`. Uzbek is
written with ʻ and ʼ, never a typewriter apostrophe; the boss's questions may deliberately be
typed with one, since the tokenizer is what reads them, and the content test allows it there only.

## 7. Tests

Done in F1, in `tests/lib/games/forest/` (56 tests):

- `network.test.ts`: probabilities in (0, 1) adding up to 1 for two and four classes; one neuron
  without a hidden layer; the softmax and its overflow guard; the starting weights' shape and
  determinism; training lowers the loss with and without a hidden layer for both outputs; four
  classes told apart; frames and curves; the limits on hidden neurons and epochs; gradients of the
  sigmoid, the softmax and six inputs against finite differences; Neuro-Pet's stages kept exactly
  (0.7529 and 0.1674 loss, 14 and 24 of 24, 39/40, 71 and 92 of 100).
- `berries.test.ts`: every generator the same on every run, within ±0.95, to two decimals;
  labels by their rules with their margins; `mislabel` turns exactly the listed berries and leaves
  its input alone; and the measured lessons of the data (k-nearest 84 → 95, groves ≤ 70 → 87, moss
  50/34 → 46/47, features 69, 85, 81 and 100).
- `text.test.ts`: every Uzbek apostrophe spelling, quotation marks, Cyrillic case and ё; tokens and
  stems in the three languages; the vocabulary's order, cap and counting; the bag of words; a tiny
  Oracle per language learning its phrases and answering unseen ones.

Done in F2 (112 more tests, 168 in the folder):

- `knn.test.ts` (the vote, ties, the means and `meansOff`), `regression.test.ts` (the error, the
  gradient against a nudge, least squares, descent that converges at 0.6, stalls at 0.01 and is
  thrown out at 1, the relief's lowest point at the best line), `fairness.test.ts`,
  `flock.test.ts` (the same seed gives the same paths, outcomes from the decision, eaters on their
  berry and the others back at the den), `source.test.ts` (every draft written and read again,
  nonsense read as the starter, the grids, the excerpt), `judge.test.ts`.
- `missions.test.ts`: every starter fails and every solution wins; every number in the table
  above, in the test names; the half-fixes (one slip and two, totems far from the means, three
  berries fixed of four, a broken label, one step off the line, each rate, the sum, the absolute
  miss and the forgotten intercept, code that throws or names no `mse`, each choice of groves, each
  share of the sample); the margins; the boss on an English stand-in.

Done in F3: `tests/content/forest.test.ts` (the words of every language) and
`tests/content/forest-solutions.test.ts` (the Oracle Tree trained on each language's cards).

Still to write: `tests/e2e/forest-game.spec.ts` in F8, as Appendix A lists.

## 8. Decisions and deviations from Appendix A

- **Goal kinds.** The appendix names the judge's kinds as `labels`, `accuracy`, `testAccuracy`,
  `mse`, `fairness`, `intents` and `code`. The schema adds four that the missions' checks need:
  `means` (mission 2's totems within 0.1), `loss` (mission 9 reuses Neuro-Pet's loss goal),
  `steady` (mission 6's "the curve did not diverge") and `groves` (mission 13's "at least 3
  groves").
- **The world list** has a sixth entry, `oracle`, for the boss, as the appendix's table does.
- **`random.ts` stays in `lib/games/forest/`** until step G0 creates the shared `lib/random.ts`;
  F1 creates no file outside the game's own folders.
- **`Math.sqrt` instead of `Math.hypot`** in the generators: IEEE 754 requires `sqrt` to be
  correctly rounded, while `hypot` is only approximately specified. On the seeds used here both
  give the same berries as Neuro-Pet's `ringFruit` (verified), so nothing measured changes.
- **No timer on the boss.** Neuro-Pet's boss had a 150-second clock; the redesign removes clocks
  with the points. The Oracle's difficulty is its data.
- **`run.ts`** is an engine the appendix does not name: one pure function that runs any mission on
  an answer, so the worker, the tests and the e2e checks share it.
- **Mission 13's goal is 75, not the proposed 80**: three groves 1, 2 and 3 judge only 79, so 80
  would fail a right answer.
- **`view.ts` and `protocol.ts` move to the steps that use them** (F5 and F4): the camera's numbers
  depend on the scene's layout, and the protocol on the worker's messages.
- **`isSteady` allows a rise of 1e-12**, which rounding alone causes on the valley's floor.

## 9. Build order

1. **F1** (done): this document; `content/forest-schema.ts`; `lib/games/forest/{random,network,
berries,text}.ts` with their unit tests.
2. **F2** (done): the remaining engines (`knn`, `centroid`, `regression`, `fairness`, `flock`,
   `judge`, `source`, `run`) and `content/games/forest.ts` with measured starters and solutions;
   `missions.test.ts`.
3. **F3** (done): words in `content/{uz,ru,en}/games/forest.ts`, `Game.forest` messages, and
   `tests/content/forest*.test.ts`, with the boss measured per language.
4. **F4** (wiring): the worker (calling `runMission`), `protocol.ts` and the runner; the forest's mission store instance; `lib/game/stages.ts`,
   the lobby and the page; delete the old AI game and its tests; fix the other games' specs.
5. **F5**: the DOM host, fully playable without 3D, and `view.ts` with the picture.
6. **F6**: the 3D scene.
7. **F7**: peek mode, the Oracle Tree's scene, fog, the shared effects chunk, the flock's camera.
8. **F8**: the browser tests and the sweeps; `CLAUDE.md` and the island-games document.
