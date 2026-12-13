// "Release the flock": the creatures leave their den, each walks to a berry of the new forest, and
// eats it or turns away. A small boids routine (seek the berry, keep apart from the others, keep a
// little together) in fixed steps from seeded starting places, using only + − × ÷ and the square
// root, which IEEE 754 rounds the same in every engine: the same release gives the same paths on
// every device. Whether a creature eats comes from what the network decided (`eats`), never from
// the walk. Pure, with no React and no Three.js; positions are on the forest floor, in the units of
// hue (x) and spots (z), from -1 to 1.

import type { Berry } from "@/lib/games/forest/berries";
import { mulberry32 } from "@/lib/games/forest/random";

export type Spot = { x: number; z: number };

// What came of a creature: it ate an edible berry (fed), ate a poisonous one (poisoned), turned
// away from a poisonous one (avoided), or from an edible one (missed).
export type Outcome = "fed" | "poisoned" | "avoided" | "missed";

export type Release = {
  // Which berry each creature walks to, by its index in the berries.
  targets: readonly number[];
  outcomes: readonly Outcome[];
  // Every creature's place at every step, the first being the den.
  frames: readonly (readonly Spot[])[];
};

export const DEN: Spot = { x: 0, z: 1.25 };
export const FLOCK_SIZE = 12;
export const FLOCK_STEPS = 240;

// How fast a creature walks, how near counts as having reached its berry, and how far apart the
// creatures keep.
const MAX_SPEED = 0.035;
const ARRIVED = 0.03;
const PERSONAL = 0.12;
const SEEK = 0.004;
const SEPARATE = 0.006;
const COHERE = 0.0005;
// Each step keeps this much of the creature's speed.
const DAMPING = 0.9;

const length = (x: number, z: number) => Math.sqrt(x * x + z * z);

export function outcomeOf(eats: 0 | 1, edible: 0 | 1): Outcome {
  if (eats === 1) return edible === 1 ? "fed" : "poisoned";

  return edible === 1 ? "missed" : "avoided";
}

// How many creatures came to each outcome, for the live region ("9 of 12 avoided the poison").
export function tally(outcomes: readonly Outcome[]): Record<Outcome, number> {
  const counts: Record<Outcome, number> = { fed: 0, poisoned: 0, avoided: 0, missed: 0 };
  for (const outcome of outcomes) counts[outcome] += 1;

  return counts;
}

// The berries the creatures walk to: spread over the list, so a release meets both kinds.
export function targetsOf(berryCount: number, size: number = FLOCK_SIZE): number[] {
  if (berryCount === 0) return [];
  const count = Math.min(size, berryCount);

  return Array.from({ length: count }, (_, i) => Math.floor((i * berryCount) / count));
}

export function releaseFlock(
  berries: readonly Berry[],
  eats: readonly (0 | 1)[],
  { size = FLOCK_SIZE, steps = FLOCK_STEPS, seed = 1 } = {},
): Release {
  const targets = targetsOf(berries.length, size);
  const outcomes = targets.map((index) => outcomeOf(eats[index] ?? 0, berries[index]?.edible ?? 0));
  const next = mulberry32(seed);
  const place = targets.map(() => ({
    x: DEN.x + (next() - 0.5) * 0.3,
    z: DEN.z + (next() - 0.5) * 0.1,
  }));
  const speed = targets.map(() => ({ x: 0, z: 0 }));
  // A creature that turned away heads back to where it set out from.
  const home = place.map((spot) => ({ ...spot }));
  const turned = targets.map(() => false);
  const frames: Spot[][] = [place.map((spot) => ({ ...spot }))];

  for (let step = 0; step < steps; step++) {
    let cx = 0;
    let cz = 0;
    for (const spot of place) {
      cx += spot.x;
      cz += spot.z;
    }
    cx /= place.length;
    cz /= place.length;

    const moves = place.map((spot, i) => {
      const berry = berries.at(targets[i] ?? 0);
      const goal = turned[i] ? (home[i] ?? DEN) : { x: berry?.hue ?? 0, z: berry?.spots ?? 0 };
      const dx = goal.x - spot.x;
      const dz = goal.z - spot.z;
      const far = length(dx, dz);
      if (!turned[i] && far < ARRIVED) {
        // At the berry: it eats and stays, or turns away for home.
        if (outcomes[i] === "fed" || outcomes[i] === "poisoned") return { x: 0, z: 0, stop: true };
        turned[i] = true;
      }
      let ax = far > 0 ? (dx / far) * SEEK : 0;
      let az = far > 0 ? (dz / far) * SEEK : 0;
      place.forEach((other, j) => {
        if (j === i) return;
        const ox = spot.x - other.x;
        const oz = spot.z - other.z;
        const apart = length(ox, oz);
        if (apart > 0 && apart < PERSONAL) {
          ax += (ox / apart) * SEPARATE * (1 - apart / PERSONAL);
          az += (oz / apart) * SEPARATE * (1 - apart / PERSONAL);
        }
      });
      ax += (cx - spot.x) * COHERE;
      az += (cz - spot.z) * COHERE;

      return { x: ax, z: az, stop: false };
    });

    place.forEach((spot, i) => {
      const move = moves.at(i);
      const velocity = speed.at(i);
      if (move === undefined || velocity === undefined) return;
      if (move.stop) {
        velocity.x = 0;
        velocity.z = 0;

        return;
      }
      velocity.x = velocity.x * DAMPING + move.x;
      velocity.z = velocity.z * DAMPING + move.z;
      const fast = length(velocity.x, velocity.z);
      if (fast > MAX_SPEED) {
        velocity.x = (velocity.x / fast) * MAX_SPEED;
        velocity.z = (velocity.z / fast) * MAX_SPEED;
      }
      // Near its berry a creature slows, so that it stops on it instead of circling.
      const berry = berries.at(targets[i] ?? 0);
      if (!turned[i] && berry !== undefined) {
        const left = length(berry.hue - spot.x, berry.spots - spot.z);
        const most = Math.max(left, 0);
        const fastNow = length(velocity.x, velocity.z);
        if (fastNow > most) {
          velocity.x = (velocity.x / fastNow) * most;
          velocity.z = (velocity.z / fastNow) * most;
        }
      }
      spot.x += velocity.x;
      spot.z += velocity.z;
    });
    frames.push(place.map((spot) => ({ ...spot })));
  }

  return { targets, outcomes, frames };
}
