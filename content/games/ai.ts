// The stages of Neuro-Pet Trainer, the AI island's game: what the pet learns from, what the
// learner may change, where each stage starts and what counts as done. The same in every language;
// the words are in content/<language>/games/ai.ts. tests/content/games.test.ts trains every
// starter and every solution: no starter passes, every solution does.

import { market, orchard, ringFruit } from "@/lib/games/ai/fruit";
import type { Fruit, Settings } from "@/lib/games/ai/network";

// The three weights of one neuron, set by hand: how much colour and softness count, and the bias.
export type NeuronSettings = { colour: number; softness: number; bias: number };

// What the learner may change on a training stage.
type Control = "rate" | "hidden" | "epochs";

// What counts as done: how many fruit the pet must judge right (`check` counts the fruit it never
// trained on), or how low its loss on the examples must fall.
export type Goal =
  { measure: "correct" | "check"; count: number } | { measure: "loss"; below: number };

type StageBase = {
  fruit: readonly Fruit[];
  // The solution's numbers, which would give the answer away: no hint may name them
  // (tests/content/games.test.ts).
  keyLines: readonly string[];
};

export type NeuronStage = StageBase & {
  kind: "neuron";
  starter: NeuronSettings;
  solution: NeuronSettings;
};

export type TrainStage = StageBase & {
  kind: "train";
  // Fruit the pet never trains on, to see how it judges new fruit.
  check: readonly Fruit[];
  controls: readonly Control[];
  // The fewest hidden neurons the learner may choose.
  minHidden: number;
  maxHidden: number;
  starter: Settings;
  solution: Settings;
  goal: Goal;
  // In seconds, for the boss.
  timeLimit?: number;
};

export type AiStage = NeuronStage | TrainStage;

// The steps a slider moves through, from too little to too much.
export const RATES = [0.01, 0.03, 0.1, 0.3, 1, 3, 10, 30, 100] as const;
export const EPOCHS = [50, 100, 200, 300, 500, 1000, 2000, 3000, 5000] as const;
// How far a weight of the hand-set neuron goes either way, and its step.
export const WEIGHT_LIMIT = 4;
export const WEIGHT_STEP = 0.1;

export const aiStages: readonly [NeuronStage, TrainStage, TrainStage, TrainStage] = [
  {
    kind: "neuron",
    fruit: orchard,
    // Softness and bias start where they belong: a newcomer finds one weight, the colour's.
    starter: { colour: 0, softness: 1, bias: -0.2 },
    solution: { colour: 2, softness: 1, bias: -0.2 },
    keyLines: ["2", "-0.2"],
  },
  {
    kind: "train",
    fruit: market,
    check: [],
    controls: ["rate"],
    minHidden: 0,
    maxHidden: 0,
    starter: { hidden: 0, rate: 0.03, epochs: 50 },
    solution: { hidden: 0, rate: 10, epochs: 50 },
    goal: { measure: "loss", below: 0.22 },
    keyLines: ["10"],
  },
  {
    kind: "train",
    fruit: ringFruit(24, 3),
    check: [],
    controls: ["hidden"],
    minHidden: 0,
    maxHidden: 8,
    starter: { hidden: 0, rate: 3, epochs: 500 },
    solution: { hidden: 4, rate: 3, epochs: 500 },
    goal: { measure: "correct", count: 24 },
    keyLines: ["4"],
  },
  {
    kind: "train",
    fruit: ringFruit(40, 31, 4),
    check: ringFruit(100, 32),
    controls: ["hidden", "epochs"],
    minHidden: 1,
    maxHidden: 16,
    starter: { hidden: 16, rate: 3, epochs: 5000 },
    solution: { hidden: 16, rate: 3, epochs: 300 },
    goal: { measure: "check", count: 88 },
    timeLimit: 150,
    keyLines: ["300"],
  },
];
