// The stages of the Code Islands game as progress facts. Three-free and content-free, so that
// anything may import it.

import type { Completions } from "@/lib/progress/data";

// The stages of an island. Their facts keep the name they had in Code Quest: a stage is a level.
export const GAME_LEVELS = 3;

// Progress is saved under this id: never change its shape.
export function gameLevelId(trackSlug: string, level: number): string {
  return `quest-${trackSlug}-${level}`;
}

export type LevelState = "locked" | "open" | "won";

// A stage opens once the one before it is won, on the same island. Won stages can be replayed.
export function levelState(won: Completions, trackSlug: string, level: number): LevelState {
  if (Object.hasOwn(won, gameLevelId(trackSlug, level))) return "won";
  if (level <= 1 || Object.hasOwn(won, gameLevelId(trackSlug, level - 1))) return "open";

  return "locked";
}
