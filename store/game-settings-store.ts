import { create } from "zustand";
import { persist } from "zustand/middleware";
import { isRecord } from "@/lib/progress/data";
import { safeLocalStorage } from "@/lib/storage";

export const GAME_SETTINGS_STORAGE_KEY = "play-learn:game-settings";

export type GameSettings = {
  // The robot's paint (lib/game/rewards.ts); a locked one is drawn as the classic paint.
  paint: string;
  // The effects (bloom, particles, moving water) on or off; null follows the system: off under
  // prefers-reduced-motion, on otherwise.
  effects: boolean | null;
};

type GameSettingsState = GameSettings & {
  setPaint: (paint: string) => void;
  setEffects: (effects: boolean) => void;
};

const defaults: GameSettings = { paint: "classic", effects: null };

export function parseGameSettings(value: unknown): GameSettings {
  if (!isRecord(value)) return defaults;

  return {
    paint: typeof value.paint === "string" ? value.paint : defaults.paint,
    effects: typeof value.effects === "boolean" ? value.effects : defaults.effects,
  };
}

// A preference of this browser, not progress: it is not synced. The game page reads it after its
// first render (components/game/game-lobby.tsx). A module singleton, like every store here: call
// its actions only from the browser.
export const useGameSettings = create<GameSettingsState>()(
  persist(
    (set) => ({
      ...defaults,
      setPaint: (paint) => {
        set({ paint });
      },
      setEffects: (effects) => {
        set({ effects });
      },
    }),
    {
      name: GAME_SETTINGS_STORAGE_KEY,
      version: 1,
      storage: safeLocalStorage(),
      skipHydration: true,
      partialize: ({ paint, effects }) => ({ paint, effects }),
      merge: (persisted, current) => ({ ...current, ...parseGameSettings(persisted) }),
    },
  ),
);
