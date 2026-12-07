import { gameIslands } from "@/lib/games/islands";
import { describe, expect, it } from "vitest";
import { tracksIn } from "@/content";
import { worldsIn } from "@/content/worlds";
import type { Lesson, Track } from "@/content/schema";
import type { World } from "@/content/world-schema";
import {
  courseXp,
  findLesson,
  findLessonById,
  findTrack,
  lessonPath,
  lessonRef,
  sitePaths,
  trackLessons,
  trackPath,
  trackSummary,
} from "@/lib/tracks";

// Every language has the same pages, so one stands for the course.
const course = tracksIn("ru");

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

describe("findLessonById", () => {
  it("finds a lesson anywhere in the course, with its track", () => {
    const found = findLessonById(tracksIn("ru"), "web-first-page");

    expect(found?.track.slug).toBe("web");
    expect(found?.lesson.slug).toBe("first-page");
  });

  it("is undefined for an unknown id", () => {
    expect(findLessonById(tracksIn("ru"), "web-nope")).toBeUndefined();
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
    // Three lessons with one task each, 3 × (50 + 30 + 20), and the island's three stages and
    // boss, 4 × 40.
    expect(courseXp(tracks, [])).toBe(460);
    // And a world of two levels, 2 × 60.
    const world = { levels: [{}, {}] } as unknown as World;
    expect(courseXp(tracks, [world])).toBe(580);
  });
});

describe("trackPath and lessonPath", () => {
  it("give the addresses of a track's page and of a lesson's page under it, from their slugs", () => {
    expect(trackPath({ slug: "web" })).toBe("/tracks/web");
    expect(lessonPath({ slug: "web" }, { slug: "first-page" })).toBe("/tracks/web/first-page");
  });
});

describe("sitePaths", () => {
  it("lists the home page, the worlds, the reference, the game, every track and every lesson", () => {
    const worlds = worldsIn("ru");
    const paths = sitePaths(course, worlds);
    const worldPages = 1 + worlds.length + worlds.flatMap((world) => world.levels).length;

    expect(paths).toHaveLength(
      3 + worldPages + gameIslands.length + course.length + course.flatMap(trackLessons).length,
    );
    expect(paths.slice(0, 4)).toEqual(["/", "/play", "/play/web", "/play/web/skeleton"]);
    expect(paths).toContain("/play/web/loops");
    expect(paths.slice(worldPages + 1, worldPages + 8)).toEqual([
      "/tracks",
      "/game",
      "/game/web",
      "/game/ai",
      "/game/backend",
      "/game/game-dev",
      "/tracks/web",
    ]);
    expect(paths).toContain("/tracks/web/first-page");
    expect(paths).toContain("/tracks/game-dev");
    expect(new Set(paths).size).toBe(paths.length);
  });

  it("follows the tracks it is given, in order, across modules", () => {
    expect(sitePaths(tracks, [])).toEqual([
      "/",
      "/play",
      "/tracks",
      "/game",
      "/game/web",
      "/game/ai",
      "/game/backend",
      "/game/game-dev",
      "/tracks/web",
      "/tracks/web/a-slug",
      "/tracks/web/b-slug",
      "/tracks/web/c-slug",
    ]);
  });
});
