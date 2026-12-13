// The messages between the page and the warehouse worker, and what the worker makes of a request.
// `answer` holds the work itself, without the worker, so Node tests what the worker would send.

import type { SqlJsStatic } from "sql.js";
import type { FloorDraft, RaceMission, SqlMission } from "@/content/warehouse-schema";
import {
  type FloorVerdict,
  type RackProblem,
  type RaceProblem,
  type Summary,
  type Verdict,
  judgeFloor,
  judgeRace,
  judgeRack,
  summarize,
} from "@/lib/games/warehouse/judge";
import type { LayoutProblem } from "@/lib/games/warehouse/layout";
import { type RaceResult, runRace } from "@/lib/games/warehouse/race";
import {
  type FloorMission,
  type ShiftPlay,
  playShift,
  trialsOf,
} from "@/lib/games/warehouse/shift";
import type { Failure, Run } from "@/lib/games/warehouse/simulate";
import { type RackResult, runRackMission } from "@/lib/games/warehouse/sql-floor";
import { type Timeline, timelineOf } from "@/lib/games/warehouse/timeline";
import type { SandboxMessages } from "@/lib/sandbox/messages";

export type WarehouseRequest =
  // "Run shift": the learner's floor at the load slider's rate, with the plugs they pulled.
  | {
      kind: "shift";
      mission: FloorMission;
      draft: FloorDraft;
      rps?: number;
      failures?: readonly Failure[];
    }
  // "Check" of a floor mission.
  | { kind: "check"; mission: FloorMission; draft: FloorDraft }
  // A rack mission's SQL, and the race's.
  | { kind: "sql"; mission: SqlMission; source: string; messages: SandboxMessages }
  | { kind: "race"; mission: RaceMission; source: string };

// A run as the page plays it.
export type ShiftView = {
  rps: number | null;
  layout: LayoutProblem[];
  error: Run["error"];
  timeline: Timeline;
  summary: Summary;
  racks: Run["racks"];
  ledger: Run["ledger"];
};

export type WarehouseResponse =
  | { kind: "shift"; shift: ShiftView }
  | { kind: "check"; verdict: FloorVerdict; shift: ShiftView }
  | { kind: "sql"; verdict: Verdict<RackProblem>; result: RackResult }
  | { kind: "race"; verdict: Verdict<RaceProblem>; result: RaceResult }
  // Something other than the learner's code failed: sql.js did not load, say.
  | { kind: "failed"; message: string };

function viewOf({ rps, layout, run }: ShiftPlay): ShiftView {
  return {
    rps,
    layout,
    error: run.error,
    timeline: timelineOf(run),
    summary: summarize(run),
    racks: run.racks,
    ledger: run.ledger,
  };
}

// The worker's answer to a floor request. Synchronous: the learner's code runs inside it.
export function answerFloor(
  request: Extract<WarehouseRequest, { kind: "shift" | "check" }>,
): WarehouseResponse {
  if (request.kind === "shift") {
    const play = playShift(request.mission, request.draft, {
      rps: request.rps,
      failures: request.failures,
    });

    return { kind: "shift", shift: viewOf(play) };
  }
  const trials = trialsOf(request.mission, request.draft);
  const verdict = judgeFloor(request.mission, trials);
  // The run to play: the trial the verdict speaks of.
  const shown = trials.find((trial) => trial.rps === verdict.rps) ?? trials.at(0);
  if (!shown) return { kind: "failed", message: "no trial" };

  return { kind: "check", verdict, shift: viewOf(shown) };
}

// The worker's answer to an SQL request, with sql.js already loaded.
export function answerSql(
  SQL: SqlJsStatic,
  request: Extract<WarehouseRequest, { kind: "sql" | "race" }>,
): WarehouseResponse {
  if (request.kind === "sql") {
    const result = runRackMission(SQL, request.mission, request.source, request.messages);

    return { kind: "sql", verdict: judgeRack(request.mission, result), result };
  }
  const result = runRace(SQL, request.mission, request.source);

  return { kind: "race", verdict: judgeRace(request.mission, result), result };
}
