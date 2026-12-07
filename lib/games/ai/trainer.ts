// The page's side of the training worker: one worker per run, terminated when it answers or when
// the time limit runs out. For Client Components only.

import type { Fruit, Settings, Training } from "@/lib/games/ai/network";
import type { TrainRequest, TrainResponse } from "@/lib/games/ai/protocol";

// The longest training of the game takes a fraction of a second; a slow phone gets plenty more.
const TRAIN_LIMIT_MS = 5_000;

export class TrainingTimeout extends Error {}

export function trainInWorker(
  settings: Settings,
  fruit: readonly Fruit[],
  check: readonly Fruit[] = [],
): Promise<Training> {
  const worker = new Worker(new URL("./train.worker.ts", import.meta.url), { type: "module" });

  return new Promise<Training>((resolve, reject) => {
    const timer = setTimeout(() => {
      worker.terminate();
      reject(new TrainingTimeout());
    }, TRAIN_LIMIT_MS);
    worker.addEventListener("message", ({ data }: MessageEvent<TrainResponse>) => {
      clearTimeout(timer);
      worker.terminate();
      resolve(data.training);
    });
    worker.addEventListener("error", (event) => {
      clearTimeout(timer);
      worker.terminate();
      reject(new Error(event.message));
    });
    const request: TrainRequest = { settings, fruit, check };
    worker.postMessage(request);
  });
}
