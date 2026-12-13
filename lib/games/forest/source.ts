// What a Neuro-Forest mission makes of the learner's draft. A draft is kept as text (JSON for every
// mission but the code one, whose draft is the code itself), and is read back narrowed to the
// mission's own controls: a value the mission does not offer falls back to the starter's. Also the
// excerpt the tile record shows (the settings as text: `k = 7`, `learningRate: 0.3`). Pure, so Node
// tests it.

import {
  EPOCHS,
  FLOOR_LIMIT,
  FLOOR_STEP,
  INTERCEPT_RANGE,
  RATES,
  SAMPLE_STEP,
  SLOPE_RANGE,
  WEIGHT_LIMIT,
  WEIGHT_STEP,
} from "@/content/games/forest";
import {
  type FloorPoint,
  type ForestMission,
  type Line,
  type NeuronSettings,
  type OracleIntent,
  type OracleMission,
  type TrainMission,
  oracleIntents,
} from "@/content/forest-schema";
import { type Feature, features } from "@/lib/games/forest/berries";
import type { Totems } from "@/lib/games/forest/centroid";
import type { Settings } from "@/lib/games/forest/network";

// A basket: edible 1, poisonous 0, or not sorted yet.
export type Basket = 0 | 1 | null;

// What the learner has set, one shape per kind of mission.
export type ForestAnswer =
  | { kind: "label"; labels: readonly Basket[] }
  | { kind: "centroid"; totems: Totems }
  | { kind: "knn"; k: number }
  | { kind: "line"; line: Line }
  | { kind: "descent"; rate: number }
  | { kind: "code"; source: string }
  | { kind: "neuron"; neuron: NeuronSettings }
  | { kind: "train"; settings: Settings }
  | { kind: "features"; features: readonly Feature[] }
  | { kind: "gather"; groves: readonly number[] }
  | { kind: "fairness"; red: number }
  // The Oracle Tree: the network's settings and the intent of each card, in the cards' order.
  | { kind: "oracle"; settings: Settings; intents: readonly (OracleIntent | null)[] };

// A value on a slider's grid of `step`, within ±`limit` or a range, written without float noise.
function snap(value: number, step: number, [low, high]: readonly [number, number]): number {
  const clamped = Math.max(low, Math.min(high, value));

  return Number((Math.round(clamped / step) * step).toFixed(2));
}

// A weight of the hand-set neuron on its slider.
export const snapWeight = (value: number) =>
  snap(value, WEIGHT_STEP, [-WEIGHT_LIMIT, WEIGHT_LIMIT]);

// A totem's coordinate on the floor's grid.
export const snapFloor = (value: number) => snap(value, FLOOR_STEP, [-FLOOR_LIMIT, FLOOR_LIMIT]);

export const snapSlope = (value: number) => snap(value, FLOOR_STEP, SLOPE_RANGE);
export const snapIntercept = (value: number) => snap(value, FLOOR_STEP, INTERCEPT_RANGE);

// The Fair Forest's red berries, on the sample slider's grid.
export const snapRed = (value: number, sample: number) => snap(value, SAMPLE_STEP, [0, sample]);

type Saved = Record<string, unknown>;

function read(text: string | undefined): Saved {
  if (text === undefined) return {};
  try {
    const value: unknown = JSON.parse(text);

    return typeof value === "object" && value !== null && !Array.isArray(value)
      ? (value as Saved)
      : {};
  } catch {
    return {};
  }
}

const isNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

const numberOr = (value: unknown, fallback: number, fit: (v: number) => number) =>
  isNumber(value) ? fit(value) : fallback;

function readPoint(value: unknown, fallback: FloorPoint): FloorPoint {
  if (typeof value !== "object" || value === null) return fallback;
  const { hue, spots } = value as Saved;

  return {
    hue: numberOr(hue, fallback.hue, snapFloor),
    spots: numberOr(spots, fallback.spots, snapFloor),
  };
}

// Only what the mission lets the learner change is read; the rest is the starter's.
function readSettings(
  saved: Saved,
  mission: Pick<TrainMission, "controls" | "minHidden" | "maxHidden" | "starter">,
): Settings {
  const settings = { ...mission.starter };
  const { rate, hidden, epochs } = saved;
  if (mission.controls.includes("rate") && RATES.some((value) => value === rate)) {
    settings.rate = rate as number;
  }
  if (mission.controls.includes("epochs") && EPOCHS.some((value) => value === epochs)) {
    settings.epochs = epochs as number;
  }
  if (
    mission.controls.includes("hidden") &&
    isNumber(hidden) &&
    Number.isInteger(hidden) &&
    hidden >= mission.minHidden &&
    hidden <= mission.maxHidden
  ) {
    settings.hidden = hidden;
  }

  return settings;
}

const oracleBounds = (mission: OracleMission) => ({
  controls: mission.controls,
  minHidden: 0,
  maxHidden: mission.maxHidden,
  starter: mission.starter,
});

const isIntent = (value: unknown): value is OracleIntent =>
  oracleIntents.some((intent) => intent === value);

// Where the mission starts. The Oracle Tree's cards come from the page's language, so the boss
// needs to know how many there are.
export function starterOf(mission: ForestMission, cards = 0): ForestAnswer {
  switch (mission.kind) {
    case "label":
      return { kind: "label", labels: mission.starter };
    case "centroid":
      return { kind: "centroid", totems: mission.starter };
    case "knn":
      return { kind: "knn", k: mission.starter.k };
    case "line":
      return { kind: "line", line: mission.starter };
    case "descent":
      return { kind: "descent", rate: mission.starter.rate };
    case "code":
      return { kind: "code", source: mission.starter };
    case "neuron":
      return { kind: "neuron", neuron: mission.starter };
    case "train":
      return { kind: "train", settings: mission.starter };
    case "features":
      return { kind: "features", features: mission.starter };
    case "gather":
      return { kind: "gather", groves: mission.starter };
    case "fairness":
      return { kind: "fairness", red: mission.starter.red };
    case "oracle":
      return {
        kind: "oracle",
        settings: mission.starter,
        intents: Array.from({ length: cards }, () => null),
      };
  }
}

// The solution. The boss's is each card sorted into its true intent.
export function solutionOf(
  mission: ForestMission,
  cards: readonly { intent: OracleIntent }[] = [],
): ForestAnswer {
  switch (mission.kind) {
    case "label":
      return { kind: "label", labels: mission.solution };
    case "centroid":
      return { kind: "centroid", totems: mission.solution };
    case "knn":
      return { kind: "knn", k: mission.solution.k };
    case "line":
      return { kind: "line", line: mission.solution };
    case "descent":
      return { kind: "descent", rate: mission.solution.rate };
    case "code":
      return { kind: "code", source: mission.solution };
    case "neuron":
      return { kind: "neuron", neuron: mission.solution };
    case "train":
      return { kind: "train", settings: mission.solution };
    case "features":
      return { kind: "features", features: mission.solution };
    case "gather":
      return { kind: "gather", groves: mission.solution };
    case "fairness":
      return { kind: "fairness", red: mission.solution.red };
    case "oracle":
      return {
        kind: "oracle",
        settings: mission.solution,
        intents: cards.map((card) => card.intent),
      };
  }
}

// The draft as it is kept.
export function serialise(answer: ForestAnswer): string {
  if (answer.kind === "code") return answer.source;
  // Everything but the kind, which the mission already knows.
  return JSON.stringify(answer, (key, value: unknown) => (key === "kind" ? undefined : value));
}

// The draft read back, narrowed to what the mission offers; nothing saved, or something it does not
// understand, is the starter.
export function parseAnswer(
  mission: ForestMission,
  text: string | undefined,
  cards = 0,
): ForestAnswer {
  const start = starterOf(mission, cards);
  if (mission.kind === "code") return { kind: "code", source: text ?? mission.starter };
  const saved = read(text);
  switch (mission.kind) {
    case "label": {
      const labels = saved.labels;
      if (!Array.isArray(labels) || labels.length !== mission.berries.length) return start;

      return {
        kind: "label",
        labels: labels.map((value: unknown) => (value === 0 || value === 1 ? value : null)),
      };
    }
    case "centroid": {
      const totems = (saved.totems ?? {}) as Saved;

      return {
        kind: "centroid",
        totems: {
          edible: readPoint(totems.edible, mission.starter.edible),
          poisonous: readPoint(totems.poisonous, mission.starter.poisonous),
        },
      };
    }
    case "knn":
      return {
        kind: "knn",
        k: mission.ks.some((k) => k === saved.k) ? (saved.k as number) : mission.starter.k,
      };
    case "line": {
      const line = (saved.line ?? {}) as Saved;

      return {
        kind: "line",
        line: {
          w: numberOr(line.w, mission.starter.w, snapSlope),
          b: numberOr(line.b, mission.starter.b, snapIntercept),
        },
      };
    }
    case "descent":
      return {
        kind: "descent",
        rate: mission.rates.some((r) => r === saved.rate)
          ? (saved.rate as number)
          : mission.starter.rate,
      };
    case "neuron": {
      const neuron = (saved.neuron ?? {}) as Saved;
      const pick = (key: keyof NeuronSettings) =>
        numberOr(neuron[key], mission.starter[key], snapWeight);

      return {
        kind: "neuron",
        neuron: { hue: pick("hue"), spots: pick("spots"), bias: pick("bias") },
      };
    }
    case "train":
      return { kind: "train", settings: readSettings((saved.settings ?? {}) as Saved, mission) };
    case "features": {
      const chosen = saved.features;
      if (!Array.isArray(chosen)) return start;

      return { kind: "features", features: features.filter((f) => chosen.includes(f)) };
    }
    case "gather": {
      const groves = saved.groves;
      if (!Array.isArray(groves)) return start;

      return {
        kind: "gather",
        groves: mission.groves.map((_, index) => index).filter((index) => groves.includes(index)),
      };
    }
    case "fairness":
      return {
        kind: "fairness",
        red: numberOr(saved.red, mission.starter.red, (v) => snapRed(v, mission.sample)),
      };
    case "oracle": {
      const intents = saved.intents;

      return {
        kind: "oracle",
        settings: readSettings((saved.settings ?? {}) as Saved, oracleBounds(mission)),
        intents:
          Array.isArray(intents) && intents.length === cards
            ? intents.map((value: unknown) => (isIntent(value) ? value : null))
            : Array.from({ length: cards }, () => null),
      };
    }
  }
}

// The excerpt of the tile record: what drives the mission, as code would write it. Empty for the
// missions whose answer is a sort or the code itself.
export function excerptOf(answer: ForestAnswer): string {
  switch (answer.kind) {
    case "centroid": {
      const { edible, poisonous } = answer.totems;

      return `edible = (${String(edible.hue)}, ${String(edible.spots)}), poisonous = (${String(poisonous.hue)}, ${String(poisonous.spots)})`;
    }
    case "knn":
      return `k = ${String(answer.k)}`;
    case "line":
      return `w = ${String(answer.line.w)}, b = ${String(answer.line.b)}`;
    case "descent":
      return `learningRate: ${String(answer.rate)}`;
    case "neuron": {
      const { hue, spots, bias } = answer.neuron;

      return `hue: ${String(hue)}, spots: ${String(spots)}, bias: ${String(bias)}`;
    }
    case "train":
    case "oracle": {
      const { hidden, rate, epochs } = answer.settings;

      return `hidden: ${String(hidden)}, learningRate: ${String(rate)}, epochs: ${String(epochs)}`;
    }
    case "features":
      return `features: [${answer.features.map((f) => `"${f}"`).join(", ")}]`;
    case "gather":
      return `groves: [${answer.groves.map(String).join(", ")}]`;
    case "fairness":
      return `red: ${String(answer.red)}`;
    case "label":
    case "code":
      return "";
  }
}
