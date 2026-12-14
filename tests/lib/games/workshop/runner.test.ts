// The page's side of the workshop, in Node with a stand-in Worker and the real esbuild in place of
// the sandbox's compiler worker: one worker per check, terminated when it answers, fails or runs
// past 5 s; the quick missions checked on the page; and every way a check can fail put in the
// learner's words.

import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { workshopMissions } from "@/content/games/workshop";
import { isWon } from "@/lib/games/workshop/judge";
import { type WorkshopMessage, type WorkshopResponse, answer } from "@/lib/games/workshop/protocol";
import type { WorkshopRequest } from "@/lib/games/workshop/run";
import { RunTimeout, checkWorkshop, limitOf, runInWorkshop } from "@/lib/games/workshop/runner";
import type { CodeLanguage } from "@/lib/sandbox/compile";
import { type SandboxMessages, fill } from "@/lib/sandbox/messages";
import { sandboxMessages } from "@/tests/helpers/messages";

vi.mock("@/lib/sandbox/client", async () => {
  const esbuild = await import("esbuild-wasm");
  const { compileSource } = await import("@/lib/sandbox/compile");

  return {
    compileSource: (source: string, language: CodeLanguage, messages: SandboxMessages) =>
      compileSource(esbuild, source, language, messages),
  };
});

afterAll(async () => {
  const esbuild = await import("esbuild-wasm");
  await esbuild.stop();
});

type Listener = (event: { data?: unknown; message?: string }) => void;

// A worker that does what the test tells it to.
class FakeWorker {
  static made: FakeWorker[] = [];
  readonly listeners = new Map<string, Listener[]>();
  readonly posted: WorkshopMessage[] = [];
  terminated = false;

  constructor(
    readonly url: URL,
    readonly options: WorkerOptions,
  ) {
    FakeWorker.made.push(this);
  }

  addEventListener(type: string, listener: Listener) {
    this.listeners.set(type, [...(this.listeners.get(type) ?? []), listener]);
  }

  postMessage(message: WorkshopMessage) {
    this.posted.push(message);
  }

  terminate() {
    this.terminated = true;
  }

  emit(type: "message" | "error", event: { data?: WorkshopResponse; message?: string }) {
    for (const listener of this.listeners.get(type) ?? []) listener(event);
  }

  // Answers the way workshop.worker.ts does.
  answer() {
    const request = this.posted.at(0);
    if (request) this.emit("message", { data: answer(request) });
  }
}

beforeEach(() => {
  FakeWorker.made = [];
  vi.stubGlobal("Worker", FakeWorker);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const messages = sandboxMessages.en;
const [gravity, , , , , delta, , , , , rewards] = workshopMissions;

// Waits until the check has compiled the code and started its worker.
async function started(): Promise<FakeWorker> {
  // esbuild's first start takes a while when other test files run beside this one.
  await vi.waitFor(
    () => {
      expect(FakeWorker.made).toHaveLength(1);
    },
    { timeout: 4_000 },
  );
  const worker = FakeWorker.made.at(0);
  if (!worker) throw new Error("no worker");

  return worker;
}

describe("runInWorkshop", () => {
  const request: WorkshopMessage = { kind: "place", mission: rewards, draft: rewards.solution };

  it("starts a module worker of its own, posts the request and ends it with the answer", async () => {
    const running = runInWorkshop(request);
    const worker = FakeWorker.made.at(0);
    expect(worker?.url.pathname).toMatch(/workshop\.worker\.ts$/);
    expect(worker?.options).toEqual({ type: "module" });
    expect(worker?.posted).toEqual([request]);
    worker?.answer();

    expect(await running).toEqual(answer(request));
    expect(worker?.terminated).toBe(true);
  });

  it("stops a worker that runs past the time limit", async () => {
    vi.useFakeTimers();
    const running = runInWorkshop(request);
    const caught = running.catch((error: unknown) => error);
    vi.advanceTimersByTime(limitOf(request) - 1);
    expect(FakeWorker.made.at(0)?.terminated).toBe(false);
    vi.advanceTimersByTime(1);

    expect(await caught).toBeInstanceOf(RunTimeout);
    expect(FakeWorker.made.at(0)?.terminated).toBe(true);
  });

  it("rejects with the worker's own error", async () => {
    const running = runInWorkshop(request);
    FakeWorker.made.at(0)?.emit("error", { message: "boom" });

    await expect(running).rejects.toThrow("boom");
    expect(FakeWorker.made.at(0)?.terminated).toBe(true);
  });
});

describe("checkWorkshop", () => {
  it("checks a slider mission on the page, with no worker", async () => {
    const request: WorkshopRequest = { kind: "tune", mission: gravity, draft: gravity.solution };
    const outcome = await checkWorkshop(request, messages);

    expect(FakeWorker.made).toEqual([]);
    expect(outcome.kind).toBe("checked");
    if (outcome.kind !== "checked") return;
    expect(isWon(gravity.goals, outcome.checked.measured)).toBe(true);
  });

  it("compiles the learner's TypeScript, then checks it in the worker", async () => {
    const checking = checkWorkshop(
      { kind: "code", mission: delta, draft: delta.solution },
      messages,
    );
    const worker = await started();
    const posted = worker.posted.at(0);
    if (posted?.kind !== "code") throw new Error("not the code");
    expect(posted.draft).not.toBe(delta.solution);
    expect(posted.draft).not.toMatch(/: number/);
    worker.answer();

    const outcome = await checking;
    expect(outcome.kind).toBe("checked");
    if (outcome.kind !== "checked") return;
    expect(isWon(delta.goals, outcome.checked.measured)).toBe(true);
    expect(worker.terminated).toBe(true);
  });

  it("says where the code does not compile, and starts no worker", async () => {
    const outcome = await checkWorkshop(
      { kind: "code", mission: delta, draft: "function move(body: Body, dt: number) {" },
      messages,
    );

    expect(outcome).toMatchObject({ kind: "failed", reason: "compile" });
    if (outcome.kind !== "failed") return;
    expect(outcome.text).toContain("Syntax error on line 1");
    expect(FakeWorker.made).toEqual([]);
  });

  it("says the code ran too long when the worker is stopped", async () => {
    vi.useFakeTimers();
    const request: WorkshopRequest = { kind: "place", mission: rewards, draft: rewards.solution };
    const checking = checkWorkshop(request, messages);
    await vi.advanceTimersByTimeAsync(limitOf(request));

    expect(await checking).toEqual({
      kind: "failed",
      reason: "timeout",
      text: fill(messages.timeout, { seconds: limitOf(request) / 1000 }),
    });
    expect(FakeWorker.made.at(0)?.terminated).toBe(true);
  });

  it("says the sandbox failed when the worker crashes or does not load", async () => {
    const request: WorkshopRequest = { kind: "place", mission: rewards, draft: rewards.solution };

    const crashing = checkWorkshop(request, messages);
    (await started()).emit("error", { message: "out of memory" });
    expect(await crashing).toEqual({
      kind: "failed",
      reason: "crashed",
      text: fill(messages.crashed, { message: "out of memory" }),
    });

    FakeWorker.made = [];
    const offline = checkWorkshop(request, messages);
    (await started()).emit("error", { message: "" });
    expect(await offline).toEqual({ kind: "failed", reason: "crashed", text: messages.offline });

    FakeWorker.made = [];
    const failing = checkWorkshop(request, messages);
    (await started()).emit("message", { data: { kind: "failed", message: "no level" } });
    expect(await failing).toEqual({
      kind: "failed",
      reason: "crashed",
      text: fill(messages.crashed, { message: "no level" }),
    });
  });
});
