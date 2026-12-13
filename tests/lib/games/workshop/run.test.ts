// What the workshop's worker and page check, without the worker: every mission's request, starter
// and solution, through lib/games/workshop/run.ts and protocol.ts gives exactly what
// lib/games/workshop/check.ts gives (the check tests/content/workshop-solutions.test.ts judges),
// as an answer the page can receive; and the code reaches the check compiled.

import * as esbuild from "esbuild-wasm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { workshopMissions } from "@/content/games/workshop";
import type { Settings, WorkshopMission } from "@/content/workshop-schema";
import {
  type Checked,
  checkBoss,
  checkColliders,
  checkFormula,
  checkLoop,
  checkOrder,
  checkPlace,
  checkShader,
  checkStep,
  checkTune,
  rulesOf,
} from "@/lib/games/workshop/check";
import { deckLevel } from "@/lib/games/workshop/deck";
import { pilot, simulate } from "@/lib/games/workshop/engine";
import { isWon } from "@/lib/games/workshop/judge";
import { type WorkshopMessage, answer } from "@/lib/games/workshop/protocol";
import {
  type WorkshopRequest,
  compileRequest,
  runMission,
  runsInWorker,
  sourceOf,
  withSource,
} from "@/lib/games/workshop/run";
import { compileSource } from "@/lib/sandbox/compile";
import { sandboxMessages } from "@/tests/helpers/messages";

afterAll(async () => {
  await esbuild.stop();
});

const [
  gravity,
  friction,
  mass,
  formula,
  loopOrder,
  delta,
  fixedStep,
  engineBug,
  feel,
  difficulty,
  rewards,
  camera,
  shader,
  colliders,
  boss,
] = workshopMissions;

// The game the boss's solution test publishes: the sample, by the stations' solutions, with the
// ghost's run as the recorded one.
const settings: Settings = {
  ...gravity.solution,
  ...friction.solution,
  ...feel.solution,
  ...camera.solution,
};
const sampleLevel = deckLevel(boss.sample);
const recorded =
  sampleLevel === null
    ? null
    : simulate(sampleLevel, rulesOf(boss.rules, settings), pilot(boss.sample.pilot));
const game = { deck: boss.sample, settings, script: recorded?.script ?? null };

type Side = "starter" | "solution";

// A mission's request with its starter's or solution's draft, the code still TypeScript.
function requestOf(mission: WorkshopMission, side: Side): WorkshopRequest {
  switch (mission.kind) {
    case "tune":
      return { kind: "tune", mission, draft: mission[side] };
    case "code":
      return { kind: "code", mission, draft: mission[side] };
    case "order":
      return { kind: "order", mission, draft: mission[side] };
    case "place":
      return { kind: "place", mission, draft: mission[side] };
    case "shader":
      return { kind: "shader", mission, draft: mission[side] };
    case "colliders":
      return { kind: "colliders", mission, draft: mission[side] };
    case "boss":
      return { kind: "boss", mission, draft: { ...mission[side], game } };
  }
}

// The learner's TypeScript as the page compiles it.
const compile = (source: string) =>
  compileSource(esbuild, source, "typescript", sandboxMessages.en);

async function compiled(request: WorkshopRequest): Promise<WorkshopMessage> {
  const result = await compileRequest(request, compile);
  if (!result.ok) throw new Error(result.error);

  return result.request;
}

// What check.ts itself says of a compiled request, called the way the solutions test calls it.
function direct(request: WorkshopMessage): Checked {
  const { mission } = request;
  switch (request.kind) {
    case "tune":
      return checkTune(request.mission, request.draft);
    case "code":
      if (request.mission.fn === "jumpSpeedFor")
        return checkFormula(request.mission, request.draft);
      if (request.mission.fn === "frame") return checkLoop(request.mission, request.draft);
      return checkStep(request.mission, request.draft);
    case "order":
      return checkOrder(request.mission, request.draft);
    case "place":
      return checkPlace(request.mission, request.draft);
    case "shader":
      return checkShader(request.mission, request.draft);
    case "colliders":
      return checkColliders(request.mission, request.draft);
    case "boss":
      return checkBoss(
        request.mission,
        { source: request.draft.source, instanced: request.draft.instanced },
        request.draft.game,
      );
    default:
      throw new Error(`no check for ${mission.id}`);
  }
}

describe("every mission, as the worker and the page check it", () => {
  const answers = new Map<string, { starter: WorkshopMessage; solution: WorkshopMessage }>();

  beforeAll(async () => {
    for (const mission of workshopMissions) {
      answers.set(mission.id, {
        starter: await compiled(requestOf(mission, "starter")),
        solution: await compiled(requestOf(mission, "solution")),
      });
    }
  });

  it.each(workshopMissions.map((mission) => [mission.id, mission] as const))(
    "%s: the solution wins, the starter does not, as check.ts says",
    (id, mission) => {
      const sides = answers.get(id);
      expect(sides).toBeDefined();
      if (!sides) return;
      for (const side of ["starter", "solution"] as const) {
        const response = answer(sides[side]);
        expect(response.kind).toBe("checked");
        if (response.kind !== "checked") return;
        expect(response.checked).toEqual(direct(sides[side]));
        expect(isWon(mission.goals, response.checked.measured), `${id} ${side}`).toBe(
          side === "solution",
        );
        // What the worker posts reaches the page as it was.
        expect(structuredClone(response)).toEqual(response);
      }
    },
  );
});

describe("the request", () => {
  it("sends the code missions, the shader, the boss and the bots' sweeps to the worker", () => {
    expect(workshopMissions.filter(runsInWorker).map((mission) => mission.id)).toEqual([
      formula.id,
      delta.id,
      fixedStep.id,
      engineBug.id,
      feel.id,
      difficulty.id,
      rewards.id,
      shader.id,
      boss.id,
    ]);
    for (const mission of [gravity, friction, mass, loopOrder, camera, colliders]) {
      expect(runsInWorker(mission), mission.id).toBe(false);
    }
  });

  it("finds the learner's code, and puts the compiled code in its place", () => {
    const code = requestOf(delta, "solution");
    expect(sourceOf(code)).toBe(delta.solution);
    expect(withSource(code, "js")).toEqual({ ...code, draft: "js" });

    const portal = requestOf(shader, "solution");
    expect(sourceOf(portal)).toBe(shader.solution.source);
    expect(withSource(portal, "js")).toEqual({
      ...portal,
      draft: { ...shader.solution, source: "js" },
    });

    const lag = requestOf(boss, "solution");
    expect(sourceOf(lag)).toBe(boss.solution.source);
    expect(withSource(lag, "js")).toEqual({
      ...lag,
      draft: { ...boss.solution, game, source: "js" },
    });

    for (const mission of [gravity, loopOrder, rewards, colliders]) {
      const request = requestOf(mission, "solution");
      expect(sourceOf(request)).toBeNull();
      expect(withSource(request, "js")).toBe(request);
    }
  });

  it("compiles only a request with code, to JavaScript without its types", async () => {
    const calls: string[] = [];
    const counting = (source: string) => {
      calls.push(source);
      return compile(source);
    };
    const order = requestOf(loopOrder, "solution");
    expect(await compileRequest(order, counting)).toEqual({ ok: true, request: order });
    expect(calls).toEqual([]);

    const result = await compileRequest(requestOf(delta, "solution"), counting);
    expect(calls).toEqual([delta.solution]);
    expect(result.ok).toBe(true);
    if (!result.ok || result.request.kind !== "code") return;
    // The starter declares the engine's types at the top; esbuild leaves none of them.
    expect(delta.solution).toMatch(/\btype\b|: number/);
    expect(result.request.draft).not.toMatch(/: number/);
    expect(result.request.draft).toContain("function move(");
  });

  it("gives back the compiler's message, in the learner's language, when the code does not compile", async () => {
    const result = await compileRequest(
      { kind: "code", mission: delta, draft: "function move(body: Body, dt: number) {" },
      compile,
    );
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toContain("line 1");
  });
});

describe("an answer", () => {
  it("carries the learner's mistake as part of the check, not as a failure", () => {
    const response = answer({ kind: "code", mission: formula, draft: "const x = 1;" });
    expect(response).toMatchObject({
      kind: "checked",
      checked: { error: { kind: "missing", name: "jumpSpeedFor" } },
    });

    const thrown = runMission({
      kind: "code",
      mission: delta,
      draft: 'function move() { throw new RangeError("too fast"); }',
    });
    expect(thrown.error).toEqual({ kind: "thrown", name: "RangeError", message: "too fast" });
  });

  it("says the check itself failed when it throws", () => {
    const broken = { kind: "tune", mission: { ...gravity, level: undefined }, draft: {} };
    const response = answer(broken as unknown as WorkshopMessage);
    expect(response.kind).toBe("failed");
  });
});
