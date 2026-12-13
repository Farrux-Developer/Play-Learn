// What Neuro-Forest's world shows of a mission: the berries and where they lie, the creatures'
// opinion of every spot of the floor, the line through the fireflies, the valley of errors, the
// Oracle Tree. Pure, without React or Three.js: the still picture and the 3D scene draw the same
// description, and Node tests it. One unit of the floor's features is FLOOR units of the world; the
// first axis runs to the right, the second away from the eye.

import {
  type ForestMission,
  type Line,
  type OracleIntent,
  oracleIntents,
} from "@/content/forest-schema";
import { islandColors } from "@/lib/design-tokens";
import { type Berry, type Feature, type Moss, features } from "@/lib/games/forest/berries";
import { type Totems, means } from "@/lib/games/forest/centroid";
import { sampleOf } from "@/lib/games/forest/fairness";
import { type Release, releaseFlock } from "@/lib/games/forest/flock";
import { nearest } from "@/lib/games/forest/knn";
import { type Weights, classify, probabilities } from "@/lib/games/forest/network";
import { RELIEF, lossSurface, mse } from "@/lib/games/forest/regression";
import type { Run } from "@/lib/games/forest/run";
import type { Basket, ForestAnswer } from "@/lib/games/forest/source";
import { frame } from "@/lib/scene-kit/camera";

export const FLOOR = 3;

// The clay of the Oracle Tree's four hollows, in the order of the intents.
export const nestColours = [
  islandColors.backend.top,
  "#f3dfc0",
  islandColors.web.top,
  "#b7cf7a",
] as const;

// How high one unit of the fireflies' sky is, and where its ground lies.
const SKY = { width: 6.4, height: 4.2, ground: 0.35 } as const;
// The valley's highest point.
const PEAK = 2.6;

export const forestFraming = frame({
  target: [0, 0.35, -0.35],
  distance: 24,
  elevation: 0.68,
  yaw: 0.24,
  viewWidth: 11.2,
  zoom: { min: 0.8, max: 2.2 },
});

export const skyFraming = frame({
  target: [0, 2, -0.4],
  distance: 24,
  elevation: 0.3,
  yaw: 0.16,
  viewWidth: 12.4,
  zoom: { min: 0.8, max: 2.2 },
});

export type SeenBerry = {
  x: number;
  z: number;
  hue: number;
  spots: number;
  size: number;
  // The basket it is said to belong in; undefined for a berry nobody has labelled.
  basket: Basket | undefined;
  moss?: Moss;
};

// How sure the creatures are that a berry at a spot of the floor is edible, from 0 to 1.
export type Opinion = (across: number, away: number) => number;

export type FloorScene = {
  stage: "floor";
  axes: readonly [Feature, Feature];
  berries: readonly SeenBerry[];
  totems?: Totems;
  // The groves of the Fog Forest: their middles and whether they have been visited.
  groves: readonly { x: number; z: number; isVisited: boolean }[];
  // What the creatures think, at the end of training and on the way to it.
  opinion?: Opinion;
  learning: readonly Opinion[];
  // The creatures walking among the berries, after a check.
  release?: Release;
};

export type ForestScene =
  | FloorScene
  | { stage: "sky"; fireflies: readonly { x: number; y: number; foot: number }[]; line: Line }
  | {
      stage: "valley";
      // The height at every point of the relief, row by row, from 0 to 1.
      relief: readonly number[];
      // Where the ball has been.
      path: readonly Spot3[];
    }
  | {
      stage: "oracle";
      // How many cards lie in each of the four hollows.
      nests: readonly number[];
      // The questions answered, right or wrong, after a check.
      answers: readonly boolean[];
    };

export type Spot3 = readonly [number, number, number];

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

// The two features the floor is laid out by: the first two of those the creatures see.
function axesOf(chosen: readonly Feature[]): [Feature, Feature] {
  const seen = features.filter((feature) => chosen.includes(feature));
  const first = seen[0] ?? "hue";

  return [first, seen[1] ?? (first === "hue" ? "spots" : "hue")];
}

// What the weights say of a spot: the features off the floor count as 0.
function opinionOf(
  weights: Weights,
  axes: readonly [Feature, Feature],
  chosen: readonly Feature[],
): Opinion {
  const seen = features.filter((feature) => chosen.includes(feature));

  return (across, away) =>
    probabilities(
      weights,
      seen.map((feature) => (feature === axes[0] ? across : feature === axes[1] ? away : 0)),
    )[1] ?? 0.5;
}

const sigmoid = (value: number) => 1 / (1 + Math.exp(-value));

// The opinion that needs no training: the totems', the neighbours' and the hand-set neuron's follow
// the learner's hand at once.
function liveOpinion(mission: ForestMission, answer: ForestAnswer): Opinion | undefined {
  if (mission.kind === "centroid" && answer.kind === "centroid") {
    const { edible, poisonous } = answer.totems;
    const far = (hue: number, spots: number, to: { hue: number; spots: number }) =>
      Math.hypot(hue - to.hue, spots - to.spots);

    return (hue, spots) => sigmoid(7 * (far(hue, spots, poisonous) - far(hue, spots, edible)));
  }
  if (mission.kind === "knn" && answer.kind === "knn") {
    return (hue, spots) => {
      const near = nearest(mission.berries, answer.k, { hue, spots });

      return near.filter((index) => mission.berries[index]?.edible === 1).length / near.length;
    };
  }
  if (mission.kind === "neuron" && answer.kind === "neuron") {
    const { hue, spots, bias } = answer.neuron;

    return (across, away) => sigmoid(hue * across + spots * away + bias);
  }

  return undefined;
}

// The berries a mission teaches with, and the basket each is said to belong in.
function lessonOf(mission: ForestMission, answer: ForestAnswer): [Berry, Basket | undefined][] {
  switch (mission.kind) {
    case "label":
      return mission.berries.map((berry, index) => [
        berry,
        answer.kind === "label" ? (answer.labels[index] ?? null) : null,
      ]);
    case "gather": {
      const visited = answer.kind === "gather" ? answer.groves : [];

      return visited.flatMap((grove) =>
        (mission.groves[grove] ?? []).map((berry): [Berry, Basket] => [berry, berry.edible]),
      );
    }
    case "fairness":
      return sampleOf(
        mission.pools,
        mission.sample,
        answer.kind === "fairness" ? answer.red : 0,
      ).map((berry) => [berry, berry.edible]);
    case "centroid":
    case "knn":
    case "neuron":
    case "train":
    case "features":
      return mission.berries.map((berry) => [berry, berry.edible]);
    default:
      return [];
  }
}

function floorScene(mission: ForestMission, answer: ForestAnswer, run?: Run): FloorScene {
  const chosen: readonly Feature[] =
    answer.kind === "features" ? answer.features : ["hue", "spots"];
  const axes = axesOf(chosen);
  const lesson = lessonOf(mission, answer);
  // After a check the creatures walk the new forest; a mission without one sends them back among
  // the berries they learnt from.
  const weights = run?.weights;
  const released = run?.release?.berries.length ? run.release : undefined;
  const walked: readonly Berry[] = released?.berries ?? (run ? lesson.map(([berry]) => berry) : []);
  const eats: readonly (0 | 1)[] = released
    ? released.eats
    : weights
      ? walked.map((berry) => (classify(weights, [berry.hue, berry.spots]) === 1 ? 1 : 0))
      : [];
  const shown: [Berry, Basket | undefined][] = released
    ? walked.map((berry) => [berry, undefined])
    : lesson;

  return {
    stage: "floor",
    axes,
    berries: shown.map(([berry, basket]) => ({
      x: berry[axes[0]] * FLOOR,
      z: -berry[axes[1]] * FLOOR,
      hue: berry.hue,
      spots: berry.spots,
      size: berry.size,
      basket,
      ...(berry.moss ? { moss: berry.moss } : {}),
    })),
    ...(answer.kind === "centroid" ? { totems: answer.totems } : {}),
    groves:
      mission.kind === "gather"
        ? mission.groves.map((berries, index) => {
            const { edible, poisonous } = means(berries);

            return {
              x: ((edible.hue + poisonous.hue) / 2) * FLOOR,
              z: (-(edible.spots + poisonous.spots) / 2) * FLOOR,
              isVisited: answer.kind === "gather" && answer.groves.includes(index),
            };
          })
        : [],
    opinion: weights ? opinionOf(weights, axes, chosen) : liveOpinion(mission, answer),
    learning: (run?.training?.frames ?? []).map((step) => opinionOf(step, axes, chosen)),
    ...(eats.length > 0
      ? {
          release: releaseFlock(
            walked.map((berry) => ({ ...berry, hue: berry[axes[0]], spots: berry[axes[1]] })),
            eats,
          ),
        }
      : {}),
  };
}

// The fireflies' sky: age to the right, height up.
export const skyAt = (x: number, y: number): Spot3 => [
  (x - 0.5) * SKY.width,
  SKY.ground + y * SKY.height,
  0,
];

// How high the valley is where the line errs by `error`: the square root keeps its floor readable.
const steepness = (error: number) => Math.sqrt(error);

let relief: { points: unknown; heights: number[]; top: number } | undefined;

function reliefOf(points: readonly { x: number; y: number }[]) {
  if (relief?.points === points) return relief;
  const raw = lossSurface(points).map(steepness);
  const top = Math.max(...raw);
  relief = { points, heights: raw.map((height) => height / top), top };

  return relief;
}

// Where the line `w`, `b` lies on the valley, its error being the height. A line thrown out of the
// valley lies beyond its edge.
function valleyAt(points: readonly { x: number; y: number }[], { w, b }: Line): Spot3 {
  const across = (value: number, [low, high]: readonly [number, number]) =>
    clamp(((value - low) / (high - low)) * 2 - 1, -1.35, 1.35);
  const error = mse(points, w, b);
  const height = Number.isFinite(error) ? steepness(error) / reliefOf(points).top : 2;

  return [
    across(w, RELIEF.w) * FLOOR,
    0.1 + clamp(height, 0, 1.3) * PEAK,
    -across(b, RELIEF.b) * FLOOR,
  ];
}

export const reliefPeak = PEAK;

// `asked` holds what the Oracle Tree's questions truly mean, in their order.
export function forestScene(
  mission: ForestMission,
  answer: ForestAnswer,
  run?: Run,
  asked: readonly OracleIntent[] = [],
): ForestScene {
  if (mission.kind === "line" || mission.kind === "code") {
    // The code mission measures the Starfield's own line, whose squares the scene shows.
    const points = mission.kind === "line" ? mission.fireflies : (mission.cases[3]?.points ?? []);
    const line = answer.kind === "line" ? answer.line : { w: 0.6, b: 0.2 };

    return {
      stage: "sky",
      fireflies: points.map(({ x, y }) => ({ x, y, foot: line.w * x + line.b })),
      line,
    };
  }
  if (mission.kind === "descent") {
    const path = run?.descent?.path ?? [mission.start];

    return {
      stage: "valley",
      relief: reliefOf(mission.fireflies).heights,
      path: path.map((line) => valleyAt(mission.fireflies, line)),
    };
  }
  if (mission.kind === "oracle") {
    const intents = answer.kind === "oracle" ? answer.intents : [];

    return {
      stage: "oracle",
      nests: oracleIntents.map((intent) => intents.filter((card) => card === intent).length),
      answers: (run?.answers ?? []).map((given, index) => oracleIntents[given] === asked[index]),
    };
  }

  return floorScene(mission, answer, run);
}

// A berry's skin from its hue, blue to red through plum, as #rrggbb.
const SKIN = [
  [-1, 74, 112, 184],
  [-0.2, 118, 92, 168],
  [0.3, 190, 74, 104],
  [1, 219, 74, 60],
] as const;

export function berryColour(hue: number): string {
  const index = Math.max(1, SKIN.findIndex(([at]) => hue <= at) || 1);
  const to = SKIN[index] ?? SKIN[3];
  const from = SKIN[index - 1] ?? SKIN[0];
  const t = clamp((hue - from[0]) / (to[0] - from[0]), 0, 1);
  const channel = (k: 1 | 2 | 3) =>
    Math.round(from[k] + (to[k] - from[k]) * t)
      .toString(16)
      .padStart(2, "0");

  return `#${channel(1)}${channel(2)}${channel(3)}`;
}

// How many white spots a berry shows, from none to six.
export const spotCount = (spots: number) => Math.round(((clamp(spots, -1, 1) + 1) / 2) * 6);

// The floor where the creatures would eat (warm), where they would not (cool), and between them, as
// red, green and blue.
const COOL = [126, 160, 176] as const;
const WARM = [236, 186, 108] as const;
const EVEN = [214, 203, 178] as const;

export function floorColour(opinion: number): [number, number, number] {
  const sure = Math.abs(opinion - 0.5) * 2;
  const side = opinion >= 0.5 ? WARM : COOL;
  // Steeper than the opinion itself, so that the border between the two reads as a line.
  const t = clamp(sure * 1.6, 0, 1);

  return [
    Math.round(EVEN[0] + (side[0] - EVEN[0]) * t),
    Math.round(EVEN[1] + (side[1] - EVEN[1]) * t),
    Math.round(EVEN[2] + (side[2] - EVEN[2]) * t),
  ];
}

// The floor's map: `size` by `size` spots, the first row nearest to the eye.
export function opinionGrid(opinion: Opinion | undefined, size: number): number[] {
  return Array.from({ length: size * size }, (_, index) => {
    if (!opinion) return 0.5;
    const across = (((index % size) + 0.5) / size) * 2 - 1;
    const away = ((Math.floor(index / size) + 0.5) / size) * 2 - 1;

    return opinion(across, away);
  });
}
