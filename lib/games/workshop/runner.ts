// The page's side of the workshop worker: one worker per check, terminated when it answers or when
// the time limit runs out; and the whole check of a mission, from the learner's TypeScript to what
// was measured. For Client Components only.

import { RUN_LIMIT_MS, RunTimeout, runInWorker } from "@/lib/games/run-worker";
import type { Checked } from "@/lib/games/workshop/check";
import type { WorkshopMessage, WorkshopResponse } from "@/lib/games/workshop/protocol";
import { answer } from "@/lib/games/workshop/protocol";
import {
  type WorkshopRequest,
  compileRequest,
  runsInWorker,
  sourceOf,
} from "@/lib/games/workshop/run";
import type { PortalFilm } from "@/lib/games/workshop/shade";
import { compileSource } from "@/lib/sandbox/client";
import { type SandboxMessages, fill } from "@/lib/sandbox/messages";

// The longest check, the boss's attack and replay or a sweep of forty bots, takes well under a
// second; code that never ends is stopped (lib/games/run-worker.ts).
export { RunTimeout };

// A mission without the learner's code always ends: on a slow phone it may take its time.
const PATIENT_LIMIT_MS = 20_000;
const hasCode = (request: WorkshopMessage) => request.kind === "film" || sourceOf(request) !== null;

export const limitOf = (request: WorkshopMessage) =>
  hasCode(request) ? RUN_LIMIT_MS : PATIENT_LIMIT_MS;

// One request, already compiled, in a worker of its own.
export const runInWorkshop = (request: WorkshopMessage): Promise<WorkshopResponse> =>
  runInWorker(
    new Worker(new URL("./workshop.worker.ts", import.meta.url), { type: "module" }),
    request,
    limitOf(request),
  );

// What a check came to: what was measured (with the error the learner's code made, if any), or a
// sentence that says why nothing was, in the learner's language: the code did not compile, it ran
// past the time limit, or the sandbox itself failed.
export type WorkshopOutcome =
  | { kind: "checked"; checked: Checked }
  | { kind: "failed"; reason: "compile" | "timeout" | "crashed"; text: string };

// The whole check of a mission: the learner's TypeScript compiled by the sandbox's esbuild, then
// checked in the worker (code and the bots' sweeps) or on the page (everything else).
export async function checkWorkshop(
  request: WorkshopRequest,
  messages: SandboxMessages,
): Promise<WorkshopOutcome> {
  const compiled = await compileRequest(request, (source) =>
    compileSource(source, "typescript", messages),
  );
  if (!compiled.ok) return { kind: "failed", reason: "compile", text: compiled.error };
  const ready = compiled.request;
  let response: WorkshopResponse;
  try {
    response = runsInWorker(ready.mission) ? await runInWorkshop(ready) : answer(ready);
  } catch (error) {
    if (error instanceof RunTimeout) {
      return {
        kind: "failed",
        reason: "timeout",
        text: fill(messages.timeout, { seconds: limitOf(ready) / 1000 }),
      };
    }
    const message = error instanceof Error ? error.message : "";

    return {
      kind: "failed",
      reason: "crashed",
      text: message ? fill(messages.crashed, { message }) : messages.offline,
    };
  }
  if (response.kind === "checked") return response;

  return {
    kind: "failed",
    reason: "crashed",
    text:
      response.kind === "failed"
        ? fill(messages.crashed, { message: response.message })
        : messages.offline,
  };
}

// The portal painted by the learner's `fragment`, or null when their code does not compile, stops
// or never ends: the portal then keeps what it showed, and the check says what is wrong.
export async function paintPortal(
  source: string,
  messages: SandboxMessages,
): Promise<PortalFilm | null> {
  const compiled = await compileSource(source, "typescript", messages);
  if (!compiled.ok) return null;
  try {
    const response = await runInWorkshop({ kind: "film", source: compiled.code });

    return response.kind === "film" ? response.film : null;
  } catch {
    return null;
  }
}
