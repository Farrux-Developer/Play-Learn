// The Lag's cost model (docs/superpowers/specs/2026-12-11-world-workshop-design.md, section 3,
// "The boss"): the waves of the attack, the learner's pool run against a factory that counts what
// it makes, the draw calls of the scene, and the frame times that make the game stutter. The
// stutter on screen comes from this model, never from real slowness: a frame costs a base, a share
// per draw call, and a garbage-collection pause each time enough objects have been allocated. A
// frame longer than a tick makes the game read the keys once for all the ticks it runs, which is
// what a stutter does to a player.
//
// Pure and deterministic: the attack is seeded, and time is counted, never measured.

import {
  ATTACK_SECONDS,
  type InputScript,
  type Keys,
  type SceneryGroup,
  TICK_RATE,
  sceneryGroups,
} from "@/content/workshop-schema";
import { mulberry32 } from "@/lib/games/workshop/random";

// What the Lag fires. The learner's pool hands these out and takes them back.
export type Projectile = { x: number; y: number; vx: number; vy: number; life: number };
export type Pool = { acquire: () => Projectile; release: (projectile: Projectile) => void };
export type CreatePool = (make: () => Projectile) => Pool;

// The waves: one every ATTACK_SECONDS, up to WAVES; the last is the peak.
export const WAVES = 5;
export function waveOf(wave: number) {
  const level = Math.max(1, Math.min(WAVES, wave));

  return { projectiles: 100 * level, particles: 120 * level, coins: 10 * level };
}
export const waveAt = (seconds: number) =>
  Math.min(WAVES, 1 + Math.floor(Math.max(0, seconds) / ATTACK_SECONDS));

// The scene's cost, in milliseconds: a base, a share per draw call, and a pause every GC_EVERY
// allocations. A frame never takes less than the screen's refresh.
export const FRAME_BASE_MS = 4;
export const DRAW_MS = 0.04;
export const GC_EVERY = 256;
export const GC_PAUSE_MS = 80;
const REFRESH_MS = 1000 / 60;
const STEP_MS = 1000 / TICK_RATE;
// A frame runs at most this many ticks: the game's own clamp (MAX_FRAME of a quarter second).
const MAX_TICKS = 15;
// What every frame draws besides the groups: the hero, the portal, the deck and the sky.
export const FIXED_DRAWS = 4;
// How long a projectile flies, in ticks.
const LIFE = [45, 75] as const;

export type Scenery = Readonly<Record<SceneryGroup, number>>;

// How many draw calls a scene takes: one per object of a group, or one in all when the group is
// instanced, plus the fixed few.
export function drawCalls(scenery: Scenery, instanced: readonly SceneryGroup[]): number {
  return sceneryGroups.reduce((sum, group) => {
    const count = scenery[group];
    if (count <= 0) return sum;

    return sum + (instanced.includes(group) ? 1 : count);
  }, FIXED_DRAWS);
}

// A frame the game rendered: the tick it began at, how many ticks it ran, and its cost.
export type RenderedFrame = { tick: number; ticks: number; ms: number };

export type AttackRun = {
  // Objects allocated at each tick: by the factory, or handed out without it.
  allocations: number[];
  // All of them after the warm-up.
  afterWarmup: number;
  // How many times `acquire` handed out an object that was still in flight.
  shared: number;
  // How many times it handed out something that is not an object (a harness-made one stood in).
  invalid: number;
  // The objects the factory made in all.
  made: number;
  // The draw calls of every frame, and the frames after the warm-up.
  drawCalls: number;
  frames: RenderedFrame[];
};

export type AttackOptions = {
  seed: number;
  // How many projectiles are in flight at once, and for how many ticks, the first `warmup` of
  // which come before the frames counted.
  projectiles: number;
  ticks: number;
  warmup: number;
  // The scene drawn (the projectiles' own count is set from `projectiles`), and what is instanced.
  scenery: Scenery;
  instanced: readonly SceneryGroup[];
};

const isProjectile = (value: unknown): value is Projectile =>
  typeof value === "object" && value !== null;

// Runs the attack against the learner's pool. An error in the learner's code goes to the caller.
export function attack(createPool: CreatePool, options: AttackOptions): AttackRun {
  const next = mulberry32(options.seed);
  const made = new WeakSet<object>();
  let madeCount = 0;
  let allocated = 0;
  const make = (): Projectile => {
    const projectile = { x: 0, y: 0, vx: 0, vy: 0, life: 0 };
    made.add(projectile);
    madeCount += 1;
    allocated += 1;
    return projectile;
  };
  const pool = createPool(make);
  const flying: Projectile[] = [];
  const inFlight = new Set<object>();
  let shared = 0;
  let invalid = 0;
  const allocations: number[] = [];
  const draws = drawCalls(
    { ...options.scenery, projectiles: options.projectiles },
    options.instanced,
  );
  const frames: RenderedFrame[] = [];
  // The frame being run: its first tick, its ticks so far, and the allocations made in it.
  let frameStart = options.warmup;
  let frameTicks = 0;
  let pending = 1;
  let sinceGc = 0;
  let clock = 0;

  for (let tick = 0; tick < options.ticks; tick++) {
    allocated = 0;
    // Spent projectiles go back to the pool; then the Lag fires until the count is full again.
    for (let index = flying.length - 1; index >= 0; index--) {
      const projectile = flying.at(index);
      if (projectile === undefined || projectile.life > 0) continue;
      flying.splice(index, 1);
      if (!flying.includes(projectile)) inFlight.delete(projectile);
      pool.release(projectile);
    }
    while (flying.length < options.projectiles) {
      let projectile: unknown = pool.acquire();
      if (!isProjectile(projectile)) {
        invalid += 1;
        projectile = make();
      }
      const handed = projectile as Projectile;
      if (!made.has(handed)) {
        made.add(handed);
        allocated += 1;
      }
      if (inFlight.has(handed)) shared += 1;
      inFlight.add(handed);
      handed.x = next() * 32;
      handed.y = 12;
      handed.vx = (next() - 0.5) * 6;
      handed.vy = -2 - next() * 4;
      handed.life = Math.round(LIFE[0] + (LIFE[1] - LIFE[0]) * next());
      flying.push(handed);
    }
    for (const projectile of flying) {
      projectile.x += projectile.vx / TICK_RATE;
      projectile.y += projectile.vy / TICK_RATE;
      projectile.life -= 1;
    }
    allocations.push(allocated);
    // The warm-up’s garbage is collected before the frames counted begin.
    sinceGc = tick < options.warmup ? 0 : sinceGc + allocated;
    if (tick < options.warmup) continue;

    // The frames: a frame renders once it has run its ticks; how long it took sets how many
    // ticks the next one runs.
    frameTicks += 1;
    if (frameTicks < pending && tick < options.ticks - 1) continue;
    let ms = FRAME_BASE_MS + DRAW_MS * draws;
    while (sinceGc >= GC_EVERY) {
      ms += GC_PAUSE_MS;
      sinceGc -= GC_EVERY;
    }
    frames.push({ tick: frameStart - options.warmup, ticks: frameTicks, ms });
    clock += Math.max(REFRESH_MS, ms);
    pending = Math.max(1, Math.min(MAX_TICKS, Math.floor(clock / STEP_MS + 1e-9)));
    clock = Math.max(0, clock - pending * STEP_MS);
    frameStart = tick + 1;
    frameTicks = 0;
  }

  return {
    allocations,
    afterWarmup: allocations.slice(options.warmup).reduce((sum, count) => sum + count, 0),
    shared,
    invalid,
    made: madeCount,
    drawCalls: draws,
    frames,
  };
}

// A recorded run as the stuttering game reads it: the keys once per rendered frame, held for all
// the ticks the frame runs; a press made between two reads counts at the next read.
export function stuttered(script: InputScript, frames: readonly RenderedFrame[]): InputScript {
  const keysAt = (tick: number): Keys => {
    let keys: Keys = { left: false, right: false, jump: false };
    for (const entry of script) {
      if (entry.tick > tick) break;
      keys = entry.keys;
    }
    return keys;
  };
  const pressedBetween = (from: number, to: number) =>
    script.some(
      (entry, index) =>
        entry.tick > from &&
        entry.tick <= to &&
        entry.keys.jump &&
        !(script[index - 1]?.keys.jump ?? false),
    );
  const read: { tick: number; keys: Keys }[] = [];
  let last = -1;
  for (const frame of frames) {
    const held = keysAt(frame.tick);
    const keys = { ...held, jump: held.jump || pressedBetween(last, frame.tick) };
    const before = read.at(-1)?.keys;
    if (before?.left !== keys.left || before.right !== keys.right || before.jump !== keys.jump) {
      read.push({ tick: frame.tick, keys });
    }
    last = frame.tick;
  }

  return read;
}

// The longest frame, in milliseconds, and how many frames took longer than a refresh: what the
// Debug counters show.
export function stutterOf(frames: readonly RenderedFrame[]) {
  return {
    worst: Math.max(0, ...frames.map((frame) => frame.ms)),
    slow: frames.filter((frame) => frame.ms > REFRESH_MS).length,
  };
}
