// How facts are added to a learner's progress. Every function is pure, and returns the same
// object when nothing is new, so that callers can tell.

import { type CompletionKey, type ProgressData, sortedDays } from "@/lib/progress/data";
import { dayKey } from "@/lib/progress/streak";

// The share of right answers that passes a quiz: four of five.
export const QUIZ_PASS_SCORE = 0.8;

// What the rules need to know about a lesson.
export type LessonRef = {
  id: string;
  taskIds: readonly string[];
};

export type QuizScore = {
  correct: number;
  total: number;
};

export function isQuizPassed({ correct, total }: QuizScore): boolean {
  return total > 0 && correct / total >= QUIZ_PASS_SCORE;
}

function has(data: ProgressData, key: CompletionKey, id: string): boolean {
  return Object.hasOwn(data[key], id);
}

// Adds one fact and marks the day as active.
function record(data: ProgressData, key: CompletionKey, id: string, now: Date): ProgressData {
  if (has(data, key, id)) return data;

  return {
    ...data,
    [key]: { ...data[key], [id]: now.toISOString() },
    activeDays: sortedDays([...data.activeDays, dayKey(now)]),
  };
}

// A lesson completes by itself once every task is solved and the quiz is passed.
function completeIfReady(data: ProgressData, lesson: LessonRef, now: Date): ProgressData {
  const ready =
    has(data, "passedQuizzes", lesson.id) &&
    lesson.taskIds.every((taskId) => has(data, "completedTasks", taskId));

  return ready ? record(data, "completedLessons", lesson.id, now) : data;
}

export function solveTask(
  data: ProgressData,
  lesson: LessonRef,
  taskId: string,
  now: Date,
): ProgressData {
  if (!lesson.taskIds.includes(taskId)) return data;
  const next = record(data, "completedTasks", taskId, now);

  return next === data ? data : completeIfReady(next, lesson, now);
}

export function submitQuiz(
  data: ProgressData,
  lesson: LessonRef,
  score: QuizScore,
  now: Date,
): ProgressData {
  if (!isQuizPassed(score)) return data;
  let next = record(data, "passedQuizzes", lesson.id, now);
  if (score.correct === score.total) next = record(next, "perfectQuizzes", lesson.id, now);

  return next === data ? data : completeIfReady(next, lesson, now);
}

// A stage of a Code Islands game counts once, the first time it is won.
export function winGameLevel(data: ProgressData, levelId: string, now: Date): ProgressData {
  return record(data, "completedGameLevels", levelId, now);
}

// A level of a learning world counts once, the first time it is won.
export function winWorldLevel(data: ProgressData, levelId: string, now: Date): ProgressData {
  return record(data, "completedWorldLevels", levelId, now);
}

// The last hint of a challenge, of a world's level or a game's stage, was opened. On a level
// already won it costs nothing and leaves no trace, and it never marks the day: a hint is not
// progress.
export function openLastHint(
  data: ProgressData,
  levelId: string,
  challengeId: string,
  now: Date,
): ProgressData {
  if (
    has(data, "completedWorldLevels", levelId) ||
    has(data, "completedGameLevels", levelId) ||
    has(data, "openedHints", challengeId)
  ) {
    return data;
  }

  return { ...data, openedHints: { ...data.openedHints, [challengeId]: now.toISOString() } };
}

export type LessonStatus = {
  state: "new" | "started" | "completed";
  solvedTasks: number;
  totalTasks: number;
  quizPassed: boolean;
  quizPerfect: boolean;
};

export function lessonStatus(data: ProgressData, lesson: LessonRef): LessonStatus {
  const solvedTasks = lesson.taskIds.filter((id) => has(data, "completedTasks", id)).length;
  const quizPassed = has(data, "passedQuizzes", lesson.id);
  const completed = has(data, "completedLessons", lesson.id);

  return {
    state: completed ? "completed" : solvedTasks > 0 || quizPassed ? "started" : "new",
    solvedTasks,
    totalTasks: lesson.taskIds.length,
    quizPassed,
    quizPerfect: has(data, "perfectQuizzes", lesson.id),
  };
}
