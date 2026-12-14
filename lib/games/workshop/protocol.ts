// The messages between the page and the workshop worker, and what the worker makes of a request.
// `answer` holds the work itself, without the worker, so Node tests what the worker would send.

import { type CodeError, call, codeErrorOf, compile } from "@/lib/games/compile";
import type { Checked } from "@/lib/games/workshop/check";
import { type WorkshopRequest, runMission } from "@/lib/games/workshop/run";
import { type PortalFilm, paintFilm } from "@/lib/games/workshop/shade";

// A request whose code is already JavaScript (`compileRequest` in run.ts): a mission to check, or
// the portal to paint with the learner's `fragment`.
export type WorkshopMessage = WorkshopRequest | { kind: "film"; source: string };

export type WorkshopResponse =
  | { kind: "checked"; checked: Checked }
  | { kind: "film"; film: PortalFilm | null; error: CodeError | null }
  // Something other than the learner's code failed: the check itself threw.
  | { kind: "failed"; message: string };

function film(source: string): WorkshopResponse {
  try {
    const functions = compile(source, ["fragment"]);

    return {
      kind: "film",
      film: paintFilm((u, v, t) => call(functions, "fragment", u, v, t)),
      error: null,
    };
  } catch (error) {
    return { kind: "film", film: null, error: codeErrorOf(error) };
  }
}

// The worker's answer to a request. Synchronous: the learner's code runs inside it, and an error
// of theirs is part of what was checked.
export function answer(request: WorkshopMessage): WorkshopResponse {
  try {
    return request.kind === "film"
      ? film(request.source)
      : { kind: "checked", checked: runMission(request) };
  } catch (error) {
    return { kind: "failed", message: error instanceof Error ? error.message : String(error) };
  }
}
