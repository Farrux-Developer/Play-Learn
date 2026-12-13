// The judge: a verdict per goal with the measured value and the goal, a mission won only when every
// goal holds, and the progress the HUD's bar shows.

import { describe, expect, it } from "vitest";
import type { ForestGoal } from "@/content/forest-schema";
import {
  type Measured,
  isWon,
  missionProgressOf,
  progressOf,
  verdictOf,
  verdictsOf,
} from "@/lib/games/forest/judge";

const share = (right: number, total: number) => ({ right, total });

describe("a verdict", () => {
  it("of a count goal holds from its number up", () => {
    const goal: ForestGoal = { kind: "testAccuracy", atLeast: 90 };
    expect(verdictOf(goal, { testAccuracy: share(90, 100) })).toEqual({
      goal,
      value: 90,
      target: 90,
      met: true,
    });
    expect(verdictOf(goal, { testAccuracy: share(89, 100) }).met).toBe(false);
    expect(verdictOf({ kind: "labels", atLeast: 11 }, { labels: share(11, 12) }).met).toBe(true);
    expect(verdictOf({ kind: "accuracy", atLeast: 24 }, { accuracy: share(23, 24) }).met).toBe(
      false,
    );
    expect(verdictOf({ kind: "groves", atLeast: 3 }, { groves: 3 }).met).toBe(true);
    expect(verdictOf({ kind: "intents", atLeast: 10 }, { intents: share(9, 12) }).met).toBe(false);
  });

  it("of a falling goal holds from its number down, and never for NaN", () => {
    expect(verdictOf({ kind: "mse", atMost: 0.005 }, { mse: 0.005 }).met).toBe(true);
    expect(verdictOf({ kind: "mse", atMost: 0.005 }, { mse: 0.0051 }).met).toBe(false);
    expect(verdictOf({ kind: "mse", atMost: 0.005 }, { mse: Number.NaN }).met).toBe(false);
    expect(verdictOf({ kind: "loss", atMost: 0.22 }, { loss: 0.167 }).met).toBe(true);
    expect(verdictOf({ kind: "means", within: 0.1 }, { meansOff: 0.03 }).met).toBe(true);
    expect(verdictOf({ kind: "means", within: 0.1 }, { meansOff: 0.3 }).met).toBe(false);
  });

  it("of a goal the run did not measure fails, with no value", () => {
    const verdict = verdictOf({ kind: "testAccuracy", atLeast: 90 }, {});
    expect(verdict.met).toBe(false);
    expect(verdict.value).toBeNaN();
    expect(verdictOf({ kind: "steady" }, {}).met).toBe(false);
    expect(verdictOf({ kind: "fairness", groupAtLeast: 85, gapAtMost: 10 }, {}).met).toBe(false);
    expect(verdictOf({ kind: "code", digits: 6 }, {}).met).toBe(false);
  });

  it("of fairness needs both mosses judged well and close together", () => {
    const goal: ForestGoal = { kind: "fairness", groupAtLeast: 85, gapAtMost: 10 };
    const groups = (blue: number, red: number) => ({
      groups: { blue, red, gap: Math.abs(blue - red) },
    });
    expect(verdictOf(goal, groups(92, 94))).toMatchObject({ value: 92, target: 85, met: true });
    expect(verdictOf(goal, groups(100, 68)).met).toBe(false);
    expect(verdictOf(goal, groups(98, 86)).met).toBe(false);
  });

  it("of code needs every case right", () => {
    const goal: ForestGoal = { kind: "code", digits: 6 };
    expect(verdictOf(goal, { code: share(5, 5) })).toMatchObject({
      value: 5,
      target: 5,
      met: true,
    });
    expect(verdictOf(goal, { code: share(4, 5) }).met).toBe(false);
    expect(verdictOf(goal, { code: share(0, 0) }).met).toBe(false);
  });

  it("of steady holds only when the descent never rose", () => {
    expect(verdictOf({ kind: "steady" }, { steady: true }).met).toBe(true);
    expect(verdictOf({ kind: "steady" }, { steady: false }).met).toBe(false);
  });
});

describe("a mission", () => {
  const goals: ForestGoal[] = [
    { kind: "labels", atLeast: 24 },
    { kind: "testAccuracy", atLeast: 97 },
  ];

  it("is won only when every goal holds, and its checklist has one line per goal", () => {
    const both: Measured = { labels: share(24, 24), testAccuracy: share(100, 100) };
    const one: Measured = { labels: share(23, 24), testAccuracy: share(99, 100) };
    expect(isWon(goals, both)).toBe(true);
    expect(isWon(goals, one)).toBe(false);
    expect(verdictsOf(goals, one).map((v) => v.met)).toEqual([false, true]);
  });

  it("shows its progress from 0 to 1, and 1 only when won", () => {
    expect(missionProgressOf(goals, { labels: share(24, 24), testAccuracy: share(100, 100) })).toBe(
      1,
    );
    const half = missionProgressOf(goals, { labels: share(12, 24), testAccuracy: share(97, 100) });
    expect(half).toBeCloseTo(0.75, 12);
    expect(missionProgressOf(goals, {})).toBe(0);
    expect(missionProgressOf([], {})).toBe(0);
  });
});

describe("the progress of one goal", () => {
  it("measures the way down for the falling goals", () => {
    expect(progressOf({ kind: "loss", atMost: 0.22 }, { loss: Math.log(2) })).toBeCloseTo(0, 12);
    expect(progressOf({ kind: "loss", atMost: 0.22 }, { loss: 0.3 })).toBeGreaterThan(0.8);
    expect(progressOf({ kind: "loss", atMost: 0.22 }, { loss: 5 })).toBe(0);
    expect(progressOf({ kind: "mse", atMost: 0.005 }, { mse: 0.0247 })).toBeCloseTo(0.5622, 3);
    expect(progressOf({ kind: "mse", atMost: 0.005 }, { mse: Number.POSITIVE_INFINITY })).toBe(0);
    expect(progressOf({ kind: "means", within: 0.1 }, { meansOff: 0.4 })).toBeCloseTo(0.25, 12);
  });

  it("is the share of the count for the count goals, and 1 once met", () => {
    expect(
      progressOf({ kind: "testAccuracy", atLeast: 90 }, { testAccuracy: share(45, 100) }),
    ).toBe(0.5);
    expect(
      progressOf({ kind: "testAccuracy", atLeast: 90 }, { testAccuracy: share(95, 100) }),
    ).toBe(1);
    expect(
      progressOf(
        { kind: "fairness", groupAtLeast: 85, gapAtMost: 10 },
        { groups: { blue: 100, red: 68, gap: 32 } },
      ),
    ).toBeCloseTo(10 / 32, 12);
    expect(progressOf({ kind: "steady" }, { steady: false })).toBe(0);
  });
});
