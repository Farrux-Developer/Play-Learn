// The leaderboards' rules, one board per game: what an entry is, who stands higher, and what a
// nickname may be. Pure, so the browser, the server and the tests share them. No points: more
// missions done stands higher, and among equals the one who played less time.

import type { IslandSlug } from "@/lib/game/islands";

export type Entry = { name: string; done: number; seconds: number };

// What the browser sends: its own random id, so that a later, better result replaces this one.
export type Claim = Entry & { player: string };

export type Board =
  // The shared board is not connected on this deployment.
  { isShared: false } | { isShared: true; entries: Entry[] };

export const BOARD_SIZE = 10;
export const NAME_LENGTH = { least: 2, most: 16 } as const;
// A mission takes longer than this, whoever plays; a faster claim was not played.
const LEAST_SECONDS = 5;
const MOST_SECONDS = 999_999;

export const leadersPath = (game: IslandSlug) => `/api/leaders/${game}`;

// Roots of words that no name may hold, whatever stands between their letters.
const ROUGH = [
  "fuck",
  "shit",
  "bitch",
  "cunt",
  "nigg",
  "хуй",
  "хуе",
  "хуё",
  "пизд",
  "ебат",
  "ебан",
  "ёбан",
  "бляд",
  "сука",
  "jalab",
  "qotoq",
  "сикт",
] as const;

// A nickname as it is shown, or nothing when it cannot be one: 2 to 16 letters, digits, spaces and
// a few signs.
export function cleanName(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const name = raw.normalize("NFKC").replace(/\s+/g, " ").trim();
  const { length } = Array.from(name);
  if (length < NAME_LENGTH.least || length > NAME_LENGTH.most) return undefined;
  if (!/^[\p{L}\p{N} _.ʻʼ’'-]+$/u.test(name) || !/\p{L}/u.test(name)) return undefined;
  const plain = name.toLowerCase().replace(/[^\p{L}]/gu, "");

  return ROUGH.some((root) => plain.includes(root)) ? undefined : name;
}

const isWhole = (value: unknown): value is number => Number.isInteger(value);

// What a browser sent, checked; nothing when it cannot be true. `total` is the game's missions.
export function readClaim(body: unknown, total: number): Claim | undefined {
  if (typeof body !== "object" || body === null) return undefined;
  const { player, name, done, seconds } = body as Partial<Record<keyof Claim, unknown>>;
  const clean = cleanName(name);
  if (!clean || !isPlayer(player) || !isWhole(done) || !isWhole(seconds)) return undefined;
  if (done < 1 || done > total || seconds < done * LEAST_SECONDS) return undefined;

  return { player, name: clean, done, seconds: Math.min(MOST_SECONDS, seconds) };
}

export function isPlayer(value: unknown): value is string {
  return typeof value === "string" && /^[0-9a-f-]{36}$/.test(value);
}

// One number that sorts as the board does, and back.
const STEP = MOST_SECONDS + 1;

export const rankOf = ({ done, seconds }: Pick<Entry, "done" | "seconds">): number =>
  done * STEP + (MOST_SECONDS - Math.min(MOST_SECONDS, seconds));

export const resultOf = (rank: number): Pick<Entry, "done" | "seconds"> => ({
  done: Math.floor(rank / STEP),
  seconds: MOST_SECONDS - (rank % STEP),
});
