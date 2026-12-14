// The rules of Warehouse-Server that types cannot express: its missions, and their words in every
// language. tests/content/warehouse-solutions.test.ts runs the missions themselves.

import { describe, expect, it } from "vitest";
import enWarehouse from "@/content/en/games/warehouse";
import { BOSS_WAREHOUSE, warehouseMissionIds, warehouseMissions } from "@/content/games/warehouse";
import ruWarehouse from "@/content/ru/games/warehouse";
import uzWarehouse from "@/content/uz/games/warehouse";
import {
  type WarehouseMission,
  type WarehouseWords,
  warehouseWorlds,
} from "@/content/warehouse-schema";
import { withoutCode } from "@/tests/content/prose";

const languages: { locale: string; words: WarehouseWords }[] = [
  { locale: "ru", words: ruWarehouse },
  { locale: "en", words: enWarehouse },
  { locale: "uz", words: uzWarehouse },
];

const normal = (text: string) => text.replace(/\s+/g, " ").trim().toLowerCase();

// Every text a learner reads, the labels of the floor included.
const textsOf = (words: WarehouseWords) =>
  Object.values(words).flatMap((mission) => [
    mission.title,
    mission.goal,
    mission.success,
    mission.learned,
    ...mission.beats,
    ...mission.hints,
    ...mission.checks,
    ...Object.values(mission.places ?? {}),
  ]);

// What the floor shows a label for: each pad and fixture of a floor mission, each table (rack) of a
// rack mission or the race.
function placesOf(mission: WarehouseMission): string[] {
  if (mission.kind === "sql" || mission.kind === "race") {
    return [...mission.setup.matchAll(/CREATE TABLE (\w+)/gi)].map((match) => match[1]);
  }

  return [...mission.blueprint.fixtures, ...mission.blueprint.pads].map((place) => place.id);
}

describe("the missions of Warehouse-Server", () => {
  it("are sixteen, with unique ids of the warehouse, and end with the boss", () => {
    expect(warehouseMissions).toHaveLength(16);
    expect(new Set(warehouseMissionIds).size).toBe(warehouseMissionIds.length);
    for (const id of warehouseMissionIds) expect(id).toMatch(/^warehouse-[a-z-]+$/);
    expect(warehouseMissionIds.at(-1)).toBe(BOSS_WAREHOUSE);
    expect(warehouseMissions.filter((mission) => mission.kind === "boss")).toHaveLength(1);
  });

  it("go through the worlds in order", () => {
    const worlds = warehouseMissions.map((mission) => mission.world);

    expect([...new Set(worlds)]).toEqual([...warehouseWorlds]);
  });
});

describe.each(languages)("the words of Warehouse-Server in $locale", ({ words }) => {
  it("describe every mission and nothing else", () => {
    expect(Object.keys(words)).toEqual([...warehouseMissionIds]);
  });

  it("give each mission a title, a goal of one sentence, two to four short beats and its success", () => {
    for (const [id, mission] of Object.entries(words)) {
      expect(mission.title.length, id).toBeGreaterThan(3);
      expect(mission.goal.replace(/`[^`]*`/g, ""), id).toMatch(/^[^.!?]+[.!?]$/);
      expect(mission.beats.length, id).toBeGreaterThanOrEqual(2);
      expect(mission.beats.length, id).toBeLessThanOrEqual(4);
      for (const beat of mission.beats) expect(beat.length, beat).toBeLessThanOrEqual(280);
      expect(mission.success.length, id).toBeGreaterThan(20);
      expect(mission.learned, id).toMatch(/^.{40,220}[.!]$/);
    }
  });

  it("say one sentence for each rule, in the checklist", () => {
    for (const mission of warehouseMissions) {
      const own = words[mission.id];
      expect(own.checks, mission.id).toHaveLength(mission.rules.length);
      for (const check of own.checks) expect(check, mission.id).toMatch(/\.$/);
    }
  });

  it("ask three questions as hints, none of which holds a key line of the solution", () => {
    for (const mission of warehouseMissions) {
      const own = words[mission.id];
      expect(own.hints).toHaveLength(3);
      for (const hint of own.hints) {
        expect(hint.trim().endsWith("?"), hint).toBe(true);
        for (const line of mission.keyLines) {
          expect(normal(hint).includes(normal(line)), `${hint} names ${line}`).toBe(false);
        }
      }
    }
  });

  it("name every pad, fixture and rack the floor shows, and nothing else", () => {
    for (const mission of warehouseMissions) {
      const labels = words[mission.id].places ?? {};
      expect(Object.keys(labels).sort(), mission.id).toEqual(placesOf(mission).sort());
      for (const label of Object.values(labels))
        expect(label.trim().length, mission.id).toBeGreaterThan(2);
    }
  });

  it("put code in backticks, with as many opening as closing", () => {
    for (const text of textsOf(words)) {
      expect((text.match(/`/g) ?? []).length % 2, text).toBe(0);
    }
  });

  it("use no typewriter apostrophe outside code", () => {
    for (const text of textsOf(words)) expect(withoutCode(text), text).not.toContain("'");
  });

  it("keep Latin letters within Latin-1, the two Uzbek signs aside", () => {
    for (const text of textsOf(words)) {
      // Latin Extended and the spacing modifiers, from U+0100 to U+02FF, but for ʻ and ʼ.
      expect(text.match(/[Ā-ʺʽ-˿]/gu) ?? [], text).toEqual([]);
    }
  });
});

describe.each(languages.filter(({ locale }) => locale !== "ru"))(
  "the words of Warehouse-Server in $locale",
  ({ words }) => {
    it("hold no Cyrillic", () => {
      for (const text of textsOf(words)) expect(text, text).not.toMatch(/[Ѐ-ӿ]/u);
    });
  },
);

describe("the Uzbek words of Warehouse-Server", () => {
  it("write oʻ, gʻ and the glottal stop with ʻ and ʼ, never a quotation mark", () => {
    for (const text of textsOf(uzWarehouse)) {
      expect(withoutCode(text), text).not.toMatch(/[‘’]/u);
      expect(withoutCode(text), text).not.toMatch(/[oO]['‘’`]|[gG]['‘’`]/u);
    }
  });
});
