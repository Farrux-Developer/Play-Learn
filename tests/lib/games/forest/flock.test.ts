// The release of the flock: the same release gives the same paths, every creature reaches its
// berry, and what it does there comes from the network's decision, never from the walk.

import { describe, expect, it } from "vitest";
import { clusterBerries } from "@/lib/games/forest/berries";
import {
  DEN,
  FLOCK_SIZE,
  FLOCK_STEPS,
  outcomeOf,
  releaseFlock,
  tally,
  targetsOf,
} from "@/lib/games/forest/flock";

const berries = clusterBerries(100, 22, 1);
// A creature that trusts the berry's colour alone: it eats every red one.
const eats: (0 | 1)[] = berries.map((berry) => (berry.hue > 0 ? 1 : 0));

const distance = (a: { x: number; z: number }, b: { x: number; z: number }) =>
  Math.sqrt((a.x - b.x) ** 2 + (a.z - b.z) ** 2);

describe("the release", () => {
  const release = releaseFlock(berries, eats);

  it("is the same on every run, and differs with the seed", () => {
    expect(releaseFlock(berries, eats)).toEqual(release);
    expect(releaseFlock(berries, eats, { seed: 2 }).frames).not.toEqual(release.frames);
  });

  it("sends twelve creatures from the den to berries spread over the list", () => {
    expect(release.targets).toEqual(targetsOf(100));
    expect(new Set(release.targets).size).toBe(FLOCK_SIZE);
    expect(release.frames).toHaveLength(FLOCK_STEPS + 1);
    for (const spot of release.frames[0] ?? []) expect(distance(spot, DEN)).toBeLessThan(0.2);
    for (const frame of release.frames) {
      for (const { x, z } of frame) {
        expect(Number.isFinite(x) && Number.isFinite(z)).toBe(true);
      }
    }
  });

  it("takes each creature's outcome from the decision and the berry", () => {
    release.targets.forEach((index, i) => {
      const berry = berries.at(index);
      if (berry === undefined) throw new Error("no berry");
      expect(release.outcomes[i]).toBe(outcomeOf(eats[index] ?? 0, berry.edible));
    });
    const counts = tally(release.outcomes);
    expect(counts.fed + counts.poisoned + counts.avoided + counts.missed).toBe(FLOCK_SIZE);
  });

  it("leaves the creatures that ate on their berry and the others back near the den", () => {
    const last = release.frames.at(-1) ?? [];
    release.targets.forEach((index, i) => {
      const berry = berries.at(index);
      const spot = last.at(i);
      if (berry === undefined || spot === undefined) throw new Error("no creature");
      const onBerry = distance(spot, { x: berry.hue, z: berry.spots });
      const outcome = release.outcomes[i];
      if (outcome === "fed" || outcome === "poisoned") expect(onBerry).toBeLessThan(0.03);
      else expect(distance(spot, DEN)).toBeLessThan(0.4);
    });
  });

  it("does not move a creature from the berry it eats", () => {
    const always = berries.map(() => 1 as const);
    const fed = releaseFlock(berries, always);
    const last = fed.frames.at(-1);
    const before = fed.frames.at(-2);
    expect(last).toEqual(before);
  });
});

describe("the outcomes", () => {
  it("name the four cases", () => {
    expect(outcomeOf(1, 1)).toBe("fed");
    expect(outcomeOf(1, 0)).toBe("poisoned");
    expect(outcomeOf(0, 0)).toBe("avoided");
    expect(outcomeOf(0, 1)).toBe("missed");
    expect(tally(["fed", "fed", "avoided"])).toEqual({
      fed: 2,
      poisoned: 0,
      avoided: 1,
      missed: 0,
    });
  });

  it("need berries to walk to", () => {
    expect(targetsOf(0)).toEqual([]);
    expect(targetsOf(5)).toEqual([0, 1, 2, 3, 4]);
    expect(releaseFlock([], []).frames).toEqual(Array.from({ length: FLOCK_STEPS + 1 }, () => []));
  });
});
