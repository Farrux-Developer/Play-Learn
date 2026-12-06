// The learner's rank: a name for a stretch of levels, on the way from zero to professional. The
// whole course gives about level 9, so the last rank is reached by finishing it.
export const ranks = [
  { rank: "novice", from: 0 },
  { rank: "apprentice", from: 1 },
  { rank: "intern", from: 2 },
  { rank: "junior", from: 3 },
  { rank: "middle", from: 5 },
  { rank: "senior", from: 7 },
  { rank: "pro", from: 9 },
] as const;

export type Rank = (typeof ranks)[number]["rank"];

export function rankForLevel(level: number): Rank {
  let found: Rank = "novice";
  for (const { rank, from } of ranks) if (level >= from) found = rank;

  return found;
}
