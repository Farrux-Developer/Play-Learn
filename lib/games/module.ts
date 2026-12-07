// What every island's game is to the page that hosts it (components/games/game-host.tsx). A game
// owns the inside of its stage, whatever it draws it with; the host owns everything around it:
// the HUD, the stages, the hints and their price, the timer, the win and the XP.

import type { Locale, Messages } from "next-intl";
import type { GameWords } from "@/content/game-schema";

// What a check found. `problems` are in the page's language, in the `backticks` convention of
// task prompts; empty when the stage is solved.
export type Evaluation = { isSolved: boolean; problems: readonly string[] };

export type MountContext = {
  // 1 to 4; 4 is the boss.
  stage: number;
  locale: Locale;
  // The page's messages, for a game that renders words of its own.
  messages: Pick<Messages, "Game" | "Blocks" | "Lesson" | "Sandbox">;
  // The learner changed their work: a verdict shown for the old work no longer holds.
  onChange: () => void;
  // How close the work is to the goal, for the HUD's bar, as it changes.
  onProgress: (progress: { done: number; total: number }) => void;
  // The learner asked for a check from inside the stage (Ctrl or Cmd with Enter in an editor).
  onCheck: () => void;
};

type StageInfo = {
  // In seconds; none for a stage without a clock.
  timeLimit?: number;
};

export type GameModule = {
  readonly id: string;
  readonly stages: readonly StageInfo[];
  // Puts the stage into `target`, starting from the learner's saved draft, if any.
  mount: (target: HTMLElement, context: MountContext) => void;
  // Takes the stage away again; safe to call while React renders the host.
  unmount: () => void;
  // Checks the learner's work on the mounted stage.
  evaluate: () => Promise<Evaluation>;
  // Hint `level` (1 to 3) of stage `stage`.
  hint: (stage: number, level: number) => string;
};

export type CreateGame = (words: GameWords) => GameModule;

// Where a stage keeps the learner's draft (store/draft-store.ts), so that the host can clear it.
export function draftKey(levelId: string): string {
  return `game:${levelId}`;
}
