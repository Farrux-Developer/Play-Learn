// The page's side of the warehouse worker: one worker per run, terminated when it answers or when
// the time limit runs out. For Client Components only. After lib/games/backend/dispatcher.ts.

import type { WarehouseRequest, WarehouseResponse } from "@/lib/games/warehouse/protocol";

// The boss's whole shift, its replay with the solution and its survivals take a fraction of a
// second; code that never ends is stopped here. An SQL request's time includes loading sql.js.
export const RUN_LIMIT_MS = 5_000;

export class RunTimeout extends Error {}

export function runInWarehouse(request: WarehouseRequest): Promise<WarehouseResponse> {
  const worker = new Worker(new URL("./warehouse.worker.ts", import.meta.url), { type: "module" });

  return new Promise<WarehouseResponse>((resolve, reject) => {
    const timer = setTimeout(() => {
      worker.terminate();
      reject(new RunTimeout());
    }, RUN_LIMIT_MS);
    worker.addEventListener("message", ({ data }: MessageEvent<WarehouseResponse>) => {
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
