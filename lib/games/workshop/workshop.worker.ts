// Checks one World Workshop mission, then is thrown away (runner.ts): code that never ends is
// stopped by terminating the worker. The learner's code arrives as JavaScript, already compiled
// from their TypeScript on the page.

import { type WorkshopMessage, type WorkshopResponse, answer } from "@/lib/games/workshop/protocol";
import { lockDown } from "@/lib/sandbox/lock-down";

// Kept before the learner's code can touch it.
const post = self.postMessage.bind(self) as (response: WorkshopResponse) => void;

// A promise that the learner's code forgot to handle must not stop the check.
self.addEventListener("unhandledrejection", (event) => {
  event.preventDefault();
});

self.addEventListener(
  "message",
  ({ data }: MessageEvent<WorkshopMessage>) => {
    lockDown();
    const response = answer(data);
    try {
      post(response);
    } catch (error) {
      // Something the learner's code left in the result that cannot be copied to the page.
      post({ kind: "failed", message: error instanceof Error ? error.message : String(error) });
    }
  },
  { once: true },
);
