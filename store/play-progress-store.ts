import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { PlayLevels } from "@/lib/play/hall";
import { type Completions, isRecord } from "@/lib/progress/data";
import { safeLocalStorage } from "@/lib/storage";

type PlayProgress = {
  // The levels done in each of the engine's games, and the games played to their end, each with the
  // time it was first so.
  levels: PlayLevels;
  finished: Completions;
};

type PlayProgressState = PlayProgress & {
  // Records a level done; `isLast` says that the game is done with it.
  finishLevel: (game: string, level: string, isLast: boolean) => void;
};

function timesOf(value: unknown): Completions {
  if (!isRecord(value)) return {};

  return Object.fromEntries(
    Object.entries(value).filter(
      (entry): entry is [string, string] =>
        typeof entry[1] === "string" && !Number.isNaN(Date.parse(entry[1])),
    ),
  );
}

// What was saved, read defensively.
export function parsePlayProgress(value: unknown): PlayProgress {
  if (!isRecord(value)) return { levels: {}, finished: {} };
  const levels = isRecord(value.levels) ? value.levels : {};

  return {
    levels: Object.fromEntries(
      Object.entries(levels).map(([game, times]) => [game, timesOf(times)]),
    ),
    finished: timesOf(value.finished),
  };
}

// The progress of the engine's games, in this browser only: the hall's island and keepsakes are
// read from it (lib/play/hall.ts). Read after the first render, like every persisted store here.
export const usePlayProgress = create<PlayProgressState>()(
  persist(
    (set) => ({
      levels: {},
      finished: {},
      finishLevel: (game, level, isLast) => {
        set((state) => {
          const now = new Date().toISOString();

          return {
            // The first time stays.
            levels: { ...state.levels, [game]: { [level]: now, ...state.levels[game] } },
            finished: isLast ? { [game]: now, ...state.finished } : state.finished,
          };
        });
      },
    }),
    {
      name: "play-learn:play-progress",
      version: 1,
      storage: safeLocalStorage(),
      skipHydration: true,
      partialize: ({ levels, finished }) => ({ levels, finished }),
      merge: (persisted, current) => ({ ...current, ...parsePlayProgress(persisted) }),
    },
  ),
);
