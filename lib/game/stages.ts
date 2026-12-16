// What counts as an island's stages in the lobby, and where their wins are kept. Each island maps
// to `{ ids, boss, store }`: a game's missions (`city-<slug>`, `forest-<slug>`, `warehouse-<slug>`,
// `workshop-<slug>`), its boss, and its own mission store (store/mission-store.ts). The hall reads
// every island's wins as one set of completions: the ids never meet.

import { BOSS_MISSION, cityMissionIds } from "@/content/games/city";
import { BOSS_FOREST, forestMissionIds } from "@/content/games/forest";
import { BOSS_WAREHOUSE, warehouseMissionIds } from "@/content/games/warehouse";
import { workshopMissionIds } from "@/content/games/workshop";
import { WORKSHOP_BOSS } from "@/content/workshop-schema";
import type { IslandSlug } from "@/lib/game/islands";
import type { Completions } from "@/lib/progress/data";
import { useCityStore } from "@/store/city-store";
import { useForestStore } from "@/store/forest-store";
import type { MissionStore } from "@/store/mission-store";
import { useWarehouseStore } from "@/store/warehouse-store";
import { useWorkshopStore } from "@/store/workshop-store";

export type IslandStages = {
  // The stages in order; "Play" opens the first not won, `?stage=N` counting from 1.
  ids: readonly string[];
  // The stage that earns the island's crown.
  boss: string;
  // Where a stage won is kept.
  store: MissionStore;
};

export const islandStages: Readonly<Record<IslandSlug, IslandStages>> = {
  web: { ids: cityMissionIds, boss: BOSS_MISSION, store: useCityStore },
  ai: { ids: forestMissionIds, boss: BOSS_FOREST, store: useForestStore },
  backend: { ids: warehouseMissionIds, boss: BOSS_WAREHOUSE, store: useWarehouseStore },
  "game-dev": { ids: workshopMissionIds, boss: WORKSHOP_BOSS, store: useWorkshopStore },
};

// Every island's mission store, once each, for the lobby to read and hydrate. A constant, so
// that hooks may take it.
export const missionStores: readonly MissionStore[] = Object.values(islandStages).map(
  ({ store }) => store,
);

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
