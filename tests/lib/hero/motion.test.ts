import { describe, expect, it } from "vitest";
import { directionIds } from "@/lib/content";
import { islandLayouts } from "@/lib/hero/layout";
import { BOB_HEIGHT, islandPose, parallaxOffset } from "@/lib/hero/motion";

const layouts = directionIds.map((id) => islandLayouts[id]);

describe("islandPose", () => {
  it("starts in the resting pose, so that the 3D scene matches the illustration", () => {
    for (const layout of layouts) {
      expect(islandPose(layout, 0)).toEqual({ y: 0, yaw: layout.yaw });
    }
  });

  it("spins slowly: a full turn takes at least 20 seconds", () => {
    for (const layout of layouts) {
      const turned = Math.abs(islandPose(layout, 20).yaw - layout.yaw);

      expect(turned, layout.id).toBeGreaterThan(0);
      expect(turned, layout.id).toBeLessThanOrEqual(2 * Math.PI);
    }
  });

  it("bobs no further than BOB_HEIGHT", () => {
    for (const layout of layouts) {
      const heights = Array.from({ length: 600 }, (_, tick) => islandPose(layout, tick / 10).y);

      expect(Math.max(...heights.map(Math.abs)), layout.id).toBeLessThanOrEqual(BOB_HEIGHT);
      expect(Math.max(...heights), layout.id).toBeGreaterThan(BOB_HEIGHT / 2);
    }
  });
});

describe("parallaxOffset", () => {
  it("keeps the camera at rest while the pointer is centred", () => {
    const offset = parallaxOffset({ x: 0, y: 0 });

    expect(offset.x).toBeCloseTo(0);
    expect(offset.y).toBeCloseTo(0);
  });

  it("follows the pointer: right moves right, down moves down", () => {
    const offset = parallaxOffset({ x: 1, y: 1 });

    expect(offset.x).toBeGreaterThan(0);
    expect(offset.y).toBeLessThan(0);
  });

  it("goes no further than the edge of the window", () => {
    expect(parallaxOffset({ x: 5, y: -5 })).toEqual(parallaxOffset({ x: 1, y: -1 }));
  });
});
