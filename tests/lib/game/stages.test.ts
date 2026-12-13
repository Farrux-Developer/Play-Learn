import { describe, expect, it } from "vitest";
import { BOSS_MISSION, cityMissionIds } from "@/content/games/city";
import { type IslandSlug, islandOrder } from "@/lib/game/islands";
import {
  bossIdOf,
  firstUnfinishedStage,
  isIslandBeaten,
  islandStages,
  missionStores,
  stageIdsOf,
} from "@/lib/game/stages";
import { tracksIn } from "@/content";
import { useCityStore } from "@/store/city-store";

const at = "2026-12-07T10:00:00.000Z";
const beaten = (...islands: (typeof islandOrder)[number][]) =>
  Object.fromEntries(islands.map((island) => [bossIdOf(island), at]));

describe("the islands", () => {
  it("are the tracks, in their order", () => {
    expect([...islandOrder]).toEqual(tracksIn("ru").map((track) => track.slug));
  });

  it("are beaten by their boss, and by no other stage", () => {
    const stages = (island: (typeof islandOrder)[number]) =>
      Object.fromEntries(
        stageIdsOf(island)
          .slice(0, -1)
          .map((id) => [id, at]),
      );
    expect(isIslandBeaten(stages("ai"), "ai")).toBe(false);
    expect(isIslandBeaten(beaten("ai"), "ai")).toBe(true);
    expect(isIslandBeaten(beaten("ai"), "backend")).toBe(false);
    // The Web island's boss is Coder City's Chaos Troll, its last mission.
    expect(bossIdOf("web")).toBe("city-chaos-troll");
    expect(isIslandBeaten(stages("web"), "web")).toBe(false);
    expect(isIslandBeaten(beaten("web"), "web")).toBe(true);
  });
});

describe("each island's stages", () => {
  it("are named for every island, with the boss as the last stage", () => {
    expect(Object.keys(islandStages).sort()).toEqual([...islandOrder].sort());
    for (const island of islandOrder) {
      const { ids, boss } = islandStages[island];
      expect(ids.length).toBeGreaterThan(0);
      expect(new Set(ids).size).toBe(ids.length);
      expect(ids.at(-1)).toBe(boss);
      expect(stageIdsOf(island)).toBe(ids);
      expect(bossIdOf(island)).toBe(boss);
    }
  });

  it("never share an id between islands", () => {
    const all = islandOrder.flatMap((island) => islandStages[island].ids);
    expect(new Set(all).size).toBe(all.length);
  });

  it("are Coder City's missions on the Web island, kept in the city's own store", () => {
    expect(islandStages.web).toEqual({
      ids: cityMissionIds,
      boss: BOSS_MISSION,
      store: useCityStore,
    });
  });

  it("are the old games' stages, kept as facts, on the islands whose new game is not wired yet", () => {
    for (const island of ["ai", "backend", "game-dev"] as const) {
      expect(islandStages[island]).toEqual({
        ids: [1, 2, 3, 4].map((n) => `quest-${island}-${String(n)}`),
        boss: `quest-${island}-4`,
        store: "facts",
      });
    }
  });

  it("list each mission store once", () => {
    expect(missionStores).toEqual([useCityStore]);
  });
});

// Stages won, by island and number (Coder City's missions on the Web island), or the island's boss.
const won = (...entries: [island: IslandSlug, stage: number | "boss", day: number][]) =>
  Object.fromEntries(
    entries.map(([island, stage, day]) => [
      stage === "boss" ? bossIdOf(island) : stageIdsOf(island)[stage - 1],
      `2026-12-${String(day).padStart(2, "0")}T10:00:00.000Z`,
    ]),
  );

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
