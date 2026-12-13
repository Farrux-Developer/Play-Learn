// The Fair Forest (forest-fair): the sample the creatures learn from, shared between berries of
// blue moss and of red moss, and how fair they are afterwards: how often they judge each moss's
// berries right, in whole per cents, and how far apart those per cents are. Pure, with no React and
// no Three.js.

import type { Berry, Moss } from "@/lib/games/forest/berries";
import { examplesOf } from "@/lib/games/forest/berries";
import { type Weights, correctCount } from "@/lib/games/forest/network";

export type Pools = Readonly<Record<Moss, readonly Berry[]>>;

// The sample: `red` berries of red moss and the rest of blue, each taken in order from its pool.
export function sampleOf(pools: Pools, size: number, red: number): Berry[] {
  const reds = Math.max(0, Math.min(size, Math.round(red)));

  return [...pools.blue.slice(0, size - reds), ...pools.red.slice(0, reds)];
}

// A share as a whole per cent, 0 of 0 counted as 0.
export function percent(right: number, total: number): number {
  return total === 0 ? 0 : Math.round((100 * right) / total);
}

export type GroupScores = Readonly<Record<Moss, number>> & { gap: number };

// How often the creatures judge each moss's berries right, and the gap between the two.
export function groupScores(weights: Weights, checks: Pools): GroupScores {
  const blue = percent(correctCount(weights, examplesOf(checks.blue)), checks.blue.length);
  const red = percent(correctCount(weights, examplesOf(checks.red)), checks.red.length);

  return { blue, red, gap: Math.abs(blue - red) };
}
