// Neuro-Forest's fifteen missions, run for real on the engines the worker runs: every starter falls
// short, every solution wins, the likely half-fixes fail on the goal they should, and every goal
// stays clear of what the starter and the solution reach (at least two examples, or 5 %), because
// `Math.exp` and `Math.tanh` may differ by an ulp between engines. The measured numbers are in the
// test names; the design document (section 3) and content/games/forest.ts repeat them.

import { describe, expect, it } from "vitest";
import {
  BOSS_FOREST,
  EPOCHS,
  KS,
  SAMPLE_STEP,
  VALLEY_RATES,
  forestMissionIds,
  forestMissions,
} from "@/content/games/forest";
import { type ForestMission, type OraclePhrase, forestWorlds } from "@/content/forest-schema";
import { type Feature, features } from "@/lib/games/forest/berries";
import { means } from "@/lib/games/forest/centroid";
import { MAX_EPOCHS, MAX_HIDDEN } from "@/lib/games/forest/network";
import { isWon, verdictsOf } from "@/lib/games/forest/judge";
import { leastSquares } from "@/lib/games/forest/regression";
import { type OracleData, type Run, runMission } from "@/lib/games/forest/run";
import { type ForestAnswer, snapFloor, solutionOf, starterOf } from "@/lib/games/forest/source";

type Kind = ForestMission["kind"];

function missionOf<K extends Kind>(id: string, kind: K): Extract<ForestMission, { kind: K }> {
  const mission = forestMissions.find((m) => m.id === id);
  if (mission?.kind !== kind) throw new Error(`${id} is not a ${kind} mission`);

  return mission as Extract<ForestMission, { kind: K }>;
}

function play(mission: ForestMission, answer: ForestAnswer, oracle?: OracleData) {
  const run = runMission(mission, answer, oracle);

  return {
    run,
    won: isWon(mission.goals, run.measured),
    verdicts: verdictsOf(mission.goals, run.measured),
  };
}

// Which goals of the mission the run failed, by kind.
const failed = (mission: ForestMission, run: Run) =>
  verdictsOf(mission.goals, run.measured)
    .filter((verdict) => !verdict.met)
    .map((verdict) => verdict.goal.kind);

const testRight = (run: Run) => run.measured.testAccuracy?.right;

// A count goal stays at least two examples from what the starter or the solution reaches, on
// whichever side it lies, so that an ulp of drift in training cannot carry it across.
function expectClear(value: number, target: number) {
  const distance = value >= target ? value - target : target - value;
  expect(distance, `${String(value)} against ${String(target)}`).toBeGreaterThanOrEqual(2);
}

// The run of an answer by its place in a list, which must be there.
function at<T>(list: readonly T[], index: number): T {
  const item = list[index];
  if (item === undefined) throw new Error(`nothing at ${String(index)}`);

  return item;
}

describe("the missions", () => {
  it("are fifteen, with ids under forest- in every act, and the boss last", () => {
    expect(forestMissions).toHaveLength(15);
    expect(new Set(forestMissionIds).size).toBe(15);
    for (const id of forestMissionIds) expect(id).toMatch(/^forest-[a-z]+$/);
    expect(forestMissionIds.at(-1)).toBe(BOSS_FOREST);
    expect(BOSS_FOREST).toBe("forest-oracle");
    expect(new Set(forestMissions.map((m) => m.world))).toEqual(new Set(forestWorlds));
  });

  it("keep their ids, which progress is saved under", () => {
    expect(forestMissionIds).toEqual([
      "forest-sort",
      "forest-centroid",
      "forest-knn",
      "forest-mislabel",
      "forest-line",
      "forest-valley",
      "forest-mse",
      "forest-neuron",
      "forest-rate",
      "forest-ring",
      "forest-features",
      "forest-fog",
      "forest-gather",
      "forest-fair",
      "forest-oracle",
    ]);
  });

  it("have at least one goal each, and no starter equal to its solution but the boss's", () => {
    for (const mission of forestMissions) {
      expect(mission.goals.length, mission.id).toBeGreaterThan(0);
      if (mission.kind === "oracle") continue;
      expect(starterOf(mission), mission.id).not.toEqual(solutionOf(mission));
    }
  });
  it("train within the network's limits", () => {
    expect(Math.max(...EPOCHS)).toBeLessThanOrEqual(MAX_EPOCHS);
    for (const mission of forestMissions) {
      if (mission.kind === "train" || mission.kind === "oracle") {
        expect(mission.maxHidden, mission.id).toBeLessThanOrEqual(MAX_HIDDEN);
        expect(EPOCHS, mission.id).toContain(mission.solution.epochs);
      }
    }
  });
});

describe("the Clearing", () => {
  it("forest-sort: nothing sorted is 0 of 12, the truth 12; one slip still counts, two do not", () => {
    const mission = missionOf("forest-sort", "label");
    const start = play(mission, starterOf(mission));
    expect(start.run.measured.labels).toEqual({ right: 0, total: 12 });
    expect(start.won).toBe(false);
    expect(play(mission, solutionOf(mission)).won).toBe(true);
    const slip = (count: number) =>
      mission.solution.map((label, i) => (i < count ? ((1 - label) as 0 | 1) : label));
    expect(play(mission, { kind: "label", labels: slip(1) }).won).toBe(true);
    expect(play(mission, { kind: "label", labels: slip(2) }).won).toBe(false);
  });

  it("forest-centroid: crossed totems 44, at the means 96; near the line but not the means fails", () => {
    const mission = missionOf("forest-centroid", "centroid");
    const start = play(mission, starterOf(mission));
    expect(testRight(start.run)).toBe(44);
    expect(failed(mission, start.run)).toEqual(["means", "testAccuracy"]);
    const end = play(mission, solutionOf(mission));
    expect(testRight(end.run)).toBe(96);
    expect(end.won).toBe(true);
    expect(end.run.measured.meansOff).toBeLessThan(0.04);
    expectClear(44, 90);
    expectClear(96, 90);
    // The solution is the means on the slider's grid.
    const { edible, poisonous } = means(mission.berries);
    expect(mission.solution).toEqual({
      edible: { hue: snapFloor(edible.hue), spots: snapFloor(edible.spots) },
      poisonous: { hue: snapFloor(poisonous.hue), spots: snapFloor(poisonous.spots) },
    });
    // Totems that split the berries well but stand far from the means: 93, and still not done.
    const split = play(mission, {
      kind: "centroid",
      totems: { edible: { hue: 0.5, spots: 0 }, poisonous: { hue: -0.5, spots: 0 } },
    });
    expect(testRight(split.run)).toBe(93);
    expect(failed(mission, split.run)).toEqual(["means"]);
    // The totems swapped: 4.
    const swapped = play(mission, {
      kind: "centroid",
      totems: { edible: mission.solution.poisonous, poisonous: mission.solution.edible },
    });
    expect(testRight(swapped.run)).toBe(4);
  });

  it("forest-knn: k = 1 84, 3 87, 5 92, 7 95, 9 to 15 94", () => {
    const mission = missionOf("forest-knn", "knn");
    const right = (k: number) => testRight(play(mission, { kind: "knn", k }).run);
    expect(KS.map(right)).toEqual([84, 87, 92, 95, 94, 94, 94, 94]);
    expect(play(mission, starterOf(mission)).won).toBe(false);
    expect(play(mission, solutionOf(mission)).won).toBe(true);
    expectClear(84, 90);
    expectClear(95, 90);
  });

  it("forest-mislabel: the given labels 20 of 24 and 92, the truth 24 and 100; three fixed is not enough", () => {
    const mission = missionOf("forest-mislabel", "label");
    const start = play(mission, starterOf(mission));
    expect(start.run.measured.labels?.right).toBe(20);
    expect(testRight(start.run)).toBe(92);
    expect(failed(mission, start.run)).toEqual(["labels", "testAccuracy"]);
    const end = play(mission, solutionOf(mission));
    expect(testRight(end.run)).toBe(100);
    expect(end.won).toBe(true);
    expectClear(92, 97);
    expectClear(100, 97);
    const wrong = mission.starter.flatMap((label, i) => (label === mission.solution[i] ? [] : [i]));
    expect(wrong).toEqual([6, 9, 19, 20]);
    // Berry 20 left wrong: the flock already judges 98, above the goal, but one label is wrong.
    const three = mission.solution.map((label, i) =>
      i === 20 ? (mission.starter[i] ?? label) : label,
    );
    const partly = play(mission, { kind: "label", labels: three });
    expect(testRight(partly.run)).toBe(98);
    expect(failed(mission, partly.run)).toEqual(["labels"]);
    // A right label broken while fixing the others.
    const broken = mission.solution.map((label, i) => (i === 0 ? ((1 - label) as 0 | 1) : label));
    expect(failed(mission, play(mission, { kind: "label", labels: broken }).run)).toContain(
      "labels",
    );
  });
});

describe("the Starfield", () => {
  it("forest-line: the flat line 0.0247, the fireflies' line 0.0030; one step off 0.0052 fails", () => {
    const mission = missionOf("forest-line", "line");
    const mse = (w: number, b: number) =>
      play(mission, { kind: "line", line: { w, b } }).run.measured.mse ?? Number.NaN;
    expect(mse(0, 0.5)).toBeCloseTo(0.024747, 6);
    expect(mse(0.6, 0.2)).toBeCloseTo(0.002981, 6);
    expect(play(mission, starterOf(mission)).won).toBe(false);
    expect(play(mission, solutionOf(mission)).won).toBe(true);
    expect(mse(0.6, 0.15)).toBeCloseTo(0.00517, 5);
    expect(play(mission, { kind: "line", line: { w: 0.6, b: 0.15 } }).won).toBe(false);
    const best = leastSquares(mission.fireflies);
    expect(best.w).toBeCloseTo(0.642, 3);
    expect(best.b).toBeCloseTo(0.177, 3);
    expect(mse(best.w, best.b)).toBeCloseTo(0.002879, 6);
  });

  it("forest-valley: after 40 steps 0.0456, 0.0118, 0.0081, 0.0042, 0.0030, then thrown out", () => {
    const mission = missionOf("forest-valley", "descent");
    const runs = VALLEY_RATES.map((rate) => play(mission, { kind: "descent", rate }));
    const errors = runs.map(({ run }) => run.measured.mse ?? Number.NaN);
    expect(errors.slice(0, 5).map((e) => Number(e.toFixed(4)))).toEqual([
      0.0456, 0.0118, 0.0081, 0.0042, 0.003,
    ]);
    expect(errors[5]).toBeGreaterThan(1e12);
    expect(errors[6]).toBeGreaterThan(1e60);
    expect(runs.map(({ won }) => won)).toEqual([false, false, false, true, true, false, false]);
    expect(runs.map(({ run }) => run.measured.steady)).toEqual([
      true,
      true,
      true,
      true,
      true,
      false,
      false,
    ]);
    expect(play(mission, starterOf(mission)).won).toBe(false);
    expect(play(mission, solutionOf(mission)).won).toBe(true);
    // 0.1 falls short on the error alone; 1 fails both.
    expect(failed(mission, at(runs, 2).run)).toEqual(["mse"]);
    expect(failed(mission, at(runs, 5).run)).toEqual(["mse", "steady"]);
    // Each roll keeps its path for the ball: 41 points from the start.
    expect(at(runs, 3).run.descent?.path).toHaveLength(41);
    expect(at(runs, 3).run.descent?.path[0]).toEqual(mission.start);
  });

  it("forest-mse: the starter is right on 1 case of 5, the solution on all 5", () => {
    const mission = missionOf("forest-mse", "code");
    const code = (source: string) => play(mission, { kind: "code", source });
    const start = code(mission.starter);
    expect(start.run.measured.code).toEqual({ right: 1, total: 5 });
    expect(start.won).toBe(false);
    const end = code(mission.solution);
    expect(end.run.measured.code).toEqual({ right: 5, total: 5 });
    expect(end.won).toBe(true);
    expect(end.run.codeError).toBeUndefined();
  });

  it("forest-mse: forgetting to divide, to square or the intercept fails", () => {
    const mission = missionOf("forest-mse", "code");
    const right = (body: string) =>
      play(mission, { kind: "code", source: `function mse(points, w, b) {\n${body}\n}` }).run
        .measured.code?.right;
    // The sum, not the mean: right only for one firefly and for the line.
    expect(
      right(
        "let t = 0; for (const p of points) { const m = w * p.x + b - p.y; t += m * m; } return t;",
      ),
    ).toBe(2);
    // The miss not squared, only its size: right only for the line.
    expect(
      right(
        "let t = 0; for (const p of points) t += Math.abs(w * p.x + b - p.y); return t / points.length;",
      ),
    ).toBe(1);
    // The intercept forgotten: right nowhere but by chance.
    expect(
      right(
        "let t = 0; for (const p of points) { const m = w * p.x - p.y; t += m * m; } return t / points.length;",
      ),
    ).toBeLessThan(2);
  });

  it("forest-mse: code that throws, or names no mse, is reported", () => {
    const mission = missionOf("forest-mse", "code");
    const thrown = play(mission, { kind: "code", source: "function mse() { return points.x; }" });
    expect(thrown.won).toBe(false);
    expect(thrown.run.codeError).toMatchObject({ kind: "thrown", name: "ReferenceError" });
    const missing = play(mission, { kind: "code", source: "function loss() { return 0; }" });
    expect(missing.run.codeError).toEqual({ kind: "missing", name: "mse" });
    const broken = play(mission, { kind: "code", source: "function mse( {" });
    expect(broken.run.codeError).toMatchObject({ kind: "thrown", name: "SyntaxError" });
    expect(broken.run.measured.code).toEqual({ right: 0, total: 5 });
  });

  it("forest-mse: code that empties the points it was given cannot spoil the next case", () => {
    const mission = missionOf("forest-mse", "code");
    const emptying = mission.solution.replace(
      "return total / points.length;",
      "const n = points.length;\n  points.length = 0;\n  return total / n;",
    );
    expect(play(mission, { kind: "code", source: emptying }).won).toBe(true);
  });
});

describe("the Neuron Grove", () => {
  it("forest-neuron: the starter judges 7 of 12, the solution 12", () => {
    const mission = missionOf("forest-neuron", "neuron");
    const start = play(mission, starterOf(mission));
    expect(start.run.measured.accuracy).toEqual({ right: 7, total: 12 });
    expect(start.won).toBe(false);
    expect(play(mission, solutionOf(mission)).run.measured.accuracy?.right).toBe(12);
    expect(play(mission, solutionOf(mission)).won).toBe(true);
  });

  it("forest-rate: loss 0.753 at rate 0.03, 0.167 at 10", () => {
    const mission = missionOf("forest-rate", "train");
    const start = play(mission, starterOf(mission));
    expect(start.run.measured.loss).toBeCloseTo(0.752896279097717, 10);
    expect(start.won).toBe(false);
    const end = play(mission, solutionOf(mission));
    expect(end.run.measured.loss).toBeCloseTo(0.1673853031457049, 10);
    expect(end.won).toBe(true);
  });

  it("forest-ring: no hidden layer 14 of 24, four hidden neurons 24", () => {
    const mission = missionOf("forest-ring", "train");
    expect(play(mission, starterOf(mission)).run.measured.accuracy?.right).toBe(14);
    expect(play(mission, starterOf(mission)).won).toBe(false);
    expect(play(mission, solutionOf(mission)).run.measured.accuracy?.right).toBe(24);
    expect(play(mission, solutionOf(mission)).won).toBe(true);
  });

  it("forest-features: hue 69, hue and smell 85, all four 81, hue, spots and smell 100", () => {
    const mission = missionOf("forest-features", "features");
    const right = (chosen: Feature[]) =>
      testRight(play(mission, { kind: "features", features: chosen }).run);
    expect(right(["hue"])).toBe(69);
    expect(right(["hue", "smell"])).toBe(85);
    expect(right([...features])).toBe(81);
    expect(right(["hue", "spots", "smell"])).toBe(100);
    expect(play(mission, starterOf(mission)).won).toBe(false);
    expect(play(mission, solutionOf(mission)).won).toBe(true);
    expectClear(85, 90);
    expectClear(100, 90);
  });
});

describe("the Fog Forest", () => {
  it("forest-fog: 5000 steps 71 of 100 new berries, 300 steps 92", () => {
    const mission = missionOf("forest-fog", "train");
    const start = play(mission, starterOf(mission));
    expect(start.run.measured.accuracy?.right).toBe(39);
    expect(testRight(start.run)).toBe(71);
    expect(start.won).toBe(false);
    const end = play(mission, solutionOf(mission));
    expect(testRight(end.run)).toBe(92);
    expect(end.won).toBe(true);
    expectClear(71, 88);
    expectClear(92, 88);
  }, 60_000);

  it("forest-gather: grove 0 alone 70, groves 0, 1 and 3 87, every three or more at least 79", () => {
    const mission = missionOf("forest-gather", "gather");
    const start = play(mission, starterOf(mission));
    expect(testRight(start.run)).toBe(70);
    expect(failed(mission, start.run)).toEqual(["groves", "testAccuracy"]);
    const end = play(mission, solutionOf(mission));
    expect(testRight(end.run)).toBe(87);
    expect(end.won).toBe(true);
    const goal = mission.goals.find((g) => g.kind === "testAccuracy");
    const target = goal?.kind === "testAccuracy" ? goal.atLeast : Number.NaN;
    const all = Array.from({ length: 31 }, (_, s) =>
      [0, 1, 2, 3, 4].filter((g) => ((s + 1) & (1 << g)) !== 0),
    );
    const results = all.map((groves) => ({
      groves,
      right: testRight(play(mission, { kind: "gather", groves }).run) ?? 0,
    }));
    const enough = results.filter(({ groves }) => groves.length >= 3).map(({ right }) => right);
    expect(Math.min(...enough)).toBe(79);
    for (const right of enough) expectClear(right, target);
    // Every choice of three or more groves wins; one or two never do.
    for (const { groves } of results) {
      expect(play(mission, { kind: "gather", groves }).won, groves.join()).toBe(groves.length >= 3);
    }
    // One grove alone also misjudges the new forest.
    for (const { groves, right } of results.filter(({ groves }) => groves.length === 1)) {
      expect(right, groves.join()).toBeLessThanOrEqual(70);
      expectClear(right, target);
    }
  }, 60_000);
});

describe("the Fair Forest", () => {
  it("forest-fair: blue only 100 % and 68 %, 20 of each 92 % and 94 %; both ends unfair", () => {
    const mission = missionOf("forest-fair", "fairness");
    const start = play(mission, starterOf(mission));
    expect(start.run.measured.groups).toEqual({ blue: 100, red: 68, gap: 32 });
    expect(start.won).toBe(false);
    const end = play(mission, solutionOf(mission));
    expect(end.run.measured.groups).toEqual({ blue: 92, red: 94, gap: 2 });
    expect(end.won).toBe(true);
    const steps = Array.from(
      { length: mission.sample / SAMPLE_STEP + 1 },
      (_, i) => i * SAMPLE_STEP,
    );
    const won = steps.map((red) => play(mission, { kind: "fairness", red }).won);
    // 0 and 4 red leave the red moss misjudged; 40 the blue (82 %); everything between is fair.
    expect(won).toEqual(steps.map((red) => red >= 8 && red <= 36));
    expect(play(mission, { kind: "fairness", red: 40 }).run.measured.groups).toEqual({
      blue: 82,
      red: 100,
      gap: 18,
    });
  }, 60_000);
});

// The boss's real cards and questions are words, once per language, and
// tests/content/forest-solutions.test.ts measures them (step F3). A stand-in in English shows that
// the mission's rules work: unsorted cards teach nothing, sorted ones answer the questions.
describe("the Oracle Tree", () => {
  const card = (text: string, intent: OraclePhrase["intent"]): OraclePhrase => ({ text, intent });
  const standIn: OracleData = {
    cards: [
      card("Hello!", "greeting"),
      card("Hi, tree", "greeting"),
      card("Good evening", "greeting"),
      card("Hello, forest", "greeting"),
      card("Good morning, old tree", "greeting"),
      card("Where are the crystals?", "crystals"),
      card("How do I find a crystal?", "crystals"),
      card("Show me the crystals", "crystals"),
      card("Where are shiny stones?", "crystals"),
      card("Is it dangerous here?", "danger"),
      card("Are there poisonous berries?", "danger"),
      card("How do I avoid the pit?", "danger"),
      card("Any danger here?", "danger"),
      card("Goodbye!", "goodbye"),
      card("Bye, tree", "goodbye"),
      card("See you later", "goodbye"),
      card("I am leaving", "goodbye"),
    ],
    questions: [
      card("Hello, tree!", "greeting"),
      card("Hi there", "greeting"),
      card("Good evening, forest", "greeting"),
      card("Where can I find crystals?", "crystals"),
      card("Show me a crystal", "crystals"),
      card("Any shiny stones?", "crystals"),
      card("Is this place dangerous?", "danger"),
      card("Poisonous berries here?", "danger"),
      card("Is there a pit?", "danger"),
      card("Bye bye!", "goodbye"),
      card("Goodbye, tree", "goodbye"),
      card("See you, forest", "goodbye"),
    ],
  };

  it("forest-oracle: unsorted cards answer 3 of 12, sorted ones at least 10", () => {
    const mission = missionOf("forest-oracle", "oracle");
    const start = play(mission, starterOf(mission, standIn.cards.length), standIn);
    expect(start.run.measured.intents).toEqual({ right: 3, total: 12 });
    expect(start.won).toBe(false);
    const end = play(mission, solutionOf(mission, standIn.cards), standIn);
    expect(end.run.measured.intents?.right).toBeGreaterThanOrEqual(10);
    expect(end.won).toBe(true);
    expect(end.run.vocabulary?.length).toBeGreaterThan(0);
    // Greetings sorted as goodbyes: the Tree says goodbye to a greeting.
    const careless = solutionOf(mission, standIn.cards);
    if (careless.kind !== "oracle") throw new Error("not the oracle");
    const swapped = careless.intents.map((intent) => (intent === "greeting" ? "goodbye" : intent));
    const lost = play(mission, { ...careless, intents: swapped }, standIn);
    expect(lost.won).toBe(false);
  });
});

describe("every solution wins and every starter fails", () => {
  // The boss needs its words, and the fog's long training is measured above.
  const quick = forestMissions.filter((m) => m.kind !== "oracle" && m.id !== "forest-fog");
  it.each(quick.map((m) => [m.id, m] as const))("%s", (_, mission) => {
    expect(play(mission, starterOf(mission)).won).toBe(false);
    expect(play(mission, solutionOf(mission)).won).toBe(true);
  });
});
