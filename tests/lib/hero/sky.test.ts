import { Vector3 } from "three";
import { describe, expect, it, vi } from "vitest";
import { createRestingCamera, stageFraction } from "@/lib/hero/camera";
import { islandLayouts } from "@/lib/hero/layout";
import { clouds, stars } from "@/lib/hero/sky";

const camera = createRestingCamera();
const distance = ([x, y, z]: readonly [number, number, number]) =>
  camera.position.distanceTo(new Vector3(x, y, z));
const farthestIsland = Math.max(
  ...Object.values(islandLayouts).map(({ position }) => distance(position)),
);

describe("the hero's sky", () => {
  it("has 64 stars and two banks of three clouds", () => {
    expect(stars).toHaveLength(64);
    expect(clouds).toHaveLength(6);
  });

  it("is the same on every run", async () => {
    vi.resetModules();
    const again = await import("@/lib/hero/sky");

    expect(again.stars).toEqual(stars);
    expect(again.clouds).toEqual(clouds);
  });

  it("puts every star and cloud behind the islands and inside the stage with a margin", () => {
    for (const { position } of [...stars, ...clouds]) {
      const { x, y } = stageFraction(new Vector3(...position), camera);

      expect(distance(position)).toBeGreaterThan(farthestIsland + 3);
      expect(x).toBeGreaterThanOrEqual(-0.15);
      expect(x).toBeLessThanOrEqual(1.15);
      expect(y).toBeGreaterThanOrEqual(-0.15);
      expect(y).toBeLessThanOrEqual(1.15);
    }
  });

  it("has sizes and brightnesses a picture can use", () => {
    for (const { size, brightness } of stars) {
      expect(size).toBeGreaterThan(0.3);
      expect(size).toBeLessThan(2);
      expect(brightness).toBeGreaterThan(0.3);
      expect(brightness).toBeLessThanOrEqual(1);
    }
    for (const { width, height, opacity } of clouds) {
      expect(width).toBeGreaterThan(height);
      expect(opacity).toBeGreaterThan(0);
      expect(opacity).toBeLessThanOrEqual(1);
    }
  });
});
