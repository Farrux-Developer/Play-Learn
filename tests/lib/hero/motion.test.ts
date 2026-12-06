import { describe, expect, it } from "vitest";
import { directionIds } from "@/lib/content";
import { islandLayouts } from "@/lib/hero/layout";
import { BOB_HEIGHT, bobOffset } from "@/lib/hero/motion";

describe("bobOffset", () => {
  it("bobs no further than BOB_HEIGHT, and each island in its own time", () => {
    for (const id of directionIds) {
      const heights = Array.from({ length: 600 }, (_, tick) =>
        bobOffset(islandLayouts[id], tick / 10),
      );

      expect(Math.max(...heights.map(Math.abs))).toBeLessThanOrEqual(BOB_HEIGHT);
    }
    const starts = directionIds.map((id) => bobOffset(islandLayouts[id], 0));
    expect(new Set(starts).size).toBe(directionIds.length);
  });
});
