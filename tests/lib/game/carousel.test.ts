import { describe, expect, it } from "vitest";
import { type IslandSlug, islandOrder } from "@/lib/game/islands";
import {
  LOCK_ISLANDS,
  type Motion,
  firstUnfinishedStage,
  indexAt,
  islandFacts,
  lockedBy,
  offsetOf,
  recommendedIsland,
  slideLook,
  snapTarget,
  stepSpring,
  summaryOf,
} from "@/lib/game/carousel";
import { bossIdOf, islandStages, stageIdsOf } from "@/lib/game/stages";

// Stages won, by island and number (Coder City's missions on the Web island), or the island's boss.
const won = (...entries: [island: IslandSlug, stage: number | "boss", day: number][]) =>
  Object.fromEntries(
    entries.map(([island, stage, day]) => [
      stage === "boss" ? bossIdOf(island) : stageIdsOf(island)[stage - 1],
      `2026-12-${String(day).padStart(2, "0")}T10:00:00.000Z`,
    ]),
  );

describe("the layout", () => {
  it("wraps round, so each island has a neighbour on both sides", () => {
    expect(offsetOf(0, 0, 4)).toBe(0);
    expect(offsetOf(1, 0, 4)).toBe(1);
    expect(offsetOf(3, 0, 4)).toBe(-1);
    expect(offsetOf(0, 3, 4)).toBe(1);
    expect(offsetOf(2, 0.5, 4)).toBeCloseTo(1.5);
  });

  it("puts one island in the middle, full size and bright, and dims and turns its neighbours", () => {
    expect(slideLook(0)).toEqual({ x: 0, scale: 1, turn: -0, brightness: 1, isVisible: true });
    const right = slideLook(1);
    const left = slideLook(-1);
    expect(right.x).toBeGreaterThan(0);
    expect(left.x).toBeCloseTo(-right.x);
    expect(right.scale).toBeLessThan(1);
    expect(right.brightness).toBeLessThan(1);
    // Both neighbours turn their fronts towards the middle.
    expect(Math.sign(right.turn)).toBe(-1);
    expect(Math.sign(left.turn)).toBe(1);
    expect(slideLook(2).isVisible).toBe(false);
  });

  it("names the island in the middle for any position", () => {
    expect(indexAt(0.4, 4)).toBe(0);
    expect(indexAt(0.6, 4)).toBe(1);
    expect(indexAt(-1, 4)).toBe(3);
    expect(indexAt(9, 4)).toBe(1);
  });
});

describe("the motion", () => {
  const settle = (start: Motion) => {
    let motion = start;
    let seconds = 0;
    while ((motion.position !== motion.target || motion.velocity !== 0) && seconds < 5) {
      motion = stepSpring(motion, 1 / 60);
      seconds += 1 / 60;
    }

    return { motion, seconds };
  };

  it("springs to its target and rests exactly there, in about a second", () => {
    const { motion, seconds } = settle({ position: 0, velocity: 0, target: 1 });
    expect(motion).toEqual({ position: 1, velocity: 0, target: 1 });
    expect(seconds).toBeLessThan(1.25);
  });

  it("moves the same way in slow frames as in quick ones", () => {
    let quick: Motion = { position: 0, velocity: 0, target: 1 };
    for (let frame = 0; frame < 6; frame += 1) quick = stepSpring(quick, 1 / 120);
    const slow = stepSpring({ position: 0, velocity: 0, target: 1 }, 6 / 120);
    expect(slow.position).toBeCloseTo(quick.position, 6);
  });

  it("snaps a released drag to the nearest island, or to the next one when it is thrown", () => {
    expect(snapTarget(0.3, 0)).toBe(0);
    expect(snapTarget(0.3, 2)).toBe(1);
    expect(snapTarget(-0.2, -3)).toBe(-1);
    // However hard it is thrown, it goes one island past the nearest at most.
    expect(snapTarget(0.1, 40)).toBe(1);
  });
});

describe("the info panel", () => {
  it("counts an island's stages won", () => {
    expect(summaryOf({}, "ai")).toEqual({
      stagesWon: 0,
      total: 4,
      isBeaten: false,
      lockedBy: undefined,
    });
    expect(summaryOf(won(["ai", 1, 1], ["ai", 2, 2]), "ai")).toMatchObject({
      stagesWon: 2,
      isBeaten: false,
    });
    expect(summaryOf(won(["ai", 3, 1]), "ai").isBeaten).toBe(false);
    expect(summaryOf(won(["ai", "boss", 1]), "ai").isBeaten).toBe(true);
  });

  it("counts Coder City's missions on the Web island", () => {
    expect(summaryOf(won(["web", 1, 1], ["web", 2, 1]), "web")).toEqual({
      stagesWon: 2,
      total: 16,
      isBeaten: false,
      lockedBy: undefined,
    });
    expect(summaryOf(won(["web", 15, 1]), "web").isBeaten).toBe(false);
    expect(summaryOf(won(["web", "boss", 1]), "web").isBeaten).toBe(true);
  });

  it("counts every island's stages as lib/game/stages.ts names them", () => {
    for (const island of islandOrder) {
      const { ids, boss } = islandStages[island];
      const all = Object.fromEntries(ids.map((id) => [id, "2026-12-11T10:00:00.000Z"]));
      expect(summaryOf({}, island).total).toBe(ids.length);
      expect(summaryOf(all, island)).toMatchObject({ stagesWon: ids.length, isBeaten: true });
      expect(summaryOf({ [boss]: "2026-12-11T10:00:00.000Z" }, island).isBeaten).toBe(true);
    }
  });

  it("has a difficulty and a time for every island", () => {
    expect(Object.keys(islandFacts).sort()).toEqual([...islandOrder].sort());
  });
});

describe("locks", () => {
  it("are off: every island is open", () => {
    expect(LOCK_ISLANDS).toBe(false);
    for (const island of islandOrder) expect(lockedBy({}, island)).toBeUndefined();
  });

  it("when switched on, open each island with the boss of the one before it", () => {
    expect(lockedBy({}, "web", true)).toBeUndefined();
    expect(lockedBy({}, "ai", true)).toBe("web");
    expect(lockedBy(won(["web", "boss", 1]), "ai", true)).toBeUndefined();
    expect(lockedBy(won(["web", "boss", 1]), "backend", true)).toBe("ai");
  });
});

describe("the recommended island", () => {
  it("is the first island for a newcomer", () => {
    expect(recommendedIsland({})).toBe("web");
  });

  it("is the island played last while its boss stands", () => {
    expect(recommendedIsland(won(["web", 1, 1], ["backend", 1, 3]))).toBe("backend");
  });

  it("moves on to the first island whose boss stands, and is none when all are beaten", () => {
    expect(recommendedIsland(won(["web", "boss", 1]))).toBe("ai");
    expect(
      recommendedIsland(won(["web", "boss", 1], ["ai", "boss", 2], ["backend", "boss", 3])),
    ).toBe("game-dev");
    const all = won(
      ["web", "boss", 1],
      ["ai", "boss", 2],
      ["backend", "boss", 3],
      ["game-dev", "boss", 4],
    );
    expect(recommendedIsland(all)).toBeUndefined();
  });

  it("skips a locked island when locks are on", () => {
    expect(recommendedIsland(won(["ai", 1, 2]), true)).toBe("web");
  });
});

describe("the stage that Play starts", () => {
  it("is the first unfinished one, and none when all are won", () => {
    expect(firstUnfinishedStage({}, "ai")).toBe(1);
    expect(firstUnfinishedStage(won(["ai", 1, 1]), "ai")).toBe(2);
    expect(firstUnfinishedStage(won(["ai", 1, 1], ["ai", 2, 1], ["ai", 3, 1]), "ai")).toBe(4);
    expect(
      firstUnfinishedStage(won(["ai", 1, 1], ["ai", 2, 1], ["ai", 3, 1], ["ai", "boss", 1]), "ai"),
    ).toBe(undefined);
  });

  it("is a mission of Coder City on the Web island", () => {
    expect(firstUnfinishedStage(won(["web", 1, 1], ["web", 2, 1]), "web")).toBe(3);
    const all = won(
      ...Array.from({ length: 16 }, (_, index): [IslandSlug, number, number] => [
        "web",
        index + 1,
        1,
      ]),
    );
    expect(firstUnfinishedStage(all, "web")).toBe(undefined);
  });
});
