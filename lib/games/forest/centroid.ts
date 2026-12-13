// The mean as a model (forest-centroid): one totem stands for each kind of berry, and a creature
// that meets a berry does what the nearer totem says. Placed at the mean of its kind, each totem is
// the best single point to stand for it. Pure, with no React and no Three.js.

import type { FloorPoint } from "@/content/forest-schema";
import type { Berry } from "@/lib/games/forest/berries";
import { distance2 } from "@/lib/games/forest/knn";

export type Totems = { edible: FloorPoint; poisonous: FloorPoint };

function meanOf(berries: readonly Berry[]): FloorPoint {
  if (berries.length === 0) return { hue: 0, spots: 0 };
  let hue = 0;
  let spots = 0;
  for (const berry of berries) {
    hue += berry.hue;
    spots += berry.spots;
  }

  return { hue: hue / berries.length, spots: spots / berries.length };
}

// The mean of each kind: where its totem belongs.
export function means(berries: readonly Berry[]): Totems {
  return {
    edible: meanOf(berries.filter((b) => b.edible === 1)),
    poisonous: meanOf(berries.filter((b) => b.edible === 0)),
  };
}

// What the nearer totem says of a berry; on the line between them, poisonous, the careful answer.
export function nearestMean(totems: Totems, at: FloorPoint): 0 | 1 {
  return distance2(totems.edible, at) < distance2(totems.poisonous, at) ? 1 : 0;
}

export function centroidCorrect(totems: Totems, check: readonly Berry[]): number {
  return check.filter((berry) => nearestMean(totems, berry) === berry.edible).length;
}

// How far the totem that stands furthest from its mean is from it.
export function meansOff(totems: Totems, berries: readonly Berry[]): number {
  const target = means(berries);

  return Math.max(
    Math.sqrt(distance2(totems.edible, target.edible)),
    Math.sqrt(distance2(totems.poisonous, target.poisonous)),
  );
}
