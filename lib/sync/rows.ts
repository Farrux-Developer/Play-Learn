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
] as const;

type CompletionKind = (typeof completionKinds)[number];

const kindByKey: Record<CompletionKey, CompletionKind> = {
  completedTasks: "task",
  completedLessons: "lesson",
  passedQuizzes: "quiz_passed",
  perfectQuizzes: "quiz_perfect",
  completedGameLevels: "game_level",
  completedWorldLevels: "world_level",
};

type CompletionRow = {
  kind: CompletionKind;
  item_id: string;
  completed_at: string;
};

export type ProgressRows = {
  completions: CompletionRow[];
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
  };
}

type StoredRows = {
  completions: readonly { kind: string; item_id: string; completed_at: string }[];
};

// Rows of a kind the app no longer has are left out.
export function fromRows({ completions }: StoredRows): ProgressData {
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
  });
}

// The facts of `local` that `remote` does not have.
export function missingRows(remote: ProgressData, local: ProgressData): ProgressRows {
  const rows = toRows(local);

  return {
    completions: completionKeys.flatMap((key) =>
      rows.completions.filter(
        (row) => row.kind === kindByKey[key] && !Object.hasOwn(remote[key], row.item_id),
      ),
    ),
  };
}
