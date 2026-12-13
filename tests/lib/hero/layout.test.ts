import { describe, expect, it } from "vitest";
import { angleOf, arrangements, nameAnchor, REST_ANGLE, RETE_DROP } from "@/lib/hero/layout";
import { ISLAND } from "@/lib/landmarks/strata";
import { landmarkIds } from "@/lib/landmarks/tones";

describe.each(["wide", "tall"] as const)("the %s carousel", (arrangement) => {
  const { slots, rete } = arrangements[arrangement];

  it("holds the four landmarks in order", () => {
    expect(slots.map(({ id }) => id)).toEqual([...landmarkIds]);
    expect(slots.map(({ index }) => index)).toEqual([0, 1, 2, 3]);
  });

  it("leaves each island room to turn without touching its neighbours", () => {
    for (const [index, slot] of slots.entries()) {
      for (const other of slots.slice(index + 1)) {
        const apart = Math.hypot(
          slot.position[0] - other.position[0],
          slot.position[2] - other.position[2],
        );
        const above = Math.abs(slot.position[1] - other.position[1]);

        expect(apart > 2 * ISLAND.radius || above > ISLAND.height + ISLAND.depth).toBe(true);
      }
    }
  });

  it("floats every island just above the rete, standing over its ring", () => {
    for (const slot of slots) {
      const [x, , z] = slot.position;

      expect(nameAnchor(slot)[1]).toBeCloseTo(slot.position[1] - ISLAND.depth);
      // The root's tip hangs exactly RETE_DROP over the rete's plane.
      expect(nameAnchor(slot)[1] - rete.centre[1]).toBeCloseTo(RETE_DROP, 10);
      expect(Math.hypot(x - rete.centre[0], z - rete.centre[2])).toBeCloseTo(rete.radius);
    }
  });

  it("stands the islands a quarter turn apart, the first by the front", () => {
    for (const { index, position } of slots) {
      const angle = Math.atan2(position[0], position[2]);

      expect(Math.cos(angle - angleOf(index))).toBeCloseTo(1);
    }
    expect(Math.abs(REST_ANGLE)).toBeLessThan(Math.PI / 4);
  });
});
