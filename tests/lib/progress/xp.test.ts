import { describe, expect, it } from "vitest";
import { emptyProgress } from "@/lib/progress/data";
import {
  GAME_LEVEL_XP,
  HINT_PENALTY,
  LESSON_XP,
  PERFECT_QUIZ_BONUS,
  TASK_XP,
  WORLD_LEVEL_XP,
  growthRatio,
  levelForXp,
  levelProgress,
  totalXp,
  worldLevelXp,
  xpForLevel,
} from "@/lib/progress/xp";

const time = "2026-12-01T10:00:00.000Z";

describe("XP rules", () => {
  it("gives 50 XP for a lesson, 20 for a task, and a 30 XP bonus for a flawless quiz", () => {
    expect([LESSON_XP, TASK_XP, PERFECT_QUIZ_BONUS]).toEqual([50, 20, 30]);
  });

  it("is zero before anything is done", () => {
    expect(totalXp(emptyProgress())).toBe(0);
  });

  it("adds up lessons, tasks and flawless quizzes", () => {
    const data = {
      ...emptyProgress(),
      completedLessons: { a: time },
      completedTasks: { "a-1": time, "a-2": time, "a-3": time },
      perfectQuizzes: { a: time },
    };

    expect(totalXp(data)).toBe(50 + 3 * 20 + 30);
  });

  it("gives 40 XP for each level of the game", () => {
    const data = {
      ...emptyProgress(),
      completedGameLevels: { "quest-web-1": time, "quest-web-2": time },
    };

    expect(GAME_LEVEL_XP).toBe(40);
    expect(totalXp(data)).toBe(80);
  });

  it("gives nothing for merely passing a quiz", () => {
    expect(totalXp({ ...emptyProgress(), passedQuizzes: { a: time } })).toBe(0);
  });
});

describe("levels", () => {
  it.each([
    [0, 0],
    [99, 0],
    [100, 1],
    [399, 1],
    [400, 2],
    [899, 2],
    [900, 3],
    [10_000, 10],
  ])("%i XP is level %i: floor(sqrt(xp / 100))", (xp, level) => {
    expect(levelForXp(xp)).toBe(level);
  });

  it("says how much XP each level starts at", () => {
    expect([0, 1, 2, 3].map(xpForLevel)).toEqual([0, 100, 400, 900]);
  });

  it("measures the way to the next level", () => {
    expect(levelProgress(250)).toEqual({
      level: 1,
      intoLevel: 150,
      levelSize: 300,
      toNext: 150,
      ratio: 0.5,
    });
  });

  it("starts each level at ratio zero", () => {
    expect(levelProgress(400)).toMatchObject({ level: 2, intoLevel: 0, ratio: 0 });
  });
});

describe("growthRatio", () => {
  it("grows fast at the start and never passes one", () => {
    expect(growthRatio(0, 10_000)).toBe(0);
    expect(growthRatio(100, 10_000)).toBeCloseTo(0.1);
    expect(growthRatio(10_000, 10_000)).toBe(1);
    expect(growthRatio(20_000, 10_000)).toBe(1);
  });

  it("is zero when there is nothing to earn", () => {
    expect(growthRatio(50, 0)).toBe(0);
  });
});

describe("world levels", () => {
  const won = { "world-web-skeleton": time };
  const hints = (count: number) =>
    Object.fromEntries(
      Array.from({ length: count }, (_, index) => [
        `world-web-skeleton-${String(index + 1)}`,
        time,
      ]),
    );

  it("give 60 XP without hints, and cost 20 for each last hint", () => {
    expect([WORLD_LEVEL_XP, HINT_PENALTY]).toEqual([60, 20]);
    expect(totalXp({ ...emptyProgress(), completedWorldLevels: won })).toBe(60);
  });

  it("lose 20 XP for each last hint of the level, never below 0", () => {
    expect(worldLevelXp("world-web-skeleton", hints(1))).toBe(40);
    expect(worldLevelXp("world-web-skeleton", hints(3))).toBe(0);
    expect(worldLevelXp("world-web-skeleton", hints(4))).toBe(0);
  });

  it("count the level's hints only, and nothing for hints of levels not won", () => {
    const data = {
      ...emptyProgress(),
      completedWorldLevels: won,
      openedHints: {
        "world-web-styles-1": time,
        "world-web-skeletons-1": time,
        // A later level whose slug begins as this one's does.
        "world-web-skeleton-advanced-1": time,
      },
    };

    expect(totalXp(data)).toBe(60);
    expect(totalXp({ ...emptyProgress(), openedHints: hints(2) })).toBe(0);
  });

  it("can fall after a merge brings a hint, and the level falls with it", () => {
    const before = {
      ...emptyProgress(),
      completedWorldLevels: won,
      completedTasks: { a: time, b: time },
    };
    const after = { ...before, openedHints: hints(1) };

    expect(levelProgress(totalXp(before)).level).toBe(1);
    expect(levelProgress(totalXp(after)).level).toBe(0);
  });
});
