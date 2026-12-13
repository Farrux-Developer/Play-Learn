// The page's side of the workshop worker: one worker per check, terminated when it answers or when
// the time limit runs out; and the whole check of a mission, from the learner's TypeScript to what
// was measured. For Client Components only. After lib/games/game-dev/runner.ts.

import type { Checked } from "@/lib/games/workshop/check";
import type { WorkshopMessage, WorkshopResponse } from "@/lib/games/workshop/protocol";
import { answer } from "@/lib/games/workshop/protocol";
import { type WorkshopRequest, compileRequest, runsInWorker } from "@/lib/games/workshop/run";
import { compileSource } from "@/lib/sandbox/client";
import { type SandboxMessages, fill } from "@/lib/sandbox/messages";

// The longest check, the boss's attack and replay or a sweep of forty bots, takes well under a
// second; code that never ends is stopped here.
export const RUN_LIMIT_MS = 5_000;

export class RunTimeout extends Error {}

// One request, already compiled, in a worker of its own. Rejects with RunTimeout when the time
// limit runs out, and with an Error (its message empty when the worker did not even load) when the
// worker fails.
export function runInWorkshop(request: WorkshopMessage): Promise<WorkshopResponse> {
  const worker = new Worker(new URL("./workshop.worker.ts", import.meta.url), { type: "module" });

  return new Promise<WorkshopResponse>((resolve, reject) => {
    const timer = setTimeout(() => {
      worker.terminate();
      reject(new RunTimeout());
    }, RUN_LIMIT_MS);
    worker.addEventListener("message", ({ data }: MessageEvent<WorkshopResponse>) => {
      clearTimeout(timer);
      worker.terminate();
      resolve(data);
    });
    worker.addEventListener("error", (event) => {
      clearTimeout(timer);
      worker.terminate();
      reject(new Error(event.message));
    });
    worker.postMessage(request);
  });
}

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
        text: fill(messages.timeout, { seconds: RUN_LIMIT_MS / 1000 }),
      };
    }
    const message = error instanceof Error ? error.message : "";

    return {
      kind: "failed",
      reason: "crashed",
      text: message ? fill(messages.crashed, { message }) : messages.offline,
    };
  }
  if (response.kind === "failed") {
    return {
      kind: "failed",
      reason: "crashed",
      text: fill(messages.crashed, { message: response.message }),
    };
  }

  return response;
}
