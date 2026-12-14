// The page's side of a game's worker: one worker per run, terminated when it answers or when the
// time limit runs out, so code that never ends is stopped. For Client Components only.

// Every game's longest run takes a fraction of this.
export const RUN_LIMIT_MS = 5_000;

export class RunTimeout extends Error {}

// Hands `request` to a fresh worker and gives its one answer. Rejects with RunTimeout after the
// limit, and with an Error (its message empty when the worker did not even load) when it fails.
export function runInWorker<Response>(
  worker: Worker,
  request: unknown,
  limitMs = RUN_LIMIT_MS,
): Promise<Response> {
  return new Promise<Response>((resolve, reject) => {
    const timer = setTimeout(() => {
      worker.terminate();
      reject(new RunTimeout());
    }, limitMs);
    worker.addEventListener("message", ({ data }: MessageEvent<Response>) => {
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
