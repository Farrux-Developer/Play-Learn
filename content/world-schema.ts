// The shape of the learning worlds: World → Level → Challenge. A world is a track played as a
// game, and a level teaches what one reference lesson teaches, by doing. Data lives in
// content/<language>/worlds/, once per language, with the same ids, checks and solutions.
// tests/content/worlds.test.ts checks the rules that types cannot express.

import type { TestCase, WebCheck, WebSource } from "@/content/schema";
import type { SceneState } from "@/lib/world/scene-state";

export type World = {
  // `web`. The URL segment is `slug`: /play/<slug>.
  id: string;
  slug: string;
  title: string;
  description: string;
  levels: Level[];
};

export type Level = {
  // `world-<world>-<slug>`. Progress is saved under it: never rename one.
  id: string;
  // The URL segment, and the base name of the level's file.
  slug: string;
  title: string;
  // One sentence: what the player will be able to do.
  goal: string;
  // The reference lesson this level is based on.
  lessonId: string;
  // The theory: what the mentor says, three to six beats.
  mentor: Beat[];
  // One to three.
  challenges: Challenge[];
  scene: LevelScene;
};

// What the diorama needs to know, in metres.
export type LevelScene = {
  // The width of the gap between the two islands.
  gap: number;
  // How many planks make the bridge.
  slots: number;
};

// Plain text with the `backticks` convention of task prompts.
export type Beat =
  | { type: "say"; text: string }
  // One click shows a change in the scene.
  | { type: "try"; text: string; button: string; scene: Partial<SceneState> };

type ChallengeBase = {
  // `<level id>-<n>`, n from 1. Older progress may hold a `hint_opened` fact under it, from when
  // the last hint had a price.
  id: string;
  title: string;
  // What to do, in one or two sentences.
  goal: string;
  // The criterion of success in words, shown to the player.
  success: string;
  // Questions that lead to the answer without giving it away. All three are free.
  hints: readonly [string, string, string];
};

// A block on the bridge, nested `depth` levels deep.
export type Placement = { block: string; depth: number };

export type BlocksChallenge = ChallengeBase & {
  kind: "blocks";
  // In the order the tray shows them. Blocks in no accepted arrangement are distractors.
  blocks: { id: string; html: string }[];
  // Every arrangement that counts; the first is the reference solution.
  accepted: Placement[][];
};

export type WebChallenge = ChallengeBase & {
  kind: "web";
  // The part of the source the player edits; the other stays as the starter has it.
  editable: "html" | "css";
  starter: WebSource;
  solution: WebSource;
  checks: WebCheck[];
  // What the scene measures in the learner's page, and what it shows it as: the first element of
  // `platform` as the platform, each element of `stones` as a stepping stone, the text of
  // `sign` on the far island's sign.
  measure: { platform?: string; stones?: string; sign?: string };
};

export type CodeChallenge = ChallengeBase & {
  kind: "code";
  // JavaScript, with the world API (lib/world/commands.ts) at hand.
  starter: string;
  solution: string;
  tests: TestCase[];
};

export type Challenge = BlocksChallenge | WebChallenge | CodeChallenge;
