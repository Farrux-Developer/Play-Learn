// Runs one code stage's course with the learner's code, then is thrown away: code that never ends
// is stopped by terminating the worker (runner.ts).

import type { LabRequest, LabResponse } from "@/lib/games/game-dev/protocol";
import { runCode } from "@/lib/games/game-dev/run";
import { lockDown } from "@/lib/sandbox/lock-down";

// Kept before the learner's code can touch it.
const post = self.postMessage.bind(self) as (response: LabResponse) => void;

self.addEventListener("message", ({ data }: MessageEvent<LabRequest>) => {
  lockDown();
  post({ result: runCode(data.stage, data.source) });
});
