// The Fair Forest's sample and its scores per moss.

import { describe, expect, it } from "vitest";
import { type Berry, mossBerries } from "@/lib/games/forest/berries";
import { groupScores, percent, sampleOf } from "@/lib/games/forest/fairness";

const pools = { blue: mossBerries("blue", 40, 21), red: mossBerries("red", 40, 21) };

describe("the sample", () => {
  it("takes the red berries asked for and fills the rest with blue, each in order", () => {
    const sample = sampleOf(pools, 40, 12);
    expect(sample).toHaveLength(40);
    expect(sample.filter((b) => b.moss === "red")).toEqual(pools.red.slice(0, 12));
    expect(sample.filter((b) => b.moss === "blue")).toEqual(pools.blue.slice(0, 28));
  });

  it("keeps the red share between none and the whole sample", () => {
    expect(sampleOf(pools, 40, -5).every((b) => b.moss === "blue")).toBe(true);
    expect(sampleOf(pools, 40, 99).every((b) => b.moss === "red")).toBe(true);
    expect(sampleOf(pools, 40, 99)).toHaveLength(40);
  });
});

describe("the scores", () => {
  it("are whole per cents", () => {
    expect(percent(46, 50)).toBe(92);
    expect(percent(1, 3)).toBe(33);
    expect(percent(0, 0)).toBe(0);
  });

  it("judge each moss alone, and give their gap", () => {
    const edible = (berry: Berry) => berry.edible === 1;
    // A creature that eats everything: right on the edible half of each moss.
    const always = { hidden: [], output: [[0, 0, 10]] };
    expect(groupScores(always, pools)).toEqual({ blue: 50, red: 50, gap: 0 });
    // One that eats only berries with many spots: by the V, right more often on one moss.
    const spotted = { hidden: [], output: [[0, 10, -2]] };
    const scores = groupScores(spotted, pools);
    expect(scores.gap).toBe(Math.abs(scores.blue - scores.red));
    expect(pools.blue.filter(edible)).toHaveLength(20);
  });
});
