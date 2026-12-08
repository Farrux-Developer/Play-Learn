// The stages of Neuro-Pet Trainer, trained for real: every starter falls short of its goal, every
// solution reaches it, and the learner's mistakes on the way read as the game says they do.

import { describe, expect, it } from "vitest";
import { EPOCHS, RATES, aiStages } from "@/content/games/ai";
import { measure, neuronWeights, progressOf, reachesGoal } from "@/lib/games/ai/judge";
import { MAX_EPOCHS, MAX_HIDDEN, type Settings, train } from "@/lib/games/ai/network";
import { trendOf } from "@/lib/games/ai/source";
import type { TrainStage } from "@/content/games/ai";

const [neuron, rate, hidden, boss] = aiStages;

function result(stage: TrainStage, settings: Settings) {
  const training = train(settings, stage.fruit, stage.check);

  return { training, measured: measure(training.weights, stage.fruit, stage.check) };
}

describe("the neuron by hand", () => {
  it("starts with fruit judged wrong and is solved by its solution", () => {
    const start = measure(neuronWeights(neuron.starter), neuron.fruit);
    expect(start.correct).toBeLessThan(start.total);
    const end = measure(neuronWeights(neuron.solution), neuron.fruit);
    expect(end.correct).toBe(end.total);
  });
});

describe.each([
  ["learning rate", rate],
  ["hidden layer", hidden],
  ["overfitting", boss],
] as const)("the stage %s", (_, stage) => {
  it("starts short of its goal", () => {
    expect(reachesGoal(stage.goal, result(stage, stage.starter).measured)).toBe(false);
  });

  it("reaches its goal with its solution", () => {
    const { measured } = result(stage, stage.solution);
    expect(reachesGoal(stage.goal, measured)).toBe(true);
    const progress = progressOf(stage.goal, measured);
    expect(progress.done).toBe(progress.total);
  });

  it("changes only what the learner controls between the starter and the solution", () => {
    for (const key of ["hidden", "rate", "epochs"] as const) {
      if (!stage.controls.includes(key)) expect(stage.solution[key]).toBe(stage.starter[key]);
    }
    expect(RATES).toContain(stage.solution.rate);
    expect(EPOCHS).toContain(stage.solution.epochs);
    expect(stage.maxHidden).toBeLessThanOrEqual(MAX_HIDDEN);
  });
});

describe("the learning rate", () => {
  it("is too slow at the starter's rate: the loss is still falling", () => {
    expect(trendOf(result(rate, rate.starter).training.trainLoss)).toBe("falling");
  });

  it("overshoots at the highest rate: the loss bounces and misses the goal", () => {
    const top = { ...rate.starter, rate: RATES[RATES.length - 1] };
    const { training, measured } = result(rate, top);
    expect(reachesGoal(rate.goal, measured)).toBe(false);
    expect(trendOf(training.trainLoss)).toBe("bouncing");
  });
});

describe("the hidden layer", () => {
  it("cannot be solved by one straight border", () => {
    expect(result(hidden, { ...hidden.starter, hidden: 1 }).measured.correct).toBeLessThan(
      hidden.fruit.length,
    );
  });
});

describe("the boss, overfitting", () => {
  it("starts with the examples learned by heart and new fruit judged badly", () => {
    const { measured } = result(boss, boss.starter);
    expect(measured.correct).toBeGreaterThanOrEqual(measured.total - 2);
    expect(measured.checkCorrect).toBeLessThan(80);
  });

  it("trains within the limits of the network", () => {
    expect(Math.max(...EPOCHS)).toBeLessThanOrEqual(MAX_EPOCHS);
    expect(boss.timeLimit).toBe(150);
  });

  it("is beaten by fewer steps or by a smaller brain", () => {
    for (const settings of [
      { ...boss.starter, epochs: 1000 },
      { ...boss.starter, hidden: 3 },
    ]) {
      expect(reachesGoal(boss.goal, result(boss, settings).measured)).toBe(true);
    }
  });
});

describe("the progress of a loss goal", () => {
  it("measures the way from an untrained pet down to the goal", () => {
    const goal = { measure: "loss", below: 0.2 } as const;
    const base = { correct: 0, total: 1, checkCorrect: 0, checkTotal: 0 };
    expect(progressOf(goal, { ...base, loss: Math.log(2) })).toEqual({ done: 0, total: 100 });
    expect(progressOf(goal, { ...base, loss: 0.1 })).toEqual({ done: 100, total: 100 });
    expect(progressOf(goal, { ...base, loss: 2 })).toEqual({ done: 0, total: 100 });
  });
});
