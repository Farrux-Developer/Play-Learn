// The rules of Neuro-Forest that types cannot express: its missions, and their words in every
// language. tests/content/forest-solutions.test.ts trains the Oracle Tree on each language's cards.

import { describe, expect, it } from "vitest";
import enForest from "@/content/en/games/forest";
import { type ForestWords, forestWorlds, oracleIntents } from "@/content/forest-schema";
import { BOSS_FOREST, forestMissionIds, forestMissions } from "@/content/games/forest";
import ruForest from "@/content/ru/games/forest";
import uzForest from "@/content/uz/games/forest";
import { MAX_VOCABULARY, tokenize } from "@/lib/games/forest/text";

const languages: { locale: string; words: ForestWords }[] = [
  { locale: "ru", words: ruForest },
  { locale: "en", words: enForest },
  { locale: "uz", words: uzForest },
];

const normal = (text: string) => text.replace(/\s+/g, " ").trim().toLowerCase();

// Every text a learner reads as words, the boss's questions apart: the creatures type those as
// people do, a wrong apostrophe included, for the tokenizer to read.
function textsOf(words: ForestWords): string[] {
  return Object.values(words).flatMap((mission) => [
    mission.title,
    mission.goal,
    mission.success,
    mission.learned,
    ...mission.beats,
    ...mission.hints,
    ...mission.checks,
    ...(mission.oracle?.phrases.map(({ text }) => text) ?? []),
    ...Object.values(mission.oracle?.replies ?? {}),
  ]);
}

const questionsOf = (words: ForestWords) =>
  Object.values(words).flatMap(
    (mission) => mission.oracle?.questions.map(({ text }) => text) ?? [],
  );

describe("the missions of Neuro-Forest", () => {
  it("are fifteen, with unique ids of the forest, and end with the boss", () => {
    expect(forestMissions).toHaveLength(15);
    expect(new Set(forestMissionIds).size).toBe(forestMissionIds.length);
    for (const id of forestMissionIds) expect(id).toMatch(/^forest-[a-z]+$/);
    expect(forestMissionIds.at(-1)).toBe(BOSS_FOREST);
    expect(forestMissions.filter((mission) => mission.kind === "oracle")).toHaveLength(1);
  });

  it("go through the worlds in order", () => {
    const worlds = forestMissions.map((mission) => mission.world);

    expect([...new Set(worlds)]).toEqual([...forestWorlds]);
  });
});

describe.each(languages)("the words of Neuro-Forest in $locale", ({ words }) => {
  it("describe every mission and nothing else", () => {
    expect(Object.keys(words).sort()).toEqual([...forestMissionIds].sort());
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

  it("say one sentence for each goal, in the checklist", () => {
    for (const mission of forestMissions) {
      const own = words[mission.id];
      expect(own.checks, mission.id).toHaveLength(mission.goals.length);
      for (const check of own.checks) expect(check, mission.id).toMatch(/\.$/);
    }
  });

  it("ask three questions as hints, none of which holds a key line of the solution", () => {
    for (const mission of forestMissions) {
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

  it("put code in backticks, with as many opening as closing", () => {
    for (const text of textsOf(words)) {
      expect((text.match(/`/g) ?? []).length % 2, text).toBe(0);
    }
  });

  it("give the Oracle Tree its cards, questions and replies, and no other mission any", () => {
    for (const mission of forestMissions) {
      const oracle = words[mission.id].oracle;
      if (mission.kind !== "oracle") {
        expect(oracle, mission.id).toBeUndefined();
        continue;
      }
      if (oracle === undefined) throw new Error(`${mission.id} has no cards`);
      expect(oracle.phrases.length).toBeGreaterThanOrEqual(20);
      expect(oracle.questions).toHaveLength(12);
      for (const intent of oracleIntents) {
        expect(oracle.phrases.filter((card) => card.intent === intent).length).toBeGreaterThan(3);
        expect(oracle.questions.filter((question) => question.intent === intent)).toHaveLength(3);
        expect(oracle.replies[intent].length).toBeGreaterThan(5);
      }
    }
  });

  it("let the Tree read every card and keep every word of them", () => {
    const oracle = words[BOSS_FOREST].oracle;
    const stems = new Set(oracle?.phrases.flatMap(({ text }) => tokenize(text)));

    expect(stems.size).toBeGreaterThan(0);
    expect(stems.size).toBeLessThanOrEqual(MAX_VOCABULARY);
    for (const { text } of [...(oracle?.phrases ?? []), ...(oracle?.questions ?? [])]) {
      expect(tokenize(text).length, text).toBeGreaterThan(0);
    }
  });

  it("ask the Tree questions it never saw on a card", () => {
    const oracle = words[BOSS_FOREST].oracle;
    const cards = new Set(oracle?.phrases.map(({ text }) => tokenize(text).join(" ")));

    for (const { text } of oracle?.questions ?? []) {
      expect(cards.has(tokenize(text).join(" ")), text).toBe(false);
    }
  });

  it("use no typewriter apostrophe", () => {
    for (const text of textsOf(words)) expect(text, text).not.toContain("'");
  });

  it("keep Latin letters within Latin-1, the two Uzbek signs aside", () => {
    for (const text of [...textsOf(words), ...questionsOf(words)]) {
      // Latin Extended and the spacing modifiers, from U+0100 to U+02FF, but for ʻ and ʼ.
      expect(text.match(/[Ā-ʺʽ-˿]/gu) ?? [], text).toEqual([]);
    }
  });
});

describe.each(languages.filter(({ locale }) => locale !== "ru"))(
  "the words of Neuro-Forest in $locale",
  ({ words }) => {
    it("hold no Cyrillic", () => {
      for (const text of [...textsOf(words), ...questionsOf(words)]) {
        expect(text, text).not.toMatch(/[Ѐ-ӿ]/u);
      }
    });
  },
);

describe("the Uzbek words of Neuro-Forest", () => {
  it("write oʻ, gʻ and the glottal stop with ʻ and ʼ, never a quotation mark", () => {
    for (const text of textsOf(uzForest)) expect(text, text).not.toMatch(/[‘’]/u);
  });

  it("let only the creatures’ questions be typed with a wrong apostrophe", () => {
    expect(questionsOf(uzForest).some((text) => /['‘]/u.test(text))).toBe(true);
  });
});
