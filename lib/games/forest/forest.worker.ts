// Runs one check of Neuro-Forest, then is thrown away (runner.ts): the training and the learner's
// own `mse` run here, after the sandbox's lock-down, and a run that never ends is stopped by
// terminating the worker.

import type { ForestRequest, ForestResponse } from "@/lib/games/forest/runner";
import { type Run, runMission } from "@/lib/games/forest/run";
import { lockDown } from "@/lib/sandbox/lock-down";

// Kept before the learner's code can touch it.
const post = self.postMessage.bind(self) as (response: ForestResponse) => void;

// The learner's `mse` may return anything; only what can be sent and shown leaves the worker.
function printable(run: Run): Run {
  return run.cases === undefined
    ? run
    : {
        ...run,
        cases: run.cases.map((result) => ({
          ...result,
          got: typeof result.got === "number" ? result.got : String(result.got),
        })),
      };
}

self.addEventListener(
  "message",
  ({ data }: MessageEvent<ForestRequest>) => {
    lockDown();
    post({ run: printable(runMission(data.mission, data.answer, data.oracle)) });
  },
  { once: true },
);
