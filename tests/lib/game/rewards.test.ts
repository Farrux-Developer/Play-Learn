import { describe, expect, it } from "vitest";
import { biomeOf, biomes, islandOrder } from "@/lib/game/biomes";
import { gameLevelId } from "@/lib/game/ids";
import { badges, isPaintUnlocked, paintToWear, paints } from "@/lib/game/rewards";
import { tracksIn } from "@/content";

const at = "2026-12-07T10:00:00.000Z";
const beaten = (...islands: string[]) =>
  Object.fromEntries(islands.map((island) => [gameLevelId(island, 3), at]));
const earned = (won: Record<string, string>) =>
  badges(won)
    .filter((badge) => badge.isEarned)
    .map((badge) => badge.id);

describe("the islands", () => {
  it("are the tracks, in their order, each with a biome", () => {
    expect([...islandOrder]).toEqual(tracksIn("ru").map((track) => track.slug));
    expect(Object.keys(biomes).sort()).toEqual([...islandOrder].sort());
    expect(biomeOf("nowhere")).toBe(biomes.web);
  });
});

describe("badges", () => {
  it("are earned by nothing at first", () => {
    expect(earned({})).toEqual([]);
    expect(badges({})).toHaveLength(6);
  });

  it("start with any stage won, and add an island when its boss is beaten", () => {
    expect(earned({ [gameLevelId("ai", 1)]: at })).toEqual(["first-stage"]);
    expect(earned(beaten("backend"))).toEqual(["first-stage", "island-backend"]);
  });

  it("crown all four islands", () => {
    expect(earned(beaten(...islandOrder))).toContain("all-islands");
  });
});

describe("paints", () => {
  it("are the classic one, one per island and gold", () => {
    expect(paints.map((paint) => paint.id)).toEqual(["classic", ...islandOrder, "gold"]);
  });

  it("unlock with their island's boss, and gold with all four", () => {
    expect(isPaintUnlocked({}, "classic")).toBe(true);
    expect(isPaintUnlocked({}, "web")).toBe(false);
    expect(isPaintUnlocked(beaten("web"), "web")).toBe(true);
    expect(isPaintUnlocked(beaten("web", "ai", "backend"), "gold")).toBe(false);
    expect(isPaintUnlocked(beaten(...islandOrder), "gold")).toBe(true);
  });

  it("are worn only when unlocked, else the classic one is", () => {
    expect(paintToWear(beaten("ai"), "ai").id).toBe("ai");
    expect(paintToWear({}, "ai").id).toBe("classic");
    expect(paintToWear({}, "no-such-paint").id).toBe("classic");
  });
});
