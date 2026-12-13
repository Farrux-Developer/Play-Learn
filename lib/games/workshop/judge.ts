// How World Workshop judges a mission (docs/superpowers/specs/2026-12-11-world-workshop-design.md,
// section 4): what a check measured, one verdict per goal (the checklist's lines, each with the
// measured value and the goal's threshold), whether the mission is won, how far along it is for the
// HUD's bar, and what each run of the ghost did, worst first, for the verdict's sentences (Physics
// Lab's outcomes, lib/games/game-dev/judge.ts). The measure functions turn what the engines return
// into the numbers the goals read, so the worker, the page and the tests judge alike.
//
// Pure: it imports the engines' types and a few of their pure functions, never React or Three.js.

import type { BotSkill, WorkshopGoal, WorkshopLevel } from "@/content/workshop-schema";
import type { CodeError } from "@/lib/games/compile";
import type { BotRun } from "@/lib/games/workshop/bots";
import { deathsBySection, finishedShare, meanDeaths } from "@/lib/games/workshop/bots";
import type { Framing } from "@/lib/games/workshop/camera";
import type { AttackRun } from "@/lib/games/workshop/cost";
import { type Run, colliderOf, reachedGoal } from "@/lib/games/workshop/engine";
import type { PipelineOutcome, TraceRun } from "@/lib/games/workshop/loop";
import type { Comparison } from "@/lib/games/workshop/shade";

// What a check measured. Each goal reads its own part; a part the mission has no use for is
// absent, and a goal whose part is absent is not met.
export type Measured = {
  // The runs that got to the goal, of how many (one per rate, or the ghost's one).
  reached?: { right: number; total: number };
  // The runs that bumped a head on the way.
  bumps?: number;
  // How far the crate came to rest from the pressure plate, in metres: 0 on it.
  plateOff?: number;
  // The push's acceleration of the crate: force ÷ mass less the deck's grip, in m/s².
  accel?: number;
  // Hidden cases of the function that were right, of how many.
  cases?: { right: number; total: number };
  // The worst distance, in metres, between a ledge's top and the highest the feet got at it.
  ledgeMiss?: number;
  // workshop-loop-order's pipeline.
  pipeline?: Pick<PipelineOutcome, "latency" | "sink" | "fellThrough">;
  // The worst distance, in seconds, between a run's landing and the reference's (Infinity when a
  // run never landed).
  timeOff?: number;
  // workshop-fixed-step: whether the traces gave the same ticks and positions, and the most steps a
  // frame of the hitch trace ran.
  steady?: boolean;
  hitchSteps?: number;
  // workshop-feel: the human bots that cleared the ledges, and whether the cheat pit was crossed.
  cleared?: number;
  pitCrossed?: boolean;
  // workshop-difficulty: the share of each skill that finished, in per cent, each skill's mean
  // deaths, and the deaths of each section.
  finished?: Partial<Record<BotSkill, number>>;
  deaths?: Partial<Record<BotSkill, number>>;
  sectionDeaths?: readonly number[];
  // workshop-rewards: the coins that can be reached, of how many; whether the coin bot left by the
  // exit; and the cells between consecutive coins on its way.
  coinsReached?: { right: number; total: number };
  exited?: boolean;
  spacing?: readonly number[];
  // workshop-camera.
  framing?: Framing;
  // workshop-shader.
  pattern?: Pick<Comparison, "meanError" | "maxError" | "invalid">;
  contrast?: number;
  // workshop-colliders: the worst distance, in metres, between a collider's edge and its mesh's.
  colliderOff?: number;
  // The boss.
  beatable?: boolean;
  attack?: Pick<AttackRun, "afterWarmup" | "shared" | "invalid" | "drawCalls">;
  underAttack?: boolean;
};

// One line of the checklist: the goal, what was measured (NaN when nothing was), what it must
// reach, and whether it did.
export type Verdict = { goal: WorkshopGoal; value: number; target: number; met: boolean };

const yes = (goal: WorkshopGoal, value: boolean | undefined): Verdict => ({
  goal,
  value: value === undefined ? Number.NaN : value ? 1 : 0,
  target: 1,
  met: value === true,
});

const atLeast = (goal: WorkshopGoal, value: number | undefined, target: number): Verdict => ({
  goal,
  value: value ?? Number.NaN,
  target,
  met: value !== undefined && value >= target,
});

// NaN, a number thrown out of range, is never at most anything.
const atMost = (goal: WorkshopGoal, value: number | undefined, target: number): Verdict => ({
  goal,
  value: value ?? Number.NaN,
  target,
  met: value !== undefined && value <= target,
});

const all = (goal: WorkshopGoal, count: { right: number; total: number } | undefined): Verdict => ({
  goal,
  value: count?.right ?? Number.NaN,
  target: count?.total ?? Number.NaN,
  met: count !== undefined && count.total > 0 && count.right === count.total,
});

// How much the deaths fall from one section to the next, at the worst: 0 when they never fall.
export const fallOf = (sections: readonly number[]) =>
  sections.reduce(
    (worst, count, index) => Math.max(worst, (sections[index - 1] ?? count) - count),
    0,
  );

// The share of all deaths that the worst section holds, in per cent: 0 without deaths.
export function worstShareOf(sections: readonly number[]): number {
  const total = sections.reduce((sum, count) => sum + count, 0);

  return total === 0 ? 0 : (100 * Math.max(...sections)) / total;
}

export function verdictOf(goal: WorkshopGoal, measured: Measured): Verdict {
  switch (goal.kind) {
    case "reach":
      return all(goal, measured.reached);
    case "noBump":
      return atMost(goal, measured.bumps, 0);
    case "plate":
      return atMost(goal, measured.plateOff, 0);
    case "push":
      return atLeast(goal, measured.accel, goal.minAccel);
    case "cases":
      return all(goal, measured.cases);
    case "ledges":
      return atMost(goal, measured.ledgeMiss, goal.within);
    case "latency":
      return atMost(goal, measured.pipeline?.latency ?? undefined, goal.atMost);
    case "noSinking":
      return atMost(goal, measured.pipeline?.sink, 0);
    case "noFallThrough":
      return yes(
        goal,
        measured.pipeline === undefined ? undefined : !measured.pipeline.fellThrough,
      );
    case "sameTime":
      return atMost(goal, measured.timeOff, goal.within);
    case "steady":
      return yes(goal, measured.steady);
    case "clamp":
      return atMost(goal, measured.hitchSteps, goal.maxSteps);
    case "bots":
      return atLeast(goal, measured.cleared, goal.atLeast);
    case "pit":
      return yes(goal, measured.pitCrossed === undefined ? undefined : !measured.pitCrossed);
    case "finish":
      return atLeast(goal, measured.finished?.[goal.skill], goal.atLeast);
    case "deaths":
      return atLeast(goal, measured.deaths?.[goal.skill], goal.atLeast);
    case "rising":
      return atMost(
        goal,
        measured.sectionDeaths === undefined ? undefined : fallOf(measured.sectionDeaths),
        0,
      );
    case "spread":
      return atMost(
        goal,
        measured.sectionDeaths === undefined ? undefined : worstShareOf(measured.sectionDeaths),
        goal.atMost,
      );
    case "reachable":
      return all(goal, measured.coinsReached);
    case "guide":
      return yes(goal, measured.exited);
    case "spacing": {
      const spacing = measured.spacing;
      if (spacing === undefined) return atMost(goal, undefined, goal.max);
      // The gap furthest out of its range, or the widest when all are in it.
      const worst = spacing.reduce<number | undefined>((found, gap) => {
        const outOf = (value: number) => Math.max(goal.min - value, value - goal.max);
        return found === undefined || outOf(gap) > outOf(found) ? gap : found;
      }, undefined);

      return {
        goal,
        value: worst ?? 0,
        target: worst !== undefined && worst < goal.min ? goal.min : goal.max,
        met: spacing.every((gap) => gap >= goal.min && gap <= goal.max),
      };
    }
    case "inFrame": {
      const framing = measured.framing;

      return all(
        goal,
        framing === undefined ? undefined : { right: framing.inside, total: framing.total },
      );
    }
    case "smooth":
      return atMost(goal, measured.framing?.heroMove, goal.atMost);
    case "heroSize":
      return atLeast(goal, measured.framing?.heroSize, goal.atLeast);
    case "pattern": {
      const pattern = measured.pattern;
      const met =
        pattern?.invalid === 0 &&
        pattern.meanError <= goal.meanError &&
        pattern.maxError <= goal.maxError;

      return { goal, value: pattern?.meanError ?? Number.NaN, target: goal.meanError, met };
    }
    case "contrast":
      return atLeast(goal, measured.contrast, goal.atLeast);
    case "colliders":
      return atMost(goal, measured.colliderOff, goal.within);
    case "beatable":
      return yes(goal, measured.beatable);
    case "allocations": {
      const attack = measured.attack;
      // An object handed out twice is a mistake of its own, which no count of allocations hides.
      const met = attack?.afterWarmup === 0 && attack.shared === 0;

      return { goal, value: attack?.afterWarmup ?? Number.NaN, target: 0, met };
    }
    case "drawCalls":
      return atMost(goal, measured.attack?.drawCalls, goal.atMost);
    case "underAttack":
      return yes(goal, measured.underAttack);
  }
}

// The checklist: one verdict per goal, in their order.
export function verdictsOf(goals: readonly WorkshopGoal[], measured: Measured): Verdict[] {
  return goals.map((goal) => verdictOf(goal, measured));
}

// A mission is won when every goal holds.
export function isWon(goals: readonly WorkshopGoal[], measured: Measured): boolean {
  return goals.every((goal) => verdictOf(goal, measured).met);
}

const unit = (value: number) => (Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0);

// How far along one goal is, from 0 to 1, for the HUD's bar: 1 only when it is met. A yes-or-no
// goal is 0 until it holds; a count is its share; a measure that must fall is the goal over it.
export function progressOf(goal: WorkshopGoal, measured: Measured): number {
  const verdict = verdictOf(goal, measured);
  if (verdict.met) return 1;
  // Never full before it is met.
  const partly = (value: number) => Math.min(0.99, unit(value));
  switch (goal.kind) {
    case "reach":
    case "cases":
    case "reachable":
    case "inFrame":
    case "bots":
    case "finish":
    case "deaths":
    case "heroSize":
    case "contrast":
    case "push":
      return partly(verdict.value / verdict.target);
    case "ledges":
    case "sameTime":
    case "clamp":
    case "smooth":
    case "colliders":
    case "drawCalls":
    case "spread":
    case "latency":
      return partly(verdict.target / verdict.value);
    case "pattern": {
      const pattern = measured.pattern;
      if (pattern === undefined || pattern.invalid > 0) return 0;

      return partly(Math.min(goal.meanError / pattern.meanError, goal.maxError / pattern.maxError));
    }
    default:
      return 0;
  }
}

// How far along the whole mission is: the mean of its goals' progress, 1 only when it is won.
export function missionProgressOf(goals: readonly WorkshopGoal[], measured: Measured): number {
  if (goals.length === 0) return 0;

  return goals.reduce((sum, goal) => sum + progressOf(goal, measured), 0) / goals.length;
}

// ---------------------------------------------------------------------------------------------
// From the engines' results to the measures.

// The ghost's runs: how many got to the goal, how many bumped, and how far their landings are from
// `reference` (the rules done right, at TICK_RATE), when there is one.
export function measureRuns(
  level: WorkshopLevel,
  runs: readonly Run[],
  reference: number | null = null,
): Measured {
  const measured: Measured = {
    reached: { right: runs.filter((run) => reachedGoal(level, run)).length, total: runs.length },
    bumps: runs.filter((run) => run.bonked).length,
  };
  if (reference !== null) {
    measured.timeOff = Math.max(
      0,
      ...runs.map((run) => (run.landedAt === null ? Infinity : Math.abs(run.landedAt - reference))),
    );
  }

  return measured;
}

// workshop-mass: where the first crate came to rest against the plate.
export function plateOffOf(level: WorkshopLevel, run: Run): number {
  const plate = level.plate;
  const crate = run.crates.at(0);
  const size = level.crates?.at(0)?.size ?? 1;
  if (plate === undefined || crate === undefined) return Infinity;
  const middle = crate.x + size / 2;

  return Math.max(0, plate.left - middle, middle - plate.right);
}

// workshop-formula: the runs at each ledge, in the order of `tops`.
export function ledgeMissOf(runs: readonly Run[], tops: readonly number[]): number {
  return Math.max(
    0,
    ...tops.map((top, index) => {
      const run = runs.at(index);
      return run === undefined ? Infinity : Math.abs(run.peak - top);
    }),
  );
}

// workshop-fixed-step: the steady traces and the hitch.
export function measureTraces(traces: readonly TraceRun[], hitch: TraceRun): Measured {
  const first = traces.at(0);
  const steady =
    first !== undefined &&
    traces.every(
      (run) => !run.runaway && run.ticks === first.ticks && run.x === first.x && run.y === first.y,
    );

  return {
    steady,
    hitchSteps: hitch.runaway ? Infinity : Math.max(0, ...hitch.steps),
  };
}

// workshop-difficulty: a sweep of the bots over a level of `sections` sections.
export function measureSweep(runs: readonly BotRun[], sections: number): Measured {
  const skills = [...new Set(runs.map((run) => run.skill))];

  return {
    finished: Object.fromEntries(skills.map((skill) => [skill, finishedShare(runs, skill)])),
    deaths: Object.fromEntries(skills.map((skill) => [skill, meanDeaths(runs, skill)])),
    sectionDeaths: deathsBySection(runs, sections),
  };
}

// workshop-rewards: the coins in the order the coin bot took them, and how many cells (Chebyshev,
// of 1 m) lie between each and the one before.
export function spacingOf(
  coins: readonly { x: number; y: number }[],
  order: readonly number[],
): number[] {
  const cells = order.flatMap((index) => {
    const coin = coins.at(index);
    return coin === undefined ? [] : [{ column: Math.floor(coin.x), row: Math.floor(coin.y) }];
  });

  return cells.slice(1).map((cell, index) => {
    const before = cells[index] ?? cell;
    return Math.max(Math.abs(cell.column - before.column), Math.abs(cell.row - before.row));
  });
}

// workshop-colliders: the worst distance between a collider's edge and its mesh's, over every solid.
export function colliderOffOf(level: WorkshopLevel): number {
  return Math.max(
    0,
    ...level.solids.map((solid) => {
      const collider = colliderOf(solid);
      const { mesh } = solid;

      return Math.max(
        Math.abs(collider.left - mesh.left),
        Math.abs(collider.right - mesh.right),
        Math.abs(collider.bottom - mesh.bottom),
        Math.abs(collider.top - mesh.top),
      );
    }),
  );
}

// ---------------------------------------------------------------------------------------------
// What a run of the ghost did, for the verdict's sentences: Physics Lab's outcomes.

// `by` is in metres, `at` and `expected` in seconds.
export type Outcome =
  | { kind: "goal" }
  | { kind: "fellShort" | "fellLong" | "short" | "long"; by: number }
  | { kind: "flew" | "timeout" | "broken" | "bonked" | "died" }
  | { kind: "late" | "early"; at: number; expected: number };

// What one run did, worst first: a bump, then where it ended, then when it landed. `within` is how
// far its landing may be from `reference`.
export function outcomesOf(
  level: WorkshopLevel,
  run: Run,
  reference: number | null = null,
  within = Infinity,
): Outcome[] {
  const outcomes: Outcome[] = [];
  if (run.bonked) outcomes.push({ kind: "bonked" });
  const { goal } = level;
  const solid = level.solids.at(goal.solid);
  const box = solid === undefined ? null : colliderOf(solid);
  const left = Math.max(goal.left, box?.left ?? goal.left);
  const right = Math.min(goal.right, box?.right ?? goal.right);
  const before = Math.max(0, left - run.x);
  const after = Math.max(0, run.x - right);
  const reached = reachedGoal(level, run);
  switch (run.ending) {
    case "flew":
    case "timeout":
    case "broken":
    case "died":
      outcomes.push({ kind: run.ending });
      break;
    case "fell":
      outcomes.push(
        run.x < left ? { kind: "fellShort", by: before } : { kind: "fellLong", by: after },
      );
      break;
    default:
      if (!reached) {
        outcomes.push(
          run.solid !== goal.solid || before > 0
            ? { kind: "short", by: before }
            : { kind: "long", by: after },
        );
      }
      break;
  }
  if (reached && reference !== null) {
    const late = run.landedAt === null ? Infinity : run.landedAt - reference;
    if (Math.abs(late) > within) {
      outcomes.push({
        kind: late > 0 ? "late" : "early",
        at: run.landedAt ?? Infinity,
        expected: reference,
      });
    }
  }

  return outcomes.length === 0 && reached ? [{ kind: "goal" }] : outcomes;
}

export type Problem =
  | CodeError
  // An outcome of the run at `rate` steps a second; no rate on a mission that runs at one.
  | { kind: "run"; outcome: Exclude<Outcome, { kind: "goal" }>; rate: number | null };

// What the check ran: the runs (with the rate each ran at), the reference landing, or the error the
// learner's code made.
export type RunsResult = {
  runs: readonly Run[];
  reference: number | null;
  error: CodeError | null;
};

// Everything that keeps the ghost's runs from the goal; empty when they all get there.
export function problemsOf(level: WorkshopLevel, result: RunsResult, within = Infinity): Problem[] {
  if (result.error) return [result.error];
  const withRate = new Set(result.runs.map((run) => run.rate)).size > 1;

  return result.runs.flatMap((run) =>
    outcomesOf(level, run, result.reference, within).flatMap((outcome) =>
      outcome.kind === "goal"
        ? []
        : [{ kind: "run" as const, outcome, rate: withRate ? run.rate : null }],
    ),
  );
}
