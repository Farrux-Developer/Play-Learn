import { describe, expect, it } from "vitest";
import { directionIds, directions, parseDirections } from "@/lib/content";

describe("directions", () => {
  it("lists the four directions in order", () => {
    expect(directions.map((direction) => direction.title)).toEqual([
      "Web",
      "AI",
      "Backend",
      "Game Dev",
    ]);
  });

  it("gives each known direction id exactly once", () => {
    expect(directions.map((direction) => direction.id)).toEqual(directionIds);
  });

  it("rejects an unknown direction id, so no island is silently missing", () => {
    expect(() => parseDirections([{ id: "devops", title: "DevOps" }])).toThrow(/devops/);
  });
});
