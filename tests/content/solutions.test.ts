// Every code and SQL task is checked the way the app checks it: its solution passes, and its
// starting text does not. HTML and CSS tasks need a browser: tests/e2e/web-tasks.spec.ts.

import * as esbuild from "esbuild-wasm";
import initSqlJs, { type SqlJsStatic } from "sql.js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { tracks } from "@/content";
import type { CodeTask, SqlTask } from "@/content/schema";
import { compileSource } from "@/lib/sandbox/compile";
import { sandboxModules } from "@/lib/sandbox/modules";
import { type CheckOutcome, failedOutcome } from "@/lib/sandbox/outcome";
import { runCodeTask } from "@/lib/sandbox/run-code";
import { runSqlTask } from "@/lib/sandbox/run-sql";
import { trackLessons } from "@/lib/tracks";

const tasks = tracks.flatMap(trackLessons).flatMap((lesson) => lesson.tasks);
const codeTasks = tasks.filter((task): task is CodeTask => task.type === "code");
const sqlTasks = tasks.filter((task): task is SqlTask => task.type === "sql");

let SQL: SqlJsStatic;

beforeAll(async () => {
  SQL = await initSqlJs();
});

afterAll(async () => {
  await esbuild.stop();
});

async function check(task: CodeTask, source: string): Promise<CheckOutcome> {
  const compiled = await compileSource(esbuild, source, task.language);
  if (!compiled.ok) return failedOutcome(compiled.error);
  const { language, tests, html } = task;

  return runCodeTask({ compiled: compiled.code, language, tests, html }, sandboxModules);
}

// What went wrong, in one line each, so a broken task is easy to find.
function problems(outcome: CheckOutcome): string[] {
  const failed = outcome.results
    .filter((result) => !result.passed)
    .map((result) => `${result.name}: ${result.message ?? ""}`);

  return outcome.error === undefined ? failed : [outcome.error];
}

describe("code tasks", () => {
  it.each(codeTasks)("$id: the solution passes every test", async (task) => {
    const outcome = await check(task, task.solution);

    expect(problems(outcome)).toEqual([]);
    expect(outcome.passed).toBe(true);
  });

  it.each(codeTasks)("$id: the starting code does not pass", async (task) => {
    expect((await check(task, task.starter)).passed).toBe(false);
  });
});

describe("SQL tasks", () => {
  it.each(sqlTasks)("$id: the solution passes and finds something", (task) => {
    const outcome = runSqlTask(SQL, task, task.solution);

    expect(problems(outcome)).toEqual([]);
    // An empty expected result would let almost any query pass.
    expect(outcome.expected?.total).toBeGreaterThan(0);
  });

  it.each(sqlTasks)("$id: the starting text does not pass", (task) => {
    expect(runSqlTask(SQL, task, task.starter).passed).toBe(false);
  });
});
