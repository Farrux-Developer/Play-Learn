// A Neuro-Forest mission run on what the learner set: the flock trained (or the totems, the
// neighbours, the line or the hand-set neuron consulted), then measured for the judge. The forest's
// worker runs it on "Check", after the sandbox's lock-down, because training and the learner's code
// run here; Node runs it in the tests. Pure and deterministic: the same answer gives the same run
// on every device.

import type {
  ForestGoal,
  ForestMission,
  LabelMission,
  OracleMission,
  OraclePhrase,
} from "@/content/forest-schema";
import { oracleIntents } from "@/content/forest-schema";
import { type CodeError, type Functions, call, codeErrorOf, compile } from "@/lib/games/compile";
import { type Berry, type Feature, examplesOf } from "@/lib/games/forest/berries";
import { centroidCorrect, meansOff, nearestMean } from "@/lib/games/forest/centroid";
import { groupScores, sampleOf } from "@/lib/games/forest/fairness";
import type { Measured } from "@/lib/games/forest/judge";
import { vote } from "@/lib/games/forest/knn";
import {
  type Example,
  type Settings,
  type Training,
  type Weights,
  classify,
  correctCount,
  train,
} from "@/lib/games/forest/network";
import { type Descent, descend, isSteady, mse } from "@/lib/games/forest/regression";
import type { Basket, ForestAnswer } from "@/lib/games/forest/source";
import { bagOfWords, phraseExamples, vocabularyOf } from "@/lib/games/forest/text";

// One hidden case of the code mission: what the reference says, what the learner's `mse` returned,
// and whether the two agree.
type CaseResult = { expected: number; got: unknown; right: boolean };

export type Run = {
  measured: Measured;
  // The berries the flock is released among, and what the creatures decided of each (1: eat), for
  // the release and the live region.
  release?: { berries: readonly Berry[]; eats: readonly (0 | 1)[] };
  // The network the creatures ended with, for the floor map and peek mode.
  weights?: Weights;
  // The training, for its animation and loss chart.
  training?: Training;
  // The ball's roll down the valley.
  descent?: Descent;
  // The code mission's cases, and an error its code threw or a function it lacks.
  cases?: readonly CaseResult[];
  codeError?: CodeError;
  // The Oracle Tree's vocabulary and its answer to each question, by intent.
  vocabulary?: readonly string[];
  answers?: readonly number[];
};

// The Oracle Tree's cards and questions, in the page's language (content/<language>/games/forest.ts).
export type OracleData = {
  cards: readonly OraclePhrase[];
  questions: readonly OraclePhrase[];
};

const share = (right: number, total: number) => ({ right, total });

function release(weights: Weights, berries: readonly Berry[], chosen?: readonly Feature[]): Run {
  const examples = examplesOf(berries, chosen);
  const eats = examples.map(({ input }) => (classify(weights, input) === 1 ? 1 : 0));

  return {
    measured: { testAccuracy: share(correctCount(weights, examples), examples.length) },
    release: { berries, eats },
    weights,
  };
}

// The flock trained on `berries` (with the classes they carry) and released among `check`.
function trainAndRelease(
  settings: Settings,
  berries: readonly Berry[],
  check: readonly Berry[],
  chosen?: readonly Feature[],
): Run {
  const examples = examplesOf(berries, chosen);
  const training = train(settings, examples, { check: examplesOf(check, chosen) });
  const released = release(training.weights, check, chosen);

  return {
    ...released,
    measured: {
      ...released.measured,
      accuracy: share(correctCount(training.weights, examples), examples.length),
      loss: training.trainLoss.at(-1) ?? 0,
    },
    training,
  };
}

function runLabels(mission: LabelMission, labels: readonly Basket[]): Run {
  const right = mission.berries.filter((berry, i) => labels[i] === berry.edible).length;
  const measured: Measured = { labels: share(right, mission.berries.length) };
  if (mission.flock === undefined || mission.check === undefined) return { measured };
  // The flock learns from the baskets as the learner filled them; unsorted berries teach nothing.
  const taught = mission.berries.flatMap((berry, i) => {
    const label = labels[i];

    return label === 0 || label === 1 ? [{ ...berry, edible: label }] : [];
  });
  const run = trainAndRelease(
    mission.flock.settings,
    taught,
    mission.check,
    mission.flock.features,
  );

  return { ...run, measured: { ...measured, testAccuracy: run.measured.testAccuracy } };
}

const digitsOf = (goals: readonly ForestGoal[]) =>
  goals.reduce((digits, goal) => (goal.kind === "code" ? goal.digits : digits), 6);

// The learner's `mse` on every hidden case, compared with the reference as `toBeCloseTo` does.
function runCode(source: string, mission: Extract<ForestMission, { kind: "code" }>): Run {
  const tolerance = 10 ** -digitsOf(mission.goals) / 2;
  const total = mission.cases.length;
  let functions: Functions<"mse">;
  try {
    functions = compile(source, [mission.fn]);
  } catch (error) {
    return { measured: { code: share(0, total) }, cases: [], codeError: codeErrorOf(error) };
  }
  const cases: CaseResult[] = [];
  for (const { points, w, b } of mission.cases) {
    const expected = mse(points, w, b);
    let got: unknown;
    try {
      // A copy, so that code which changes the points cannot change the next case.
      got = call(
        functions,
        mission.fn,
        points.map((point) => ({ ...point })),
        w,
        b,
      );
    } catch (error) {
      return {
        measured: { code: share(cases.filter((c) => c.right).length, total) },
        cases,
        codeError: codeErrorOf(error),
      };
    }
    const right = typeof got === "number" && Math.abs(got - expected) < tolerance;
    cases.push({ expected, got, right });
  }

  return { measured: { code: share(cases.filter((c) => c.right).length, total) }, cases };
}

const intentIndex = (intent: OraclePhrase["intent"]) => oracleIntents.indexOf(intent);

// The Oracle Tree: trained on the cards the learner sorted (unsorted cards teach nothing), then
// asked the questions it never saw.
function runOracle(
  mission: OracleMission,
  answer: Extract<ForestAnswer, { kind: "oracle" }>,
  { cards, questions }: OracleData,
): Run {
  const sorted = cards.flatMap((card, i) => {
    const intent = answer.intents.at(i);

    return intent === undefined || intent === null
      ? []
      : [{ text: card.text, label: intentIndex(intent) }];
  });
  const vocabulary = vocabularyOf(sorted.map(({ text }) => text));
  const examples: Example[] = phraseExamples(sorted, vocabulary);
  const asked = questions.map(({ text, intent }) => ({
    input: bagOfWords(text, vocabulary),
    label: intentIndex(intent),
  }));
  const settings = {
    ...answer.settings,
    hidden: Math.min(mission.maxHidden, answer.settings.hidden),
  };
  const training = train(settings, examples, { check: asked, classes: oracleIntents.length });
  const answers = asked.map(({ input }) => classify(training.weights, input));
  const right = answers.filter((intent, i) => intent === asked[i]?.label).length;

  return {
    measured: {
      accuracy: share(correctCount(training.weights, examples), examples.length),
      intents: share(right, asked.length),
    },
    weights: training.weights,
    training,
    vocabulary,
    answers,
  };
}

function mismatch(mission: ForestMission, answer: ForestAnswer): never {
  throw new Error(`A ${answer.kind} answer to the ${mission.kind} mission ${mission.id}`);
}

// Runs the mission on the learner's answer. The boss needs its cards and questions.
export function runMission(
  mission: ForestMission,
  answer: ForestAnswer,
  oracle: OracleData = { cards: [], questions: [] },
): Run {
  switch (mission.kind) {
    case "label":
      if (answer.kind !== "label") return mismatch(mission, answer);

      return runLabels(mission, answer.labels);
    case "centroid": {
      if (answer.kind !== "centroid") return mismatch(mission, answer);
      const { totems } = answer;

      return {
        measured: {
          meansOff: meansOff(totems, mission.berries),
          testAccuracy: share(centroidCorrect(totems, mission.check), mission.check.length),
        },
        release: {
          berries: mission.check,
          eats: mission.check.map((berry) => nearestMean(totems, berry)),
        },
      };
    }
    case "knn": {
      if (answer.kind !== "knn") return mismatch(mission, answer);
      const eats = mission.check.map((berry) => vote(mission.berries, answer.k, berry));
      const right = mission.check.filter((berry, i) => eats[i] === berry.edible).length;

      return {
        measured: { testAccuracy: share(right, mission.check.length) },
        release: { berries: mission.check, eats },
      };
    }
    case "line":
      if (answer.kind !== "line") return mismatch(mission, answer);

      return { measured: { mse: mse(mission.fireflies, answer.line.w, answer.line.b) } };
    case "descent": {
      if (answer.kind !== "descent") return mismatch(mission, answer);
      const descent = descend(mission.fireflies, mission.start, answer.rate, mission.epochs);

      return {
        measured: { mse: descent.curve.at(-1) ?? Number.NaN, steady: isSteady(descent.curve) },
        descent,
      };
    }
    case "code":
      if (answer.kind !== "code") return mismatch(mission, answer);

      return runCode(answer.source, mission);
    case "neuron": {
      if (answer.kind !== "neuron") return mismatch(mission, answer);
      const { hue, spots, bias } = answer.neuron;
      const weights: Weights = { hidden: [], output: [[hue, spots, bias]] };
      const run = release(weights, mission.berries);

      return { ...run, measured: { accuracy: run.measured.testAccuracy } };
    }
    case "train":
      if (answer.kind !== "train") return mismatch(mission, answer);

      return trainAndRelease(answer.settings, mission.berries, mission.check);
    case "features":
      if (answer.kind !== "features") return mismatch(mission, answer);

      return trainAndRelease(mission.settings, mission.berries, mission.check, answer.features);
    case "gather": {
      if (answer.kind !== "gather") return mismatch(mission, answer);
      const visited = [...new Set(answer.groves)]
        .filter((grove) => grove >= 0 && grove < mission.groves.length)
        .sort((a, b) => a - b);
      const gathered = visited.flatMap((grove) => mission.groves[grove] ?? []);
      const run = trainAndRelease(mission.settings, gathered, mission.check);

      return { ...run, measured: { ...run.measured, groves: visited.length } };
    }
    case "fairness": {
      if (answer.kind !== "fairness") return mismatch(mission, answer);
      const sample = sampleOf(mission.pools, mission.sample, answer.red);
      const check = [...mission.check.blue, ...mission.check.red];
      const run = trainAndRelease(mission.settings, sample, check);
      const weights = run.weights ?? { hidden: [], output: [] };

      return { ...run, measured: { ...run.measured, groups: groupScores(weights, mission.check) } };
    }
    case "oracle":
      if (answer.kind !== "oracle") return mismatch(mission, answer);

      return runOracle(mission, answer, oracle);
  }
}
