// The levels of the Code Quest game as progress facts. Three-free and content-free, so that
// anything may import it.

import type { Completions } from "@/lib/progress/data";

export const GAME_LEVELS = 3;

// Progress is saved under this id: never change its shape.
export function gameLevelId(trackSlug: string, level: number): string {
  return `quest-${trackSlug}-${level}`;
}

export type LevelState = "locked" | "open" | "won";

// A level opens once the one before it is won, in the same track. Won levels can be replayed.
export function levelState(won: Completions, trackSlug: string, level: number): LevelState {
  if (Object.hasOwn(won, gameLevelId(trackSlug, level))) return "won";
  if (level <= 1 || Object.hasOwn(won, gameLevelId(trackSlug, level - 1))) return "open";

  return "locked";
}
