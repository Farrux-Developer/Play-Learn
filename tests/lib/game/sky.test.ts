import { describe, expect, it } from "vitest";
import { DOME_RADIUS, domeClouds, domeStars } from "@/lib/game/sky";

const elevation = ([x, y, z]: readonly [number, number, number]) =>
  (Math.asin(y / Math.hypot(x, y, z)) * 180) / Math.PI;

describe("the game's sky dome", () => {
  it("has a few hundred stars and sixteen clouds", () => {
    expect(domeStars).toHaveLength(500);
    expect(domeClouds).toHaveLength(16);
  });

  it("puts every star on the dome, the same way on every run", () => {
    for (const { position, brightness } of domeStars) {
      expect(Math.hypot(...position)).toBeCloseTo(DOME_RADIUS, 6);
      expect(brightness).toBeGreaterThanOrEqual(0.4);
      expect(brightness).toBeLessThanOrEqual(1);
    }
    const keys = new Set(domeStars.map(({ position }) => position.map((n) => n.toFixed(4)).join()));

    expect(keys.size).toBe(domeStars.length);
  });

  it("spreads the stars over the whole sphere: the camera looks down at the course", () => {
    const above = domeStars.filter(({ position }) => position[1] > 0).length;

    expect(above).toBeGreaterThan(domeStars.length * 0.45);
    expect(above).toBeLessThan(domeStars.length * 0.55);
  });

  it("lays the clouds below the horizon, a sea that the course floats over", () => {
    for (const { position, width, height, opacity } of domeClouds) {
      expect(Math.hypot(...position)).toBeCloseTo(DOME_RADIUS, 6);
      expect(elevation(position)).toBeGreaterThanOrEqual(-46);
      expect(elevation(position)).toBeLessThanOrEqual(-8);
      expect(width).toBeGreaterThan(height);
      expect(opacity).toBeGreaterThan(0);
      expect(opacity).toBeLessThanOrEqual(1);
    }
  });

  it("goes all the way round, so that no way the camera faces is bare", () => {
    const azimuths = domeClouds
      .map(({ position }) => (Math.atan2(position[2], position[0]) * 180) / Math.PI)
      .sort((a, b) => a - b);
    const gaps = azimuths.map((angle, index) => (azimuths[index + 1] ?? azimuths[0] + 360) - angle);

    expect(Math.max(...gaps)).toBeLessThan(60);
  });
});
