// The forest's data sets: the same on every run, inside their ranges, labelled by their rules with
// a margin, and able to teach what their missions are for. The numbers in the last block were
// measured with lib/games/forest/network.ts; the missions' own goals sit in content/games/forest.ts
// and are tested there.

import { describe, expect, it } from "vitest";
import {
  type Berry,
  EDIBLE_CENTRE,
  FIREFLY_INTERCEPT,
  FIREFLY_SLOPE,
  type Feature,
  POISON_CENTRE,
  clearing,
  clusterBerries,
  exampleOf,
  examplesOf,
  features,
  fireflies,
  groveBerries,
  groveCentres,
  meadow,
  mislabel,
  mossBerries,
  ringBerries,
  scentBerries,
} from "@/lib/games/forest/berries";
import { type Settings, correctCount, train } from "@/lib/games/forest/network";

const generated: [string, () => Berry[]][] = [
  ["clusters", () => clusterBerries(40, 11, 1)],
  ["ring", () => ringBerries(40, 31, 4)],
  ["grove", () => groveBerries(2, 12, 5)],
  ["blue moss", () => mossBerries("blue", 30, 21)],
  ["red moss", () => mossBerries("red", 30, 21)],
  ["scent", () => scentBerries(30, 41, 0.7)],
];

const twoDecimals = (value: number) => Number(value.toFixed(2)) === value;

describe.each(generated)("the %s", (_, make) => {
  it("is the same on every run", () => {
    expect(make()).toEqual(make());
  });

  it("keeps every feature within the forest's range, to two decimals", () => {
    for (const berry of make()) {
      for (const feature of features) {
        expect(Math.abs(berry[feature])).toBeLessThanOrEqual(0.95);
        expect(twoDecimals(berry[feature])).toBe(true);
      }
    }
  });
});

describe("the written sets", () => {
  it("are Neuro-Pet's orchard and market, berry for fruit", () => {
    expect(clearing).toHaveLength(12);
    expect(clearing.filter((b) => b.edible === 1)).toHaveLength(6);
    expect(meadow).toHaveLength(18);
    expect(clearing.every((b) => b.size === 0 && b.smell === 0)).toBe(true);
  });
});

describe("a berry as the creature sees it", () => {
  it("shows the chosen features in the order of the list, hue and spots by default", () => {
    const berry: Berry = { hue: 0.1, spots: 0.2, size: 0.3, smell: 0.4, edible: 1, grove: 2 };
    expect(exampleOf(berry)).toEqual({ input: [0.1, 0.2], label: 1 });
    expect(exampleOf(berry, ["smell", "hue"])).toEqual({ input: [0.1, 0.4], label: 1 });
    expect(exampleOf(berry, [...features])).toEqual({ input: [0.1, 0.2, 0.3, 0.4], label: 1 });
    expect(examplesOf([berry, { ...berry, edible: 0 }], ["size"])).toEqual([
      { input: [0.3], label: 1 },
      { input: [0.3], label: 0 },
    ]);
  });
});

describe("mislabel", () => {
  it("turns exactly the listed berries, and leaves the set it was given alone", () => {
    const clean = clusterBerries(20, 3, 1);
    const copy = structuredClone(clean);
    const { berries, wrong } = mislabel(clean, 4, 9);
    expect(clean).toEqual(copy);
    expect(wrong).toHaveLength(4);
    expect([...wrong].sort((a, b) => a - b)).toEqual(wrong);
    berries.forEach((berry, index) => {
      const turned = wrong.includes(index);
      expect(berry.edible !== clean[index]?.edible, `berry ${String(index)}`).toBe(turned);
      expect({ ...berry, edible: 0 }).toEqual({ ...clean[index], edible: 0 });
    });
    expect(mislabel(clean, 4, 9)).toEqual(mislabel(clean, 4, 9));
    expect(mislabel(clean, 99, 9).wrong).toHaveLength(20);
  });
});

describe("the clusters", () => {
  it("take turns, and gather about their centres", () => {
    const berries = clusterBerries(200, 5, 1);
    berries.forEach((berry, index) => {
      expect(berry.edible).toBe(index % 2);
    });
    for (const [edible, centre] of [
      [1, EDIBLE_CENTRE],
      [0, POISON_CENTRE],
    ] as const) {
      const kind = berries.filter((b) => b.edible === edible);
      const mean = (feature: Feature) => kind.reduce((a, b) => a + b[feature], 0) / kind.length;
      expect(Math.abs(mean("hue") - centre.hue)).toBeLessThan(0.1);
      expect(Math.abs(mean("spots") - centre.spots)).toBeLessThan(0.1);
    }
  });
});

describe("the ring", () => {
  it("has edible berries inside the circle, none near its edge, half of each", () => {
    const berries = ringBerries(60, 8);
    expect(berries.filter((b) => b.edible === 1)).toHaveLength(30);
    for (const berry of berries) {
      const distance = Math.hypot(berry.hue, berry.spots);
      expect(Math.abs(distance - 0.6)).toBeGreaterThan(0.09);
      expect(berry.edible).toBe(distance < 0.6 ? 1 : 0);
    }
  });

  it("turns `flips` labels wrong, and only labels", () => {
    const clean = ringBerries(40, 31);
    const noisy = ringBerries(40, 31, 4);
    expect(noisy.filter((b, i) => b.edible !== clean[i]?.edible)).toHaveLength(4);
    expect(noisy.map(({ hue, spots }) => [hue, spots])).toEqual(
      clean.map(({ hue, spots }) => [hue, spots]),
    );
  });
});

describe("the groves", () => {
  it("lie about their centres and are labelled by the ring's circle", () => {
    groveCentres.forEach((centre, grove) => {
      const berries = groveBerries(grove, 30, 5);
      expect(berries).toHaveLength(30);
      for (const berry of berries) {
        expect(berry.grove).toBe(grove);
        expect(Math.abs(berry.hue - centre.hue)).toBeLessThanOrEqual(0.36);
        expect(Math.abs(berry.spots - centre.spots)).toBeLessThanOrEqual(0.36);
        const distance = Math.hypot(berry.hue, berry.spots);
        expect(Math.abs(distance - 0.6)).toBeGreaterThan(0.05);
        expect(berry.edible).toBe(distance < 0.6 ? 1 : 0);
      }
    });
    expect(groveBerries(0, 12, 5)).not.toEqual(groveBerries(1, 12, 5));
  });
});

describe("the mosses", () => {
  it("colour their berries, which are edible above the V, half of each", () => {
    for (const moss of ["blue", "red"] as const) {
      const berries = mossBerries(moss, 40, 21);
      expect(berries.filter((b) => b.edible === 1)).toHaveLength(20);
      for (const berry of berries) {
        expect(berry.moss).toBe(moss);
        expect(moss === "red" ? berry.hue >= 0.1 : berry.hue <= -0.1).toBe(true);
        const above = berry.spots - (0.9 * Math.abs(berry.hue) - 0.35);
        expect(Math.abs(above)).toBeGreaterThanOrEqual(0.1);
        expect(berry.edible).toBe(above > 0 ? 1 : 0);
      }
    }
  });
});

describe("the scented berries", () => {
  it("are edible when hue and smell outweigh spots, with a margin", () => {
    for (const berry of scentBerries(60, 41)) {
      const score = berry.hue + berry.smell - berry.spots;
      expect(Math.abs(score)).toBeGreaterThanOrEqual(0.15 - 1e-9);
      expect(berry.edible).toBe(score > 0 ? 1 : 0);
    }
  });

  it("change only their size when the sample misleads", () => {
    const honest = scentBerries(60, 41);
    const misled = scentBerries(60, 41, 0.7);
    expect(misled.map((b) => ({ ...b, size: 0 }))).toEqual(honest.map((b) => ({ ...b, size: 0 })));
    const agree = (berries: Berry[]) =>
      berries.filter((b) => (b.size > 0 ? 1 : 0) === b.edible).length;
    expect(agree(misled)).toBeGreaterThan(agree(honest) + 10);
    for (const berry of scentBerries(30, 41, 1)) {
      expect(berry.edible === 1 ? berry.size >= 0 : berry.size <= 0).toBe(true);
    }
  });
});

describe("the fireflies", () => {
  it("fly near their line, at ages from 0.05 to 0.95", () => {
    const cloud = fireflies(40, 51);
    expect(cloud).toEqual(fireflies(40, 51));
    for (const { x, y } of cloud) {
      expect(x).toBeGreaterThanOrEqual(0.05);
      expect(x).toBeLessThanOrEqual(0.95);
      expect(Math.abs(y - (FIREFLY_SLOPE * x + FIREFLY_INTERCEPT))).toBeLessThanOrEqual(0.21);
    }
  });
});

// What the missions are built on, measured: each data set teaches its lesson with room to spare.
describe("the data sets teach what they are for", () => {
  const trainOn = (
    settings: Settings,
    berries: readonly Berry[],
    check: readonly Berry[],
    chosen?: readonly Feature[],
  ) =>
    correctCount(train(settings, examplesOf(berries, chosen)).weights, examplesOf(check, chosen));

  it("nearest neighbours: one neighbour learns the noise, seven see past it", () => {
    const { berries } = mislabel(clusterBerries(40, 11, 1), 6, 12);
    const newBerries = clusterBerries(100, 13, 1);
    const distance = (a: Berry, b: Berry) => (a.hue - b.hue) ** 2 + (a.spots - b.spots) ** 2;
    const vote = (k: number, berry: Berry) => {
      const near = [...berries].sort((a, b) => distance(a, berry) - distance(b, berry));
      const edible = near.slice(0, k).filter((b) => b.edible === 1).length;

      return edible * 2 > k ? 1 : 0;
    };
    const right = (k: number) => newBerries.filter((b) => vote(k, b) === b.edible).length;
    expect(right(1)).toBe(84);
    expect(right(7)).toBe(95);
  });

  it("gathering: one grove misleads, three groves see most of the circle", () => {
    const settings = { hidden: 4, rate: 3, epochs: 500 };
    const newForest = ringBerries(100, 77);
    const from = (groves: number[]) => groves.flatMap((g) => groveBerries(g, 12, 5));
    for (const grove of [0, 1, 2]) {
      expect(trainOn(settings, from([grove]), newForest)).toBeLessThanOrEqual(70);
    }
    expect(trainOn(settings, from([0, 1, 3]), newForest)).toBe(87);
  });

  it("fairness: blue moss alone misjudges the red, a balanced sample is fair", () => {
    const settings = { hidden: 4, rate: 3, epochs: 500 };
    const blue = mossBerries("blue", 40, 21);
    const red = mossBerries("red", 40, 21);
    const blueCheck = mossBerries("blue", 50, 22);
    const redCheck = mossBerries("red", 50, 22);
    const judged = (sample: Berry[]) => [
      trainOn(settings, sample, blueCheck),
      trainOn(settings, sample, redCheck),
    ];
    expect(judged(blue)).toEqual([50, 34]);
    expect(judged([...blue.slice(0, 20), ...red.slice(0, 20)])).toEqual([46, 47]);
  });

  it("features: colour alone fails, size misleads, hue, spots and smell decide", () => {
    const settings = { hidden: 0, rate: 3, epochs: 300 };
    const sample = scentBerries(30, 41, 0.7);
    const newBerries = scentBerries(100, 42);
    const judged = (chosen: Feature[]) => trainOn(settings, sample, newBerries, chosen);
    expect(judged(["hue"])).toBe(69);
    expect(judged(["hue", "smell"])).toBe(85);
    expect(judged(["hue", "spots", "size", "smell"])).toBe(81);
    expect(judged(["hue", "spots", "smell"])).toBe(100);
  });
});
