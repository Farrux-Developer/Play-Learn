// A World Workshop mission run on the learner's draft: the request the page builds, and what
// lib/games/workshop/check.ts measures of it, the very check that
// tests/content/workshop-solutions.test.ts judges. Pure and deterministic: the worker runs it after
// the sandbox's lock-down (workshop.worker.ts), the page runs the quick missions itself, and Node
// runs every one in the tests (docs/superpowers/specs/2026-12-11-world-workshop-design.md,
// section 4).

import type {
  BossMission,
  CollidersMission,
  Piece,
  PipelineStage,
  Settings,
  ShaderMission,
  WorkshopMission,
} from "@/content/workshop-schema";
import {
  type Checked,
  type Published,
  checkBoss,
  checkColliders,
  checkFormula,
  checkLoop,
  checkOrder,
  checkPlace,
  checkShader,
  checkStep,
  checkTune,
} from "@/lib/games/workshop/check";
import type { CompileResult } from "@/lib/sandbox/compile";

type Kind = WorkshopMission["kind"];
type MissionOf<K extends Kind> = Extract<WorkshopMission, { kind: K }>;

// A mission's draft, by its kind. The code is the learner's TypeScript on the page, and the
// JavaScript esbuild made of it once compiled (`compileRequest`); the worker gets only the latter.
type Drafts = {
  tune: Settings;
  code: string;
  order: readonly PipelineStage[];
  place: readonly Piece[];
  shader: ShaderMission["starter"];
  colliders: CollidersMission["starter"];
  // The boss's pool and instancing, and the game the learner published, with the settings it plays
  // by and the run they recorded.
  boss: BossMission["starter"] & { game: Published };
};

// What to check: a mission and the learner's draft for it, of the same kind.
export type WorkshopRequest = {
  [K in Kind]: { kind: K; mission: MissionOf<K>; draft: Drafts[K] };
}[Kind];

// The check of a request. An error of the learner's code is part of the result, never thrown.
export function runMission(request: WorkshopRequest): Checked {
  switch (request.kind) {
    case "tune":
      return checkTune(request.mission, request.draft);
    case "code": {
      const { mission, draft } = request;
      switch (mission.fn) {
        case "jumpSpeedFor":
          return checkFormula(mission, draft);
        case "frame":
          return checkLoop(mission, draft);
        default:
          return checkStep(mission, draft);
      }
    }
    case "order":
      return checkOrder(request.mission, request.draft);
    case "place":
      return checkPlace(request.mission, request.draft);
    case "shader":
      return checkShader(request.mission, request.draft);
    case "colliders":
      return checkColliders(request.mission, request.draft);
    case "boss": {
      const { game, ...draft } = request.draft;
      return checkBoss(request.mission, draft, game);
    }
  }
}

// Whether a mission's check goes to the worker: every one that runs the learner's code, which may
// never end, and the bots' sweeps (workshop-feel, -difficulty and -rewards), which take longer
// than a frame. The ghost's single run, the ordering board and the colliders run on the page in a
// millisecond or two.
export function runsInWorker(mission: WorkshopMission): boolean {
  switch (mission.kind) {
    case "code":
    case "shader":
    case "boss":
    case "place":
      return true;
    case "tune":
      return mission.humans !== undefined || mission.bots !== undefined;
    case "order":
    case "colliders":
      return false;
  }
}

// The learner's code in a request, or null for a mission without code.
export function sourceOf(request: WorkshopRequest): string | null {
  switch (request.kind) {
    case "code":
      return request.draft;
    case "shader":
    case "boss":
      return request.draft.source;
    default:
      return null;
  }
}

// The request with its code replaced (by what esbuild made of it); a request without code as it is.
export function withSource(request: WorkshopRequest, source: string): WorkshopRequest {
  switch (request.kind) {
    case "code":
      return { ...request, draft: source };
    case "shader":
      return { ...request, draft: { ...request.draft, source } };
    case "boss":
      return { ...request, draft: { ...request.draft, source } };
    default:
      return request;
  }
}

// The request with the learner's TypeScript compiled to JavaScript by `compile` (the sandbox's
// esbuild: lib/sandbox/client.ts on the page, esbuild-wasm itself in Node), or the compiler's
// message when the code does not compile.
export async function compileRequest(
  request: WorkshopRequest,
  compile: (source: string) => Promise<CompileResult>,
): Promise<{ ok: true; request: WorkshopRequest } | { ok: false; error: string }> {
  const source = sourceOf(request);
  if (source === null) return { ok: true, request };
  const compiled = await compile(source);
  if (!compiled.ok) return compiled;

  return { ok: true, request: withSource(request, compiled.code) };
}
