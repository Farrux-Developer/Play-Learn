// The badges, derived from the stages won. Nothing new is saved: they follow
// the facts, so they sync with them and two devices agree.

import { type IslandSlug, islandOrder } from "@/lib/game/islands";
import { BOSS_LEVEL, GAME_LEVELS, gameLevelId } from "@/lib/game/ids";
import type { Completions } from "@/lib/progress/data";

export type BadgeId = "first-stage" | `island-${IslandSlug}` | "all-islands";

// Whether an island's boss, its stage 4, is beaten: that earns its crown and its badge.
export function isIslandBeaten(won: Completions, island: string): boolean {
  return Object.hasOwn(won, gameLevelId(island, BOSS_LEVEL));
}

function hasAnyStage(won: Completions): boolean {
  return islandOrder.some((island) =>
    Array.from({ length: GAME_LEVELS }, (_, index) => gameLevelId(island, index + 1)).some((id) =>
      Object.hasOwn(won, id),
    ),
  );
}

// Every badge in the order the lobby shows them, and whether it is earned.
export function badges(won: Completions): { id: BadgeId; isEarned: boolean }[] {
  return [
    { id: "first-stage", isEarned: hasAnyStage(won) },
    ...islandOrder.map((island) => ({
      id: `island-${island}` as const,
      isEarned: isIslandBeaten(won, island),
    })),
    {
      id: "all-islands",
      isEarned: islandOrder.every((island) => isIslandBeaten(won, island)),
    },
  ];
}
