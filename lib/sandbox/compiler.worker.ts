// Holds esbuild-wasm. It lives as long as the page, so the compiler is downloaded and started
// once. It only transforms text: the learner's code never runs here.

import * as esbuild from "esbuild-wasm";
import { compileSource } from "@/lib/sandbox/compile";
import { fill } from "@/lib/sandbox/messages";
import type { CompileRequest, CompileResponse } from "@/lib/sandbox/protocol";

// The bundler serves the file and gives its address; it always matches the installed version.
const started = esbuild.initialize({
  wasmURL: new URL("esbuild-wasm/esbuild.wasm", import.meta.url).href,
  // This already is a worker.
  worker: false,
});

function send(response: CompileResponse) {
  self.postMessage(response);
}

async function compile({ id, source, language, messages }: CompileRequest) {
  try {
    await started;
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    send({
      id,
      broken: true,
      result: { ok: false, error: fill(messages.compilerNotLoaded, { reason }) },
    });
    return;
  }
  send({ id, result: await compileSource(esbuild, source, language, messages) });
}

self.addEventListener("message", (event: MessageEvent<CompileRequest>) => {
  void compile(event.data);
});
