import { describe, expect, it } from "vitest";
import { emptyProgress, mergeProgress, parseProgress, sameProgress } from "@/lib/progress/data";
import {
  QUIZ_PASS_SCORE,
  lessonStatus,
  openLastHint,
  solveTask,
  submitQuiz,
  winGameLevel,
  winWorldLevel,
} from "@/lib/progress/rules";
import { totalXp } from "@/lib/progress/xp";

const lesson = { id: "lesson", taskIds: ["t1", "t2", "t3"] };
const monday = new Date(2026, 11, 7, 12, 0);
const tuesday = new Date(2026, 11, 8, 12, 0);

describe("solveTask", () => {
  it("records the task, its time and the day", () => {
    const data = solveTask(emptyProgress(), lesson, "t1", monday);

    expect(data.completedTasks).toEqual({ t1: monday.toISOString() });
    expect(data.activeDays).toEqual(["2026-12-07"]);
    expect(totalXp(data)).toBe(20);
  });

  it("rewards a task once, and keeps the first time", () => {
    const once = solveTask(emptyProgress(), lesson, "t1", monday);
    const twice = solveTask(once, lesson, "t1", tuesday);

    expect(twice).toBe(once);
  });

  it("ignores a task that is not in the lesson", () => {
    const data = emptyProgress();

    expect(solveTask(data, lesson, "other", monday)).toBe(data);
  });

  it("does not complete the lesson while the quiz is not passed", () => {
    let data = emptyProgress();
    for (const taskId of lesson.taskIds) data = solveTask(data, lesson, taskId, monday);

    expect(data.completedLessons).toEqual({});
  });
});

describe("submitQuiz", () => {
  it("passes with four of five", () => {
    expect(QUIZ_PASS_SCORE).toBe(0.8);
    const data = submitQuiz(emptyProgress(), lesson, { correct: 4, total: 5 }, monday);

    expect(Object.keys(data.passedQuizzes)).toEqual(["lesson"]);
    expect(data.perfectQuizzes).toEqual({});
    expect(data.activeDays).toEqual(["2026-12-07"]);
  });

  it("records nothing for a failed attempt, not even the day", () => {
    const data = emptyProgress();

    expect(submitQuiz(data, lesson, { correct: 3, total: 5 }, monday)).toBe(data);
  });

  it("pays the flawless bonus once, also after an earlier passing attempt", () => {
    const passed = submitQuiz(emptyProgress(), lesson, { correct: 4, total: 5 }, monday);
    const perfect = submitQuiz(passed, lesson, { correct: 5, total: 5 }, tuesday);
    const again = submitQuiz(perfect, lesson, { correct: 5, total: 5 }, tuesday);

    expect(totalXp(perfect)).toBe(30);
    expect(perfect.passedQuizzes.lesson).toBe(monday.toISOString());
    expect(perfect.activeDays).toEqual(["2026-12-07", "2026-12-08"]);
    expect(again).toBe(perfect);
  });
});

describe("lesson completion", () => {
  it("happens when the last requirement is met by a task", () => {
    let data = submitQuiz(emptyProgress(), lesson, { correct: 5, total: 5 }, monday);
    data = solveTask(data, lesson, "t1", monday);
    data = solveTask(data, lesson, "t2", monday);
    expect(data.completedLessons).toEqual({});

    data = solveTask(data, lesson, "t3", tuesday);

    expect(data.completedLessons).toEqual({ lesson: tuesday.toISOString() });
    expect(totalXp(data)).toBe(50 + 3 * 20 + 30);
  });

  it("happens when the last requirement is met by the quiz", () => {
    let data = emptyProgress();
    for (const taskId of lesson.taskIds) data = solveTask(data, lesson, taskId, monday);

    data = submitQuiz(data, lesson, { correct: 4, total: 5 }, tuesday);

    expect(data.completedLessons).toEqual({ lesson: tuesday.toISOString() });
    expect(totalXp(data)).toBe(50 + 3 * 20);
  });
});

describe("winGameLevel", () => {
  it("records the level, its time and the day", () => {
    const data = winGameLevel(emptyProgress(), "quest-web-1", monday);

    expect(data.completedGameLevels).toEqual({ "quest-web-1": monday.toISOString() });
    expect(data.activeDays).toEqual(["2026-12-07"]);
    expect(totalXp(data)).toBe(40);
  });

  it("rewards a level once, however often it is won", () => {
    const once = winGameLevel(emptyProgress(), "quest-web-1", monday);

    expect(winGameLevel(once, "quest-web-1", tuesday)).toBe(once);
  });

  it("merges with another device's levels by union", () => {
    const phone = winGameLevel(emptyProgress(), "quest-web-1", monday);
    const laptop = winGameLevel(emptyProgress(), "quest-web-2", tuesday);

    expect(Object.keys(mergeProgress(phone, laptop).completedGameLevels).sort()).toEqual([
      "quest-web-1",
      "quest-web-2",
    ]);
    expect(sameProgress(mergeProgress(phone, laptop), mergeProgress(laptop, phone))).toBe(true);
  });
});

describe("lessonStatus", () => {
  it("tells how far a lesson is", () => {
    let data = solveTask(emptyProgress(), lesson, "t2", monday);

    expect(lessonStatus(data, lesson)).toEqual({
      state: "started",
      solvedTasks: 1,
      totalTasks: 3,
      quizPassed: false,
      quizPerfect: false,
    });
    data = submitQuiz(data, lesson, { correct: 5, total: 5 }, monday);
    expect(lessonStatus(data, lesson)).toMatchObject({ quizPassed: true, quizPerfect: true });
  });

  it("is new before anything is done, and completed afterwards", () => {
    expect(lessonStatus(emptyProgress(), lesson).state).toBe("new");

    let data = submitQuiz(emptyProgress(), lesson, { correct: 4, total: 5 }, monday);
    for (const taskId of lesson.taskIds) data = solveTask(data, lesson, taskId, monday);

    expect(lessonStatus(data, lesson).state).toBe("completed");
  });
});

describe("mergeProgress", () => {
  const phone = {
    ...emptyProgress(),
    completedTasks: { t1: "2026-12-07T09:00:00.000Z", t2: "2026-12-08T09:00:00.000Z" },
    activeDays: ["2026-12-07", "2026-12-08"],
  };
  const laptop = {
    ...emptyProgress(),
    completedTasks: { t1: "2026-12-06T09:00:00.000Z" },
    completedLessons: { lesson: "2026-12-09T09:00:00.000Z" },
    activeDays: ["2026-12-06", "2026-12-08"],
  };

  it("is the union of both, keeping the earliest time of each fact", () => {
    const merged = mergeProgress(phone, laptop);

    expect(merged.completedTasks).toEqual({
      t1: "2026-12-06T09:00:00.000Z",
      t2: "2026-12-08T09:00:00.000Z",
    });
    expect(Object.keys(merged.completedLessons)).toEqual(["lesson"]);
    expect(merged.activeDays).toEqual(["2026-12-06", "2026-12-07", "2026-12-08"]);
  });

  it("gives the same result in either order", () => {
    expect(sameProgress(mergeProgress(phone, laptop), mergeProgress(laptop, phone))).toBe(true);
  });

  it("compares facts, not object identity or key order", () => {
    const a = { ...emptyProgress(), completedTasks: { x: "1", y: "2" } };
    const b = { ...emptyProgress(), completedTasks: { y: "2", x: "1" } };

    expect(sameProgress(a, b)).toBe(true);
    expect(sameProgress(a, emptyProgress())).toBe(false);
  });
});

describe("parseProgress", () => {
  it("returns empty progress for anything that is not progress", () => {
    for (const junk of [undefined, null, 7, "x", [], { completedTasks: [1, 2] }]) {
      expect(parseProgress(junk)).toEqual(emptyProgress());
    }
  });

  it("keeps the valid facts and drops the broken ones", () => {
    const parsed = parseProgress({
      completedTasks: { good: "2026-12-07T09:00:00.000Z", bad: 5, worse: "yesterday" },
      activeDays: ["2026-12-07", "2026-12-07", "nonsense", 3],
      extra: true,
    });

    expect(parsed).toEqual({
      ...emptyProgress(),
      completedTasks: { good: "2026-12-07T09:00:00.000Z" },
      activeDays: ["2026-12-07"],
    });
  });
});

describe("winWorldLevel", () => {
  it("records the level once, with its first time, and marks the day", () => {
    const once = winWorldLevel(emptyProgress(), "world-web-skeleton", monday);

    expect(once.completedWorldLevels).toEqual({ "world-web-skeleton": monday.toISOString() });
    expect(once.activeDays).toEqual(["2026-12-07"]);
    expect(winWorldLevel(once, "world-web-skeleton", tuesday)).toBe(once);
  });
});

describe("openLastHint", () => {
  it("records the hint without marking the day", () => {
    const next = openLastHint(
      emptyProgress(),
      "world-web-skeleton",
      "world-web-skeleton-1",
      monday,
    );

    expect(next.openedHints).toEqual({ "world-web-skeleton-1": monday.toISOString() });
    expect(next.activeDays).toEqual([]);
  });

  it("records nothing on a level already won, and nothing twice", () => {
    const won = winWorldLevel(emptyProgress(), "world-web-skeleton", monday);
    const opened = openLastHint(emptyProgress(), "world-web-styles", "world-web-styles-1", monday);

    expect(openLastHint(won, "world-web-skeleton", "world-web-skeleton-1", tuesday)).toBe(won);
    expect(openLastHint(opened, "world-web-styles", "world-web-styles-1", tuesday)).toBe(opened);
  });
});

describe("world facts", () => {
  it("merge by union, keeping the earliest time", () => {
    const phone = {
      ...emptyProgress(),
      completedWorldLevels: { "world-web-skeleton": tuesday.toISOString() },
      openedHints: { "world-web-styles-1": monday.toISOString() },
    };
    const laptop = {
      ...emptyProgress(),
      completedWorldLevels: { "world-web-skeleton": monday.toISOString() },
      openedHints: { "world-web-loops-2": tuesday.toISOString() },
    };
    const merged = mergeProgress(phone, laptop);

    expect(merged.completedWorldLevels).toEqual({ "world-web-skeleton": monday.toISOString() });
    expect(Object.keys(merged.openedHints).sort()).toEqual([
      "world-web-loops-2",
      "world-web-styles-1",
    ]);
  });

  it("read as none from progress saved before they existed", () => {
    const parsed = parseProgress({ completedTasks: { t1: monday.toISOString() } });

    expect(parsed.completedWorldLevels).toEqual({});
    expect(parsed.openedHints).toEqual({});
  });
});
