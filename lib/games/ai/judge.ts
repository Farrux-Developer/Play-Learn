// How a stage of Neuro-Pet Trainer judges the pet: what its weights are, whether it reached the
// stage's goal, and how far along it is. Pure, so Node tests it and the stage shows the same numbers.

import type { Goal, NeuronSettings } from "@/content/games/ai";
import { type Fruit, type Weights, correctCount, loss } from "@/lib/games/ai/network";

// The hand-set neuron as weights of the network: no hidden layer.
export function neuronWeights({ colour, softness, bias }: NeuronSettings): Weights {
  return { hidden: [], output: [colour, softness], bias };
}

export type Measure = {
  // Examples judged right, of how many.
  correct: number;
  total: number;
  // The average loss on the examples.
  loss: number;
  // Fruit never trained on, judged right, of how many; 0 of 0 when the stage has none.
  checkCorrect: number;
  checkTotal: number;
};

export function measure(
  weights: Weights,
  fruit: readonly Fruit[],
  check: readonly Fruit[] = [],
): Measure {
  return {
    correct: correctCount(weights, fruit),
    total: fruit.length,
    loss: loss(weights, fruit),
    checkCorrect: correctCount(weights, check),
    checkTotal: check.length,
  };
}

export function reachesGoal(goal: Goal, result: Measure): boolean {
  switch (goal.measure) {
    case "correct":
      return result.correct >= goal.count;
    case "check":
      return result.checkCorrect >= goal.count;
    case "loss":
      return result.loss <= goal.below;
  }
}

// The loss an untrained pet starts from: the bar of a loss goal measures the way from it.
const START_LOSS = Math.log(2);

// How far along the goal is, for the HUD's bar.
export function progressOf(goal: Goal, result: Measure): { done: number; total: number } {
  switch (goal.measure) {
    case "correct":
      return { done: Math.min(result.correct, goal.count), total: goal.count };
    case "check":
      return { done: Math.min(result.checkCorrect, goal.count), total: goal.count };
    case "loss": {
      const way = (START_LOSS - result.loss) / (START_LOSS - goal.below);

      return { done: Math.round(100 * Math.min(1, Math.max(0, way))), total: 100 };
    }
  }
}
