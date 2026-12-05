// Probe only: checks the lessons translated so far, before their languages are wired in.
import { existsSync, readFileSync } from "node:fs";
import * as esbuild from "esbuild-wasm";
import initSqlJs, { type SqlJsStatic } from "sql.js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { tracksIn } from "@/content";
import type { CodeTask, Lesson, SqlTask, Task, WebCheck } from "@/content/schema";
import { compileSource } from "@/lib/sandbox/compile";
import { sandboxModules } from "@/lib/sandbox/modules";
import { type CheckOutcome, failedOutcome } from "@/lib/sandbox/outcome";
import { runCodeTask } from "@/lib/sandbox/run-code";
import { runSqlTask } from "@/lib/sandbox/run-sql";
import { trackLessons } from "@/lib/tracks";
import { withoutCode } from "@/tests/content/prose";
import { sandboxMessages } from "@/tests/helpers/messages";

const files = import.meta.glob<Record<string, unknown>>("/content/{uz,en}/*/*/*.ts", { eager: true });
const summary = { uz: "Eng muhimi", en: "Key points" } as const;
const russian = new Map(tracksIn("ru").flatMap(trackLessons).map((lesson) => [lesson.id, lesson]));

function checkShape(check: WebCheck) {
  switch (check.type) {
    case "doctype": return { type: check.type };
    case "element": return { type: check.type, selector: check.selector, count: check.count, min: check.min };
    case "text": return { type: check.type, selector: check.selector };
    case "attribute": return { type: check.type, selector: check.selector, name: check.name, hasValue: check.value !== undefined };
    case "style": return { type: check.type, selector: check.selector, property: check.property, value: check.value, width: check.width };
    case "columns": return { type: check.type, selector: check.selector, count: check.count, width: check.width };
  }
}
function taskShape(task: Task) {
  const shared = { id: task.id, type: task.type, hints: task.hints?.length ?? 0 };
  switch (task.type) {
    case "code": return { ...shared, language: task.language, tests: task.tests.length, hasPage: task.html !== undefined };
    case "sql": return { ...shared, ordered: task.ordered ?? false, hasCheck: task.check !== undefined };
    case "web": return { ...shared, checks: task.checks.map(checkShape) };
    case "choice": return { ...shared, options: task.options.length, correct: task.correct };
    case "input": return shared;
    case "number": return { ...shared, answer: task.answer, tolerance: task.tolerance ?? 0 };
    case "order": return { ...shared, items: task.items.length };
  }
}
const lessonShape = (lesson: Lesson) => ({
  id: lesson.id, slug: lesson.slug, minutes: lesson.minutes, tasks: lesson.tasks.map(taskShape),
  quiz: lesson.quiz.map((question) => ({ options: question.options.length, correct: question.correct })),
});

const translated = Object.entries(files)
  .filter(([path]) => !path.endsWith("/index.ts"))
  .map(([path, module]) => {
    const locale = path.split("/")[2] as "uz" | "en";
    const lesson = Object.values(module).find((value): value is Lesson => typeof value === "object" && value !== null && "quiz" in value);
    if (!lesson) throw new Error(`${path} exports no lesson.`);
    return { name: `${locale} ${lesson.id}`, locale, lesson, path, theory: `.${path.replace(/\.ts$/, ".mdx")}` };
  });

let SQL: SqlJsStatic;
beforeAll(async () => { SQL = await initSqlJs(); });
afterAll(async () => { await esbuild.stop(); });

async function check(task: CodeTask, source: string, locale: "uz" | "en"): Promise<CheckOutcome> {
  const messages = sandboxMessages[locale];
  const compiled = await compileSource(esbuild, source, task.language, messages);
  if (!compiled.ok) return failedOutcome(compiled.error);
  const { language, tests, html } = task;
  return runCodeTask({ compiled: compiled.code, language, tests, html }, sandboxModules, messages);
}
const problems = (outcome: CheckOutcome) => outcome.error === undefined
  ? outcome.results.filter((result) => !result.passed).map((result) => `${result.name}: ${result.message ?? ""}`)
  : [outcome.error];
const repeated = (values: string[]) => values.filter((value, index) => values.indexOf(value) !== index);

it("there are translated lessons", () => {
  console.log(`TRANSLATED ${String(translated.length)} lesson files`);
  expect(translated.length).toBeGreaterThan(0);
});

describe.each(translated)("$name", ({ locale, lesson, theory }) => {
  it("has the shape of the Russian lesson", () => {
    const source = russian.get(lesson.id);
    expect(source, "no Russian lesson with this id").toBeDefined();
    if (source) expect(lessonShape(lesson)).toEqual(lessonShape(source));
  });

  it("has its words: no Cyrillic, sensible lengths, distinct options", () => {
    const text = JSON.stringify(lesson);
    expect(/[\u0400-\u04ff]/.exec(text)?.[0]).toBeUndefined();
    expect(lesson.title.length).toBeGreaterThan(5);
    expect(lesson.summary.length).toBeGreaterThan(30);
    for (const task of lesson.tasks) {
      expect(task.title.length, task.id).toBeGreaterThan(3);
      expect(task.prompt.length, task.id).toBeGreaterThan(30);
      if (task.type === "choice") expect(repeated(task.options), task.id).toEqual([]);
      if (task.type === "order") expect(repeated(task.items), task.id).toEqual([]);
      if (task.type === "input") expect(task.accept.length, task.id).toBeGreaterThan(0);
      if (task.type === "web") {
        expect(task.solution, task.id).not.toEqual(task.starter);
        for (const item of task.checks) {
          if (item.type === "text") expect(task.solution.html.replace(/<[^>]*>/g, ""), `${task.id}: ${item.label}`).toContain(item.includes);
        }
      }
    }
    for (const [index, question] of lesson.quiz.entries()) {
      expect(repeated(question.options), `question ${String(index + 1)}`).toEqual([]);
      expect(question.prompt.trim().length).toBeGreaterThan(10);
      expect(question.explanation.trim().length).toBeGreaterThan(20);
    }
    if (locale === "uz") {
      const stray = /[A-Za-z\u02bb\u02bc]['\u2018\u2019`][A-Za-z]/.exec(withoutCode(text));
      expect(stray?.[0], `near: ${withoutCode(text).slice(Math.max(0, (stray?.index ?? 0) - 30), (stray?.index ?? 0) + 30)}`).toBeUndefined();
    }
  });

  it("has its theory", () => {
    expect(existsSync(theory), theory).toBe(true);
    const text = readFileSync(theory, "utf8");
    expect(text.length).toBeGreaterThan(3000);
    expect(text.match(/^## /gm)?.length).toBeGreaterThanOrEqual(3);
    expect(text).toContain(`\n## ${summary[locale]}\n`);
    expect(text.replace(/```[\s\S]*?```/g, "")).not.toMatch(/^# /m);
    expect(/[\u0400-\u04ff]/.exec(text)?.[0]).toBeUndefined();
    if (locale === "uz") {
      const prose = withoutCode(text);
      const stray = /[A-Za-z\u02bb\u02bc]['\u2018\u2019`][A-Za-z]/.exec(prose);
      expect(stray?.[0], `near: ${prose.slice(Math.max(0, (stray?.index ?? 0) - 30), (stray?.index ?? 0) + 30)}`).toBeUndefined();
    }
    const source = russian.get(lesson.id);
    // The same pictures of code, tables and callouts as the Russian theory.
    const ru = readFileSync(theory.replace(`/content/${locale}/`, "/content/ru/"), "utf8");
    const count = (pattern: RegExp, of: string) => of.match(pattern)?.length ?? 0;
    expect(source).toBeDefined();
    expect(count(/^```/gm, text), "code fences").toBe(count(/^```/gm, ru));
    expect(count(/^## /gm, text), "sections").toBe(count(/^## /gm, ru));
    expect(count(/<Callout /g, text), "callouts").toBe(count(/<Callout /g, ru));
    expect(count(/^\|/gm, text), "table rows").toBe(count(/^\|/gm, ru));
  });

  const codeTasks = lesson.tasks.filter((task): task is CodeTask => task.type === "code");
  const sqlTasks = lesson.tasks.filter((task): task is SqlTask => task.type === "sql");

  it.each(codeTasks)("$id: the solution passes and the starter does not", async (task) => {
    const outcome = await check(task, task.solution, locale);
    expect(problems(outcome)).toEqual([]);
    expect(outcome.passed).toBe(true);
    expect((await check(task, task.starter, locale)).passed).toBe(false);
  });

  it.each(sqlTasks)("$id: the solution passes and the starter does not", (task) => {
    const outcome = runSqlTask(SQL, task, task.solution, sandboxMessages[locale]);
    expect(problems(outcome)).toEqual([]);
    expect(outcome.expected?.total).toBeGreaterThan(0);
    expect(runSqlTask(SQL, task, task.starter, sandboxMessages[locale]).passed).toBe(false);
  });
});
