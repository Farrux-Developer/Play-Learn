import { describe, expect, it } from "vitest";
import { islandOrder } from "@/lib/game/islands";
import { codeAt, slideShare, tourSlides } from "@/lib/tour";
import { CITY_STEP, tourCity } from "@/lib/tour-city";

describe("the tour", () => {
  it("shows every game for ten seconds, and takes about a minute", () => {
    for (const island of islandOrder) {
      expect(tourSlides.find(({ id }) => id === island)?.seconds, island).toBe(10);
    }
    const all = tourSlides.reduce((sum, { seconds }) => sum + seconds, 0);
    expect(all).toBeGreaterThanOrEqual(50);
    expect(all).toBeLessThanOrEqual(60);
  });

  it("brings each line of code in its turn, and within its slide", () => {
    for (const slide of tourSlides) {
      const times = slide.code.map(({ at }) => at);
      expect(times).toEqual(times.toSorted((a, b) => a - b));
      for (const { at, line } of slide.code) {
        expect(at).toBeLessThan(slide.seconds);
        expect(codeAt(slide, at)).toBe(line);
      }
    }
  });

  it("fills its bars one after another", () => {
    expect([0, 1, 2].map((index) => slideShare(index, 1, 5))).toEqual([1, 0.5, 0]);
    expect(slideShare(1, 1, 99)).toBe(1);
  });

  it("builds the whole city within the city's slide", () => {
    const city = tourSlides.find(({ id }) => id === "web");
    expect(tourCity.length * CITY_STEP).toBeLessThanOrEqual(city?.seconds ?? 0);
  });
});
