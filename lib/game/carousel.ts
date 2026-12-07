// The island carousel of the lobby, without React or Three.js: where each island stands for the
// carousel's position, how the position moves (a spring, with inertia from a drag), and what the
// info panel says about an island. The pictures, the 3D scene and the tests all read this.

import { type IslandSlug, islandOrder } from "@/lib/game/biomes";
import { GAME_LEVELS, gameLevelId } from "@/lib/game/ids";
import { isIslandBeaten } from "@/lib/game/rewards";
import type { Completions } from "@/lib/progress/data";
import { GAME_LEVEL_XP } from "@/lib/progress/xp";

// Every island is open, so that anyone can see them all. True locks them in order: an island
// opens once the boss of the island before it is beaten.
// Typed as a boolean, not the literal, so that code reading it stays live while it is off.
export const LOCK_ISLANDS = false as boolean;

// How an island off the centre looks, one place away: how far off the centre it stands (in
// widths of the carousel), its size, its turn towards the centre and its brightness.
const SIDE_SHIFT = 0.62;
const SIDE_SCALE = 0.6;
const SIDE_TURN = (25 * Math.PI) / 180;
const SIDE_DIM = 0.45;
// Further off than this, an island is not drawn.
const HIDE_BEYOND = 1.6;

export type SlideLook = {
  // Off the centre, in widths of the carousel: negative to the left.
  x: number;
  scale: number;
  // Radians about the vertical axis; positive turns the front to the right.
  turn: number;
  // 1 at the centre, darker off it.
  brightness: number;
  isVisible: boolean;
};

// The signed distance from the carousel's position to an island, the short way round: the
// carousel wraps, so each island has a neighbour on both sides.
export function offsetOf(index: number, position: number, count: number): number {
  const raw = (((index - position) % count) + count) % count;

  return raw > count / 2 ? raw - count : raw;
}

export function slideLook(offset: number): SlideLook {
  const distance = Math.abs(offset);
  const near = Math.min(distance, 1);

  return {
    x: offset * SIDE_SHIFT,
    scale: 1 - (1 - SIDE_SCALE) * Math.min(distance, 1.5),
    turn: -Math.sign(offset) * SIDE_TURN * near,
    brightness: 1 - (1 - SIDE_DIM) * near,
    isVisible: distance < HIDE_BEYOND,
  };
}

// The island at the centre for a position.
export function indexAt(position: number, count: number): number {
  return ((Math.round(position) % count) + count) % count;
}

export type Motion = { position: number; velocity: number; target: number };

const STIFFNESS = 170;
const DAMPING = 26;
const SUBSTEP = 1 / 120;
// Closer than this, and slower, the carousel has arrived.
const REST = 0.0005;

export function isSettled(motion: Motion): boolean {
  return Math.abs(motion.position - motion.target) < REST && Math.abs(motion.velocity) < REST;
}

// The spring that carries the position to its target, over `seconds`, in small fixed steps so
// that a slow frame moves it the same way as several quick ones.
export function stepSpring(motion: Motion, seconds: number): Motion {
  let { position, velocity } = motion;
  let left = Math.min(seconds, 0.1);
  while (left > 0) {
    const step = Math.min(left, SUBSTEP);
    velocity += (STIFFNESS * (motion.target - position) - DAMPING * velocity) * step;
    position += velocity * step;
    left -= step;
  }
  const next = { position, velocity, target: motion.target };

  return isSettled(next) ? { position: motion.target, velocity: 0, target: motion.target } : next;
}

// Where a released drag comes to rest: the position it would reach in a quarter of a second at
// the speed it was let go, rounded to an island, and at most one island past the nearest one.
export function snapTarget(position: number, velocity: number): number {
  const nearest = Math.round(position);
  const thrown = Math.round(position + velocity * 0.25);

  return Math.min(Math.max(thrown, nearest - 1), nearest + 1);
}

// How many of an island's stages are won.
export function stagesWon(won: Completions, island: string): number {
  return Array.from({ length: GAME_LEVELS }, (_, index) => gameLevelId(island, index + 1)).filter(
    (id) => Object.hasOwn(won, id),
  ).length;
}

// The island before this one, whose boss opens it, when islands are locked and it is not beaten.
export function lockedBy(
  won: Completions,
  island: IslandSlug,
  isLocking = LOCK_ISLANDS,
): IslandSlug | undefined {
  const index = islandOrder.indexOf(island);
  if (!isLocking || index < 1) return undefined;
  const before = islandOrder[index - 1];

  return isIslandBeaten(won, before) ? undefined : before;
}

export type IslandSummary = {
  stagesWon: number;
  xp: number;
  isBeaten: boolean;
  lockedBy: IslandSlug | undefined;
};

export function summaryOf(
  won: Completions,
  island: IslandSlug,
  isLocking = LOCK_ISLANDS,
): IslandSummary {
  const count = stagesWon(won, island);

  return {
    stagesWon: count,
    xp: count * GAME_LEVEL_XP,
    isBeaten: isIslandBeaten(won, island),
    lockedBy: lockedBy(won, island, isLocking),
  };
}

// The island to suggest next: the one of the stage won last, while its boss stands; else the
// first island, in the order of the tracks, whose boss stands. None once every boss is beaten.
export function recommendedIsland(
  won: Completions,
  isLocking = LOCK_ISLANDS,
): IslandSlug | undefined {
  const isOpen = (island: IslandSlug) =>
    !isIslandBeaten(won, island) && lockedBy(won, island, isLocking) === undefined;
  let latest: { island: IslandSlug; time: number } | undefined;
  for (const island of islandOrder) {
    for (let stage = 1; stage <= GAME_LEVELS; stage += 1) {
      const id = gameLevelId(island, stage);
      const time = Object.hasOwn(won, id) ? Date.parse(won[id]) : Number.NaN;
      if (!Number.isNaN(time) && (latest === undefined || time > latest.time)) {
        latest = { island, time };
      }
    }
  }
  if (latest && isOpen(latest.island)) return latest.island;

  return islandOrder.find(isOpen);
}

// The stage that "Play" starts: the first one not won. None when all are: the learner picks.
export function firstUnfinishedStage(won: Completions, island: string): number | undefined {
  for (let stage = 1; stage <= GAME_LEVELS; stage += 1) {
    if (!Object.hasOwn(won, gameLevelId(island, stage))) return stage;
  }

  return undefined;
}

export type Difficulty = "easy" | "medium" | "hard";

// How hard an island's challenges are, and about how long its three stages take, in minutes.
export const islandFacts: Readonly<
  Record<IslandSlug, { difficulty: Difficulty; minutes: number }>
> = {
  web: { difficulty: "easy", minutes: 15 },
  ai: { difficulty: "medium", minutes: 20 },
  backend: { difficulty: "medium", minutes: 20 },
  "game-dev": { difficulty: "hard", minutes: 25 },
};
