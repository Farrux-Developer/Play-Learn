import { describe, expect, it } from "vitest";
import {
  dragCarousel,
  frontOf,
  placeAt,
  restCarousel,
  stepCarousel,
  turnLeft,
  WHEEL,
} from "@/lib/hero/carousel";

const run = (seconds: number, input: Parameters<typeof stepCarousel>[2]) => {
  const carousel = restCarousel();
  for (let t = 0; t < seconds; t += 1 / 60) stepCarousel(carousel, 1 / 60, input);

  return carousel;
};

describe("the wheel of the four worlds", () => {
  it("turns by itself, and stands still while held", () => {
    expect(run(2, { chosen: null, isHeld: false, isSlowed: false }).angle).toBeGreaterThan(0.2);
    const held = restCarousel();
    held.rate = 0;
    for (let t = 0; t < 2; t += 1 / 60) {
      stepCarousel(held, 1 / 60, { chosen: null, isHeld: true, isSlowed: false });
    }
    expect(Math.abs(held.angle)).toBeLessThan(0.05);
  });

  it("brings a chosen island to the front, larger, and steps the others back", () => {
    const carousel = run(4, { chosen: "backend", isHeld: false, isSlowed: false });
    expect(Math.abs(turnLeft(carousel, "backend"))).toBeLessThan(0.01);
    expect(frontOf(carousel)).toBe("backend");
    const chosen = placeAt(carousel, 2);
    expect(chosen.scale).toBeCloseTo(WHEEL.chosen.scale, 2);
    expect(placeAt(carousel, 0).scale).toBeCloseTo(WHEEL.others.scale, 2);
  });

  it("turns by hand, and never throws faster than its limit", () => {
    const carousel = restCarousel();
    dragCarousel(carousel, 400, 400, 0.01);
    expect(carousel.angle).toBeCloseTo(Math.PI);
    expect(carousel.rate).toBeLessThanOrEqual(3);
  });
});
