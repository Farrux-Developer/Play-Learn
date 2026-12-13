// The page's side of the sandbox: starts the workers, passes work to them, and enforces the
// time limits. For Client Components only.

import type { CodeTask, SqlTask, TestCase } from "@/content/schema";
import type { CodeChallenge } from "@/content/world-schema";
import type { CodeLanguage, CompileResult } from "@/lib/sandbox/compile";
import { type SandboxMessages, fill } from "@/lib/sandbox/messages";
import { type CheckOutcome, failedOutcome } from "@/lib/sandbox/outcome";
import type {
  CompileRequest,
  CompileResponse,
  RunRequest,
  RunResponse,
} from "@/lib/sandbox/protocol";
import type { CodeRequest } from "@/lib/sandbox/run-code";

// Downloading the sandbox on a slow connection may take a while.
const LOAD_LIMIT_MS = 60_000;
// The learner's code itself should finish at once.
export const RUN_LIMIT_MS = 5_000;

type Compiler = {
  worker: Worker;
  waiting: Map<number, (result: CompileResult) => void>;
  // What to say when the worker turns out to be of no use, in the language of the latest request:
  // the worker lives for the whole visit, and the learner may change the language meanwhile.
  offline: string;
};

let compiler: Compiler | undefined;
let lastId = 0;

function discardCompiler() {
  const current = compiler;
  compiler = undefined;
  current?.worker.terminate();
  for (const answer of current?.waiting.values() ?? []) {
    answer({ ok: false, error: current?.offline ?? "" });
  }
}

function getCompiler(messages: SandboxMessages): Compiler {
  if (compiler) {
    compiler.offline = messages.offline;

    return compiler;
  }
  const worker = new Worker(new URL("./compiler.worker.ts", import.meta.url), { type: "module" });
  const waiting: Compiler["waiting"] = new Map();
  worker.addEventListener("message", ({ data }: MessageEvent<CompileResponse>) => {
    waiting.get(data.id)?.(data.result);
    waiting.delete(data.id);
    // The next check starts a new worker, which tries to load esbuild again.
    if (data.broken) discardCompiler();
  });
  worker.addEventListener("error", discardCompiler);
  compiler = { worker, waiting, offline: messages.offline };

  return compiler;
}

function compile(
  source: string,
  language: CodeLanguage,
  messages: SandboxMessages,
): Promise<CompileResult> {
  const { worker, waiting } = getCompiler(messages);
  lastId += 1;
  const request: CompileRequest = { id: lastId, source, language, messages };

  return new Promise((resolve) => {
    const timer = setTimeout(discardCompiler, LOAD_LIMIT_MS);
    waiting.set(request.id, (result) => {
      clearTimeout(timer);
      resolve(result);
    });
    worker.postMessage(request);
  });
}

// The learner's code compiled to plain JavaScript by the visit's compiler worker, for a game that
// runs it in a worker of its own (World Workshop's TypeScript). A syntax error comes back in the
// learner's language, ready to show.
export function compileSource(
  source: string,
  language: CodeLanguage,
  messages: SandboxMessages,
): Promise<CompileResult> {
  return compile(source, language, messages);
}

// Starts the download of the compiler ahead of the first check, e.g. when an editor gets focus.
export function preloadCompiler(messages: SandboxMessages): void {
  getCompiler(messages);
}

function run(request: RunRequest): Promise<CheckOutcome> {
  const { messages } = request;

  return new Promise((resolve) => {
    const worker = new Worker(new URL("./runner.worker.ts", import.meta.url), { type: "module" });
    const finish = (outcome: CheckOutcome) => {
      clearTimeout(timer);
      worker.terminate();
      resolve(outcome);
    };
    let timer = setTimeout(() => {
      finish(failedOutcome(messages.offline));
    }, LOAD_LIMIT_MS);
    worker.addEventListener("message", ({ data }: MessageEvent<RunResponse>) => {
      if (data.type === "done") {
        finish(data.outcome);
        return;
      }
      clearTimeout(timer);
      timer = setTimeout(() => {
        finish(failedOutcome(fill(messages.timeout, { seconds: RUN_LIMIT_MS / 1000 })));
      }, RUN_LIMIT_MS);
    });
    worker.addEventListener("error", (event) => {
      finish(
        failedOutcome(
          event.message ? fill(messages.crashed, { message: event.message }) : messages.offline,
        ),
      );
    });
    worker.postMessage(request);
  });
}

export async function checkCode(
  task: CodeTask,
  source: string,
  messages: SandboxMessages,
): Promise<CheckOutcome> {
  const compiled = await compile(source, task.language, messages);
  if (!compiled.ok) return failedOutcome(compiled.error);
  const { language, tests, html } = task;

  return run({
    kind: "code",
    request: { compiled: compiled.code, language, tests, html },
    messages,
  });
}

// A level's JavaScript, with the world API at hand.
export async function checkWorldCode(
  challenge: CodeChallenge,
  source: string,
  messages: SandboxMessages,
): Promise<CheckOutcome> {
  const compiled = await compile(source, "javascript", messages);
  if (!compiled.ok) return failedOutcome(compiled.error);

  return run({
    kind: "code",
    request: {
      compiled: compiled.code,
      language: "javascript",
      tests: challenge.tests,
      world: true,
    },
    messages,
  });
}

// Coder City's JavaScript on its fixed page: the tests, or, with `capture`, one run whose page
// is reported back after the clicks.
export async function runCityCode(
  {
    source,
    language,
    html,
    tests,
    capture,
  }: {
    source: string;
    language: "javascript" | "jsx";
    html: string;
    tests: readonly TestCase[];
    capture?: CodeRequest["capture"];
  },
  messages: SandboxMessages,
): Promise<CheckOutcome> {
  const compiled = await compile(source, language, messages);
  if (!compiled.ok) return failedOutcome(compiled.error);

  return run({
    kind: "code",
    request: { compiled: compiled.code, language, tests, html, capture },
    messages,
  });
}

export function checkSql(
  task: SqlTask,
  source: string,
  messages: SandboxMessages,
): Promise<CheckOutcome> {
  const { setup, solution, check, ordered } = task;

  return run({ kind: "sql", request: { setup, solution, check, ordered }, source, messages });
}
