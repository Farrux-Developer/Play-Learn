// What a slider stage of Physics Lab makes of the learner's draft: only the values its sliders
// offer are read back; anything else is the starter's.

import { KNOB_VALUES, type Settings, type TuneStage } from "@/content/games/game-dev";

function read(text: string | undefined): Record<string, unknown> {
  if (text === undefined) return {};
  try {
    const value: unknown = JSON.parse(text);

    return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export function parseSettings(text: string | undefined, stage: TuneStage): Settings {
  const saved = read(text);
  const settings: Settings = { ...stage.starter };
  for (const knob of stage.knobs) {
    const value = saved[knob];
    if (KNOB_VALUES[knob].some((allowed) => allowed === value)) settings[knob] = value as number;
  }

  return settings;
}

export const settingsKey = (settings: Settings) => JSON.stringify(settings);
