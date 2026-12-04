import { Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { type DirectionId, directionIds } from "@/lib/content";
import { islandLayouts, PATH_ANCHOR_Y, PATH_STROKE, pathLinks, STAGE } from "@/lib/hero/layout";
import { pathPoints, pathStroke } from "@/lib/hero/paths";

function anchor(id: DirectionId) {
  const [x, y, z] = islandLayouts[id].position;

  return new Vector3(x, y + PATH_ANCHOR_Y, z);
}

describe("paths between islands", () => {
  it("connect every island", () => {
    const reached = new Set<DirectionId>(["web"]);
    // Walk the links until a pass finds no new island.
    let before = 0;
    while (reached.size > before) {
      before = reached.size;
      for (const [from, to] of pathLinks) {
        if (reached.has(from) || reached.has(to)) reached.add(from).add(to);
      }
    }

    expect([...reached].sort()).toEqual([...directionIds].sort());
  });

  it("start and end on their islands", () => {
    const points = pathPoints("web", "ai");

    expect(points[0]).toEqual(anchor("web"));
    expect(points.at(-1)).toEqual(anchor("ai"));
  });

  it("arch upward in the middle", () => {
    const points = pathPoints("web", "game-dev", 10);
    const straight = (anchor("web").y + anchor("game-dev").y) / 2;

    expect(points).toHaveLength(11);
    expect(points[5]?.y).toBeGreaterThan(straight + 0.3);
  });
});

describe("pathStroke", () => {
  it("draws the paths in 3D as thick as the illustration does at the same size", () => {
    expect(pathStroke(STAGE.width)).toEqual({ glow: PATH_STROKE.glow, line: PATH_STROKE.line });
    expect(pathStroke(STAGE.width / 2)).toEqual({
      glow: PATH_STROKE.glow / 2,
      line: PATH_STROKE.line / 2,
    });
  });
});
