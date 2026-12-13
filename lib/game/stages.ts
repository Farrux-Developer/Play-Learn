// What counts as an island's stages in the lobby, and where their wins are kept. Each island maps
// to `{ ids, boss, store }`. Web's game, Coder City, has missions `city-<slug>`, kept in its own
// mission store (store/mission-store.ts). The other islands keep their old games' stages,
// `quest-<island>-1` to `-4`, saved as facts of lib/progress (`completedGameLevels`), until their
// new games are wired: Neuro-Forest (step F4), Warehouse-Server (W5) and World Workshop (K8) each
// replace their island's entry with their missions, their boss and their own mission store. The
// lobby reads every island's wins as one set of completions: the ids never meet.

import { BOSS_MISSION, cityMissionIds } from "@/content/games/city";
import { BOSS_LEVEL, GAME_LEVELS, gameLevelId } from "@/lib/game/ids";
import type { IslandSlug } from "@/lib/game/islands";
import type { Completions } from "@/lib/progress/data";
import { useCityStore } from "@/store/city-store";
import type { MissionStore } from "@/store/mission-store";

export type IslandStages = {
  // The stages in order; "Play" opens the first not won, `?stage=N` counting from 1.
  ids: readonly string[];
  // The stage that earns the island's crown.
  boss: string;
  // Where a stage won is kept: a game's own mission store, or "facts" for the synced facts of
  // lib/progress that the old island games record.
  store: MissionStore | "facts";
};

// An old island game's stages: three, then the boss, as facts.
function questStages(island: IslandSlug): IslandStages {
  return {
    ids: Array.from({ length: GAME_LEVELS }, (_, index) => gameLevelId(island, index + 1)),
    boss: gameLevelId(island, BOSS_LEVEL),
    store: "facts",
  };
}

export const islandStages: Readonly<Record<IslandSlug, IslandStages>> = {
  web: { ids: cityMissionIds, boss: BOSS_MISSION, store: useCityStore },
  // The seam for F4, W5 and K8: replace each entry with the new game's own.
  ai: questStages("ai"),
  backend: questStages("backend"),
  "game-dev": questStages("game-dev"),
};

// Every island's mission store, once each, for the lobby to read and hydrate. A constant, so
// that hooks may take it.
export const missionStores: readonly MissionStore[] = [
  ...new Set(
    Object.values(islandStages).flatMap(({ store }) => (store === "facts" ? [] : [store])),
  ),
];

export function stageIdsOf(island: IslandSlug): readonly string[] {
  return islandStages[island].ids;
}

export function bossIdOf(island: IslandSlug): string {
  return islandStages[island].boss;
}

// Whether an island's boss is beaten: that earns its crown.
export function isIslandBeaten(won: Completions, island: IslandSlug): boolean {
  return Object.hasOwn(won, bossIdOf(island));
}

// The stage that "Play" starts: the first one not won. None when all are: the learner picks.
export function firstUnfinishedStage(won: Completions, island: IslandSlug): number | undefined {
  const index = islandStages[island].ids.findIndex((id) => !Object.hasOwn(won, id));

  return index === -1 ? undefined : index + 1;
}
