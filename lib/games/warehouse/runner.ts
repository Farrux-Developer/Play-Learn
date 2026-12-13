// The page's side of the warehouse worker: one worker per run, terminated when it answers or when
// the time limit runs out. For Client Components only.

import { RunTimeout, runInWorker } from "@/lib/games/run-worker";
import type { WarehouseRequest, WarehouseResponse } from "@/lib/games/warehouse/protocol";

// The boss's whole shift, its replay with the solution and its survivals take a fraction of a
// second; code that never ends is stopped (lib/games/run-worker.ts). An SQL request's time includes
// loading sql.js.
export { RunTimeout };

export const runInWarehouse = (request: WarehouseRequest): Promise<WarehouseResponse> =>
  runInWorker(
    new Worker(new URL("./warehouse.worker.ts", import.meta.url), { type: "module" }),
    request,
  );
