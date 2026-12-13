// What a 3D game is to the engine. The four games of the hall each implement GameModule; the shell
// (components/play/game-shell.tsx) owns everything around them: the canvas, the physics world, the
// camera, the HUD's frame, the pause, the settings, the tutorial and the finish.
import type { Locale } from "next-intl";
import type { ComponentType } from "react";

export type Vec3 = readonly [number, number, number];

// What ends a step of the tutorial: the learner did it, came near its arrow, or the game said so
// (`signal` in the session store).
type TutorialGoal = "move" | "look" | "jump" | "reach" | { signal: string };

export type TutorialStep = {
  // Its words are the level's `tutorial[id]`.
  id: string;
  until: TutorialGoal;
  // Where the 3D arrow points, if it points anywhere.
  at?: Vec3;
};

// A hint's words for a keyboard and for a touch screen. `{move}`, `{look}` and `{jump}` are the
// keys of the layout the learner chose.
type TutorialWords = { keys: string; touch: string };

type LevelWords = {
  title: string;
  goal: string;
  success: string;
  tutorial: Readonly<Record<string, TutorialWords>>;
};

// A game's words in one language: content/<language>/play/.
export type PlayWords = {
  title: string;
  lead: string;
  levels: Readonly<Record<string, LevelWords>>;
};

export type PlayLevel = {
  id: string;
  words: (locale: Locale) => LevelWords;
  // Where the character starts, and which way the camera looks (0 looks along -z).
  start: Vec3;
  yaw?: number;
  tutorial: readonly TutorialStep[];
};

export type GameModule = {
  readonly id: string;
  title: (locale: Locale) => string;
  readonly levels: readonly PlayLevel[];
  // What stands in the world: it is drawn inside the canvas and the physics world.
  readonly Scene: ComponentType<{ level: PlayLevel }>;
  // What the game adds to the HUD beside the shell's own.
  readonly Hud: ComponentType<{ level: PlayLevel }>;
  onLevelComplete: (levelId: string) => void;
  // Whether the settings let the learner change gravity and the jump.
  readonly isTunable: boolean;
};

// One value for each language of the site.
export function inEveryLanguage<T>(of: (locale: Locale) => T): Record<Locale, T> {
  return { uz: of("uz"), ru: of("ru"), en: of("en") };
}
