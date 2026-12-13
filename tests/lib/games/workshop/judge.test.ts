// World Workshop's judge: each kind of goal reads its measure and says whether it holds, with the
// value and the threshold the checklist shows; the measures come from the engines' own results, so
// the starters and solutions measured in the other tests get the verdicts they should; the HUD's
// bar is full only when a mission is won; and a run of the ghost is put into Physics Lab's outcomes.

import { describe, expect, it } from "vitest";
import {
  type Pilot,
  type Rules,
  type TraceSpec,
  type WorkshopGoal,
  type WorkshopLevel,
  pipelineStages,
  workshopTable,
} from "@/content/workshop-schema";
import { sweep } from "@/lib/games/workshop/bots";
import { framingOf } from "@/lib/games/workshop/camera";
import { type CreatePool, type Projectile, attack, waveOf } from "@/lib/games/workshop/cost";
import { type Move, controls, pilot, simulate } from "@/lib/games/workshop/engine";
import {
  type Measured,
  colliderOffOf,
  fallOf,
  isWon,
  ledgeMissOf,
  measureRuns,
  measureSweep,
  measureTraces,
  missionProgressOf,
  outcomesOf,
  plateOffOf,
  problemsOf,
  progressOf,
  spacingOf,
  verdictOf,
  verdictsOf,
  worstShareOf,
} from "@/lib/games/workshop/judge";
import {
  type FrameFunction,
  MAX_FRAME,
  STEP,
  pipelineOutcome,
  runTrace,
  traceOf,
} from "@/lib/games/workshop/loop";
import { compare, contrastAt } from "@/lib/games/workshop/shade";

const goalsOf = (index: number): readonly WorkshopGoal[] => workshopTable.at(index)?.goals ?? [];
// The goal at `index` of mission `mission` (from 0).
function goalAt(mission: number, index: number): WorkshopGoal {
  const goal = goalsOf(mission).at(index);
  if (goal === undefined)
    throw new Error(`mission ${String(mission + 1)} has no goal ${String(index)}`);
  return goal;
}

const earth: Rules = { gravity: 9.8, jump: 7, run: 4, friction: 20, coyote: 0, buffer: 0 };
const ground = (left: number, right: number, top: number) => ({
  mesh: { left, right, bottom: -1, top },
});
// Physics Lab's first course (mission 1).
const gap: WorkshopLevel = {
  width: 15,
  height: 10,
  solids: [
    ground(0, 5, 2),
    ground(9, 12, 3),
    { mesh: { left: 5.5, right: 8.5, bottom: 5.8, top: 6.3 } },
  ],
  start: { x: 1.5, y: 2 },
  goal: { solid: 1, left: 9, right: 12, rest: true },
};
const gapPilot: Pilot = { jumps: [4.6], brakeAt: 0 };
const play = (rules: Partial<Rules>, options: Parameters<typeof simulate>[3] = {}) =>
  simulate(gap, { ...earth, ...rules }, pilot(gapPilot), options);

describe("a verdict per goal", () => {
  it("reads nothing as not met, with NaN for the value", () => {
    for (const row of workshopTable) {
      for (const goal of row.goals) {
        const verdict = verdictOf(goal, {});
        expect(verdict.met, goal.kind).toBe(false);
        expect(Number.isNaN(verdict.value), goal.kind).toBe(true);
      }
    }
  });

  it("passes mission 1's solution and fails its starter, which bumps the beam", () => {
    const goals = goalsOf(0);
    const solution = measureRuns(gap, [play({ gravity: 9.8, jump: 7 })]);
    const starter = measureRuns(gap, [play({ gravity: 1.6, jump: 6 })]);
    expect(verdictsOf(goals, solution).map((verdict) => verdict.met)).toEqual([true, true]);
    expect(verdictsOf(goals, starter).map((verdict) => verdict.met)).toEqual([false, false]);
    expect(isWon(goals, solution)).toBe(true);
    expect(missionProgressOf(goals, solution)).toBe(1);
    expect(missionProgressOf(goals, starter)).toBe(0);
  });

  it("needs every run to land within SAME_TIME of the reference at every rate (mission 6)", () => {
    const sameTime = goalAt(5, 1);
    const reference = play({}).landedAt;
    const stepped = (fixed: boolean): Move =>
      controls(earth, (body, dt) => {
        const step = fixed ? 1 / 60 : dt;
        body.vy -= earth.gravity * step;
        body.x += body.vx * step;
        body.y += body.vy * step;
      });
    const runsOf = (fixed: boolean) =>
      [30, 60, 144].map((rate) => play({}, { rate, move: stepped(fixed) }));
    const solution = measureRuns(gap, runsOf(false), reference);
    const starter = measureRuns(gap, runsOf(true), reference);
    expect(reference).toBeCloseTo(2.033, 3);
    expect(solution.timeOff).toBeLessThan(0.15);
    expect(starter.timeOff).toBeCloseTo(4.067 - 2.033, 2);
    expect(verdictOf(sameTime, solution).met).toBe(true);
    expect(verdictOf(sameTime, starter).met).toBe(false);
    expect(verdictOf({ kind: "reach" }, starter).met).toBe(true);
  });

  it("judges the loop's order (mission 5): one order passes, the starter fails all three", () => {
    const goals = goalsOf(4);
    const won = (order: readonly (typeof pipelineStages)[number][]) =>
      verdictsOf(goals, { pipeline: pipelineOutcome(order, 12, 0.1) }).map(
        (verdict) => verdict.met,
      );
    expect(won(pipelineStages)).toEqual([true, true, true]);
    expect(won(["render", "input", "collide", "update"])).toEqual([false, false, false]);
    expect(won(["input", "update", "render", "collide"])).toEqual([true, false, true]);
  });

  it("judges the fixed step (mission 7) from the traces", () => {
    const goals = goalsOf(6);
    const length = 6 + STEP / 2;
    const traces: TraceSpec[] = [
      { seed: 7, hz: 60, jitter: 0.3, seconds: length },
      { seed: 11, hz: 30, jitter: 0.2, seconds: length },
      { seed: 13, hz: 144, jitter: 0.1, seconds: length, spikes: 0.05 },
    ];
    const hitch: TraceSpec = { seed: 17, hz: 60, jitter: 0.2, seconds: length, hitch: 2 };
    const measure = (frame: FrameFunction) =>
      measureTraces(
        traces.map((spec) => runTrace(frame, traceOf(spec))),
        runTrace(frame, traceOf(hitch)),
      );
    const accumulate =
      (clamp: number): FrameFunction =>
      (state, elapsed) => {
        state.acc += Math.min(elapsed, clamp);
        while (state.acc >= STEP) {
          state.step();
          state.acc -= STEP;
        }
      };
    const solution = measure(accumulate(MAX_FRAME));
    expect(solution).toEqual({ steady: true, hitchSteps: 15 });
    expect(isWon(goals, solution)).toBe(true);
    const starter = measure((state) => {
      state.step();
    });
    expect(verdictsOf(goals, starter).map((verdict) => verdict.met)).toEqual([false, true]);
    const noClamp = measure(accumulate(Infinity));
    expect(noClamp.hitchSteps).toBe(120);
    expect(verdictsOf(goals, noClamp).map((verdict) => verdict.met)).toEqual([true, false]);
    const endless = measure((state) => {
      while (state.acc >= 0) state.step();
    });
    expect(endless).toEqual({ steady: false, hitchSteps: Infinity });
  });

  it("measures a sweep of bots by skill and by section", () => {
    const level: WorkshopLevel = {
      ...gap,
      goal: { ...gap.goal, rest: false },
      sections: [5],
    };
    const runs = sweep(level, earth, {
      seed: 3,
      teams: [
        { skill: "novice", count: 2 },
        { skill: "expert", count: 2 },
      ],
    });
    const measured = measureSweep(runs, 2);
    expect(Object.keys(measured.finished ?? {}).sort()).toEqual(["expert", "novice"]);
    expect(measured.sectionDeaths).toHaveLength(2);
    const deaths = runs.reduce((sum, run) => sum + run.deaths.length, 0);
    expect((measured.sectionDeaths ?? []).reduce((sum, count) => sum + count, 0)).toBe(deaths);
  });

  it("reads the difficulty curve: rising, and no section holding more than half", () => {
    expect(fallOf([5, 9, 9, 16])).toBe(0);
    expect(fallOf([131, 12, 2, 1])).toBe(119);
    expect(worstShareOf([5, 9, 9, 16])).toBeCloseTo(41.03, 2);
    expect(worstShareOf([0, 0, 0, 0])).toBe(0);
    const goals = goalsOf(9);
    // Mission 10's measured solution and starter (design document, section 3).
    const solution: Measured = {
      finished: { novice: 73, player: 100, expert: 100 },
      deaths: { novice: 2.53 },
      sectionDeaths: [5, 9, 9, 16],
    };
    const starter: Measured = {
      finished: { novice: 0, player: 7, expert: 100 },
      deaths: { novice: 8.7 },
      sectionDeaths: [131, 12, 2, 1],
    };
    expect(verdictsOf(goals, solution).every((verdict) => verdict.met)).toBe(true);
    expect(verdictsOf(goals, starter).map((verdict) => verdict.met)).toEqual([
      false,
      true,
      true,
      false,
      false,
    ]);
  });

  it("reads coin spacing on the bot's way, in cells, and says which gap is out", () => {
    const coins = [
      { x: 5.5, y: 2.5 },
      { x: 1.5, y: 4.5 },
      { x: 4.5, y: 6.5 },
      { x: 1.5, y: 8.5 },
    ];
    expect(spacingOf(coins, [0, 1, 2, 3])).toEqual([4, 3, 3]);
    expect(spacingOf(coins, [0, 3])).toEqual([6]);
    const spacing = goalAt(10, 2);
    expect(verdictOf(spacing, { spacing: [4, 3, 3] })).toMatchObject({ met: true, value: 4 });
    expect(verdictOf(spacing, { spacing: [4, 6, 3] })).toMatchObject({ met: false, value: 6 });
    expect(verdictOf(spacing, { spacing: [1, 3] })).toMatchObject({
      met: false,
      value: 1,
      target: 2,
    });
  });

  it("judges the camera, the shader and the light from their own measures", () => {
    const inFrame = goalAt(11, 0);
    const smooth = goalAt(11, 1);
    const heroSize = goalAt(11, 2);
    const run = play({});
    const framing = framingOf(gap, run.frames, { fov: 30, height: 2, distance: 16, smoothing: 1 });
    expect(verdictOf(inFrame, { framing }).value).toBe(framing.inside);
    expect(verdictOf(smooth, { framing }).value).toBe(framing.heroMove);
    expect(verdictOf(heroSize, { framing }).met).toBe(framing.heroSize >= 7);

    const pattern = goalAt(12, 0);
    const contrast = goalAt(12, 1);
    if (pattern.kind !== "pattern") throw new Error("mission 13's first goal is the pattern");
    const flat = compare(() => [0.5, 0.5, 0.5], "rings", pattern.samples, pattern.times);
    expect(verdictOf(pattern, { pattern: flat }).met).toBe(false);
    expect(verdictOf(pattern, { pattern: { meanError: 0, maxError: 0, invalid: 1 } }).met).toBe(
      false,
    );
    expect(
      verdictOf(pattern, { pattern: { meanError: 0.01, maxError: 0.05, invalid: 0 } }).met,
    ).toBe(true);
    expect(verdictOf(contrast, { contrast: contrastAt(15) }).met).toBe(true);
    expect(verdictOf(contrast, { contrast: contrastAt(45) }).met).toBe(false);
  });

  it("measures colliders, the crate on the plate and the ledges", () => {
    const level: WorkshopLevel = {
      ...gap,
      solids: [
        ground(0, 5, 2),
        {
          mesh: { left: 9, right: 12, bottom: -1, top: 3 },
          collider: { left: 9, right: 11.5, bottom: -1, top: 3 },
        },
        {
          mesh: { left: 5.5, right: 8.5, bottom: 5.8, top: 6.3 },
          collider: { left: 5.5, right: 8.5, bottom: 5.8, top: 6.55 },
        },
      ],
    };
    expect(colliderOffOf(level)).toBe(0.5);
    expect(colliderOffOf(gap)).toBe(0);
    expect(verdictOf({ kind: "colliders", within: 0.1 }, { colliderOff: 0.25 }).met).toBe(false);

    const plated: WorkshopLevel = {
      ...gap,
      crates: [{ x: 2, size: 1 }],
      plate: { left: 3, right: 4 },
    };
    const run = play({});
    expect(
      plateOffOf(plated, { ...run, crates: [{ x: 3, y: 2, vx: 0, vy: 0, onGround: true }] }),
    ).toBe(0);
    expect(
      plateOffOf(plated, { ...run, crates: [{ x: 1, y: 2, vx: 0, vy: 0, onGround: true }] }),
    ).toBe(1.5);
    expect(plateOffOf(gap, run)).toBe(Infinity);

    expect(
      ledgeMissOf(
        [
          { ...run, peak: 1 },
          { ...run, peak: 2.05 },
        ],
        [1, 2],
      ),
    ).toBeCloseTo(0.05, 12);
    expect(ledgeMissOf([{ ...run, peak: 1 }], [1, 2])).toBe(Infinity);
  });

  it("judges the boss's pool: a starter allocates, a pool does not, a shared object fails", () => {
    const peak = waveOf(5);
    const options = {
      seed: 15,
      projectiles: peak.projectiles,
      ticks: 300,
      warmup: 120,
      scenery: {
        tiles: 24,
        coins: 62,
        spikes: 6,
        crates: 3,
        lamps: 4,
        projectiles: 0,
        particles: 600,
      },
    };
    const starter: CreatePool = (make) => ({ acquire: () => make(), release: () => undefined });
    const pool: CreatePool = (make) => {
      const free: Projectile[] = [];
      return {
        acquire: () => free.pop() ?? make(),
        release: (projectile) => {
          free.push(projectile);
        },
      };
    };
    const sharing: CreatePool = (make) => {
      const one = make();
      return { acquire: () => one, release: () => undefined };
    };
    const allocations = goalAt(14, 1);
    const drawCalls = goalAt(14, 2);
    const all = [
      "tiles",
      "coins",
      "spikes",
      "crates",
      "lamps",
      "projectiles",
      "particles",
    ] as const;
    const judged = (createPool: CreatePool, instanced: readonly (typeof all)[number][]) => {
      const measured: Measured = { attack: attack(createPool, { ...options, instanced }) };
      return [verdictOf(allocations, measured).met, verdictOf(drawCalls, measured).met];
    };
    expect(judged(starter, [])).toEqual([false, false]);
    expect(judged(pool, all)).toEqual([true, true]);
    expect(judged(sharing, all)).toEqual([false, true]);
  });
});

describe("the HUD's bar", () => {
  it("is full only when a goal is met, and grows towards it", () => {
    const reach: WorkshopGoal = { kind: "reach" };
    expect(progressOf(reach, { reached: { right: 2, total: 3 } })).toBeCloseTo(2 / 3, 12);
    expect(progressOf(reach, { reached: { right: 3, total: 3 } })).toBe(1);
    const clamp: WorkshopGoal = { kind: "clamp", hitch: 2, maxSteps: 15 };
    expect(progressOf(clamp, { hitchSteps: 120 })).toBeCloseTo(0.125, 12);
    expect(progressOf(clamp, { hitchSteps: Infinity })).toBe(0);
    expect(progressOf(clamp, { hitchSteps: 15.0001 })).toBe(0.99);
    expect(progressOf({ kind: "guide" }, { exited: false })).toBe(0);
    const goals = goalsOf(13);
    expect(
      missionProgressOf(goals, { reached: { right: 1, total: 1 }, colliderOff: 0.4 }),
    ).toBeCloseTo((1 + 0.25) / 2, 12);
  });
});

describe("a run of the ghost in words", () => {
  it("says the goal, a bump, a fall short or long, a stop short or past", () => {
    expect(outcomesOf(gap, play({}))).toEqual([{ kind: "goal" }]);
    const moon = outcomesOf(gap, play({ gravity: 1.6, jump: 6 }));
    expect(moon[0]).toEqual({ kind: "bonked" });
    expect(moon[1]?.kind).toBe("fellLong");
    expect(outcomesOf(gap, play({ jump: 4 }))[0]?.kind).toBe("fellShort");
    const slide: WorkshopLevel = {
      width: 15,
      height: 10,
      solids: [ground(0, 13, 2)],
      start: { x: 1, y: 2 },
      goal: { solid: 0, left: 9.5, right: 11.5, rest: true },
    };
    const sliding = (friction: number) =>
      outcomesOf(
        slide,
        simulate(slide, { ...earth, run: 6, friction }, pilot({ jumps: [], brakeAt: 4 })),
      );
    expect(sliding(9.8)[0]).toMatchObject({ kind: "short" });
    expect(sliding(0.3 * 9.8)).toEqual([{ kind: "goal" }]);
    expect(sliding(0.2 * 9.8)[0]).toMatchObject({ kind: "long" });
  });

  it("says when a run lands late or early, with the rate when there are several", () => {
    const reference = play({}).landedAt;
    const late = play(
      {},
      {
        rate: 30,
        move: controls(earth, (body) => {
          body.vy -= earth.gravity / 60;
          body.x += body.vx / 60;
          body.y += body.vy / 60;
        }),
      },
    );
    const outcomes = outcomesOf(gap, late, reference, 0.15);
    expect(outcomes).toHaveLength(1);
    expect(outcomes[0]).toMatchObject({ kind: "late", expected: reference });
    const problems = problemsOf(gap, { runs: [play({}), late], reference, error: null }, 0.15);
    expect(problems).toEqual([{ kind: "run", outcome: outcomes[0], rate: 30 }]);
  });

  it("puts a missing function or a thrown error first and alone", () => {
    const missing = { kind: "missing" as const, name: "move" };
    expect(problemsOf(gap, { runs: [], reference: null, error: missing })).toEqual([missing]);
    expect(problemsOf(gap, { runs: [play({})], reference: null, error: null })).toEqual([]);
  });
});
