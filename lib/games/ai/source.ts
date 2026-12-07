// What a stage of Neuro-Pet Trainer makes of the learner's draft, and what a training's loss curve
// says about how it went. Pure, so Node tests it.

import {
  EPOCHS,
  type NeuronSettings,
  type NeuronStage,
  RATES,
  type TrainStage,
  WEIGHT_LIMIT,
  WEIGHT_STEP,
} from "@/content/games/ai";
import type { Settings } from "@/lib/games/ai/network";

function read(text: string | undefined): Record<string, unknown> {
  if (text === undefined) return {};
  try {
    const value: unknown = JSON.parse(text);

    return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

// A weight on the slider's grid, within its limits.
export function snapWeight(value: number): number {
  const clamped = Math.max(-WEIGHT_LIMIT, Math.min(WEIGHT_LIMIT, value));

  return Number((Math.round(clamped / WEIGHT_STEP) * WEIGHT_STEP).toFixed(1));
}

export function parseNeuron(text: string | undefined, stage: NeuronStage): NeuronSettings {
  const saved = read(text);
  const pick = (key: keyof NeuronSettings) => {
    const value = saved[key];

    return typeof value === "number" && Number.isFinite(value)
      ? snapWeight(value)
      : stage.starter[key];
  };

  return { colour: pick("colour"), softness: pick("softness"), bias: pick("bias") };
}

// Only what the stage lets the learner change is read from the draft; the rest is the starter's.
export function parseSettings(text: string | undefined, stage: TrainStage): Settings {
  const saved = read(text);
  const settings = { ...stage.starter };
  const { rate, hidden, epochs } = saved;
  if (stage.controls.includes("rate") && RATES.some((value) => value === rate)) {
    settings.rate = rate as number;
  }
  if (stage.controls.includes("epochs") && EPOCHS.some((value) => value === epochs)) {
    settings.epochs = epochs as number;
  }
  if (
    stage.controls.includes("hidden") &&
    typeof hidden === "number" &&
    Number.isInteger(hidden) &&
    hidden >= stage.minHidden &&
    hidden <= stage.maxHidden
  ) {
    settings.hidden = hidden;
  }

  return settings;
}

// How a loss curve ended: jumping up and down (the steps overshoot), still going down at the end
// (the steps were too small or too few), or settled.
export type Trend = "falling" | "bouncing" | "settled";

export function trendOf(curve: readonly number[]): Trend {
  const steps = curve.slice(1).map((value, index) => value - (curve[index] ?? value));
  const rises = steps.filter((change) => change > 1e-3).length;
  if (rises >= 2) return "bouncing";
  const last = curve.at(-1) ?? 0;
  const before = curve.at(-2) ?? last;
  // Still going down at the very last step: more steps, or bigger ones, would take it lower.
  if (before - last > 1e-4) return "falling";

  return "settled";
}
