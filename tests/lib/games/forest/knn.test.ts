// The Clearing's two simple models: the nearest neighbours' vote and the totems at the means.

import { describe, expect, it } from "vitest";
import { type Berry, clusterBerries } from "@/lib/games/forest/berries";
import { centroidCorrect, means, meansOff, nearestMean } from "@/lib/games/forest/centroid";
import { distance2, knnCorrect, nearest, vote } from "@/lib/games/forest/knn";

const at = (hue: number, spots: number, edible: 0 | 1): Berry => ({
  hue,
  spots,
  size: 0,
  smell: 0,
  edible,
});

const row = [at(0, 0, 1), at(0.1, 0, 0), at(0.2, 0, 0), at(-0.1, 0, 1), at(0.5, 0, 0)];

describe("the nearest neighbours", () => {
  it("measure the squared distance on hue and spots", () => {
    expect(distance2(at(0, 0, 0), at(0.3, 0.4, 0))).toBeCloseTo(0.25, 12);
  });

  it("come nearest first, and on a tie the one earlier in the list first", () => {
    expect(nearest(row, 3, { hue: 0, spots: 0 })).toEqual([0, 1, 3]);
    expect(nearest(row, 2, { hue: 0.04, spots: 0 })).toEqual([0, 1]);
    expect(nearest(row, 2, { hue: 0.06, spots: 0 })).toEqual([1, 0]);
    expect(nearest(row, 0, { hue: 0.5, spots: 0 })).toEqual([4]);
  });

  it("vote by majority, and an even tie asks the nearest", () => {
    expect(vote(row, 1, { hue: 0.12, spots: 0 })).toBe(0);
    expect(vote(row, 3, { hue: 0, spots: 0 })).toBe(1);
    expect(vote(row, 5, { hue: 0, spots: 0 })).toBe(0);
    expect(vote(row, 2, { hue: 0.04, spots: 0 })).toBe(1);
    expect(vote(row, 2, { hue: 0.06, spots: 0 })).toBe(0);
  });

  it("know every training berry with one neighbour", () => {
    const berries = clusterBerries(30, 4, 1);
    expect(knnCorrect(berries, 1, berries)).toBe(30);
  });
});

describe("the means", () => {
  const berries = [at(0.4, 0.2, 1), at(0.6, 0.4, 1), at(-0.4, -0.2, 0), at(-0.2, -0.4, 0)];

  it("are each kind's average place", () => {
    const { edible, poisonous } = means(berries);
    expect(edible.hue).toBeCloseTo(0.5, 12);
    expect(edible.spots).toBeCloseTo(0.3, 12);
    expect(poisonous.hue).toBeCloseTo(-0.3, 12);
    expect(poisonous.spots).toBeCloseTo(-0.3, 12);
    expect(means([])).toEqual({ edible: { hue: 0, spots: 0 }, poisonous: { hue: 0, spots: 0 } });
  });

  it("judge a berry by the nearer totem, poisonous on the line between them", () => {
    const totems = means(berries);
    expect(nearestMean(totems, { hue: 0.4, spots: 0.4 })).toBe(1);
    expect(nearestMean(totems, { hue: -0.5, spots: 0 })).toBe(0);
    const same = { edible: { hue: 0, spots: 0 }, poisonous: { hue: 0, spots: 0 } };
    expect(nearestMean(same, { hue: 0.3, spots: 0.3 })).toBe(0);
    expect(centroidCorrect(totems, berries)).toBe(4);
  });

  it("say how far the furthest totem stands from its mean", () => {
    const totems = {
      edible: { hue: 0.5, spots: 0.3 },
      poisonous: { hue: -0.3, spots: 0 },
    };
    expect(meansOff(totems, berries)).toBeCloseTo(0.3, 12);
    expect(meansOff(means(berries), berries)).toBe(0);
  });
});
