// Trains the pet off the page's thread, so the page stays responsive however long the training
// runs; the page terminates the worker once it answers, or when it takes too long.

import { train } from "@/lib/games/ai/network";
import type { TrainRequest, TrainResponse } from "@/lib/games/ai/protocol";

self.addEventListener("message", ({ data }: MessageEvent<TrainRequest>) => {
  const response: TrainResponse = { training: train(data.settings, data.fruit, data.check) };
  self.postMessage(response);
});
