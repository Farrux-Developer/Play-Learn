// What a learner has done. Only facts are stored, and what the site shows is derived from them.
// Facts are only ever added, so two copies, such as two devices, merge without conflicts.

import { isDayKey } from "@/lib/progress/days";

// Item id → the ISO time it first happened.
export type Completions = Readonly<Record<string, string>>;

export type ProgressData = {
  readonly completedTasks: Completions;
  readonly completedLessons: Completions;
  // Quizzes answered well enough to pass.
  readonly passedQuizzes: Completions;
  // Quizzes answered without a single mistake.
  readonly perfectQuizzes: Completions;
  // Levels of the Code Quest game won, as `quest-<track slug>-<level>`.
  readonly completedGameLevels: Completions;
  // Levels of the learning worlds won, as `world-<world>-<level slug>`.
  readonly completedWorldLevels: Completions;
  // Challenges whose last hint was opened while hints had a price, by challenge id. Hints are
  // free now and nothing records or shows these; they are kept so that saved progress and the
  // account's rows still read and merge as before.
  readonly openedHints: Completions;
  // Local calendar days ("YYYY-MM-DD") on which something new was done, oldest first. Nothing
  // shows them; they are kept and synced as before.
  readonly activeDays: readonly string[];
};

export const completionKeys = [
  "completedTasks",
  "completedLessons",
  "passedQuizzes",
  "perfectQuizzes",
  "completedGameLevels",
  "completedWorldLevels",
  "openedHints",
] as const;

export type CompletionKey = (typeof completionKeys)[number];

export function emptyProgress(): ProgressData {
  return {
    completedTasks: {},
    completedLessons: {},
    passedQuizzes: {},
    perfectQuizzes: {},
    completedGameLevels: {},
    completedWorldLevels: {},
    openedHints: {},
    activeDays: [],
  };
}

export function sortedDays(days: Iterable<string>): string[] {
  return [...new Set(days)].sort();
}

function mergeCompletions(first: Completions, second: Completions): Completions {
  const merged = new Map(Object.entries(first));
  for (const [id, time] of Object.entries(second)) {
    const known = merged.get(id);
    if (known === undefined || Date.parse(time) < Date.parse(known)) merged.set(id, time);
  }

  return Object.fromEntries(merged);
}

export function mergeProgress(first: ProgressData, second: ProgressData): ProgressData {
  return {
    completedTasks: mergeCompletions(first.completedTasks, second.completedTasks),
    completedLessons: mergeCompletions(first.completedLessons, second.completedLessons),
    passedQuizzes: mergeCompletions(first.passedQuizzes, second.passedQuizzes),
    perfectQuizzes: mergeCompletions(first.perfectQuizzes, second.perfectQuizzes),
    completedGameLevels: mergeCompletions(first.completedGameLevels, second.completedGameLevels),
    completedWorldLevels: mergeCompletions(first.completedWorldLevels, second.completedWorldLevels),
    openedHints: mergeCompletions(first.openedHints, second.openedHints),
    activeDays: sortedDays([...first.activeDays, ...second.activeDays]),
  };
}

// Whether two copies hold the same facts with the same times.
export function sameProgress(first: ProgressData, second: ProgressData): boolean {
  const sameCompletions = completionKeys.every((key) => {
    const ids = Object.keys(first[key]);

    return (
      ids.length === Object.keys(second[key]).length &&
      ids.every((id) => first[key][id] === second[key][id])
    );
  });

  return (
    sameCompletions &&
    first.activeDays.length === second.activeDays.length &&
    first.activeDays.every((day, index) => day === second.activeDays[index])
  );
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseCompletions(value: unknown): Completions {
  if (!isRecord(value)) return {};

  return Object.fromEntries(
    Object.entries(value).filter(
      (entry): entry is [string, string] =>
        typeof entry[1] === "string" && !Number.isNaN(Date.parse(entry[1])),
    ),
  );
}

// Reads progress from storage, which may hold anything: whatever is broken is left out.
export function parseProgress(value: unknown): ProgressData {
  if (!isRecord(value)) return emptyProgress();

  const days = Array.isArray(value.activeDays) ? (value.activeDays as unknown[]) : [];

  return {
    completedTasks: parseCompletions(value.completedTasks),
    completedLessons: parseCompletions(value.completedLessons),
    passedQuizzes: parseCompletions(value.passedQuizzes),
    perfectQuizzes: parseCompletions(value.perfectQuizzes),
    completedGameLevels: parseCompletions(value.completedGameLevels),
    completedWorldLevels: parseCompletions(value.completedWorldLevels),
    openedHints: parseCompletions(value.openedHints),
    activeDays: sortedDays(
      days.filter((day): day is string => typeof day === "string" && isDayKey(day)),
    ),
  };
}
