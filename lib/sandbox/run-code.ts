// Runs the learner's compiled code and the tests of a task. In the app this happens inside a
// disposable Web Worker (runner.worker.ts); the tests run it directly in Node.
//
// Every test starts from a fresh run of the code. A test snippet can use:
//   expect, logs, wait(ms), activeTimers()                  always
//   document, window, $, $$, click, type, press, submit, text   with a page
//   React, render, findElements                             with React
//   THREE                                                   when the code imports "three"
//   commands (and buildBridge, placePlank for the code)     with the world API

import type * as React from "react";
import type * as ReactDom from "react-dom";
import type * as ReactDomClient from "react-dom/client";
import type { TestCase } from "@/content/schema";
import type { CodeLanguage } from "@/lib/sandbox/compile";
import type { Page } from "@/lib/sandbox/dom";
import { describeError } from "@/lib/sandbox/errors";
import { createExpect } from "@/lib/sandbox/expect";
import { formatLog } from "@/lib/sandbox/format";
import { type SandboxMessages, fill } from "@/lib/sandbox/messages";
import type { ModuleLoaders } from "@/lib/sandbox/modules";
import {
  type CheckOutcome,
  type CheckResult,
  failedOutcome,
  outcomeOf,
} from "@/lib/sandbox/outcome";
import { type WorldCommand, createRecorder, sanitizeCommands } from "@/lib/world/commands";

export type CodeRequest = {
  compiled: string;
  language: CodeLanguage;
  tests: readonly TestCase[];
  // The page the code works with, when the task has one.
  html?: string;
  // A level of a learning world: the code may call the world API (lib/world/commands.ts).
  world?: boolean;
  // Coder City: after the code's first run, click these (the nth match of each selector), then
  // report the page's HTML as `page` (lib/games/city/).
  capture?: readonly { selector: string; nth: number }[];
};

const MAX_LINES = 200;

type TestScope = {
  // Evaluates a test snippet where the learner's declarations are visible.
  __run: (source: string, names: string) => (...values: unknown[]) => Promise<unknown>;
};

type AsyncFunctionConstructor = new (
  ...args: string[]
) => (...values: unknown[]) => Promise<unknown>;

const asyncPrototype = Object.getPrototypeOf(async () => {
  // Only the prototype of this function is needed.
}) as { constructor: AsyncFunctionConstructor };
const AsyncFunction = asyncPrototype.constructor;

function createConsole(lines: string[], messages: SandboxMessages) {
  const write = (...args: unknown[]) => {
    if (lines.length < MAX_LINES) lines.push(formatLog(args, messages));
    else if (lines.length === MAX_LINES) lines.push(messages.outputCut);
  };
  const ignore = () => {
    // Console features that only change how the browser's console looks.
  };

  return {
    write,
    console: {
      log: write,
      info: write,
      warn: write,
      error: write,
      debug: write,
      table: write,
      dir: write,
      trace: ignore,
      group: ignore,
      groupEnd: ignore,
      clear: ignore,
    },
  };
}

// Timers that die with the test they were started in, and whose errors are reported.
function createTimers() {
  const handles = new Set<ReturnType<typeof setTimeout>>();
  const errors: unknown[] = [];
  const fail = (error: unknown) => {
    errors.push(error);
  };
  const guard = (callback: unknown, args: unknown[]) => () => {
    if (typeof callback !== "function") return;
    try {
      const result: unknown = Reflect.apply(callback, undefined, args);
      if (result instanceof Promise) result.catch(fail);
    } catch (error) {
      fail(error);
    }
  };
  const clear = (handle: ReturnType<typeof setTimeout>) => {
    clearTimeout(handle);
    handles.delete(handle);
  };

  return {
    errors,
    // Intervals that were not cleared, and timeouts that have not fired yet.
    count: () => handles.size,
    globals: {
      setTimeout: (callback: unknown, delay?: number, ...args: unknown[]) => {
        const fire = guard(callback, args);
        const handle = setTimeout(() => {
          handles.delete(handle);
          fire();
        }, delay);
        handles.add(handle);
        return handle;
      },
      setInterval: (callback: unknown, delay?: number, ...args: unknown[]) => {
        const handle = setInterval(guard(callback, args), delay);
        handles.add(handle);
        return handle;
      },
      clearTimeout: clear,
      clearInterval: clear,
    },
    dispose: () => {
      for (const handle of [...handles]) clear(handle);
    },
  };
}

type Loaded = Map<string, unknown>;

// React reports errors from event handlers to `reportError`, which it looks up once, when it
// loads. So the function stays the same for every run, and only its target changes.
let reportToPage: (error: unknown) => void = () => undefined;

function forwardError(error: unknown) {
  reportToPage(error);
}

async function execute(
  compiled: string,
  loaded: Loaded,
  available: string[],
  globals: Record<string, unknown>,
  messages: SandboxMessages,
): Promise<TestScope> {
  // What `module` and `exports` mean in the compiled code.
  const commonJs = { exports: {} };
  const params: Record<string, unknown> = {
    ...globals,
    require: (name: string) => {
      if (loaded.has(name)) return loaded.get(name);
      throw new Error(fill(messages.noModule, { name, available: available.join(", ") }));
    },
    module: commonJs,
    exports: commonJs.exports,
  };
  // The braces let the code declare names that the parameters also use.
  const run = new AsyncFunction(
    ...Object.keys(params),
    `"use strict";\n{\n${compiled}\n;return { __run: (__source, __names) => ` +
      `eval("(async function (" + __names + ") {\\n" + __source + "\\n})") };\n}`,
  );
  const scope = (await run(...Object.values(params))) as Partial<TestScope> | undefined;
  if (typeof scope?.__run !== "function") {
    throw new Error(messages.topLevelReturn);
  }

  return scope as TestScope;
}

export async function runCodeTask(
  { compiled, language, tests, html, world, capture }: CodeRequest,
  loaders: ModuleLoaders,
  // The words of failed checks and of printed values, in the learner's language.
  messages: SandboxMessages,
  // Called when everything is loaded and the learner's code is about to run.
  onStart?: () => void,
): Promise<CheckOutcome> {
  const imported = [...compiled.matchAll(/\brequire\("([^"]+)"\)/g)].map(([, name]) => name);
  const usesReact =
    language === "jsx" || language === "tsx" || imported.some((name) => name.startsWith("react"));
  const wanted = new Set(
    usesReact ? [...imported, "react", "react-dom", "react-dom/client"] : imported,
  );

  if (usesReact) Reflect.set(globalThis, "reportError", forwardError);
  const dom = html !== undefined || usesReact ? await import("@/lib/sandbox/dom") : undefined;
  const openPage = (output: (line: string) => void) => {
    const page = dom?.createPage(html ?? "", output, messages);
    if (!page) return undefined;
    // React finds the page through these globals.
    const previous = { window: globalThis.window, document: globalThis.document };
    Reflect.set(globalThis, "window", page.window);
    Reflect.set(globalThis, "document", page.document);
    reportToPage = page.report;

    return {
      page,
      close: () => {
        Reflect.set(globalThis, "window", previous.window);
        Reflect.set(globalThis, "document", previous.document);
      },
    };
  };

  // React checks for a page while it loads, so one must be open.
  const first = openPage(() => undefined);
  const loaded: Loaded = new Map();
  for (const [name, load] of Object.entries(loaders)) {
    if (wanted.has(name)) loaded.set(name, await load());
  }
  const reactKit = usesReact ? await import("@/lib/sandbox/react") : undefined;
  first?.close();
  const available = Object.keys(loaders);
  onStart?.();

  const results: CheckResult[] = [];
  let ownLogs: string[] = [];
  // What the code asked the world to do on its first run, for the scene to replay.
  let firstCommands: WorldCommand[] | undefined;
  // What the page held after the code's first run and the clicks of `capture`.
  let captured: string | undefined;
  // A task without tests still runs the code once, to show its output and errors.
  const cases: readonly (TestCase | undefined)[] = tests.length > 0 ? tests : [undefined];

  for (const [index, test] of cases.entries()) {
    const lines: string[] = [];
    const { console, write } = createConsole(lines, messages);
    const timers = createTimers();
    const recorder = world ? createRecorder() : undefined;
    // The learner gets the API only; the tests read a copy of what it recorded.
    const worldGlobals = recorder ? recorder.api : {};
    const opened = openPage(write);
    const page: Page | undefined = opened?.page;
    const react =
      reactKit && page
        ? reactKit.createReactKit(
            {
              react: loaded.get("react") as typeof React,
              reactDom: loaded.get("react-dom") as typeof ReactDom,
              client: loaded.get("react-dom/client") as typeof ReactDomClient,
            },
            page,
          )
        : undefined;
    try {
      let scope: TestScope;
      try {
        scope = await execute(
          compiled,
          loaded,
          available,
          { ...page?.globals, ...timers.globals, ...worldGlobals, console },
          messages,
        );
        page?.takeError();
      } catch (error) {
        return failedOutcome(describeError(error, messages), lines);
      }
      const before = lines.length;
      if (index === 0) {
        ownLogs = lines.slice(0, before);
        firstCommands = recorder ? sanitizeCommands(recorder.commands) : undefined;
        if (capture && page && dom) {
          try {
            // React renders a moment after the code asked it to.
            await dom.settle();
            for (const { selector, nth } of capture) {
              const element = [...page.document.querySelectorAll(selector)].at(nth);
              if (element) await page.actions.click(element);
            }
            await dom.settle();
            page.takeError();
          } catch (error) {
            return failedOutcome(describeError(error, messages), lines);
          }
          captured = page.document.body.innerHTML;
        }
      }
      if (!test) continue;

      try {
        const helpers: Record<string, unknown> = {
          ...page?.helpers,
          ...react?.helpers,
          ...(loaded.has("three") ? { THREE: loaded.get("three") } : {}),
          ...(recorder ? { commands: sanitizeCommands(recorder.commands) } : {}),
          expect: createExpect(messages),
          logs: lines,
          activeTimers: timers.count,
          wait: (ms: number) => new Promise((resolve) => setTimeout(resolve, ms)),
        };
        await scope.__run(test.code, Object.keys(helpers).join(","))(...Object.values(helpers));
        page?.takeError();
        if (timers.errors.length > 0) throw timers.errors[0];
        results.push({ name: test.name, passed: true, logs: lines.slice(before) });
      } catch (error) {
        results.push({
          name: test.name,
          passed: false,
          message: describeError(timers.errors[0] ?? error, messages),
          logs: lines.slice(before),
        });
      }
    } finally {
      timers.dispose();
      await react?.dispose();
      opened?.close();
    }
  }

  const outcome = tests.length > 0 ? outcomeOf(results, ownLogs) : outcomeOf([], ownLogs);

  return {
    ...outcome,
    ...(firstCommands ? { commands: firstCommands } : {}),
    ...(captured === undefined ? {} : { page: captured }),
  };
}
