import { describe, expect, it } from "vitest";
import { BOSS_LEVEL, gameLevelId } from "@/lib/game/ids";
import { islandOrder } from "@/lib/game/islands";
import { badges, isIslandBeaten } from "@/lib/game/rewards";
import { tracksIn } from "@/content";

const at = "2026-12-07T10:00:00.000Z";
const beaten = (...islands: string[]) =>
  Object.fromEntries(islands.map((island) => [gameLevelId(island, BOSS_LEVEL), at]));
const earned = (won: Record<string, string>) =>
  badges(won)
    .filter((badge) => badge.isEarned)
    .map((badge) => badge.id);

describe("the islands", () => {
  it("are the tracks, in their order", () => {
    expect([...islandOrder]).toEqual(tracksIn("ru").map((track) => track.slug));
  });

  it("are beaten by their boss, stage 4, and by no other stage", () => {
    const stages = (island: string) =>
      Object.fromEntries([1, 2, 3].map((stage) => [gameLevelId(island, stage), at]));
    expect(isIslandBeaten(stages("web"), "web")).toBe(false);
    expect(isIslandBeaten(beaten("web"), "web")).toBe(true);
    expect(isIslandBeaten(beaten("web"), "ai")).toBe(false);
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
