// The rules of Coder City that types cannot express: its missions, and their words in every
// language.

import { describe, expect, it } from "vitest";
import { cityWorlds } from "@/content/city-schema";
import enCity from "@/content/en/games/city";
import { BOSS_MISSION, cityMissions } from "@/content/games/city";
import ruCity from "@/content/ru/games/city";
import uzCity from "@/content/uz/games/city";

const languages = [
  { locale: "ru", words: ruCity },
  { locale: "en", words: enCity },
  { locale: "uz", words: uzCity },
];

const normal = (text: string) => text.replace(/\s+/g, " ").trim().toLowerCase();

// The lines of a mission's solution that its starter lacks: what a hint must not give away.
function keyLines(mission: (typeof cityMissions)[number]): string[] {
  const [starter, solution] =
    mission.kind === "code"
      ? [mission.starter, mission.solution]
      : [
          `${mission.starter.html}\n${mission.starter.css}`,
          `${mission.solution.html}\n${mission.solution.css}`,
        ];
  const before = new Set(starter.split("\n").map(normal));

  return solution
    .split("\n")
    .map(normal)
    .filter((line) => line.length > 3 && !["}", "{", "});", ");"].includes(line))
    .filter((line) => !before.has(line));
}

describe("the missions of Coder City", () => {
  it("have unique ids of the city, and end with the boss", () => {
    const ids = cityMissions.map((mission) => mission.id);

    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^city-[a-z-]+$/);
    expect(ids.at(-1)).toBe(BOSS_MISSION);
    expect(cityMissions.filter((mission) => mission.world === "boss")).toHaveLength(1);
  });

  it("go through the worlds in order, with a bug inspector's mission in each", () => {
    const worlds = cityMissions.map((mission) => mission.world);

    expect([...new Set(worlds)]).toEqual([...cityWorlds]);
    for (const world of cityWorlds.filter((name) => name !== "boss")) {
      expect(cityMissions.some((mission) => mission.world === world && mission.isBug)).toBe(true);
    }
  });

  it("start broken: no starter is its own solution", () => {
    for (const mission of cityMissions) {
      expect(mission.starter, mission.id).not.toEqual(mission.solution);
    }
  });

  it("change only what the learner may edit", () => {
    for (const mission of cityMissions) {
      if (mission.kind !== "page") continue;
      for (const part of ["html", "css"] as const) {
        if (mission.edits.includes(part)) continue;
        expect(mission.starter[part], `${mission.id} ${part}`).toBe(mission.solution[part]);
      }
    }
  });

  it("check every mission with something", () => {
    for (const mission of cityMissions) {
      const checks = mission.kind === "page" ? mission.rules : mission.tests;
      expect(checks.length, mission.id).toBeGreaterThan(0);
    }
  });
});

describe.each(languages)("the words of Coder City in $locale", ({ words }) => {
  it("describe every mission and nothing else", () => {
    expect(Object.keys(words).sort()).toEqual(cityMissions.map((mission) => mission.id).sort());
  });

  it("give each mission a goal of one sentence, two to four short beats and its success", () => {
    for (const mission of Object.values(words)) {
      expect(mission.title.length).toBeGreaterThan(3);
      expect(mission.goal.replace(/`[^`]*`/g, "")).toMatch(/^[^.!?]+[.!?]$/);
      expect(mission.beats.length).toBeGreaterThanOrEqual(2);
      expect(mission.beats.length).toBeLessThanOrEqual(4);
      for (const beat of mission.beats) expect(beat.length).toBeLessThanOrEqual(280);
      expect(mission.success.length).toBeGreaterThan(20);
      expect(mission.learned).toMatch(/^.{40,220}[.!]$/);
    }
  });

  it("say one sentence for each check and name each target", () => {
    for (const mission of cityMissions) {
      const own = words[mission.id];
      const checks = mission.kind === "page" ? mission.rules : mission.tests;
      expect(own.checks, mission.id).toHaveLength(checks.length);
      expect(own.targets ?? [], mission.id).toHaveLength(
        mission.kind === "code" ? mission.targets.length : 0,
      );
    }
  });

  it("ask three questions as hints, none of which holds a key line of the solution", () => {
    for (const mission of cityMissions) {
      const own = words[mission.id];
      expect(own.hints).toHaveLength(3);
      for (const hint of own.hints) {
        expect(hint.trim().endsWith("?"), hint).toBe(true);
        for (const line of keyLines(mission)) {
          expect(normal(hint).includes(line), `${hint} names ${line}`).toBe(false);
        }
      }
    }
  });

  it("put code in backticks, with as many opening as closing", () => {
    for (const mission of Object.values(words)) {
      const texts = [
        mission.goal,
        mission.success,
        mission.learned,
        ...mission.beats,
        ...mission.hints,
        ...mission.checks,
      ];
      for (const text of texts) expect((text.match(/`/g) ?? []).length % 2, text).toBe(0);
    }
  });

  it("use no typewriter apostrophe", () => {
    expect(JSON.stringify(words)).not.toContain("'");
  });
});
