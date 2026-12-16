import { describe, expect, it } from "vitest";
import { type HallShares, balloon, cottage, goldenTree, plank, townOf } from "@/lib/play/town";

const none: HallShares = { web: 0, ai: 0, backend: 0, "game-dev": 0 };
const count = (shares: HallShares) =>
  Object.values(townOf(shares).things).reduce((sum, items) => sum + items.length, 0);

describe("what grows on the shared island", () => {
  it("is nothing before the first mission", () => {
    expect(townOf(none).islets).toEqual([]);
    expect(count(none)).toBe(0);
  });

  it("begins with an islet of the game's own, and only grows", () => {
    expect(townOf({ ...none, ai: 1 / 15 }).islets.map(({ island }) => island)).toEqual(["ai"]);
    let last = 0;
    for (let done = 1; done <= 16; done += 1) {
      const now = count({ ...none, web: done / 16 });
      expect(now).toBeGreaterThanOrEqual(last);
      last = now;
    }
    expect(last).toBeGreaterThan(count({ ...none, web: 1 / 16 }));
  });

  it("keeps the four games apart", () => {
    const all = townOf({ web: 1, ai: 1, backend: 1, "game-dev": 1 });
    expect(all.islets).toHaveLength(4);
    expect(count({ web: 1, ai: 1, backend: 1, "game-dev": 1 })).toBe(4 * count({ ...none, ai: 1 }));
  });

  it("is made of whole meshes", () => {
    for (const mesh of [cottage([0.8, 0.4, 0.3]), plank(), goldenTree(), balloon()]) {
      expect(mesh.positions.length).toBeGreaterThan(0);
      expect(mesh.positions.length % 9).toBe(0);
      expect(Array.from(mesh.positions).every(Number.isFinite)).toBe(true);
    }
  });
});
