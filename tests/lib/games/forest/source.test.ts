// A mission's draft read back: what the mission offers is kept, anything else is the starter's;
// a draft written and read again is the same answer; and the tile record's excerpt.

import { describe, expect, it } from "vitest";
import { forestMissions } from "@/content/games/forest";
import type { ForestMission } from "@/content/forest-schema";
import {
  type ForestAnswer,
  excerptOf,
  parseAnswer,
  serialise,
  snapFloor,
  snapIntercept,
  snapRed,
  snapSlope,
  snapWeight,
  solutionOf,
  starterOf,
} from "@/lib/games/forest/source";

type Kind = ForestMission["kind"];

function missionOf<K extends Kind>(id: string, kind: K): Extract<ForestMission, { kind: K }> {
  const mission = forestMissions.find((m) => m.id === id);
  if (mission?.kind !== kind) throw new Error(`${id} is not a ${kind} mission`);

  return mission as Extract<ForestMission, { kind: K }>;
}

const read = (mission: ForestMission, draft: unknown) =>
  parseAnswer(mission, JSON.stringify(draft));

describe("a draft written and read again", () => {
  it.each(forestMissions.map((m) => [m.id, m] as const))("%s keeps its solution", (_, mission) => {
    const cards = [{ intent: "danger" as const }, { intent: "greeting" as const }];
    const solution = solutionOf(mission, cards);
    expect(parseAnswer(mission, serialise(solution), cards.length)).toEqual(solution);
    const starter = starterOf(mission, cards.length);
    expect(parseAnswer(mission, serialise(starter), cards.length)).toEqual(starter);
  });

  it.each(forestMissions.map((m) => [m.id, m] as const))(
    "%s starts from the starter when nothing or nonsense was saved",
    (_, mission) => {
      expect(parseAnswer(mission, undefined, 3)).toEqual(starterOf(mission, 3));
      if (mission.kind === "code") return;
      for (const nonsense of ["", "{", "null", "[1, 2]", '"text"', "{}"]) {
        expect(parseAnswer(mission, nonsense, 3), nonsense).toEqual(starterOf(mission, 3));
      }
    },
  );
});

describe("the sliders", () => {
  it("snap to their grids and stay within their limits", () => {
    expect(snapWeight(1.234)).toBe(1.2);
    expect(snapWeight(-9)).toBe(-4);
    expect(snapFloor(0.4825)).toBe(0.5);
    expect(snapFloor(-0.3445)).toBe(-0.35);
    expect(snapFloor(3)).toBe(0.95);
    expect(snapSlope(0.62)).toBe(0.6);
    expect(snapSlope(5)).toBe(2);
    expect(snapIntercept(-3)).toBe(-1);
    expect(snapRed(21, 40)).toBe(20);
    expect(snapRed(99, 40)).toBe(40);
    expect(snapRed(-1, 40)).toBe(0);
  });
});

describe("a draft read back", () => {
  it("keeps only the controls a training mission offers", () => {
    const fog = missionOf("forest-fog", "train");
    expect(read(fog, { settings: { hidden: 8, rate: 100, epochs: 300 } })).toEqual({
      kind: "train",
      settings: { hidden: 8, rate: 3, epochs: 300 },
    });
    expect(read(fog, { settings: { hidden: 0, epochs: 301 } })).toEqual(starterOf(fog));
    const rate = missionOf("forest-rate", "train");
    expect(read(rate, { settings: { hidden: 4, rate: 10, epochs: 5000 } })).toEqual({
      kind: "train",
      settings: { hidden: 0, rate: 10, epochs: 50 },
    });
  });

  it("snaps totems, lines, weights and the sample", () => {
    const centroid = missionOf("forest-centroid", "centroid");
    expect(read(centroid, { totems: { edible: { hue: 0.48, spots: "x" } } })).toEqual({
      kind: "centroid",
      totems: { edible: { hue: 0.5, spots: 0.5 }, poisonous: centroid.starter.poisonous },
    });
    expect(read(missionOf("forest-line", "line"), { line: { w: 0.61, b: 9 } })).toEqual({
      kind: "line",
      line: { w: 0.6, b: 1 },
    });
    expect(
      read(missionOf("forest-neuron", "neuron"), { neuron: { hue: 2.04, bias: -0.21 } }),
    ).toEqual({ kind: "neuron", neuron: { hue: 2, spots: 1, bias: -0.2 } });
    expect(read(missionOf("forest-fair", "fairness"), { red: 23 })).toEqual({
      kind: "fairness",
      red: 24,
    });
  });

  it("accepts only the k and the rates on the sliders", () => {
    const knn = missionOf("forest-knn", "knn");
    expect(read(knn, { k: 7 })).toEqual({ kind: "knn", k: 7 });
    expect(read(knn, { k: 4 })).toEqual(starterOf(knn));
    const valley = missionOf("forest-valley", "descent");
    expect(read(valley, { rate: 0.6 })).toEqual({ kind: "descent", rate: 0.6 });
    expect(read(valley, { rate: 0.5 })).toEqual(starterOf(valley));
  });

  it("keeps labels only of the right length, and baskets only 0, 1 or empty", () => {
    const sort = missionOf("forest-sort", "label");
    const labels = sort.berries.map((_, i) => (i === 0 ? 7 : i % 2));
    expect(read(sort, { labels })).toEqual({
      kind: "label",
      labels: labels.map((label) => (label === 7 ? null : label)),
    });
    expect(read(sort, { labels: [1, 0] })).toEqual(starterOf(sort));
  });

  it("keeps known features and real groves, in their own order", () => {
    const features = missionOf("forest-features", "features");
    expect(read(features, { features: ["smell", "taste", "hue"] })).toEqual({
      kind: "features",
      features: ["hue", "smell"],
    });
    const gather = missionOf("forest-gather", "gather");
    expect(read(gather, { groves: [3, 9, 0, 3, -1] })).toEqual({ kind: "gather", groves: [0, 3] });
  });

  it("keeps the Oracle Tree's intents only for as many cards as there are", () => {
    const oracle = missionOf("forest-oracle", "oracle");
    const draft = { settings: { hidden: 4, epochs: 500 }, intents: ["danger", "nonsense", null] };
    expect(read(oracle, draft)).toMatchObject({ intents: [] });
    expect(parseAnswer(oracle, JSON.stringify(draft), 3)).toEqual({
      kind: "oracle",
      settings: { hidden: 4, rate: 1, epochs: 500 },
      intents: ["danger", null, null],
    });
    expect(
      parseAnswer(oracle, JSON.stringify({ ...draft, settings: { hidden: 9 } }), 3),
    ).toMatchObject({ settings: oracle.starter });
  });

  it("is the code itself for the code mission", () => {
    const code = missionOf("forest-mse", "code");
    expect(parseAnswer(code, "function mse() {}")).toEqual({
      kind: "code",
      source: "function mse() {}",
    });
    expect(serialise({ kind: "code", source: "x" })).toBe("x");
  });
});

describe("the excerpt", () => {
  it("writes what drives the mission as code would", () => {
    const cases: [ForestAnswer, string][] = [
      [{ kind: "knn", k: 7 }, "k = 7"],
      [{ kind: "line", line: { w: 0.6, b: 0.2 } }, "w = 0.6, b = 0.2"],
      [{ kind: "descent", rate: 0.3 }, "learningRate: 0.3"],
      [
        { kind: "train", settings: { hidden: 4, rate: 3, epochs: 500 } },
        "hidden: 4, learningRate: 3, epochs: 500",
      ],
      [
        { kind: "neuron", neuron: { hue: 2, spots: 1, bias: -0.2 } },
        "hue: 2, spots: 1, bias: -0.2",
      ],
      [{ kind: "features", features: ["hue", "smell"] }, 'features: ["hue", "smell"]'],
      [{ kind: "gather", groves: [0, 1, 3] }, "groves: [0, 1, 3]"],
      [{ kind: "fairness", red: 20 }, "red: 20"],
      [
        {
          kind: "centroid",
          totems: { edible: { hue: 0.5, spots: 0.3 }, poisonous: { hue: -0.35, spots: -0.4 } },
        },
        "edible = (0.5, 0.3), poisonous = (-0.35, -0.4)",
      ],
      [{ kind: "label", labels: [1, 0] }, ""],
      [{ kind: "code", source: "function mse() {}" }, ""],
    ];
    for (const [answer, excerpt] of cases) expect(excerptOf(answer)).toBe(excerpt);
  });
});
