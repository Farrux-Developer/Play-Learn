// The rules of the course material that types cannot express.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { difficulties } from "@/content/schema";
import { landmarkIds } from "@/lib/landmarks/tones";
import { trackLessons } from "@/lib/tracks";
import { courses, summaryHeading } from "@/tests/content/courses";

const kebabCase = /^[a-z0-9]+(-[a-z0-9]+)*$/;

function repeated(values: string[]): string[] {
  return values.filter((value, index) => values.indexOf(value) !== index);
}

// Each language's course follows the same rules.
describe.each(courses)("the course in $locale", ({ locale, tracks, folder, modules, lessons }) => {
  const tasks = lessons.flatMap(({ lesson }) => lesson.tasks);

  describe("tracks", () => {
    it("are the four directions", () => {
      expect(tracks.map((track) => track.slug)).toEqual(landmarkIds);
      for (const track of tracks) expect(track.title.length, track.slug).toBeGreaterThan(5);
    });

    it("have a known difficulty and a description", () => {
      for (const track of tracks) {
        expect(difficulties).toContain(track.difficulty);
        expect(track.description.length, track.slug).toBeGreaterThan(40);
      }
    });

    it.each(tracks)("$slug has three modules of five lessons", (track) => {
      expect(track.modules).toHaveLength(3);
      for (const part of track.modules) expect(part.lessons, part.id).toHaveLength(5);
    });
  });

  describe("ids and slugs", () => {
    it("are kebab-case", () => {
      const all = [
        ...modules.flatMap(({ module }) => [module.id, module.slug]),
        ...lessons.flatMap(({ lesson }) => [lesson.id, lesson.slug]),
        ...tasks.map((task) => task.id),
      ];

      expect(all.filter((value) => !kebabCase.test(value))).toEqual([]);
    });

    it("never repeat, because progress is keyed by them", () => {
      expect(repeated(modules.map(({ module }) => module.id))).toEqual([]);
      expect(repeated(lessons.map(({ lesson }) => lesson.id))).toEqual([]);
      expect(repeated(tasks.map((task) => task.id))).toEqual([]);
    });

    it("give each lesson of a track its own address", () => {
      for (const track of tracks) {
        expect(repeated(trackLessons(track).map((lesson) => lesson.slug))).toEqual([]);
        expect(repeated(track.modules.map((module) => module.slug))).toEqual([]);
      }
    });
  });

  describe("lessons", () => {
    it("each describe themselves and take a sensible time", () => {
      for (const { lesson } of lessons) {
        expect(lesson.title.length, lesson.id).toBeGreaterThan(5);
        expect(lesson.summary.length, lesson.id).toBeGreaterThan(30);
        expect(lesson.minutes, lesson.id).toBeGreaterThanOrEqual(15);
        expect(lesson.minutes, lesson.id).toBeLessThanOrEqual(90);
      }
    });

    it("have at least three tasks", () => {
      for (const { lesson } of lessons) {
        expect(lesson.tasks.length, lesson.id).toBeGreaterThanOrEqual(3);
      }
    });

    it("end with a quiz of exactly five questions", () => {
      for (const { lesson } of lessons) expect(lesson.quiz, lesson.id).toHaveLength(5);
    });

    it("explain their theory at length, in an MDX file next to the data", () => {
      for (const { lesson, theory } of lessons) {
        expect(existsSync(theory), `${lesson.id}: theory is missing`).toBe(true);
        const text = readFileSync(theory, "utf8");

        expect(text.length, `${lesson.id}: theory is short`).toBeGreaterThan(3000);
        expect(text.match(/^## /gm)?.length, `${lesson.id}: sections`).toBeGreaterThanOrEqual(3);
        expect(text, `${lesson.id}: summary`).toContain(`\n## ${summaryHeading[locale]}\n`);
        // The page itself provides the only first-level heading.
        expect(text.replace(/```[\s\S]*?```/g, ""), lesson.id).not.toMatch(/^# /m);
      }
    });

    it("name every column of their tables, so that a screen reader can announce each cell", () => {
      const delimiterRow = /^\|(\s*:?-+:?\s*\|)+\s*$/;

      for (const { lesson, theory } of lessons) {
        const lines = readFileSync(theory, "utf8")
          .replace(/```[\s\S]*?```/g, "")
          .split("\n");

        lines.forEach((line, index) => {
          if (!line.startsWith("|") || !delimiterRow.test(lines[index + 1] ?? "")) return;
          const headers = line.replace(/^\||\|\s*$/g, "").split("|");

          expect(
            headers.map((header) => header.trim()),
            `${lesson.id}: a column header is empty in "${line.trim()}"`,
          ).not.toContain("");
        });
      }
    });

    it("have no theory or data file that no lesson uses", () => {
      const used = new Set(
        modules.flatMap(({ track, module }) =>
          module.lessons.flatMap((lesson) =>
            ["ts", "mdx"].map((kind) => `${track.slug}/${module.slug}/${lesson.slug}.${kind}`),
          ),
        ),
      );
      const files = readdirSync(folder, { recursive: true, encoding: "utf8" })
        .map((name) => name.replaceAll("\\", "/"))
        .filter((name) => /\.(ts|mdx)$/.test(name) && !name.endsWith("index.ts"))
        // The learning worlds and the games have rules of their own: tests/content/worlds.test.ts,
        // tests/content/islands.test.ts and, for the 3D games, tests/lib/play/.
        .filter((name) => !/^(worlds|games|play)\//.test(name));

      expect(files.filter((name) => !used.has(name))).toEqual([]);
    });
  });

  describe("quizzes", () => {
    it("offer at least three different answers, one of them correct, and explain it", () => {
      for (const { lesson } of lessons) {
        for (const [index, question] of lesson.quiz.entries()) {
          const where = `${lesson.id}, question ${index + 1}`;

          expect(question.options.length, where).toBeGreaterThanOrEqual(3);
          expect(repeated(question.options), where).toEqual([]);
          expect(question.options[question.correct], where).toBeDefined();
          expect(question.prompt.trim().length, where).toBeGreaterThan(10);
          expect(question.explanation.trim().length, where).toBeGreaterThan(20);
        }
      }
    });
  });

  describe("tasks", () => {
    it("say what to do", () => {
      for (const task of tasks) {
        expect(task.title.length, task.id).toBeGreaterThan(3);
        expect(task.prompt.length, task.id).toBeGreaterThan(30);
      }
    });

    it("are mostly practised by writing, not only by choosing", () => {
      const written = tasks.filter((task) => ["code", "sql", "web"].includes(task.type));

      expect(written.length / tasks.length).toBeGreaterThan(0.75);
    });

    it("are well formed", () => {
      for (const task of tasks) {
        if (task.type === "choice") {
          expect(task.correct.length, task.id).toBeGreaterThan(0);
          expect(task.correct.length, task.id).toBeLessThan(task.options.length);
          expect(repeated(task.options), task.id).toEqual([]);
          for (const index of task.correct) expect(task.options[index], task.id).toBeDefined();
          expect(repeated(task.correct.map(String)), task.id).toEqual([]);
        }
        if (task.type === "order") {
          expect(task.items.length, task.id).toBeGreaterThanOrEqual(3);
          expect(repeated(task.items), task.id).toEqual([]);
        }
        if (task.type === "input") expect(task.accept.length, task.id).toBeGreaterThan(0);
        if (task.type === "number") expect(Number.isFinite(task.answer), task.id).toBe(true);
        if (task.type === "code") {
          expect(task.tests.length, task.id).toBeGreaterThan(0);
          expect(task.solution.trim(), task.id).not.toBe(task.starter.trim());
        }
        if (task.type === "sql") {
          expect(task.setup, task.id).toMatch(/CREATE TABLE/i);
          expect(task.solution.trim(), task.id).not.toBe(task.starter.trim());
        }
        if (task.type === "web") {
          expect(task.checks.length, task.id).toBeGreaterThan(0);
          expect(task.solution, task.id).not.toEqual(task.starter);
        }
      }
    });
  });
});
