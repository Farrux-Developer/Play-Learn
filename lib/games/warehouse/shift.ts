// The shifts a floor mission of Warehouse-Server runs: "Run shift" plays one, at the load slider's
// rate and with the plugs the learner pulled; "Check" runs one per rate of `checkAt`, beside the
// solution's floor on the same traffic when a rule compares with it, and once per node that a
// `survives` rule takes down. Pure, so the worker runs it and Node tests it.

import type {
  BossMission,
  BuildMission,
  CodeMission,
  FloorDraft,
  ShiftSpec,
  WarehouseMission,
} from "@/content/warehouse-schema";
import type { CodeTask } from "@/lib/code-pieces";
import { type LayoutProblem, floorOf, problemsOf } from "@/lib/games/warehouse/layout";
import { type Failure, type Run, compareWith, simulate } from "@/lib/games/warehouse/simulate";
import { type Request, requests, trafficFor } from "@/lib/games/warehouse/traffic";

export type FloorMission = BuildMission | CodeMission | BossMission;

export const isFloorMission = (mission: WarehouseMission): mission is FloorMission =>
  mission.kind === "build" || mission.kind === "code" || mission.kind === "boss";

// The requests of the shift, at a rate of the load slider when the traffic is generated.
export function trafficOf(shift: ShiftSpec, rps?: number): Request[] {
  const { traffic } = shift;
  if (traffic.kind === "arrivals") return requests(traffic.arrivals, traffic.seed);

  return trafficFor(traffic.spec, rps ?? traffic.spec.rps);
}

// The code the floor runs: the starter's, with the learner's in place of the machines the mission
// lets them write. A build mission's code is all the starter's.
export function codeOf(mission: FloorMission, draft: FloorDraft): Record<string, string> {
  const code: Record<string, string> = { ...mission.starter.code };
  const edits = mission.kind === "build" ? [] : mission.edits;
  for (const id of edits) {
    const own = draft.code?.[id];
    if (own !== undefined) code[id] = own;
  }

  return code;
}

export type ShiftOptions = { rps?: number; failures?: readonly Failure[] };

// One shift of a draft: the learner's own, or the solution, which runs all of its own code.
function runOf(
  mission: FloorMission,
  draft: FloorDraft,
  code: Readonly<Record<string, string>>,
  traffic: readonly Request[],
  failures: readonly Failure[],
): Run {
  return simulate({
    floor: floorOf(mission.blueprint, draft.pieces, draft.values),
    code,
    traffic,
    failures: [...(mission.shift.failures ?? []), ...failures],
    supplier: mission.shift.supplier,
  });
}

const solutionCode = (mission: FloorMission) => ({
  ...mission.starter.code,
  ...mission.solution.code,
});

// What the learner's code in a machine is built from (lib/code-pieces.ts).
export const taskOf = (mission: FloorMission, id: string): CodeTask => ({
  starter: mission.starter.code?.[id] ?? "",
  solution: solutionCode(mission)[id] ?? "",
});

const comparesWithReference = (mission: FloorMission) =>
  mission.rules.some((rule) => rule.kind === "reference");

export type ShiftPlay = {
  rps: number | null;
  layout: LayoutProblem[];
  traffic: Request[];
  // Compared with the solution's run when a rule asks for it.
  run: Run;
};

// "Run shift": the learner's floor at a rate, with plugs pulled.
export function playShift(
  mission: FloorMission,
  draft: FloorDraft,
  options: ShiftOptions = {},
): ShiftPlay {
  const traffic = trafficOf(mission.shift, options.rps);
  const failures = options.failures ?? [];
  let run = runOf(mission, draft, codeOf(mission, draft), traffic, failures);
  if (comparesWithReference(mission) && !run.error) {
    run = compareWith(
      run,
      runOf(mission, mission.solution, solutionCode(mission), traffic, failures),
    );
  }

  return {
    rps: options.rps ?? null,
    layout: problemsOf(mission.blueprint, draft.pieces, draft.values),
    traffic,
    run,
  };
}

// A shift run once more with one node down, for a `survives` rule.
type Survival = { node: string; fromTick: number; run: Run };

export type Trial = ShiftPlay & { survivals: Survival[] };

// "Check": the learner's floor at each rate the check runs at (once, without a load slider).
export function trialsOf(mission: FloorMission, draft: FloorDraft): Trial[] {
  const rates = mission.shift.load?.checkAt ?? [undefined];
  const code = codeOf(mission, draft);

  return rates.map((rps) => {
    const play = playShift(mission, draft, { rps });
    const survivals = play.run.error
      ? []
      : mission.rules.flatMap((rule) =>
          rule.kind === "survives"
            ? rule.nodes.map((node) => ({
                node,
                fromTick: rule.fromTick,
                run: runOf(mission, draft, code, play.traffic, [{ node, fromTick: rule.fromTick }]),
              }))
            : [],
        );

    return { ...play, survivals };
  });
}
