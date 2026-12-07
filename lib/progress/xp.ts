// The XP and level rules. The database view in supabase/migrations repeats these numbers,
// and a test fails when the two drift apart.

import type { Completions, ProgressData } from "@/lib/progress/data";

export const LESSON_XP = 50;
export const TASK_XP = 20;
export const PERFECT_QUIZ_BONUS = 30;
// For each stage of a Code Islands game (the boss is stage 4), the first time it is won, less
// the penalty for each of its challenges whose last hint was paid for, but never below 0.
export const GAME_LEVEL_XP = 40;
// For each level of a learning world, the first time it is won, less the penalty for each of its
// challenges whose last hint was opened, but never below 0.
export const WORLD_LEVEL_XP = 60;
export const HINT_PENALTY = 20;

// A challenge's id is its level's id, a hyphen and its number, so the level's hints are the ids
// made of exactly those: `world-web-loops-1` is a hint of `world-web-loops`, while
// `world-web-loops-advanced-1` is not. No time is compared: the database keeps the time a fact
// first reached it, not the earliest, and the two would disagree.
function levelXp(base: number, levelId: string, openedHints: Completions): number {
  const prefix = `${levelId}-`;
  const hints = Object.keys(openedHints).filter(
    (id) => id.startsWith(prefix) && /^[0-9]+$/.test(id.slice(prefix.length)),
  ).length;

  return Math.max(0, base - HINT_PENALTY * hints);
}

export function worldLevelXp(levelId: string, openedHints: Completions): number {
  return levelXp(WORLD_LEVEL_XP, levelId, openedHints);
}

// The same rule for a stage of a game: `quest-web-2-1` is charged to `quest-web-2` alone
// (lib/games/hints.ts).
export function gameLevelXp(levelId: string, openedHints: Completions): number {
  return levelXp(GAME_LEVEL_XP, levelId, openedHints);
}

export function totalXp(data: ProgressData): number {
  return (
    Object.keys(data.completedLessons).length * LESSON_XP +
    Object.keys(data.completedTasks).length * TASK_XP +
    Object.keys(data.perfectQuizzes).length * PERFECT_QUIZ_BONUS +
    Object.keys(data.completedGameLevels).reduce(
      (sum, levelId) => sum + gameLevelXp(levelId, data.openedHints),
      0,
    ) +
    Object.keys(data.completedWorldLevels).reduce(
      (sum, levelId) => sum + worldLevelXp(levelId, data.openedHints),
      0,
    )
  );
}

export function levelForXp(xp: number): number {
  return Math.floor(Math.sqrt(xp / 100));
}

// The XP at which a level starts.
export function xpForLevel(level: number): number {
  return 100 * level ** 2;
}

export type LevelProgress = {
  level: number;
  // XP earned since this level started, and how much the level spans.
  intoLevel: number;
  levelSize: number;
  toNext: number;
  // From 0 to just below 1.
  ratio: number;
};

export function levelProgress(xp: number): LevelProgress {
  const level = levelForXp(xp);
  const intoLevel = xp - xpForLevel(level);
  const levelSize = xpForLevel(level + 1) - xpForLevel(level);

  return {
    level,
    intoLevel,
    levelSize,
    toNext: levelSize - intoLevel,
    ratio: intoLevel / levelSize,
  };
}

// How big the XP crystal is, from 0 to 1. The square root makes the first lessons visible.
export function growthRatio(xp: number, courseXp: number): number {
  return courseXp > 0 ? Math.min(Math.sqrt(xp / courseXp), 1) : 0;
}
