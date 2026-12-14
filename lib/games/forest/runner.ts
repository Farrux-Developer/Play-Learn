// The page's side of the forest's worker (forest.worker.ts): a check of one mission. For Client
// Components only.

import type { ForestMission } from "@/content/forest-schema";
import type { OracleData, Run } from "@/lib/games/forest/run";
import type { ForestAnswer } from "@/lib/games/forest/source";
import { runInWorker } from "@/lib/games/run-worker";

export type ForestRequest = { mission: ForestMission; answer: ForestAnswer; oracle: OracleData };

export type ForestResponse = { run: Run };

export async function checkForest(request: ForestRequest): Promise<Run> {
  const worker = new Worker(new URL("./forest.worker.ts", import.meta.url), { type: "module" });
  const { run } = await runInWorker<ForestResponse>(worker, request);

  return run;
}
