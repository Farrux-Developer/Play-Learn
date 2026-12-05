import { describe, expect, it } from "vitest";
import { tracks as course } from "@/content";
import type { Lesson, Track } from "@/content/schema";
import {
  courseXp,
  findLesson,
  findTrack,
  lessonPath,
  lessonRef,
  sitePaths,
  trackLessons,
  trackPath,
  trackSummary,
} from "@/lib/tracks";

function lesson(id: string): Lesson {
  return {
    id,
    slug: `${id}-slug`,
    title: id,
    summary: id,
    minutes: 10,
    tasks: [
      {
        id: `${id}-1`,
        type: "number",
        title: "t",
        prompt: "p",
        answer: 1,
        explanation: "e",
      },
    ],
    quiz: [],
  };
}

const tracks: Track[] = [
  {
    id: "web",
    slug: "web",
    title: "Web",
    description: "d",
    difficulty: "beginner",
    modules: [
      {
        id: "m1",
        slug: "m1",
        title: "M1",
        description: "d",
        lessons: [lesson("a"), lesson("b")],
      },
      { id: "m2", slug: "m2", title: "M2", description: "d", lessons: [lesson("c")] },
    ],
  },
];

describe("findTrack", () => {
  it("finds a track by its slug", () => {
    expect(findTrack(tracks, "web")?.title).toBe("Web");
    expect(findTrack(tracks, "nope")).toBeUndefined();
  });
});

describe("findLesson", () => {
  const [web] = tracks as [Track];

  it("finds a lesson with its module and its neighbours across modules", () => {
    const found = findLesson(web, "b-slug");

    expect(found?.lesson.id).toBe("b");
    expect(found?.module.id).toBe("m1");
    expect(found?.previous?.id).toBe("a");
    expect(found?.next?.id).toBe("c");
    expect(found?.number).toBe(2);
  });

  it("has no neighbour past either end of the track", () => {
    expect(findLesson(web, "a-slug")?.previous).toBeUndefined();
    expect(findLesson(web, "c-slug")?.next).toBeUndefined();
  });

  it("finds nothing for an unknown slug", () => {
    expect(findLesson(web, "a")).toBeUndefined();
  });
});

describe("lessonRef", () => {
  it("is what the progress rules need to know", () => {
    expect(lessonRef(lesson("a"))).toEqual({ id: "a", taskIds: ["a-1"] });
  });
});

describe("trackLessons and trackSummary", () => {
  const [web] = tracks as [Track];

  it("lists the lessons in reading order", () => {
    expect(trackLessons(web).map((entry) => entry.id)).toEqual(["a", "b", "c"]);
  });

  it("counts what a track holds", () => {
    expect(trackSummary(web)).toEqual({ modules: 2, lessons: 3, tasks: 3, minutes: 30 });
  });
});

describe("courseXp", () => {
  it("adds up everything the course can give", () => {
    // Three lessons with one task each, 3 × (50 + 30 + 20), and the game's three levels, 3 × 40.
    expect(courseXp(tracks)).toBe(420);
  });
});

describe("trackPath and lessonPath", () => {
  it("give the addresses of a track's page and of a lesson's page under it", () => {
    const [web] = tracks;
    const [first] = web ? trackLessons(web) : [];
    if (!web || !first) throw new Error("The course of this test has a track with lessons.");

    expect(trackPath(web)).toBe("/tracks/web");
    expect(lessonPath(web, first)).toBe("/tracks/web/a-slug");
  });
});

describe("sitePaths", () => {
  it("lists the home page, the catalog, the game, every track and every lesson of the course", () => {
    const paths = sitePaths(course);

    expect(paths).toHaveLength(3 + course.length + course.flatMap(trackLessons).length);
    expect(paths.slice(0, 4)).toEqual(["/", "/tracks", "/game", "/tracks/web"]);
    expect(paths).toContain("/tracks/web/first-page");
    expect(paths).toContain("/tracks/game-dev");
    expect(new Set(paths).size).toBe(paths.length);
  });

  it("follows the tracks it is given, in order, across modules", () => {
    expect(sitePaths(tracks)).toEqual([
      "/",
      "/tracks",
      "/game",
      "/tracks/web",
      "/tracks/web/a-slug",
      "/tracks/web/b-slug",
      "/tracks/web/c-slug",
    ]);
  });
});
