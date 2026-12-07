import { describe, expect, it } from "vitest";
import { ISLAND_RADIUS, crossingPath, diorama, placeSpan, stoneX } from "@/lib/world/diorama";

const layouts = [
  { gap: 6, slots: 6 },
  { gap: 8, slots: 8 },
  { gap: 6, slots: 4 },
];

describe("the diorama of a level", () => {
  it.each(layouts)("lays $slots places across a gap of $gap m exactly", (layout) => {
    const { places, near, far } = diorama(layout);

    expect(places).toHaveLength(layout.slots);
    expect(places[0].x - places[0].width / 2).toBeCloseTo(-layout.gap / 2);
    const last = places[places.length - 1];
    expect(last.x + last.width / 2).toBeCloseTo(layout.gap / 2);
    expect(places.reduce((sum, place) => sum + place.width, 0)).toBeCloseTo(layout.gap);
    // The islands' edges are the gap's.
    expect(near[0] + ISLAND_RADIUS).toBeCloseTo(-layout.gap / 2);
    expect(far[0] - ISLAND_RADIUS).toBeCloseTo(layout.gap / 2);
  });

  it.each(layouts)("crosses from the near island over every place to the far one", (layout) => {
    const { places, near, far } = diorama(layout);
    const path = crossingPath(layout);

    expect(path[0]).toEqual(near);
    expect(path.at(-1)).toEqual(far);
    expect(path.slice(1, -1).map(([x]) => x)).toEqual(places.map((place) => place.x));
    for (let index = 1; index < path.length; index++) {
      expect(path[index][0]).toBeGreaterThan(path[index - 1][0]);
    }
  });

  it("measures the platform and the stones from the near edge of the gap", () => {
    expect(placeSpan({ gap: 6, slots: 6 })).toEqual({ from: -3, to: 3 });
    expect(stoneX({ gap: 6, slots: 6 }, 0.5)).toBe(-2.5);
  });

  it("puts the mentor above the near island and the character on it", () => {
    const { near, mentor, character } = diorama({ gap: 6, slots: 6 });

    expect(mentor[1]).toBeGreaterThan(1);
    expect(Math.abs(mentor[0] - near[0])).toBeLessThan(ISLAND_RADIUS);
    expect(Math.abs(character[0] - near[0])).toBeLessThan(ISLAND_RADIUS);
    expect(character[1]).toBe(0);
  });
});
