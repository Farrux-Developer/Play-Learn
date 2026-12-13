// k nearest neighbours (forest-knn): a creature that meets a new berry asks the k berries of the
// Clearing that lie nearest to it, on hue and spots, and does what most of them say. One
// neighbour copies every mistake of the examples; more of them outvote a few wrong labels. Pure,
// with no React and no Three.js.

import type { Berry } from "@/lib/games/forest/berries";

type Point = Pick<Berry, "hue" | "spots">;

// The squared distance on the floor: the same order as the distance, without a square root.
export function distance2(a: Point, b: Point): number {
  const hue = a.hue - b.hue;
  const spots = a.spots - b.spots;

  return hue * hue + spots * spots;
}

// The indices of the k berries nearest to `at`, nearest first; on equal distances the berry that
// comes first in the list comes first, so the answer never depends on the engine's sort.
export function nearest(berries: readonly Berry[], k: number, at: Point): number[] {
  return berries
    .map((berry, index) => ({ index, d: distance2(berry, at) }))
    .sort((a, b) => a.d - b.d || a.index - b.index)
    .slice(0, Math.max(1, Math.round(k)))
    .map(({ index }) => index);
}

// What the k nearest berries say: edible (1) when more than half of them are edible. An odd k
// never ties; an even one that does asks the nearest berry alone.
export function vote(berries: readonly Berry[], k: number, at: Point): 0 | 1 {
  const near = nearest(berries, k, at);
  const edible = near.filter((index) => berries[index]?.edible === 1).length;
  if (edible * 2 === near.length) return berries[near[0] ?? 0]?.edible ?? 0;

  return edible * 2 > near.length ? 1 : 0;
}

// How many of the `check` berries the vote gets right.
export function knnCorrect(berries: readonly Berry[], k: number, check: readonly Berry[]): number {
  return check.filter((berry) => vote(berries, k, berry) === berry.edible).length;
}
