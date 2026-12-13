import { describe, expect, it } from "vitest";
import {
  ARRANGEMENT_THRESHOLD,
  arrangementFor,
  arrangements,
  GRID_QUERY,
  nameAnchor,
  RETE_DROP,
  reteUnder,
} from "@/lib/hero/layout";
import { ISLAND } from "@/lib/landmarks/strata";
import { landmarkIds } from "@/lib/landmarks/tones";

describe("arrangementFor", () => {
  it("sets a stage wider than 4:3 out as an arc", () => {
    expect(arrangementFor(1366, 588)).toBe("arc");
    expect(arrangementFor(1920, 1080)).toBe("arc");
    expect(arrangementFor(1025, 768)).toBe("arc");
  });

  it("sets a stage of 4:3 or taller out as a grid", () => {
    expect(arrangementFor(1024, 768)).toBe("grid");
    expect(arrangementFor(768, 1024)).toBe("grid");
    expect(arrangementFor(360, 490)).toBe("grid");
    expect(ARRANGEMENT_THRESHOLD).toBeCloseTo(4 / 3);
  });

  it("chooses by shape, not by width", () => {
    expect(arrangementFor(400, 200)).toBe("arc");
    expect(arrangementFor(2400, 2000)).toBe("grid");
  });

  it("asks what the CSS's media query asks, of the viewport", () => {
    expect(GRID_QUERY).toBe("(max-aspect-ratio: 4/3)");
    // The viewport, with the header it holds: the CSS measures the whole viewport, and so must
    // the scene, or a viewport just under 4:3 would show the grid's still under the arc's scene.
    for (const [width, height, header] of [
      [1024, 768, 64],
      [1000, 760, 72],
      [800, 600, 56],
      [1280, 900, 64],
      [1366, 1024, 64],
    ] as const) {
      const viewport = arrangementFor(width, height);
      expect(viewport).toBe(width * 3 > height * 4 ? "arc" : "grid");
      // The stage under the header is wider: measured alone, it would answer otherwise.
      if (viewport === "grid" && width * 3 > (height - header) * 4) {
        expect(arrangementFor(width, height - header)).toBe("arc");
      }
    }
  });

  it("treats a stage that has no size yet as the wide one", () => {
    expect(arrangementFor(0, 0)).toBe("arc");
    expect(arrangementFor(800, 0)).toBe("arc");
    expect(arrangementFor(Number.NaN, 600)).toBe("arc");
  });
});

describe.each(["arc", "grid"] as const)("the %s", (arrangement) => {
  const { slots, retes, standsOn } = arrangements[arrangement];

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

  it("floats every island just above a rete, standing over its ring", () => {
    expect(standsOn).toHaveLength(slots.length);
    for (const slot of slots) {
      const rete = reteUnder(arrangement, slot);
      const across = Math.hypot(
        slot.position[0] - rete.centre[0],
        slot.position[2] - rete.centre[2],
      );

      expect(nameAnchor(slot)[1]).toBeCloseTo(slot.position[1] - ISLAND.depth);
      // The root's tip hangs exactly RETE_DROP over the rete's plane.
      expect(nameAnchor(slot)[1] - rete.centre[1]).toBeCloseTo(RETE_DROP, 10);
      expect(across).toBeCloseTo(rete.radius);
    }
    // Every rete carries an island.
    expect(new Set(standsOn).size).toBe(retes.length);
  });

  it("is symmetric about the middle of the stage", () => {
    // Mirror partners: the arc's outer and inner pairs; the grid's two rows.
    const pairs =
      arrangement === "arc"
        ? [
            [0, 3],
            [1, 2],
          ]
        : [
            [0, 1],
            [2, 3],
          ];
    for (const [left, right] of pairs) {
      const [a, b] = [slots[left].position, slots[right].position];

      expect(a[0]).toBeCloseTo(-b[0]);
      expect(a[1]).toBeCloseTo(b[1]);
      expect(a[2]).toBeCloseTo(b[2]);
      expect(a[0]).toBeLessThan(0);
    }
  });
});

describe("the arc", () => {
  const { slots, retes } = arrangements.arc;

  it("stands its islands on one rete, left to right, one row of names", () => {
    expect(retes).toHaveLength(1);
    const xs = slots.map(({ position }) => position[0]);
    expect(xs).toEqual([...xs].sort((a, b) => a - b));
    expect(new Set(slots.map(({ row }) => row))).toEqual(new Set([0]));
  });

  it("is a shallow arc: the outer pair a little further back than the inner pair", () => {
    const [outer, inner] = [slots[0], slots[1]];

    expect(inner.position[2] - outer.position[2]).toBeGreaterThan(0.5);
    expect(inner.position[2] - outer.position[2]).toBeLessThan(2.5);
    expect(slots[3].position).toEqual([-outer.position[0], 0, outer.position[2]]);
  });
});

describe("the grid", () => {
  const { slots, retes, standsOn } = arrangements.grid;

  it("raises the back pair above the front pair, two rows of names", () => {
    const [back, front] = [slots.slice(0, 2), slots.slice(2)];

    expect(back.map(({ row }) => row)).toEqual([0, 0]);
    expect(front.map(({ row }) => row)).toEqual([1, 1]);
    for (const slot of back) expect(slot.position[1]).toBeGreaterThan(ISLAND.height);
    for (const slot of front) expect(slot.position[2]).toBeGreaterThan(0);
  });

  it("stands each row on a smaller rete of its own, centred under the row", () => {
    expect(retes).toHaveLength(2);
    expect(standsOn).toEqual([0, 0, 1, 1]);
    const arc = arrangements.arc.retes[0]?.radius ?? 0;
    for (const rete of retes) {
      expect(rete.radius).toBeLessThan(arc);
      expect(rete.centre[0]).toBe(0);
    }
    // The back row's ring is the higher one, and lies clear above the front row's room.
    const [back, front] = retes;
    expect(back.centre[1]).toBeGreaterThan(ISLAND.height);
    expect(front.centre[1]).toBeCloseTo(-ISLAND.depth - RETE_DROP);
  });
});
