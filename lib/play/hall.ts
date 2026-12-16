// The hall's shared island and keepsakes, as plain rules over what was finished. A game begun lays
// its part of the island's foundation; a game finished raises its landmark and gives its keepsake.
// Nothing here counts points.
import { type IslandSlug, islandOrder } from "@/lib/game/islands";
import { isIslandBeaten, stageIdsOf } from "@/lib/game/stages";
import type { Completions } from "@/lib/progress/data";

export type PartState = "empty" | "begun" | "raised";

// About how long a first run of each present game takes, in minutes.
export const PLAY_MINUTES: Record<IslandSlug, number> = {
  web: 60,
  ai: 45,
  backend: 55,
  "game-dev": 50,
};

// The levels done of the engine's games, by game: level id to the time it was first done.
export type PlayLevels = Readonly<Partial<Record<string, Completions>>>;

// How a game's part of the island stands. `won` holds the stages and missions of the present games,
// `finished` the games of the engine that were played to their end.
function partState(
  island: IslandSlug,
  won: Completions,
  finished: Completions,
  levels: PlayLevels,
): PartState {
  if (Object.hasOwn(finished, island) || isIslandBeaten(won, island)) return "raised";
  const hasBegun =
    Object.keys(levels[island] ?? {}).length > 0 ||
    stageIdsOf(island).some((id) => Object.hasOwn(won, id));

  return hasBegun ? "begun" : "empty";
}

export type HallParts = Record<IslandSlug, PartState>;

export const emptyParts: HallParts = {
  web: "empty",
  ai: "empty",
  backend: "empty",
  "game-dev": "empty",
};

export function hallParts(won: Completions, finished: Completions, levels: PlayLevels): HallParts {
  return Object.fromEntries(
    islandOrder.map((island) => [island, partState(island, won, finished, levels)]),
  ) as HallParts;
}

// How much of each game is done, as missions won out of all it has.
export function hallCounts(won: Completions): Record<IslandSlug, { done: number; total: number }> {
  return Object.fromEntries(
    islandOrder.map((island) => {
      const ids = stageIdsOf(island);

      return [
        island,
        { done: ids.filter((id) => Object.hasOwn(won, id)).length, total: ids.length },
      ];
    }),
  ) as Record<IslandSlug, { done: number; total: number }>;
}

// Where each direction's quarter of the shared island is: x and z, from the middle.
export const QUARTERS: Record<IslandSlug, readonly [number, number]> = {
  web: [-1, -1],
  ai: [1, -1],
  backend: [-1, 1],
  "game-dev": [1, 1],
};
