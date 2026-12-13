import { create } from "zustand";
import { persist } from "zustand/middleware";
import { isSeed, type SeedId, seedIds } from "@/lib/secrets";
import { isRecord } from "@/lib/progress/data";
import { safeLocalStorage } from "@/lib/storage";

// The hidden seeds this browser has found: a game of the site's own, saved here only. They open
// the golden tree of the hall's island and nothing else.
type SecretsState = {
  seeds: readonly SeedId[];
  find: (seed: SeedId) => void;
};

function parseSeeds(value: unknown): readonly SeedId[] {
  if (!isRecord(value) || !Array.isArray(value.seeds)) return [];
  const saved: readonly unknown[] = value.seeds;

  return seedIds.filter((seed) => saved.some((id) => isSeed(id) && id === seed));
}

export const useSecrets = create<SecretsState>()(
  persist(
    (set) => ({
      seeds: [],
      find: (seed) => {
        set((state) => (state.seeds.includes(seed) ? state : { seeds: [...state.seeds, seed] }));
      },
    }),
    {
      name: "play-learn:secrets",
      version: 1,
      storage: safeLocalStorage(),
      skipHydration: true,
      partialize: ({ seeds }) => ({ seeds }),
      merge: (persisted, current) => ({
        ...current,
        seeds: [...new Set([...parseSeeds(persisted), ...current.seeds])],
      }),
    },
  ),
);
