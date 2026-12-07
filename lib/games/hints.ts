// The Socratic hints of the games' stages, and what they cost.
//
// THE RULE. Every stage has three hints, questions that lead toward the answer. The first two are
// free. The third costs HINT_PENALTY (20) XP, and it is taken from THAT stage's reward only: a
// stage is worth GAME_LEVEL_XP (40) the first time it is won, less 20 for each of its paid hints,
// and never less than 0. A paid hint takes nothing from XP already earned anywhere else: not from
// another stage, another island, a world or a lesson. A hint paid for on a stage that is never won
// costs nothing at all, because there is no reward to take it from.
//
// It is free, and leaves no trace, on a stage already won and when it was paid for before. A paid
// hint is a fact, `<stage id>-<challenge>`, kind `hint_opened` (lib/progress/rules.ts,
// `openLastHint`); `gameLevelXp` (lib/progress/xp.ts) and the database's `progress_stats` view
// charge it to the stage whose id it extends, and to no other.

import { gameLevelId } from "@/lib/game/ids";
import type { Completions } from "@/lib/progress/data";
import { HINT_PENALTY, gameLevelXp } from "@/lib/progress/xp";

export const HINT_COUNT = 3;
// A stage of a game is one challenge, so its paid hint is challenge 1 of the stage.
const CHALLENGE = 1;

export function stageHintId(island: string, stage: number): string {
  return `${gameLevelId(island, stage)}-${String(CHALLENGE)}`;
}

type Progress = { completedGameLevels: Completions; openedHints: Completions };

// What opening hint `level` (1 to 3) of a stage costs now: 0, or HINT_PENALTY for a third hint
// that is not yet paid for, on a stage not yet won.
export function hintPrice(progress: Progress, island: string, stage: number, level: number) {
  if (level < HINT_COUNT) return 0;
  const isWon = Object.hasOwn(progress.completedGameLevels, gameLevelId(island, stage));
  const isPaid = Object.hasOwn(progress.openedHints, stageHintId(island, stage));

  return isWon || isPaid ? 0 : HINT_PENALTY;
}

// What winning the stage gives, with the hints paid for so far: shown before the win, and what
// the win adds when it is the first.
export function stageReward(progress: Progress, island: string, stage: number): number {
  return gameLevelXp(gameLevelId(island, stage), progress.openedHints);
}
