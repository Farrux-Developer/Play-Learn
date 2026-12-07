// The rules of the islands' games that types cannot express: the words in every language, and
// the stages that the words describe.

import { describe, expect, it } from "vitest";
import enAi from "@/content/en/games/ai";
import enBackend from "@/content/en/games/backend";
import enGameDev from "@/content/en/games/game-dev";
import enWeb from "@/content/en/games/web";
import { aiStages } from "@/content/games/ai";
import { backendStages } from "@/content/games/backend";
import { physicsStages } from "@/content/games/game-dev";
import { webStages } from "@/content/games/web";
import ruAi from "@/content/ru/games/ai";
import ruBackend from "@/content/ru/games/backend";
import ruGameDev from "@/content/ru/games/game-dev";
import ruWeb from "@/content/ru/games/web";
import uzAi from "@/content/uz/games/ai";
import uzBackend from "@/content/uz/games/backend";
import uzGameDev from "@/content/uz/games/game-dev";
import uzWeb from "@/content/uz/games/web";
import { GAME_LEVELS } from "@/lib/game/ids";
import { HINT_COUNT } from "@/lib/games/hints";
import { solutionSource, stageSource } from "@/lib/games/web/source";

const games = [
  {
    game: "World Builder",
    island: "web",
    stages: webStages,
    words: { ru: ruWeb, en: enWeb, uz: uzWeb },
  },
  {
    game: "Neuro-Pet Trainer",
    island: "ai",
    stages: aiStages,
    words: { ru: ruAi, en: enAi, uz: uzAi },
  },
  {
    game: "Server Dispatcher",
    island: "backend",
    stages: backendStages,
    words: { ru: ruBackend, en: enBackend, uz: uzBackend },
  },
  {
    game: "Physics Lab",
    island: "game-dev",
    stages: physicsStages,
    words: { ru: ruGameDev, en: enGameDev, uz: uzGameDev },
  },
];

const languages = games.flatMap(({ game, island, stages, words }) =>
  (["ru", "en", "uz"] as const).map((locale) => ({
    game,
    island,
    stages,
    locale,
    words: words[locale],
  })),
);

const normal = (text: string) => text.replace(/\s+/g, " ").trim().toLowerCase();

// Whether a hint names a key line: as written, and a number not as part of a longer one.
function names(hint: string, line: string): boolean {
  const escaped = normal(line).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  return new RegExp(`(^|[^\\d.,-])${escaped}($|[^\\d])`).test(normal(hint));
}

describe.each(languages)("the words of $game in $locale", ({ island, stages, words }) => {
  it("describe three stages and the boss, each stage of the game", () => {
    expect(words.island).toBe(island);
    expect(words.stages).toHaveLength(GAME_LEVELS);
    expect(stages).toHaveLength(GAME_LEVELS);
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
        for (const line of stages[index]?.keyLines ?? []) {
          expect(names(hint, line), `${hint} names ${line}`).toBe(false);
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

describe("the stages of Physics Lab", () => {
  it("hold their key lines in the solution and not in the starter", () => {
    for (const stage of physicsStages) {
      const solution = normal(
        stage.kind === "code" ? stage.solution : JSON.stringify(stage.solution),
      );
      const starter = normal(stage.kind === "code" ? stage.starter : JSON.stringify(stage.starter));
      for (const line of stage.keyLines) {
        expect(solution).toContain(normal(line));
        expect(starter).not.toContain(normal(line));
      }
    }
  });

  it("give only the boss a clock", () => {
    expect(physicsStages.map((stage) => (stage.kind === "code" ? stage.timeLimit : null))).toEqual([
      null,
      null,
      undefined,
      180,
    ]);
  });
});
