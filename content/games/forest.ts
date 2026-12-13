// Neuro-Forest's missions: their data, what the learner may change, where each starts, its
// solution and its goals, the same in every language. The words are in
// content/<language>/games/forest.ts, and the Oracle Tree's phrases with them. A mission's id is
// saved as progress: never rename one. The numbers in the comments were measured with the engines
// of lib/games/forest/ (docs/superpowers/specs/2026-12-11-neuro-forest-design.md, section 3), and
// tests/lib/games/forest/missions.test.ts measures them again: every starter fails, every solution
// wins, and the likely half-fixes fail.

import type {
  CentroidMission,
  CodeMission,
  DescentMission,
  FairnessMission,
  FeaturesMission,
  ForestMission,
  GatherMission,
  KnnMission,
  LabelMission,
  LineMission,
  NeuronMission,
  OracleMission,
  TrainMission,
} from "@/content/forest-schema";
import {
  clearing,
  clusterBerries,
  fireflies,
  groveBerries,
  groveCentres,
  meadow,
  mislabel,
  mossBerries,
  ringBerries,
  scentBerries,
} from "@/lib/games/forest/berries";

// The steps the sliders move through, from too little to too much.
export const RATES = [0.01, 0.03, 0.1, 0.3, 1, 3, 10, 30, 100] as const;
export const EPOCHS = [50, 100, 200, 300, 500, 1000, 2000, 3000, 5000] as const;
// The valley's rates: the largest stable one on its fireflies is about 0.74, so 0.6 still rolls
// down and 1 is thrown out.
export const VALLEY_RATES = [0.01, 0.03, 0.1, 0.3, 0.6, 1, 3] as const;
// The k of the nearest neighbours: odd, so that a vote never ties.
export const KS = [1, 3, 5, 7, 9, 11, 13, 15] as const;
// The hand-set neuron's weights: how far each goes either way, and its step.
export const WEIGHT_LIMIT = 4;
export const WEIGHT_STEP = 0.1;
// The totems and the line move in steps of FLOOR_STEP: the totems within ±FLOOR_LIMIT on hue and
// spots, the line's slope within SLOPE_RANGE and its intercept within INTERCEPT_RANGE.
export const FLOOR_STEP = 0.05;
export const FLOOR_LIMIT = 0.95;
export const SLOPE_RANGE = [-1, 2] as const;
export const INTERCEPT_RANGE = [-1, 1] as const;
// The Fair Forest's sample is shared between the mosses in steps of SAMPLE_STEP berries.
export const SAMPLE_STEP = 4;

// The Clearing (act 1): data and labels, the mean, the nearest neighbours, bad data.

const sort: LabelMission = {
  id: "forest-sort",
  world: "clearing",
  kind: "label",
  berries: clearing,
  starter: clearing.map(() => null),
  solution: clearing.map((berry) => berry.edible),
  goals: [{ kind: "labels", atLeast: 11 }],
  keyLines: [],
};

// Totems at the means judge 96 of the 100 new berries; the starter's, crossed over the floor, 44.
// Means: edible (0.4825, 0.291), poisonous (-0.3445, -0.381), on the slider's grid as below.
const centroid: CentroidMission = {
  id: "forest-centroid",
  world: "clearing",
  kind: "centroid",
  berries: clusterBerries(40, 21, 1),
  check: clusterBerries(100, 22, 1),
  starter: { edible: { hue: -0.5, spots: 0.5 }, poisonous: { hue: 0.5, spots: -0.5 } },
  solution: { edible: { hue: 0.5, spots: 0.3 }, poisonous: { hue: -0.35, spots: -0.4 } },
  goals: [
    { kind: "means", within: 0.1 },
    { kind: "testAccuracy", atLeast: 90 },
  ],
  keyLines: ["0.5", "0.3", "-0.35", "-0.4"],
};

// Six of the forty labels are wrong. Of the 100 new berries: k = 1 84, 3 87, 5 92, 7 95, 9 to 15 94.
const knn: KnnMission = {
  id: "forest-knn",
  world: "clearing",
  kind: "knn",
  berries: mislabel(clusterBerries(40, 11, 1), 6, 12).berries,
  check: clusterBerries(100, 13, 1),
  ks: KS,
  starter: { k: 1 },
  solution: { k: 7 },
  goals: [{ kind: "testAccuracy", atLeast: 90 }],
  keyLines: ["7"],
};

// Someone sorted these 24 berries and got four wrong (berries 6, 9, 19 and 20). Taught on the
// given labels the flock judges 92 of 100 new berries, on the truth 100; any one, two or three
// fixed give 94 to 100, which is why every label must be right as well.
const mislabelled = clusterBerries(24, 31, 0.8);
const given = mislabel(mislabelled, 4, 32).berries;

const mislabelMission: LabelMission = {
  id: "forest-mislabel",
  world: "clearing",
  kind: "label",
  isBug: true,
  berries: mislabelled,
  starter: given.map((berry) => berry.edible),
  solution: mislabelled.map((berry) => berry.edible),
  check: clusterBerries(100, 33, 0.8),
  flock: { settings: { hidden: 0, rate: 3, epochs: 200 } },
  goals: [
    { kind: "labels", atLeast: 24 },
    { kind: "testAccuracy", atLeast: 97 },
  ],
  keyLines: [],
};

// The Starfield (act 2): a line, gradient descent, the loss function in code.

const starfield = fireflies(30, 51);

// The flat line: MSE 0.0247; the fireflies' own line (0.6, 0.2): 0.0030; least squares
// (0.642, 0.177): 0.0029.
const line: LineMission = {
  id: "forest-line",
  world: "starfield",
  kind: "line",
  fireflies: starfield,
  starter: { w: 0, b: 0.5 },
  solution: { w: 0.6, b: 0.2 },
  goals: [{ kind: "mse", atMost: 0.005 }],
  keyLines: ["0.6", "0.2"],
};

// After 40 steps from (0, 0): rate 0.01 0.0456, 0.03 0.0118, 0.1 0.0081, 0.3 0.0042, 0.6 0.0030;
// 1 and 3 are thrown out of the valley (1.7e13 and 1.8e64).
const valley: DescentMission = {
  id: "forest-valley",
  world: "starfield",
  kind: "descent",
  fireflies: starfield,
  start: { w: 0, b: 0 },
  epochs: 40,
  rates: VALLEY_RATES,
  starter: { rate: 0.03 },
  solution: { rate: 0.3 },
  goals: [{ kind: "mse", atMost: 0.006 }, { kind: "steady" }],
  keyLines: ["0.3"],
};

// Five hidden cases, never an empty cloud: one firefly, three on a line (MSE 0), the Starfield at
// a flat line and at its own line, and fireflies below the ground. The starter is right only on
// the line; forgetting to divide or to square fails.
const mseMission: CodeMission = {
  id: "forest-mse",
  world: "starfield",
  kind: "code",
  fn: "mse",
  starter: [
    "function mse(points, w, b) {",
    "  let total = 0;",
    "  for (const point of points) {",
    "    const guess = w * point.x + b;",
    "  }",
    "  return total;",
    "}",
    "",
  ].join("\n"),
  solution: [
    "function mse(points, w, b) {",
    "  let total = 0;",
    "  for (const point of points) {",
    "    const guess = w * point.x + b;",
    "    const miss = guess - point.y;",
    "    total += miss * miss;",
    "  }",
    "  return total / points.length;",
    "}",
    "",
  ].join("\n"),
  cases: [
    { points: [{ x: 0.5, y: 0.7 }], w: 0.6, b: 0.2 },
    {
      points: [
        { x: 0.2, y: 0.2 },
        { x: 0.4, y: 0.3 },
        { x: 0.8, y: 0.5 },
      ],
      w: 0.5,
      b: 0.1,
    },
    { points: starfield, w: 0, b: 0.5 },
    { points: starfield, w: 0.6, b: 0.2 },
    {
      points: [
        { x: 0.1, y: 0.05 },
        { x: 0.2, y: -0.3 },
        { x: 0.4, y: -0.1 },
        { x: 0.9, y: -0.6 },
      ],
      w: -0.5,
      b: 0.1,
    },
  ],
  goals: [{ kind: "code", digits: 6 }],
  keyLines: ["miss * miss", "/ points.length"],
};

// The Neuron Grove (act 3): one neuron, the learning rate, a hidden layer, features. Missions 8
// to 10 are Neuro-Pet's stages 1 to 3, with its numbers.

// The starter judges 7 of the 12 berries right, the solution all 12.
const neuron: NeuronMission = {
  id: "forest-neuron",
  world: "grove",
  kind: "neuron",
  berries: clearing,
  starter: { hue: 0, spots: 1, bias: 0 },
  solution: { hue: 2, spots: 1, bias: -0.2 },
  goals: [{ kind: "accuracy", atLeast: 12 }],
  keyLines: ["2", "-0.2"],
};

// Loss after 50 steps: rate 0.03 0.753, rate 10 0.167.
const rate: TrainMission = {
  id: "forest-rate",
  world: "grove",
  kind: "train",
  berries: meadow,
  check: [],
  controls: ["rate"],
  minHidden: 0,
  maxHidden: 0,
  starter: { hidden: 0, rate: 0.03, epochs: 50 },
  solution: { hidden: 0, rate: 10, epochs: 50 },
  goals: [{ kind: "loss", atMost: 0.22 }],
  keyLines: ["10"],
};

// One line judges 14 of the 24 berries right, four hidden neurons all 24.
const ring: TrainMission = {
  id: "forest-ring",
  world: "grove",
  kind: "train",
  berries: ringBerries(24, 3),
  check: [],
  controls: ["hidden"],
  minHidden: 0,
  maxHidden: 8,
  starter: { hidden: 0, rate: 3, epochs: 500 },
  solution: { hidden: 4, rate: 3, epochs: 500 },
  goals: [{ kind: "accuracy", atLeast: 24 }],
  keyLines: ["4"],
};

// Of 100 new berries: hue alone 69, hue and smell 85, all four 81 (in this sample size happens to
// follow the kind), hue, spots and smell 100.
const featuresMission: FeaturesMission = {
  id: "forest-features",
  world: "grove",
  kind: "features",
  berries: scentBerries(30, 41, 0.7),
  check: scentBerries(100, 42),
  settings: { hidden: 0, rate: 3, epochs: 300 },
  starter: ["hue"],
  solution: ["hue", "spots", "smell"],
  goals: [{ kind: "testAccuracy", atLeast: 90 }],
  keyLines: [],
};

// The Fog Forest (act 4): overfitting, more and more varied data.

// Neuro-Pet's boss: 5000 steps learn 39 of the 40 examples by heart and judge 71 of 100 new
// berries; 300 steps judge 92.
const fog: TrainMission = {
  id: "forest-fog",
  world: "fog",
  kind: "train",
  berries: ringBerries(40, 31, 4),
  check: ringBerries(100, 32),
  controls: ["hidden", "epochs"],
  minHidden: 1,
  maxHidden: 16,
  starter: { hidden: 16, rate: 3, epochs: 5000 },
  solution: { hidden: 16, rate: 3, epochs: 300 },
  goals: [{ kind: "testAccuracy", atLeast: 88 }],
  keyLines: ["300"],
};

// Of 100 new berries, by the groves gathered from: one grove 60 to 70; two 66 to 80; three 79 to
// 87 (0, 1, 3: 87; the worst, 1, 2, 3: 79); four 86 to 97; all five 95.
const gather: GatherMission = {
  id: "forest-gather",
  world: "fog",
  kind: "gather",
  groves: groveCentres.map((_, grove) => groveBerries(grove, 12, 5)),
  check: ringBerries(100, 77),
  settings: { hidden: 4, rate: 3, epochs: 500 },
  starter: [0],
  solution: [0, 1, 3],
  goals: [
    { kind: "groves", atLeast: 3 },
    { kind: "testAccuracy", atLeast: 75 },
  ],
  keyLines: [],
};

// The Fair Forest (act 5): a biased sample.

// Blue and red per cents by the red berries in the sample of 40: 0 100 and 68; 4 98 and 70; 8 98
// and 96; 12 to 36 92 and 94 to 96; 40 82 and 100.
const fair: FairnessMission = {
  id: "forest-fair",
  world: "fair",
  kind: "fairness",
  pools: { blue: mossBerries("blue", 40, 21), red: mossBerries("red", 40, 21) },
  check: { blue: mossBerries("blue", 50, 22), red: mossBerries("red", 50, 22) },
  settings: { hidden: 4, rate: 3, epochs: 500 },
  sample: 40,
  starter: { red: 0 },
  solution: { red: 20 },
  goals: [{ kind: "fairness", groupAtLeast: 85, gapAtMost: 10 }],
  keyLines: [],
};

// The boss: the Oracle Tree. The cards and questions are words, once per language; the cards start
// unsorted, and the settings are the same at the start and in the solution, so the sort is what
// wins. tests/content/forest-solutions.test.ts measures each language.
const oracle: OracleMission = {
  id: "forest-oracle",
  world: "oracle",
  kind: "oracle",
  controls: ["hidden", "epochs"],
  maxHidden: 8,
  starter: { hidden: 0, rate: 1, epochs: 300 },
  solution: { hidden: 0, rate: 1, epochs: 300 },
  goals: [{ kind: "intents", atLeast: 10 }],
  keyLines: [],
};

export const forestMissions: readonly ForestMission[] = [
  sort,
  centroid,
  knn,
  mislabelMission,
  line,
  valley,
  mseMission,
  neuron,
  rate,
  ring,
  featuresMission,
  fog,
  gather,
  fair,
  oracle,
];

// Every mission's id, in order. Progress is saved under them: never rename one.
export const forestMissionIds: readonly string[] = forestMissions.map((mission) => mission.id);

// The boss's id.
export const BOSS_FOREST = oracle.id;
