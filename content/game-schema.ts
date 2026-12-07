// The words of an island's game, once per language: content/<language>/games/<island>.ts. What a
// stage checks, and its starting code, is the same in every language and lives with the game
// (content/games/<island>.ts). tests/content/games.test.ts checks the rules types cannot express.

import type { IslandSlug } from "@/lib/game/islands";

export type GameStageWords = {
  title: string;
  // One sentence: what to do.
  goal: string;
  // The mentor's theory before the stage: two to four beats of at most 280 characters.
  beats: readonly string[];
  // The criterion of success, in words.
  success: string;
  // Questions that lead to the answer without giving it away. The third costs XP.
  hints: readonly [string, string, string];
};

export type GameWords = {
  island: IslandSlug;
  // Stages 1 to 3, then the boss, stage 4.
  stages: readonly [GameStageWords, GameStageWords, GameStageWords, GameStageWords];
};
