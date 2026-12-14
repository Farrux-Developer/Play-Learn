// Coder City, the Web island's game (docs/superpowers/specs/2026-12-11-coder-city-design.md). Its
// missions' code and checks are the same in every language (content/games/city.ts); their words
// are once per language (content/<language>/games/city.ts). tests/content/city.test.ts checks what
// types cannot express.

import type { TestCase } from "@/content/schema";
import type { CitySource } from "@/lib/games/city/plot";
import type { Rule } from "@/lib/games/city/rules";

export const cityWorlds = ["ruins", "paint", "flex", "living", "boss"] as const;
type CityWorld = (typeof cityWorlds)[number];

type MissionBase = {
  // `city-<slug>`. Progress is saved under it: never rename one.
  id: string;
  world: CityWorld;
  // A bug inspector's mission: the starter is someone else's broken district.
  isBug?: boolean;
};

// HTML and CSS, judged on the measured plot. What the learner may not change is the same in the
// starter and the solution.
export type PageMission = MissionBase & {
  kind: "page";
  edits: readonly ("html" | "css")[];
  starter: CitySource;
  solution: CitySource;
  rules: readonly Rule[];
  // A slider sets the plot's width.
  hasWidth?: boolean;
  // The Chaos Troll attacks every ATTACK_SECONDS.
  isBoss?: boolean;
};

// JavaScript or JSX run in the sandbox against a fixed page, judged by tests.
export type CodeMission = MissionBase & {
  kind: "code";
  language: "javascript" | "jsx";
  page: CitySource;
  starter: string;
  solution: string;
  tests: readonly TestCase[];
  // What the learner can click in the city: the nth element that the selector matches.
  targets: readonly { selector: string; nth: number }[];
};

export type CityMission = PageMission | CodeMission;

export type CityMissionWords = {
  title: string;
  // One sentence: what to do.
  goal: string;
  // The mentor's theory: two to four beats of at most 280 characters.
  beats: readonly string[];
  // The criterion of success, in words.
  success: string;
  // What the learner has learnt by the win, in one sentence.
  learned: string;
  // Free questions that lead to the answer without giving it away.
  hints: readonly [string, string, string];
  // One sentence per rule or test, in their order: the checklist.
  checks: readonly string[];
  // One label per target, in their order.
  targets?: readonly string[];
};

export type CityWords = Readonly<Record<string, CityMissionWords>>;
