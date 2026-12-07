// The page's side of the lab worker: one worker per run, terminated when it answers or when the
// time limit runs out. For Client Components only.

import type { CodeStage } from "@/content/games/game-dev";
import type { LabRequest, LabResponse } from "@/lib/games/game-dev/protocol";
import type { StageRun } from "@/lib/games/game-dev/run";

// The longest run of the game, three rates of ten seconds, takes milliseconds; code that never
// ends is stopped here.
const RUN_LIMIT_MS = 5_000;

export class RunTimeout extends Error {}

export function runInWorker(stage: CodeStage, source: string): Promise<StageRun> {
  const worker = new Worker(new URL("./lab.worker.ts", import.meta.url), { type: "module" });

  return new Promise<StageRun>((resolve, reject) => {
    const timer = setTimeout(() => {
      worker.terminate();
      reject(new RunTimeout());
    }, RUN_LIMIT_MS);
    worker.addEventListener("message", ({ data }: MessageEvent<LabResponse>) => {
      clearTimeout(timer);
      worker.terminate();
      resolve(data.result);
    });
    worker.addEventListener("error", (event) => {
      clearTimeout(timer);
      worker.terminate();
      reject(new Error(event.message));
    });
    const request: LabRequest = { stage, source };
    worker.postMessage(request);
  });
}
