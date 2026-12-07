// What a worker that runs the learner's code takes away from itself first.

// The learner's code has no use for the network, stored data, more workers, or messages to the
// page. Removing them guards against pasted code doing harm. It is a precaution, not a wall:
// the sandbox is not meant for code from strangers.
export function lockDown() {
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
