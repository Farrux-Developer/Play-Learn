// Runs one check and is then thrown away, so every run starts clean and a run that hangs can be
// stopped by terminating the worker.

import { fill } from "@/lib/sandbox/messages";
import { sandboxModules } from "@/lib/sandbox/modules";
import { type CheckOutcome, failedOutcome } from "@/lib/sandbox/outcome";
import type { RunRequest, RunResponse } from "@/lib/sandbox/protocol";
import { runCodeTask } from "@/lib/sandbox/run-code";

// Kept before the learner's code can touch it.
const post = self.postMessage.bind(self) as (response: RunResponse) => void;

// The learner's code has no use for the network, stored data, more workers, or messages to the
// page. Removing them guards against pasted code doing harm. It is a precaution, not a wall:
// the sandbox is not meant for code from strangers.
function lockDown() {
  const names = [
    "fetch",
    "XMLHttpRequest",
    "WebSocket",
    "WebTransport",
    "EventSource",
    "indexedDB",
    "caches",
    "importScripts",
    "BroadcastChannel",
    "Worker",
    "SharedWorker",
    "postMessage",
    "close",
  ];
  for (const name of names) {
    let owner: object | null = self;
    while (owner) {
      if (Object.hasOwn(owner, name)) Reflect.deleteProperty(owner, name);
      owner = Object.getPrototypeOf(owner) as object | null;
    }
    Object.defineProperty(self, name, { value: undefined, configurable: false });
  }
}

async function check(message: RunRequest, start: () => void): Promise<CheckOutcome> {
  if (message.kind === "code") {
    return runCodeTask(message.request, sandboxModules, message.messages, start);
  }

  const [{ default: initSqlJs }, { runSqlTask }] = await Promise.all([
    import("sql.js"),
    import("@/lib/sandbox/run-sql"),
  ]);
  const wasm = new URL("sql.js/dist/sql-wasm-browser.wasm", import.meta.url).href;
  const SQL = await initSqlJs({ locateFile: () => wasm });
  start();

  return runSqlTask(SQL, message.request, message.source, message.messages);
}

async function run(message: RunRequest) {
  let outcome: CheckOutcome;
  try {
    outcome = await check(message, () => {
      lockDown();
      post({ type: "started" });
    });
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    outcome = failedOutcome(fill(message.messages.checkFailed, { reason }));
  }
  try {
    post({ type: "done", outcome });
  } catch {
    // An outcome that cannot be copied to the page (whatever the learner's code left in it) is
    // sent without the scene's commands, rather than leaving the page to wait for its time limit.
    post({ type: "done", outcome: { ...outcome, commands: undefined } });
  }
}

// A promise that the learner's code forgot to handle must not stop the checks.
self.addEventListener("unhandledrejection", (event) => {
  event.preventDefault();
});

self.addEventListener(
  "message",
  (event: MessageEvent<RunRequest>) => {
    void run(event.data);
  },
  { once: true },
);
