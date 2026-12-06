import { describe, expect, it } from "vitest";
import { restingPose } from "@/lib/hero/camera";
import { easeInOutCubic, flightPose, recede, tintAt } from "@/lib/hero/flight";
import { RING } from "@/lib/hero/layout";

describe("the flight to an island", () => {
  it("eases in and out", () => {
    expect(easeInOutCubic(0)).toBe(0);
    expect(easeInOutCubic(0.5)).toBeCloseTo(0.5);
    expect(easeInOutCubic(1)).toBe(1);
    expect(easeInOutCubic(0.1)).toBeLessThan(0.1);
    expect(easeInOutCubic(1.5)).toBe(1);
  });

  it("starts at rest and ends just in front of the island in front", () => {
    expect(flightPose(0, 16 / 9)).toEqual(restingPose(16 / 9));

    const { position, target } = flightPose(1, 16 / 9);
    expect(position[2]).toBeGreaterThan(RING.radius + 1);
    expect(position[2]).toBeLessThan(restingPose(16 / 9).position[2]);
    expect(target[2]).toBeCloseTo(RING.radius);
  });

  it("moves the other islands away and fades them out", () => {
    expect(recede(0)).toEqual({ spread: 1, scale: 1, opacity: 1 });
    expect(recede(1).opacity).toBe(0);
    expect(recede(1).spread).toBeGreaterThan(1.5);
  });

  it("tints the scene only once the flight is under way", () => {
    expect(tintAt(0.1)).toBe(0);
    expect(tintAt(1)).toBe(1);
  });
});
