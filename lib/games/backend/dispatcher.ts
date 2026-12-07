// The page's side of the dispatch worker: one worker per run, terminated when it answers or when
// the time limit runs out. For Client Components only.

import type { BackendStage } from "@/content/games/backend";
import type { DispatchRequest, DispatchResponse } from "@/lib/games/backend/protocol";
import type { Run } from "@/lib/games/backend/simulate";

// The longest run of the game takes milliseconds; a loop that never ends is stopped here.
const RUN_LIMIT_MS = 5_000;

export class RunTimeout extends Error {}

export function dispatchInWorker(stage: BackendStage, source: string): Promise<Run> {
  const worker = new Worker(new URL("./dispatch.worker.ts", import.meta.url), { type: "module" });

  return new Promise<Run>((resolve, reject) => {
    const timer = setTimeout(() => {
      worker.terminate();
      reject(new RunTimeout());
    }, RUN_LIMIT_MS);
    worker.addEventListener("message", ({ data }: MessageEvent<DispatchResponse>) => {
      clearTimeout(timer);
      worker.terminate();
      resolve(data.run);
    });
    worker.addEventListener("error", (event) => {
      clearTimeout(timer);
      worker.terminate();
      reject(new Error(event.message));
    });
    const request: DispatchRequest = {
      kind: stage.kind,
      source,
      traffic: stage.traffic,
      reference: stage.solution,
    };
    worker.postMessage(request);
  });
}
