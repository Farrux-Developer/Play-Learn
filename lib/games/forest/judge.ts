// How Neuro-Forest judges a mission: what a run measured, a verdict per goal (the checklist's
// lines, each with the measured value and the goal), whether the mission is won, and how far along
// a goal is for the HUD's bar. Pure, so Node tests it and the page shows the same numbers.

import type { ForestGoal } from "@/content/forest-schema";
import type { GroupScores } from "@/lib/games/forest/fairness";

// What a run of a mission measured. Each goal reads its own part; a part the mission has no use for
// is absent.
export type Measured = {
  // Berries in the right basket, of how many.
  labels?: { right: number; total: number };
  // How far the totem furthest from its mean stands from it.
  meansOff?: number;
  // Training examples judged right, of how many.
  accuracy?: { right: number; total: number };
  // Examples never trained on (the new forest) judged right, of how many.
  testAccuracy?: { right: number; total: number };
  // The cross-entropy on the training examples at the end of training.
  loss?: number;
  // The line's mean squared error on the fireflies.
  mse?: number;
  // Whether the descent's error never grew.
  steady?: boolean;
  // How many different groves the examples came from.
  groves?: number;
  // Each moss's per cent, and their gap.
  groups?: GroupScores;
  // The Oracle Tree's unseen questions answered with the right intent, of how many.
  intents?: { right: number; total: number };
  // Hidden cases of the code mission right, of how many.
  code?: { right: number; total: number };
};

// One line of the checklist: the goal, what was measured (NaN when the run measured nothing for
// it), what it must reach, and whether it did.
export type Verdict = { goal: ForestGoal; value: number; target: number; met: boolean };

export function verdictOf(goal: ForestGoal, measured: Measured): Verdict {
  const atLeast = (value: number | undefined, target: number): Verdict => ({
    goal,
    value: value ?? Number.NaN,
    target,
    met: value !== undefined && value >= target,
  });
  const atMost = (value: number | undefined, target: number): Verdict => ({
    goal,
    value: value ?? Number.NaN,
    target,
    // NaN, the error of a line thrown out of the valley, is never at most anything.
    met: value !== undefined && value <= target,
  });

  switch (goal.kind) {
    case "labels":
      return atLeast(measured.labels?.right, goal.atLeast);
    case "means":
      return atMost(measured.meansOff, goal.within);
    case "accuracy":
      return atLeast(measured.accuracy?.right, goal.atLeast);
    case "testAccuracy":
      return atLeast(measured.testAccuracy?.right, goal.atLeast);
    case "loss":
      return atMost(measured.loss, goal.atMost);
    case "mse":
      return atMost(measured.mse, goal.atMost);
    case "steady":
      return {
        goal,
        value: measured.steady === true ? 1 : 0,
        target: 1,
        met: measured.steady === true,
      };
    case "groves":
      return atLeast(measured.groves, goal.atLeast);
    case "fairness": {
      const groups = measured.groups;
      const lowest = groups === undefined ? undefined : Math.min(groups.blue, groups.red);

      return {
        goal,
        value: lowest ?? Number.NaN,
        target: goal.groupAtLeast,
        met:
          groups !== undefined &&
          lowest !== undefined &&
          lowest >= goal.groupAtLeast &&
          groups.gap <= goal.gapAtMost,
      };
    }
    case "intents":
      return atLeast(measured.intents?.right, goal.atLeast);
    case "code": {
      const code = measured.code;

      return {
        goal,
        value: code?.right ?? Number.NaN,
        target: code?.total ?? Number.NaN,
        met: code !== undefined && code.total > 0 && code.right === code.total,
      };
    }
  }
}

// The checklist: one verdict per goal, in their order.
export function verdictsOf(goals: readonly ForestGoal[], measured: Measured): Verdict[] {
  return goals.map((goal) => verdictOf(goal, measured));
}

// A mission is won when every goal holds.
export function isWon(goals: readonly ForestGoal[], measured: Measured): boolean {
  return goals.every((goal) => verdictOf(goal, measured).met);
}

const clampUnit = (value: number) => (Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0);

// Where a falling measure starts: an untrained creature's cross-entropy, ln 2, and, for the lines,
// the error of the flat line through the middle of the sky, which no mission's line starts worse
// than.
const START_LOSS = Math.log(2);
const START_MSE = 0.05;

// How far along one goal is, from 0 to 1, for the HUD's bar.
export function progressOf(goal: ForestGoal, measured: Measured): number {
  const verdict = verdictOf(goal, measured);
  if (verdict.met) return 1;
  switch (goal.kind) {
    case "loss":
      return clampUnit((START_LOSS - verdict.value) / (START_LOSS - goal.atMost));
    case "mse":
      return clampUnit((START_MSE - verdict.value) / (START_MSE - goal.atMost));
    case "means":
      return clampUnit(goal.within / verdict.value);
    case "steady":
      return 0;
    case "fairness": {
      const groups = measured.groups;
      if (groups === undefined) return 0;
      const low = Math.min(groups.blue, groups.red) / goal.groupAtLeast;
      const gap = groups.gap === 0 ? 1 : goal.gapAtMost / groups.gap;

      return clampUnit(Math.min(low, gap));
    }
    default:
      return clampUnit(verdict.value / verdict.target);
  }
}

// How far along the whole mission is: the mean of its goals' progress, 1 only when it is won.
export function missionProgressOf(goals: readonly ForestGoal[], measured: Measured): number {
  if (goals.length === 0) return 0;
  const total = goals.reduce((sum, goal) => sum + progressOf(goal, measured), 0);

  return total / goals.length;
}
