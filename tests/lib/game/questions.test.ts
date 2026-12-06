import { describe, expect, it } from "vitest";
import { tracksIn } from "@/content";
import type { Lesson, Track } from "@/content/schema";
import {
  currentTrack,
  passedLessons,
  questionPool,
  shuffled,
  trackOutline,
} from "@/lib/game/questions";

const lesson = (id: string): Lesson => ({
  id,
  slug: id,
  title: `Урок ${id}`,
  summary: "",
  minutes: 5,
  tasks: [],
  quiz: [1, 2].map((number) => ({
    prompt: `${id}, вопрос ${number}`,
    options: ["да", "нет"],
    correct: 0,
    explanation: "",
  })),
});
const track = (slug: string, lessons: string[][]): Track => ({
  id: slug,
  slug,
  title: slug,
  description: "",
  difficulty: "beginner",
  modules: lessons.map((ids, index) => ({
    id: `${slug}-${index}`,
    slug: `module-${index}`,
    title: "",
    description: "",
    lessons: ids.map(lesson),
  })),
});
const web = track("web", [["web-a", "web-b"], ["web-c"]]);
const ai = track("ai", [["ai-a"]]);
const time = "2026-12-05T10:00:00.000Z";

describe("questionPool", () => {
  it("holds the quiz questions of the lessons whose quiz is passed", () => {
    const pool = questionPool(web, { "web-a": time, "web-c": time, "ai-a": time });

    expect(pool.isWarmUp).toBe(false);
    expect(pool.questions.map((question) => question.id)).toEqual([
      "web-a:0",
      "web-a:1",
      "web-c:0",
      "web-c:1",
    ]);
    expect(pool.questions[0].lessonTitle).toBe("Урок web-a");
    expect(pool.questions[0].prompt).toBe("web-a, вопрос 1");
  });

  it("warms up with the first lesson when nothing is passed", () => {
    const pool = questionPool(web, { "ai-a": time });

    expect(pool.isWarmUp).toBe(true);
    expect(pool.questions.map((question) => question.id)).toEqual(["web-a:0", "web-a:1"]);
  });

  it("has questions for every real track, passed or not", () => {
    for (const real of tracksIn("ru")) {
      expect(questionPool(real, {}).questions).toHaveLength(5);
    }
  });
});

describe("shuffled", () => {
  it("keeps every item, in the order the random numbers decide", () => {
    const items = ["a", "b", "c", "d"];

    expect(shuffled(items, () => 0)).toEqual(["b", "c", "d", "a"]);
    expect(shuffled(items, () => 0.999)).toEqual(items);
    expect(items).toEqual(["a", "b", "c", "d"]);
  });
});

describe("the lobby's outline of a track", () => {
  const outlines = [web, ai].map(trackOutline);

  it("lists the lessons without their tasks and questions", () => {
    expect(outlines[0]).toEqual({
      id: "web",
      slug: "web",
      title: "web",
      lessons: ["web-a", "web-b", "web-c"].map((id) => ({ id, slug: id, title: `Урок ${id}` })),
    });
  });

  it("counts the lessons whose quiz is passed", () => {
    expect(passedLessons(outlines[0], { "web-b": time, "ai-a": time })).toBe(1);
  });

  it("picks the track of the latest passed quiz, or the first track", () => {
    const later = "2026-12-06T10:00:00.000Z";

    expect(currentTrack(outlines, {})).toBe("web");
    expect(currentTrack(outlines, { "web-a": time, "ai-a": later })).toBe("ai");
    expect(currentTrack(outlines, { "web-a": later, "ai-a": time })).toBe("web");
    expect(currentTrack([], {})).toBeUndefined();
  });
});
