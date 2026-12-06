// How progress facts look in the database, and back.

import {
  type CompletionKey,
  type ProgressData,
  completionKeys,
  parseProgress,
} from "@/lib/progress/data";

// The `kind` column of progress_completions. The migration checks for the same values.
export const completionKinds = [
  "task",
  "lesson",
  "quiz_passed",
  "quiz_perfect",
  "game_level",
  "world_level",
  "hint_opened",
] as const;

type CompletionKind = (typeof completionKinds)[number];

const kindByKey: Record<CompletionKey, CompletionKind> = {
  completedTasks: "task",
  completedLessons: "lesson",
  passedQuizzes: "quiz_passed",
  perfectQuizzes: "quiz_perfect",
  completedGameLevels: "game_level",
  completedWorldLevels: "world_level",
  openedHints: "hint_opened",
};

type CompletionRow = {
  kind: CompletionKind;
  item_id: string;
  completed_at: string;
};

export type ProgressRows = {
  completions: CompletionRow[];
  days: string[];
};

export function toRows(data: ProgressData): ProgressRows {
  return {
    completions: completionKeys.flatMap((key) =>
      Object.entries(data[key]).map(([item_id, completed_at]) => ({
        kind: kindByKey[key],
        item_id,
        completed_at,
      })),
    ),
    days: [...data.activeDays],
  };
}

type StoredRows = {
  completions: readonly { kind: string; item_id: string; completed_at: string }[];
  days: readonly string[];
};

export function fromRows({ completions, days }: StoredRows): ProgressData {
  const factsOfKind = (kind: CompletionKind) =>
    Object.fromEntries(
      completions
        .filter((row) => row.kind === kind)
        // The database writes times in its own format: store them the way the app does.
        .map((row) => [row.item_id, new Date(row.completed_at).toISOString()]),
    );

  return parseProgress({
    completedTasks: factsOfKind("task"),
    completedLessons: factsOfKind("lesson"),
    passedQuizzes: factsOfKind("quiz_passed"),
    perfectQuizzes: factsOfKind("quiz_perfect"),
    completedGameLevels: factsOfKind("game_level"),
    completedWorldLevels: factsOfKind("world_level"),
    openedHints: factsOfKind("hint_opened"),
    activeDays: days,
  });
}

// The facts of `local` that `remote` does not have.
export function missingRows(remote: ProgressData, local: ProgressData): ProgressRows {
  const rows = toRows(local);
  const knownDays = new Set(remote.activeDays);

  return {
    completions: completionKeys.flatMap((key) =>
      rows.completions.filter(
        (row) => row.kind === kindByKey[key] && !Object.hasOwn(remote[key], row.item_id),
      ),
    ),
    days: rows.days.filter((day) => !knownDays.has(day)),
  };
}
