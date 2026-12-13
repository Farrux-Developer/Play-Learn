// Runs one request of Warehouse-Server, then is thrown away (runner.ts): a run that never ends is
// stopped by terminating the worker. SQL requests load sql.js and its wasm first, because the
// lock-down removes `fetch`, which the wasm needs (as lib/sandbox/runner.worker.ts does).

import type { WarehouseRequest, WarehouseResponse } from "@/lib/games/warehouse/protocol";
import { answerFloor, answerSql } from "@/lib/games/warehouse/protocol";
import { lockDown } from "@/lib/sandbox/lock-down";

// Kept before the learner's code can touch it.
const post = self.postMessage.bind(self) as (response: WarehouseResponse) => void;

async function answer(request: WarehouseRequest): Promise<WarehouseResponse> {
  if (request.kind === "shift" || request.kind === "check") {
    lockDown();

    return answerFloor(request);
  }
  const { default: initSqlJs } = await import("sql.js");
  const wasm = new URL("sql.js/dist/sql-wasm-browser.wasm", import.meta.url).href;
  const SQL = await initSqlJs({ locateFile: () => wasm });
  lockDown();

  return answerSql(SQL, request);
}

async function run(request: WarehouseRequest) {
  let response: WarehouseResponse;
  try {
    response = await answer(request);
  } catch (error) {
    response = { kind: "failed", message: error instanceof Error ? error.message : String(error) };
  }
  post(response);
}

// A promise that the learner's code forgot to handle must not stop the run.
self.addEventListener("unhandledrejection", (event) => {
  event.preventDefault();
});

self.addEventListener(
  "message",
  ({ data }: MessageEvent<WarehouseRequest>) => {
    void run(data);
  },
  { once: true },
);
