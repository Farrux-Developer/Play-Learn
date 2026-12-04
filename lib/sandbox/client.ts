// The page's side of the sandbox: starts the workers, passes work to them, and enforces the
// time limits. For Client Components only.

import type { CodeTask, SqlTask } from "@/content/schema";
import type { CodeLanguage, CompileResult } from "@/lib/sandbox/compile";
import { type CheckOutcome, failedOutcome } from "@/lib/sandbox/outcome";
import type {
  CompileRequest,
  CompileResponse,
  RunRequest,
  RunResponse,
} from "@/lib/sandbox/protocol";

// Downloading the sandbox on a slow connection may take a while.
const LOAD_LIMIT_MS = 60_000;
// The learner's code itself should finish at once.
export const RUN_LIMIT_MS = 5_000;

const offline = "Песочница не загрузилась. Проверьте соединение с интернетом и попробуйте ещё раз.";

type Compiler = {
  worker: Worker;
  waiting: Map<number, (result: CompileResult) => void>;
};

let compiler: Compiler | undefined;
let lastId = 0;

function discardCompiler(error: string) {
  const current = compiler;
  compiler = undefined;
  current?.worker.terminate();
  for (const answer of current?.waiting.values() ?? []) answer({ ok: false, error });
}

function getCompiler(): Compiler {
  if (compiler) return compiler;
  const worker = new Worker(new URL("./compiler.worker.ts", import.meta.url), { type: "module" });
  const waiting: Compiler["waiting"] = new Map();
  worker.addEventListener("message", ({ data }: MessageEvent<CompileResponse>) => {
    waiting.get(data.id)?.(data.result);
    waiting.delete(data.id);
    // The next check starts a new worker, which tries to load esbuild again.
    if (data.broken) discardCompiler(offline);
  });
  worker.addEventListener("error", () => {
    discardCompiler(offline);
  });
  compiler = { worker, waiting };

  return compiler;
}

function compile(source: string, language: CodeLanguage): Promise<CompileResult> {
  const { worker, waiting } = getCompiler();
  lastId += 1;
  const request: CompileRequest = { id: lastId, source, language };

  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      discardCompiler(offline);
    }, LOAD_LIMIT_MS);
    waiting.set(request.id, (result) => {
      clearTimeout(timer);
      resolve(result);
    });
    worker.postMessage(request);
  });
}

// Starts the download of the compiler ahead of the first check, e.g. when an editor gets focus.
export function preloadCompiler(): void {
  getCompiler();
}

function run(request: RunRequest): Promise<CheckOutcome> {
  return new Promise((resolve) => {
    const worker = new Worker(new URL("./runner.worker.ts", import.meta.url), { type: "module" });
    const finish = (outcome: CheckOutcome) => {
      clearTimeout(timer);
      worker.terminate();
      resolve(outcome);
    };
    let timer = setTimeout(() => {
      finish(failedOutcome(offline));
    }, LOAD_LIMIT_MS);
    worker.addEventListener("message", ({ data }: MessageEvent<RunResponse>) => {
      if (data.type === "done") {
        finish(data.outcome);
        return;
      }
      clearTimeout(timer);
      timer = setTimeout(() => {
        finish(
          failedOutcome(
            `Код выполнялся дольше ${RUN_LIMIT_MS / 1000} секунд и был остановлен. ` +
              "Чаще всего причина — бесконечный цикл: проверьте условие выхода.",
          ),
        );
      }, RUN_LIMIT_MS);
    });
    worker.addEventListener("error", (event) => {
      finish(failedOutcome(event.message ? `Песочница остановилась: ${event.message}` : offline));
    });
    worker.postMessage(request);
  });
}

export async function checkCode(task: CodeTask, source: string): Promise<CheckOutcome> {
  const compiled = await compile(source, task.language);
  if (!compiled.ok) return failedOutcome(compiled.error);
  const { language, tests, html } = task;

  return run({ kind: "code", request: { compiled: compiled.code, language, tests, html } });
}

export function checkSql(task: SqlTask, source: string): Promise<CheckOutcome> {
  const { setup, solution, check, ordered } = task;

  return run({ kind: "sql", request: { setup, solution, check, ordered }, source });
}
