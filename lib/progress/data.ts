// What a learner has done. Only facts are stored, and what the site shows is derived from them.
// Facts are only ever added, so two copies, such as two devices, merge without conflicts.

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
};

export const completionKeys = [
  "completedTasks",
  "completedLessons",
  "passedQuizzes",
  "perfectQuizzes",
  "completedGameLevels",
  "completedWorldLevels",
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
  };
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
  };
}

// Whether two copies hold the same facts with the same times.
export function sameProgress(first: ProgressData, second: ProgressData): boolean {
  return completionKeys.every((key) => {
    const ids = Object.keys(first[key]);

    return (
      ids.length === Object.keys(second[key]).length &&
      ids.every((id) => first[key][id] === second[key][id])
    );
  });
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

  return {
    completedTasks: parseCompletions(value.completedTasks),
    completedLessons: parseCompletions(value.completedLessons),
    passedQuizzes: parseCompletions(value.passedQuizzes),
    perfectQuizzes: parseCompletions(value.perfectQuizzes),
    completedGameLevels: parseCompletions(value.completedGameLevels),
    completedWorldLevels: parseCompletions(value.completedWorldLevels),
  };
}
