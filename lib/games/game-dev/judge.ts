// What a run of a Physics Lab stage means: what stands between it and the goal, and how far along
// it is. Pure, so Node tests it and the stage shows the same sentences as the check.

import { type PhysicsStage, SAME_TIME } from "@/content/games/game-dev";
import { type Course, type Run, reachedGoal } from "@/lib/games/game-dev/physics";
import type { StageRun } from "@/lib/games/game-dev/run";

// What happened to one run, as a sentence of Game.physics.outcomes will say it. `by` is in metres,
// `at` and `expected` in seconds.
export type Outcome =
  | { kind: "goal" }
  | { kind: "fellShort" | "fellLong" | "short" | "long"; by: number }
  | { kind: "flew" | "timeout" | "broken" | "bonked" }
  | { kind: "late" | "early"; at: number; expected: number };

// What one run did, worst first: a bump on a beam, then where it ended, then when it landed.
export function outcomesOf(course: Course, run: Run, reference: number | null): Outcome[] {
  const outcomes: Outcome[] = [];
  if (run.bonked) outcomes.push({ kind: "bonked" });
  const { goal } = course;
  const before = Math.max(0, goal.left - run.x);
  const after = Math.max(0, run.x - goal.right);
  switch (run.ending) {
    case "flew":
    case "timeout":
    case "broken":
      outcomes.push({ kind: run.ending });
      break;
    case "fell":
      outcomes.push(
        run.x < goal.left ? { kind: "fellShort", by: before } : { kind: "fellLong", by: after },
      );
      break;
    case "stopped":
      if (run.platform !== goal.platform || before > 0) {
        outcomes.push({ kind: "short", by: before });
      } else if (after > 0) {
        outcomes.push({ kind: "long", by: after });
      }
      break;
  }
  if (outcomes.length === 0 && reference !== null && run.landedAt !== null) {
    const late = run.landedAt - reference;
    if (Math.abs(late) > SAME_TIME) {
      outcomes.push({ kind: late > 0 ? "late" : "early", at: run.landedAt, expected: reference });
    }
  }

  return outcomes.length === 0 && reachedGoal(course, run) ? [{ kind: "goal" }] : outcomes;
}

export type Problem =
  | { kind: "missing"; name: string }
  | { kind: "thrown"; error: { name: string; message: string } }
  // An outcome of the run at `rate` steps a second; no rate on a stage that runs at one.
  | { kind: "run"; outcome: Exclude<Outcome, { kind: "goal" }>; rate: number | null };

// Everything that keeps the stage from its goal; empty when it is reached.
export function problemsOf(stage: PhysicsStage, result: StageRun): Problem[] {
  if (result.error?.kind === "missing") return [{ kind: "missing", name: result.error.name }];
  if (result.error) return [{ kind: "thrown", error: result.error }];
  const withRate = stage.kind === "code" && stage.rates.length > 1;

  return result.runs.flatMap((run) =>
    outcomesOf(stage.course, run, result.reference)
      .filter((outcome) => outcome.kind !== "goal")
      .map((outcome) => ({
        kind: "run" as const,
        outcome,
        rate: withRate ? run.rate : null,
      })),
  );
}

// How far a run missed by, in metres, at which the bar is empty.
const EMPTY_AT = 8;

// How close one run came, out of 100: full at the goal, half when only its timing is off.
function scoreOf(course: Course, run: Run, reference: number | null): number {
  const outcomes = outcomesOf(course, run, reference);
  if (outcomes.some((outcome) => outcome.kind === "goal")) return 100;
  if (outcomes.every((outcome) => outcome.kind === "late" || outcome.kind === "early")) return 50;
  const miss = outcomes.reduce(
    (worst, outcome) => ("by" in outcome ? Math.max(worst, outcome.by) : worst),
    0,
  );
  if (outcomes.some((outcome) => ["flew", "timeout", "broken"].includes(outcome.kind))) return 0;

  return Math.min(90, Math.floor(100 * Math.max(0, 1 - miss / EMPTY_AT)));
}

// For the HUD's bar: the runs' mean score.
export function progressOf(
  stage: PhysicsStage,
  result: StageRun | null,
): { done: number; total: number } {
  if (!result || result.error || result.runs.length === 0) return { done: 0, total: 100 };
  const scores = result.runs.map((run) => scoreOf(stage.course, run, result.reference));

  return {
    done: Math.floor(scores.reduce((sum, score) => sum + score, 0) / scores.length),
    total: 100,
  };
}
