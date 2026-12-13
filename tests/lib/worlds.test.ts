import { describe, expect, it } from "vitest";
import { worldsIn } from "@/content/worlds";
import {
  PLAY_PATH,
  findLevel,
  findWorld,
  levelForLesson,
  levelPath,
  worldDirection,
  worldPath,
  worldPaths,
} from "@/lib/worlds";

const worlds = worldsIn("ru");
const web = worlds[0];

describe("world addresses", () => {
  it("start at /play", () => {
    expect(PLAY_PATH).toBe("/play");
    expect(worldPath(web)).toBe("/play/web");
    expect(levelPath(web, web.levels[0])).toBe("/play/web/skeleton");
  });

  it("list the hub, then each world and its levels", () => {
    expect(worldPaths(worlds)).toEqual([
      "/play",
      "/play/web",
      "/play/web/skeleton",
      "/play/web/styles",
      "/play/web/layout",
      "/play/web/variables",
      "/play/web/loops",
    ]);
  });
});

describe("world lookups", () => {
  it("find a world by its slug", () => {
    expect(findWorld(worlds, "web")).toBe(web);
    expect(findWorld(worlds, "nope")).toBeUndefined();
  });

  it("find a level with its number and neighbours", () => {
    const found = findLevel(web, "styles");

    expect(found?.level.slug).toBe("styles");
    expect(found?.number).toBe(2);
    expect(found?.previous?.slug).toBe("skeleton");
    expect(found?.next?.slug).toBe("layout");
    expect(findLevel(web, "skeleton")?.previous).toBeUndefined();
    expect(findLevel(web, "loops")?.next).toBeUndefined();
    expect(findLevel(web, "nope")).toBeUndefined();
  });
});

describe("a world's direction", () => {
  it("is its track's island, whose colours paint its map and levels", () => {
    expect(worldDirection(web)).toBe("web");
    expect(worldDirection({ id: "game-dev" })).toBe("game-dev");
  });

  it("is the Web's for a world of no direction", () => {
    expect(worldDirection({ id: "nope" })).toBe("web");
  });
});

describe("the level of a reference lesson", () => {
  it("is found by the lesson's id", () => {
    expect(levelForLesson(worlds, "web-first-page")).toEqual({ world: web, level: web.levels[0] });
  });

  it("is missing for a lesson that no level covers", () => {
    expect(levelForLesson(worlds, "ai-what-is-ai")).toBeUndefined();
  });
});
