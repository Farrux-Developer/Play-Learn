// The rules of the islands' games that types cannot express: the words in every language, and
// the stages that the words describe.

import { describe, expect, it } from "vitest";
import enWeb from "@/content/en/games/web";
import { webStages } from "@/content/games/web";
import ruWeb from "@/content/ru/games/web";
import uzWeb from "@/content/uz/games/web";
import { GAME_LEVELS } from "@/lib/game/ids";
import { HINT_COUNT } from "@/lib/games/hints";
import { solutionSource, stageSource } from "@/lib/games/web/source";

const languages = [
  { locale: "ru", words: ruWeb },
  { locale: "en", words: enWeb },
  { locale: "uz", words: uzWeb },
];

const normal = (text: string) => text.replace(/\s+/g, " ").trim().toLowerCase();

describe.each(languages)("the words of World Builder in $locale", ({ words }) => {
  it("describe three stages and the boss, each stage of the game", () => {
    expect(words.island).toBe("web");
    expect(words.stages).toHaveLength(GAME_LEVELS);
    expect(webStages).toHaveLength(GAME_LEVELS);
  });

  it("give each stage a goal of one sentence, two to four short beats and its success", () => {
    for (const stage of words.stages) {
      expect(stage.title.length).toBeGreaterThan(3);
      expect(stage.goal.replace(/`[^`]*`/g, "")).toMatch(/^[^.!?]+[.!?]$/);
      expect(stage.beats.length).toBeGreaterThanOrEqual(2);
      expect(stage.beats.length).toBeLessThanOrEqual(4);
      for (const beat of stage.beats) expect(beat.length).toBeLessThanOrEqual(280);
      expect(stage.success.length).toBeGreaterThan(20);
    }
  });

  it("ask three questions as hints, none of which holds a key line of the solution", () => {
    words.stages.forEach((stage, index) => {
      expect(stage.hints).toHaveLength(HINT_COUNT);
      for (const hint of stage.hints) {
        expect(hint.trim().endsWith("?"), hint).toBe(true);
        for (const line of webStages[index].keyLines) {
          expect(normal(hint)).not.toContain(normal(line));
        }
      }
    });
  });

  it("put code in backticks, with as many opening as closing", () => {
    const texts = words.stages.flatMap((stage) => [
      stage.goal,
      stage.success,
      ...stage.beats,
      ...stage.hints,
    ]);
    for (const text of texts) expect((text.match(/`/g) ?? []).length % 2, text).toBe(0);
  });

  it("use no typewriter apostrophe", () => {
    expect(JSON.stringify(words)).not.toContain("'");
  });
});

describe("the stages of World Builder", () => {
  it("start broken: no starter is its own solution", () => {
    for (const stage of webStages) {
      expect(stageSource(stage, undefined)).not.toEqual(solutionSource(stage));
    }
  });

  it("hold their key lines in the solution and not in the starter", () => {
    for (const stage of webStages) {
      const solution = normal(Object.values(solutionSource(stage)).join("\n"));
      const starter = normal(Object.values(stageSource(stage, undefined)).join("\n"));
      for (const line of stage.keyLines) {
        expect(solution).toContain(normal(line));
        expect(starter).not.toContain(normal(line));
      }
    }
  });

  it("give only the boss a clock", () => {
    expect(webStages.map((stage) => (stage.kind === "page" ? stage.timeLimit : null))).toEqual([
      null,
      null,
      null,
      120,
    ]);
  });

  it("name every block once, and use each in the solution", () => {
    const [blocks] = webStages;
    const ids = blocks.blocks.map((block) => block.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(blocks.solution.map((placement) => placement.block).sort()).toEqual([...ids].sort());
  });
});
