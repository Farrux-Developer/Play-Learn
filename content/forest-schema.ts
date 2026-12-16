// Neuro-Forest, the AI island's game (docs/superpowers/specs/2026-12-11-neuro-forest-design.md).
// A mission's data, starter, solution and goals are the same in every language
// (content/games/forest.ts); its words are once per language (content/<language>/games/forest.ts),
// and so are the Oracle Tree's phrases, which are words too. tests/content/forest.test.ts checks
// what types cannot express.

import type { Berry, Feature, Firefly } from "@/lib/games/forest/berries";
import type { Settings } from "@/lib/games/forest/network";

// The five acts, then the boss's own world.
export const forestWorlds = ["clearing", "starfield", "grove", "fog", "fair", "oracle"] as const;
type ForestWorld = (typeof forestWorlds)[number];

// What the Oracle Tree's phrases mean, in the order of the network's classes.
export const oracleIntents = ["greeting", "crystals", "danger", "goodbye"] as const;
export type OracleIntent = (typeof oracleIntents)[number];

// A line through the fireflies: height = w * age + b.
export type Line = { w: number; b: number };

// A point on the forest floor, on the two features the Clearing shows.
export type FloorPoint = { hue: number; spots: number };

// The hand-set neuron of forest-neuron: how much hue and spots count, and the bias.
export type NeuronSettings = { hue: number; spots: number; bias: number };

// What counts as done. A mission has one or more goals, all of which must hold; the checklist has
// one sentence per goal, in their order. Counts are of examples; percentages are whole points.
export type ForestGoal =
  // The learner's labels equal the truth for at least `atLeast` berries.
  | { kind: "labels"; atLeast: number }
  // Each totem lies within `within` of the mean of its kind (forest-centroid).
  | { kind: "means"; within: number }
  // At least `atLeast` training examples judged right.
  | { kind: "accuracy"; atLeast: number }
  // At least `atLeast` of the examples never trained on (`check`) judged right: the new forest.
  | { kind: "testAccuracy"; atLeast: number }
  // The flock's cross-entropy on its training examples, at the end of training, is at most
  // `atMost` (forest-rate, Neuro-Pet's stage 2).
  | { kind: "loss"; atMost: number }
  // The mean squared error of the line on the fireflies is at most `atMost`.
  | { kind: "mse"; atMost: number }
  // The loss curve of the descent did not grow: the ball did not fly out of the valley.
  | { kind: "steady" }
  // Examples gathered from at least `atLeast` different groves.
  | { kind: "groves"; atLeast: number }
  // Each group judged right at least `groupAtLeast` per cent of the time, and the two groups'
  // per cents at most `gapAtMost` apart.
  | { kind: "fairness"; groupAtLeast: number; gapAtMost: number }
  // At least `atLeast` of the Oracle Tree's unseen questions answered with the right intent.
  | { kind: "intents"; atLeast: number }
  // Every hidden case of the code mission within `digits` decimal places (`toBeCloseTo`).
  | { kind: "code"; digits: number };

type MissionBase = {
  // `forest-<slug>`. Progress is saved under it: never rename one.
  id: string;
  world: ForestWorld;
  // Someone else's broken data or settings to find the mistake in.
  isBug?: boolean;
  goals: readonly ForestGoal[];
  // The solution's numbers or lines, which would give the answer away: no hint may hold them
  // (tests/content/forest.test.ts).
  keyLines: readonly string[];
};

// How the flock trains on what the learner prepared, where a mission trains one: its settings and
// the features it sees (hue and spots unless said otherwise).
type Flock = { settings: Settings; features?: readonly Feature[] };

// forest-sort, forest-mislabel: the learner puts berries into the edible or the poisonous basket.
// `berries` carry their true labels; `starter` is what the baskets hold at first (null: not sorted
// yet), and for the bug, someone else's labels with mistakes in them. With `flock` and `check`, the
// flock then trains on the learner's labels and is released among `check`.
export type LabelMission = MissionBase & {
  kind: "label";
  berries: readonly Berry[];
  starter: readonly (0 | 1 | null)[];
  solution: readonly (0 | 1)[];
  check?: readonly Berry[];
  flock?: Flock;
};

// forest-centroid: two totems, one per kind, that the learner drags; a creature eats a berry when
// the edible totem stands nearer to it.
export type CentroidMission = MissionBase & {
  kind: "centroid";
  berries: readonly Berry[];
  check: readonly Berry[];
  starter: { edible: FloorPoint; poisonous: FloorPoint };
  solution: { edible: FloorPoint; poisonous: FloorPoint };
};

// forest-knn: the learner picks k, how many of the nearest berries a creature asks.
export type KnnMission = MissionBase & {
  kind: "knn";
  berries: readonly Berry[];
  check: readonly Berry[];
  // The values the slider steps through.
  ks: readonly number[];
  starter: { k: number };
  solution: { k: number };
};

// forest-line: the learner drags the line through the fireflies.
export type LineMission = MissionBase & {
  kind: "line";
  fireflies: readonly Firefly[];
  starter: Line;
  solution: Line;
};

// forest-valley: the learner sets the learning rate; the ball rolls from `start` for `epochs` steps
// of gradient descent on the fireflies' mean squared error.
export type DescentMission = MissionBase & {
  kind: "descent";
  fireflies: readonly Firefly[];
  start: Line;
  epochs: number;
  // The values the slider steps through, from too little to too much.
  rates: readonly number[];
  starter: { rate: number };
  solution: { rate: number };
};

// forest-mse: real JavaScript. The learner writes `function mse(points, w, b)`; each hidden case
// is compared with the reference `mse` of lib/games/forest/regression.ts.
export type CodeMission = MissionBase & {
  kind: "code";
  fn: "mse";
  starter: string;
  solution: string;
  cases: readonly { points: readonly Firefly[]; w: number; b: number }[];
};

// forest-neuron: two weights and a bias set by hand (or by dragging the boundary on the floor).
export type NeuronMission = MissionBase & {
  kind: "neuron";
  berries: readonly Berry[];
  starter: NeuronSettings;
  solution: NeuronSettings;
};

// forest-rate, forest-ring, forest-fog: the flock trains in the worker on the settings the learner
// may change.
export type TrainMission = MissionBase & {
  kind: "train";
  berries: readonly Berry[];
  check: readonly Berry[];
  controls: readonly ("rate" | "hidden" | "epochs")[];
  // The fewest and the most hidden neurons the learner may choose.
  minHidden: number;
  maxHidden: number;
  starter: Settings;
  solution: Settings;
};

// forest-features: the learner chooses which features the creatures see.
export type FeaturesMission = MissionBase & {
  kind: "features";
  berries: readonly Berry[];
  check: readonly Berry[];
  settings: Settings;
  starter: readonly Feature[];
  solution: readonly Feature[];
};

// forest-gather: the learner flies the drone to the groves; each visit gathers that grove's
// berries, and the flock trains on everything gathered.
export type GatherMission = MissionBase & {
  kind: "gather";
  groves: readonly (readonly Berry[])[];
  check: readonly Berry[];
  settings: Settings;
  // The groves visited, by index.
  starter: readonly number[];
  solution: readonly number[];
};

// forest-fair: the learner sets how many berries of each moss go into the sample (taken in order
// from `pools`); the flock trains on it and is judged on each moss's `check` separately.
export type FairnessMission = MissionBase & {
  kind: "fairness";
  pools: { blue: readonly Berry[]; red: readonly Berry[] };
  check: { blue: readonly Berry[]; red: readonly Berry[] };
  settings: Settings;
  // The sample's size, which the learner shares between the two mosses.
  sample: number;
  starter: { red: number };
  solution: { red: number };
};

// forest-oracle, the boss: the learner sorts the phrase cards of the page's language
// (`OracleWords`) into the four intents, the Oracle Tree trains a bag-of-words network on them, and
// the creatures ask it the unseen questions. The cards start unsorted.
export type OracleMission = MissionBase & {
  kind: "oracle";
  controls: readonly ("hidden" | "epochs")[];
  maxHidden: number;
  starter: Settings;
  solution: Settings;
};

export type ForestMission =
  | LabelMission
  | CentroidMission
  | KnnMission
  | LineMission
  | DescentMission
  | CodeMission
  | NeuronMission
  | TrainMission
  | FeaturesMission
  | GatherMission
  | FairnessMission
  | OracleMission;

// A phrase of the forest and what it means.
export type OraclePhrase = { text: string; intent: OracleIntent };

// The Oracle Tree's words in one language.
type OracleWords = {
  // The cards the learner sorts; `intent` is the truth the hints and the replay lean on.
  phrases: readonly OraclePhrase[];
  // The twelve questions the creatures ask, never trained on.
  questions: readonly OraclePhrase[];
  // What the Tree says back for each intent: canned, never generated.
  replies: Readonly<Record<OracleIntent, string>>;
};

export type ForestMissionWords = {
  title: string;
  // One sentence: what to do.
  goal: string;
  // The mentor's theory: two to four beats of at most 280 characters.
  beats: readonly string[];
  // The criterion of success, in words.
  success: string;
  // What the learner has learnt by the win, in one sentence.
  learned: string;
  // Free questions that lead to the answer without giving it away.
  hints: readonly [string, string, string];
  // One sentence per goal, in their order: the checklist.
  checks: readonly string[];
  // The boss's phrases, questions and replies.
  oracle?: OracleWords;
};

export type ForestWords = Readonly<Record<string, ForestMissionWords>>;
