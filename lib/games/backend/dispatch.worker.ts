// Runs one stage's traffic through the learner's code, then is thrown away: a run that never ends
// is stopped by terminating the worker (dispatcher.ts).

import type { DispatchRequest, DispatchResponse } from "@/lib/games/backend/protocol";
import { simulate } from "@/lib/games/backend/simulate";
import { lockDown } from "@/lib/sandbox/lock-down";

// Kept before the learner's code can touch it.
const post = self.postMessage.bind(self) as (response: DispatchResponse) => void;

self.addEventListener("message", ({ data }: MessageEvent<DispatchRequest>) => {
  lockDown();
  post({ run: simulate(data.kind, data.source, data.traffic, data.reference) });
});
