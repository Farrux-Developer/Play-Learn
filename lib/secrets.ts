// The site's easter eggs, as plain rules: the seeds hidden on its pages, the old cheat code, and
// the knocks on the logo.

// One seed per page that hides one.
export const seedIds = ["home", "hall", "catalog", "lost", "lab"] as const;

export type SeedId = (typeof seedIds)[number];

export const isSeed = (value: unknown): value is SeedId =>
  typeof value === "string" && (seedIds as readonly string[]).includes(value);

// The code that players have typed into games since 1986.
const KONAMI = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "KeyB",
  "KeyA",
] as const;

// How many keys of the code are in a row after `code` (a KeyboardEvent's `code`, so that the
// keyboard's language does not matter), and whether it is complete.
export function konamiAfter(typed: number, code: string): { typed: number; isDone: boolean } {
  if (code === KONAMI[typed]) {
    const next = typed + 1;

    return next === KONAMI.length ? { typed: 0, isDone: true } : { typed: next, isDone: false };
  }
  // A third "up" still leaves two of them in a row.
  if (code === "ArrowUp") return { typed: typed === 2 ? 2 : 1, isDone: false };

  return { typed: 0, isDone: false };
}

// Knocks on the logo: this many within this time open its secret.
export const KNOCKS = 5;
const KNOCK_MS = 2500;

export function knocksAfter(knocks: readonly number[], now: number): readonly number[] {
  return [...knocks.filter((at) => now - at < KNOCK_MS), now];
}
