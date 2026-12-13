// The messages between the page and the workshop worker, and what the worker makes of a request.
// `answer` holds the work itself, without the worker, so Node tests what the worker would send.

import type { Checked } from "@/lib/games/workshop/check";
import { type WorkshopRequest, runMission } from "@/lib/games/workshop/run";

// A request whose code is already JavaScript (`compileRequest` in run.ts).
export type WorkshopMessage = WorkshopRequest;

export type WorkshopResponse =
  | { kind: "checked"; checked: Checked }
  // Something other than the learner's code failed: the check itself threw.
  | { kind: "failed"; message: string };

// The worker's answer to a request. Synchronous: the learner's code runs inside it, and an error
// of theirs is part of what was checked.
export function answer(request: WorkshopMessage): WorkshopResponse {
  try {
    return { kind: "checked", checked: runMission(request) };
  } catch (error) {
    return { kind: "failed", message: error instanceof Error ? error.message : String(error) };
  }
}
