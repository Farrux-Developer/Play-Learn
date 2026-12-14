import { afterEach, describe, expect, it } from "vitest";
import { NOON, dayPart, hourLight, readHour, showHour, turned } from "@/lib/theme/daylight";

afterEach(() => {
  showHour(null);
});

describe("the light of the hour", () => {
  it("changes nothing at noon, where the server draws, nor before a scene has eased to it", () => {
    expect(hourLight(13)).toEqual(NOON);
    expect(hourLight(19, 0)).toEqual(NOON);
  });

  it("is warm at sunset and cool at night", () => {
    const [red, , blue] = hourLight(19).key;
    expect(red).toBeGreaterThan(blue);
    const night = hourLight(0).key;
    expect(night[2]).toBeGreaterThan(night[0]);
  });

  it("moves without a jump, through midnight too, and stays a tint", () => {
    for (let hour = 0; hour < 24; hour += 0.1) {
      const here = hourLight(hour);
      const next = hourLight(hour + 0.1);
      expect(Math.abs(here.turn - next.turn)).toBeLessThan(0.12);
      for (const channel of [...here.key, ...here.sky]) {
        expect(channel).toBeGreaterThan(0.7);
        expect(channel).toBeLessThan(1.2);
      }
    }
    expect(hourLight(24)).toEqual(hourLight(0));
    expect(hourLight(-1)).toEqual(hourLight(23));
  });

  it("turns a direction about the upright axis, keeping its height and its length", () => {
    const [x, y, z] = turned([3, 5, 4], 0.6);
    expect(y).toBe(5);
    expect(Math.hypot(x, z)).toBeCloseTo(5);
  });
});

describe("the hour", () => {
  it("names the part of the day", () => {
    expect([3, 8, 13, 19, 23].map(dayPart)).toEqual([
      "night",
      "morning",
      "day",
      "evening",
      "night",
    ]);
  });

  it("is the visitor's own, unless a show has set it", () => {
    expect(readHour()).toBeGreaterThanOrEqual(0);
    expect(readHour()).toBeLessThan(24);
    showHour(6.5);
    expect(readHour()).toBe(6.5);
  });
});
