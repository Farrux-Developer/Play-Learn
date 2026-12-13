import { create } from "zustand";
import { persist } from "zustand/middleware";
import { isRecord } from "@/lib/progress/data";
import { safeLocalStorage } from "@/lib/storage";

const GAME_SETTINGS_STORAGE_KEY = "play-learn:game-settings";

export type GameSettings = {
  // The effects (the glow of the islands' 3D scenes) on or off; null follows the system: off
  // under prefers-reduced-motion, on otherwise.
  effects: boolean | null;
};

type GameSettingsState = GameSettings & {
  setEffects: (effects: boolean) => void;
};

const defaults: GameSettings = { effects: null };

export function parseGameSettings(value: unknown): GameSettings {
  if (!isRecord(value)) return defaults;

  return {
    effects: typeof value.effects === "boolean" ? value.effects : defaults.effects,
  };
}

// A preference of this browser, not progress: it is not synced. The game pages read it after
// their first render (components/games/mission/mission-game.tsx). A module singleton, like every store here: call
// its actions only from the browser.
export const useGameSettings = create<GameSettingsState>()(
  persist(
    (set) => ({
      ...defaults,
      setEffects: (effects) => {
        set({ effects });
      },
    }),
    {
      name: GAME_SETTINGS_STORAGE_KEY,
      version: 1,
      storage: safeLocalStorage(),
      skipHydration: true,
      partialize: ({ effects }) => ({ effects }),
      merge: (persisted, current) => ({ ...current, ...parseGameSettings(persisted) }),
    },
  ),
);
