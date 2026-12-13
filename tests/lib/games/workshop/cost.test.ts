// World Workshop's boss, the Lag: a spawner that makes a new projectile each time allocates all
// through the attack and stutters; a pool allocates only while it warms up; handing out one object
// twice or a literal made without the factory is caught; instancing turns many draw calls into one;
// and a recorded run read once per stuttering frame still holds on the sample levels.

import { describe, expect, it } from "vitest";
import { type Rules, type WorkshopLevel, sceneryGroups } from "@/content/workshop-schema";
import {
  type AttackOptions,
  type CreatePool,
  FIXED_DRAWS,
  type Projectile,
  attack,
  drawCalls,
  stutterOf,
  stuttered,
  waveAt,
  waveOf,
} from "@/lib/games/workshop/cost";
import { pilot, reachedGoal, replay, simulate } from "@/lib/games/workshop/engine";

const starter: CreatePool = (make) => ({ acquire: () => make(), release: () => undefined });
const solution: CreatePool = (make) => {
  const free: Projectile[] = [];
  return {
    acquire: () => free.pop() ?? make(),
    release: (projectile) => {
      free.push(projectile);
    },
  };
};
const literal: CreatePool = () => ({
  acquire: () => ({ x: 0, y: 0, vx: 0, vy: 0, life: 0 }),
  release: () => undefined,
});
const sharing: CreatePool = (make) => {
  const one = make();
  return { acquire: () => one, release: () => undefined };
};

const peak = waveOf(5);
const scenery = {
  tiles: 24,
  coins: 12 + peak.coins,
  spikes: 6,
  crates: 3,
  lamps: 4,
  projectiles: 0,
  particles: peak.particles,
};
const options = (instanced: AttackOptions["instanced"]): AttackOptions => ({
  seed: 15,
  projectiles: peak.projectiles,
  ticks: 720,
  warmup: 120,
  scenery,
  instanced,
});

describe("the waves", () => {
  it("come every few seconds and grow to 500 projectiles", () => {
    expect([0, 1, 2, 3, 4, 5, 9].map((wave) => waveOf(wave).projectiles)).toEqual([
      100, 100, 200, 300, 400, 500, 500,
    ]);
    expect(waveAt(0)).toBe(1);
    expect(waveAt(1e6)).toBe(5);
  });
});

describe("draw calls", () => {
  it("count each object, or one per instanced group, plus the fixed few", () => {
    const groups = { ...scenery, projectiles: 500 };
    const all = Object.values(groups).reduce((sum, count) => sum + count, 0);
    expect(drawCalls(groups, [])).toBe(all + FIXED_DRAWS);
    expect(drawCalls(groups, sceneryGroups)).toBe(sceneryGroups.length + FIXED_DRAWS);
    expect(drawCalls({ ...groups, crates: 0 }, ["crates"])).toBe(all - 3 + FIXED_DRAWS);
  });
});

describe("the attack", () => {
  it("is the same twice", () => {
    expect(attack(solution, options(sceneryGroups))).toEqual(
      attack(solution, options(sceneryGroups)),
    );
  });

  it("makes the starter allocate all through the attack, and stutter", () => {
    const run = attack(starter, options([]));
    expect(run.afterWarmup).toBe(5040);
    expect(run.drawCalls).toBe(1203);
    expect(stutterOf(run.frames).slow).toBe(run.frames.length);
  });

  it("lets the solution allocate only while warming up, in 11 draw calls and smooth frames", () => {
    const run = attack(solution, options(sceneryGroups));
    expect(run.afterWarmup).toBe(0);
    expect(run.made).toBe(500);
    expect(run.shared).toBe(0);
    expect(run.drawCalls).toBe(11);
    expect(run.frames).toHaveLength(600);
    expect(stutterOf(run.frames)).toEqual({ worst: 4.44, slow: 0 });
  });

  it("still stutters with only one of the two fixes", () => {
    expect(stutterOf(attack(solution, options([])).frames).slow).toBeGreaterThan(100);
    expect(stutterOf(attack(starter, options(sceneryGroups)).frames).slow).toBeGreaterThan(10);
  });

  it("counts an object made without the factory, and catches one handed out twice", () => {
    expect(attack(literal, options(sceneryGroups))).toMatchObject({ made: 0, afterWarmup: 5040 });
    expect(attack(sharing, options(sceneryGroups)).shared).toBeGreaterThan(0);
  });

  it("stands in for something that is not an object", () => {
    const broken: CreatePool = () => ({
      acquire: () => null as unknown as Projectile,
      release: () => undefined,
    });
    expect(attack(broken, { ...options(sceneryGroups), ticks: 10, warmup: 0 }).invalid).toBe(500);
  });
});

describe("under attack", () => {
  const rules: Rules = { gravity: 9.8, jump: 7, run: 4, friction: 20, coyote: 0, buffer: 0 };
  const ground = (left: number, right: number, top: number) => ({
    mesh: { left, right, bottom: -1, top },
  });
  const hops: WorkshopLevel = {
    width: 30,
    height: 10,
    solids: [ground(0, 5, 2), ground(10.2, 11.2, 2), ground(16.4, 17.4, 2), ground(22.6, 28, 2)],
    start: { x: 1, y: 2 },
    goal: { solid: 3, left: 23, right: 28, rest: false },
  };
  const recorded = simulate(hops, rules, pilot({ jumps: [4.7, 10.9, 17.1], brakeAt: 99 }));

  it("reads the keys once a frame, keeping a press made between two reads", () => {
    const script = [
      { tick: 0, keys: { left: false, right: true, jump: false } },
      { tick: 3, keys: { left: false, right: true, jump: true } },
      { tick: 4, keys: { left: false, right: true, jump: false } },
    ];
    const frames = [0, 2, 6, 10].map((tick) => ({ tick, ticks: 4, ms: 70 }));
    expect(stuttered(script, frames)).toEqual([
      { tick: 0, keys: { left: false, right: true, jump: false } },
      { tick: 6, keys: { left: false, right: true, jump: true } },
      { tick: 10, keys: { left: false, right: true, jump: false } },
    ]);
  });

  it("keeps a recorded run when the frames are smooth", () => {
    expect(reachedGoal(hops, recorded)).toBe(true);
    const frames = attack(solution, options(sceneryGroups)).frames;
    expect(
      reachedGoal(hops, simulate(hops, rules, replay(stuttered(recorded.script, frames)))),
    ).toBe(true);
  });
});
