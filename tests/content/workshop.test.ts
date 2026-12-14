// The rules of World Workshop that types cannot express: its missions, and their words in every
// language. tests/content/workshop-solutions.test.ts runs the missions themselves.

import { describe, expect, it } from "vitest";
import enWorkshop from "@/content/en/games/workshop";
import { workshopMissions } from "@/content/games/workshop";
import ruWorkshop from "@/content/ru/games/workshop";
import uzWorkshop from "@/content/uz/games/workshop";
import {
  WORKSHOP_BOSS,
  type WorkshopWords,
  workshopStations,
  workshopTable,
} from "@/content/workshop-schema";
import { withoutCode } from "@/tests/content/prose";

const languages: { locale: string; words: WorkshopWords }[] = [
  { locale: "ru", words: ruWorkshop },
  { locale: "en", words: enWorkshop },
  { locale: "uz", words: uzWorkshop },
];

const ids = workshopTable.map((row) => row.id);

const normal = (text: string) => text.replace(/\s+/g, " ").trim().toLowerCase();

// Every text a learner reads, the stations' names included.
const textsOf = (words: WorkshopWords) => [
  ...Object.values(words.stations),
  ...Object.values(words.missions).flatMap((mission) => [
    mission.title,
    mission.goal,
    mission.success,
    mission.learned,
    ...mission.beats,
    ...mission.hints,
    ...mission.checks,
  ]),
];

describe("the missions of World Workshop", () => {
  it("are fifteen, with unique ids of the workshop, and end with the boss", () => {
    expect(workshopMissions).toHaveLength(15);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^workshop-[a-z-]+$/);
    expect(ids.at(-1)).toBe(WORKSHOP_BOSS);
    expect(workshopMissions.filter((mission) => mission.kind === "boss")).toHaveLength(1);
  });

  it("follow the table: its order, stations, kinds and goals", () => {
    expect(workshopMissions.map((mission) => mission.id)).toEqual(ids);
    const rows = workshopMissions.map(({ id, station, kind, goals }) => ({
      id,
      station,
      kind,
      goals,
    }));

    expect(rows).toEqual(
      workshopTable.map(({ id, station, kind, goals }) => ({ id, station, kind, goals })),
    );
  });

  it("go round the stations in order", () => {
    const stations = workshopMissions.map((mission) => mission.station);

    expect([...new Set(stations)]).toEqual([...workshopStations]);
  });
});

describe.each(languages)("the words of World Workshop in $locale", ({ words }) => {
  it("name every station, and nothing else", () => {
    expect(Object.keys(words.stations)).toEqual([...workshopStations]);
    for (const name of Object.values(words.stations)) expect(name.trim().length).toBeGreaterThan(1);
  });

  it("describe every mission in the table's order, and nothing else", () => {
    expect(Object.keys(words.missions)).toEqual(ids);
  });

  it("give each mission a title, a goal of one sentence, two to four short beats and its success", () => {
    for (const [id, mission] of Object.entries(words.missions)) {
      expect(mission.title.length, id).toBeGreaterThan(2);
      expect(withoutCode(mission.goal), id).toMatch(/^[^.!?]+[.!?]$/);
      expect(mission.beats.length, id).toBeGreaterThanOrEqual(2);
      expect(mission.beats.length, id).toBeLessThanOrEqual(4);
      for (const beat of mission.beats) expect(beat.length, beat).toBeLessThanOrEqual(280);
      expect(mission.success.length, id).toBeGreaterThan(20);
      expect(mission.learned, id).toMatch(/^.{40,220}[.!]$/);
      expect(mission.success, id).toMatch(/\.$/);
    }
  });

  it("say one sentence for each goal, in the checklist", () => {
    for (const mission of workshopMissions) {
      const own = words.missions[mission.id];
      expect(own.checks, mission.id).toHaveLength(mission.goals.length);
      for (const check of own.checks) expect(check, mission.id).toMatch(/\.$/);
    }
  });

  it("ask three questions as hints, none of which holds a key line of the solution", () => {
    for (const mission of workshopMissions) {
      const own = words.missions[mission.id];
      expect(mission.keyLines.length, mission.id).toBeGreaterThan(0);
      expect(own.hints).toHaveLength(3);
      for (const hint of own.hints) {
        expect(hint.trim().endsWith("?"), hint).toBe(true);
        for (const line of mission.keyLines) {
          expect(normal(hint).includes(normal(line)), `${hint} names ${line}`).toBe(false);
        }
      }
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
  "the words of World Workshop in $locale",
  ({ words }) => {
    it("hold no Cyrillic", () => {
      for (const text of textsOf(words)) expect(text, text).not.toMatch(/[Ѐ-ӿ]/u);
    });
  },
);

describe("the Uzbek words of World Workshop", () => {
  it("write oʻ, gʻ and the glottal stop with ʻ and ʼ, never a quotation mark", () => {
    for (const text of textsOf(uzWorkshop)) {
      expect(withoutCode(text), text).not.toMatch(/[‘’]/u);
      expect(withoutCode(text), text).not.toMatch(/[oO]['‘’`]|[gG]['‘’`]/u);
    }
  });

  it("quote with “ ”, never with « »", () => {
    for (const text of textsOf(uzWorkshop)) expect(withoutCode(text), text).not.toMatch(/[«»"]/u);
  });
});
