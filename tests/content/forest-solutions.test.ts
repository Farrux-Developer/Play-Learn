// The Oracle Tree, Neuro-Forest's boss, trained for real on the cards of each language, as the
// forest's worker trains it on "Check": with no card sorted it answers every question with one
// intent and loses; with every card in its true hollow it understands all twelve questions, two
// above the goal, so that an ulp of drift between engines cannot carry it across; and greetings
// sorted as goodbyes lose again. The other fourteen missions are the same in every language, and
// tests/lib/games/forest/missions.test.ts measures them.

import { describe, expect, it } from "vitest";
import enForest from "@/content/en/games/forest";
import type { ForestWords, OracleMission } from "@/content/forest-schema";
import { BOSS_FOREST, forestMissions } from "@/content/games/forest";
import ruForest from "@/content/ru/games/forest";
import uzForest from "@/content/uz/games/forest";
import { isWon } from "@/lib/games/forest/judge";
import { type OracleData, runMission } from "@/lib/games/forest/run";
import { type ForestAnswer, solutionOf, starterOf } from "@/lib/games/forest/source";
import { MAX_VOCABULARY } from "@/lib/games/forest/text";

const languages: { locale: string; words: ForestWords }[] = [
  { locale: "ru", words: ruForest },
  { locale: "en", words: enForest },
  { locale: "uz", words: uzForest },
];

const boss = forestMissions.find((mission) => mission.id === BOSS_FOREST);
if (boss?.kind !== "oracle") throw new Error("the boss is not the Oracle Tree");
const oracle: OracleMission = boss;

const goal = oracle.goals.reduce((target, g) => (g.kind === "intents" ? g.atLeast : target), 0);

function dataOf(words: ForestWords): OracleData {
  const own = words[BOSS_FOREST].oracle;
  if (own === undefined) throw new Error("the boss has no cards");

  return { cards: own.phrases, questions: own.questions };
}

function play(answer: ForestAnswer, data: OracleData) {
  const run = runMission(oracle, answer, data);

  return { run, won: isWon(oracle.goals, run.measured), right: run.measured.intents?.right ?? 0 };
}

describe.each(languages)("the Oracle Tree in $locale", ({ words }) => {
  const data = dataOf(words);

  it("unsorted cards teach it nothing: 3 of 12 questions, and the boss stands", () => {
    const { run, won, right } = play(starterOf(oracle, data.cards.length), data);

    expect(run.vocabulary).toEqual([]);
    expect(right).toBe(3);
    expect(goal - right).toBeGreaterThanOrEqual(2);
    expect(won).toBe(false);
  });

  it("every card in its true hollow: all its cards learned, 12 of 12 questions, and the boss falls", () => {
    const { run, won, right } = play(solutionOf(oracle, data.cards), data);

    expect(run.measured.accuracy).toEqual({ right: data.cards.length, total: data.cards.length });
    expect(run.vocabulary?.length).toBeGreaterThan(0);
    expect(run.vocabulary?.length).toBeLessThanOrEqual(MAX_VOCABULARY);
    expect(right).toBe(12);
    expect(right - goal).toBeGreaterThanOrEqual(2);
    expect(won).toBe(true);
  });

  it("greetings sorted as goodbyes: the Tree says goodbye to a greeting, and the boss stands", () => {
    const sorted = solutionOf(oracle, data.cards);
    if (sorted.kind !== "oracle") throw new Error("not the Oracle Tree's answer");
    const careless = sorted.intents.map((intent) => (intent === "greeting" ? "goodbye" : intent));
    const { won, right } = play({ ...sorted, intents: careless }, data);

    expect(right).toBeLessThan(goal);
    expect(won).toBe(false);
  });
});
