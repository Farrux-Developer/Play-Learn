// The course exists once for each language. Progress is saved by lesson and task id, and a
// learner may change the language at any time, so every language has the same lessons, the same
// tasks and the same answers: only the words differ.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Lesson, Task, Track, WebCheck } from "@/content/schema";
import type { Challenge, World } from "@/content/world-schema";
import { routing } from "@/i18n/routing";
import { type Course, courses } from "@/tests/content/courses";
import { withoutCode } from "@/tests/content/prose";
import { worldCourses } from "@/tests/content/worlds";

// What a check looks at is the same in every language; the text it looks for is not.
function checkShape(check: WebCheck) {
  switch (check.type) {
    case "doctype":
      return { type: check.type };
    case "element":
      return { type: check.type, selector: check.selector, count: check.count, min: check.min };
    case "text":
      return { type: check.type, selector: check.selector };
    case "attribute":
      return {
        type: check.type,
        selector: check.selector,
        name: check.name,
        hasValue: check.value !== undefined,
      };
    case "style":
      return {
        type: check.type,
        selector: check.selector,
        property: check.property,
        value: check.value,
        width: check.width,
      };
    case "columns":
      return {
        type: check.type,
        selector: check.selector,
        count: check.count,
        width: check.width,
      };
  }
}

// Everything about a task that is not its wording.
function taskShape(task: Task) {
  const shared = { id: task.id, type: task.type, hints: task.hints?.length ?? 0 };
  switch (task.type) {
    case "code":
      return {
        ...shared,
        language: task.language,
        tests: task.tests.length,
        hasPage: task.html !== undefined,
      };
    case "sql":
      return { ...shared, ordered: task.ordered ?? false, hasCheck: task.check !== undefined };
    case "web":
      return { ...shared, checks: task.checks.map(checkShape) };
    case "choice":
      return { ...shared, options: task.options.length, correct: task.correct };
    case "input":
      return shared;
    case "number":
      return { ...shared, answer: task.answer, tolerance: task.tolerance ?? 0 };
    case "order":
      return { ...shared, items: task.items.length };
  }
}

function lessonShape(lesson: Lesson) {
  return {
    id: lesson.id,
    slug: lesson.slug,
    minutes: lesson.minutes,
    tasks: lesson.tasks.map(taskShape),
    quiz: lesson.quiz.map((question) => ({
      options: question.options.length,
      correct: question.correct,
    })),
  };
}

function courseShape(tracks: readonly Track[]) {
  return tracks.map((track) => ({
    id: track.id,
    slug: track.slug,
    difficulty: track.difficulty,
    modules: track.modules.map((module) => ({
      id: module.id,
      slug: module.slug,
      lessons: module.lessons.map(lessonShape),
    })),
  }));
}

const course = (locale: string): Course => {
  const found = courses.find((candidate) => candidate.locale === locale);
  if (!found) throw new Error(`There is no course in "${locale}".`);

  return found;
};

// Every piece of text a lesson shows, its code included.
function textOf({ lessons, tracks }: Course): { where: string; text: string }[] {
  return [
    ...tracks.map((track) => ({
      where: `${track.slug}: titles`,
      text: JSON.stringify(track, (key, value: unknown) => (key === "lessons" ? undefined : value)),
    })),
    ...lessons.flatMap(({ lesson, theory }) => [
      { where: `${lesson.id}: tasks and quiz`, text: JSON.stringify(lesson) },
      { where: `${lesson.id}: theory`, text: readFileSync(theory, "utf8") },
    ]),
  ];
}

describe("the course in every language", () => {
  it("is in each language of the site", () => {
    expect(courses.map(({ locale }) => locale)).toEqual(routing.locales);
  });

  it.each(courses.map(({ locale }) => locale).filter((locale) => locale !== "ru"))(
    "has in %s the lessons, tasks and answers of the Russian course",
    (locale) => {
      expect(courseShape(course(locale).tracks)).toEqual(courseShape(course("ru").tracks));
    },
  );

  // Russian was the course's first language: a Cyrillic letter in another language's course is a
  // piece that was not translated.
  it.each(["uz", "en"])("leaves nothing in Russian in %s", (locale) => {
    const cyrillic = /[Ѐ-ӿ]/;

    expect(
      textOf(course(locale))
        .filter(({ text }) => cyrillic.test(text))
        .map(({ where }) => where),
    ).toEqual([]);
  });

  // Uzbek writes oʻ and gʻ with the letter U+02BB and the glottal stop with U+02BC. A typewriter
  // apostrophe or a quotation mark in their place looks alike and is a different character.
  it("spells Uzbek with its own apostrophes", () => {
    const stray = /[A-Za-zʻʼ]['‘’`][A-Za-z]/;

    expect(
      textOf(course("uz"))
        .filter(({ text }) => stray.test(withoutCode(text)))
        .map(({ where }) => where),
    ).toEqual([]);
  });
});

// The learning worlds follow the same rule as the course: the same levels, challenges, checks and
// solutions in every language; only the words differ.
function challengeShape(challenge: Challenge) {
  const shared = { id: challenge.id, kind: challenge.kind, hints: challenge.hints.length };
  switch (challenge.kind) {
    case "blocks":
      return {
        ...shared,
        blocks: challenge.blocks.map((block) => block.id),
        accepted: challenge.accepted,
      };
    case "web":
      return {
        ...shared,
        editable: challenge.editable,
        measure: challenge.measure,
        checks: challenge.checks.map(checkShape),
        // Comments are words, and words differ between languages.
        css: [challenge.starter.css, challenge.solution.css].map((css) =>
          css.replace(/\/\*[\s\S]*?\*\//g, ""),
        ),
      };
    case "code":
      return { ...shared, tests: challenge.tests.length };
  }
}

function worldsShape(worlds: readonly World[]) {
  return worlds.map((world) => ({
    id: world.id,
    slug: world.slug,
    levels: world.levels.map((level) => ({
      id: level.id,
      slug: level.slug,
      lessonId: level.lessonId,
      scene: level.scene,
      beats: level.mentor.map((beat) => (beat.type === "try" ? beat.scene : beat.type)),
      challenges: level.challenges.map(challengeShape),
    })),
  }));
}

const worldsOf = (locale: string) => {
  const found = worldCourses.find((candidate) => candidate.locale === locale);
  if (!found) throw new Error(`There are no worlds in "${locale}".`);

  return found.worlds;
};

describe("the worlds in every language", () => {
  it.each(["uz", "en"])("have in %s the levels, challenges and answers of Russian", (locale) => {
    expect(worldsShape(worldsOf(locale))).toEqual(worldsShape(worldsOf("ru")));
  });

  it.each(["uz", "en"])("leave nothing in Russian in %s", (locale) => {
    expect(/[Ѐ-ӿ]/.test(JSON.stringify(worldsOf(locale)))).toBe(false);
  });

  it("spell Uzbek with its own apostrophes", () => {
    const stray = /[A-Za-zʻʼ]['‘’`][A-Za-z]/;
    const texts = worldsOf("uz").flatMap((world) =>
      world.levels.flatMap((level) => [
        level.title,
        level.goal,
        ...level.mentor.map((beat) => beat.text),
        ...level.challenges.flatMap((challenge) => [
          challenge.title,
          challenge.goal,
          challenge.success,
          ...challenge.hints,
        ]),
      ]),
    );

    expect(texts.filter((text) => stray.test(withoutCode(text)))).toEqual([]);
  });
});
