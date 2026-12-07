import { describe, expect, it } from "vitest";
import { levelStates, worldMap } from "@/lib/world/map";

const levels = ["a", "b", "c", "d", "e"].map((id) => ({ id }));
const at = "2026-12-06T10:00:00.000Z";

describe("the states of a world's levels", () => {
  it("makes the first level next when none is won, and locks nothing", () => {
    expect(levelStates(levels, {})).toEqual(["next", "open", "open", "open", "open"]);
  });

  it("makes the first level not won next, wherever it is", () => {
    expect(levelStates(levels, { a: at, b: at })).toEqual(["won", "won", "next", "open", "open"]);
    expect(levelStates(levels, { b: at, d: at })).toEqual(["next", "won", "open", "won", "open"]);
  });

  it("has no next level once all are won", () => {
    const won = Object.fromEntries(levels.map(({ id }) => [id, at]));

    expect(levelStates(levels, won)).toEqual(["won", "won", "won", "won", "won"]);
  });

  it("ignores facts of levels that are not in the world", () => {
    expect(levelStates(levels, { "quest-web-1": at })[0]).toBe("next");
  });
});

describe("the map of a world", () => {
  it("lays the islands out in a chain from left to right", () => {
    const { islands } = worldMap(5);

    expect(islands).toHaveLength(5);
    for (let index = 1; index < islands.length; index++) {
      expect(islands[index][0]).toBeGreaterThan(islands[index - 1][0]);
    }
    // Centred, so the camera looks at the middle of the chain.
    expect(islands[0][0]).toBeCloseTo(-islands[4][0]);
  });

  it("keeps neighbours apart, so that no two islands overlap", () => {
    const { islands, radius } = worldMap(5);

    for (let index = 1; index < islands.length; index++) {
      const [x1, , z1] = islands[index - 1];
      const [x2, , z2] = islands[index];
      expect(Math.hypot(x2 - x1, z2 - z1)).toBeGreaterThan(radius * 2.5);
    }
  });

  it("joins each island to the next with a path that starts and ends at their tops", () => {
    const { islands, paths } = worldMap(5);

    expect(paths).toHaveLength(4);
    for (const [index, path] of paths.entries()) {
      expect(path[0][0]).toBeCloseTo(islands[index][0]);
      expect(path.at(-1)?.[0]).toBeCloseTo(islands[index + 1][0]);
      // The path arcs above the islands.
      expect(Math.max(...path.map(([, y]) => y))).toBeGreaterThan(islands[index][1]);
    }
  });
});
