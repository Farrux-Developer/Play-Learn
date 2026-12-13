// Coder City's progress as the lobby and the game read it: which missions are done. Pure.

import type { Completions } from "@/lib/progress/data";

// The first mission not done, counted from 1; none when all are.
export function firstUnfinishedMission(
  done: Completions,
  ids: readonly string[],
): number | undefined {
  const index = ids.findIndex((id) => !Object.hasOwn(done, id));

  return index === -1 ? undefined : index + 1;
}
