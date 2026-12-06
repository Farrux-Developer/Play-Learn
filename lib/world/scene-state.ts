// What a level's diorama shows. The challenge panels produce it (lib/world/mappings.ts) and
// the scene renders it, so the scene never decides anything on its own.

import type { LevelScene } from "@/content/world-schema";

export type PlankState = "solid" | "cracked" | "missing";

export type SceneState = {
  // One per place on the bridge: LevelScene.slots of them.
  planks: PlankState[];
  // CSS colours, one per plank; null is the default wood.
  plankColors: (string | null)[];
  // A platform shaped by CSS, in metres.
  platform: { width: number; depth: number; color: string | null; radius: number } | null;
  // The x of each stepping stone, in metres from the near edge.
  stones: number[];
  // The text on the far island's sign, at most 40 characters.
  sign: string | null;
  // The character has crossed: the level is won.
  crossed: boolean;
};

// Before the player does anything: an empty bridge, and nothing shaped yet.
export function initialScene(scene: LevelScene): SceneState {
  return {
    planks: Array.from({ length: scene.slots }, () => "missing"),
    plankColors: Array.from({ length: scene.slots }, () => null),
    platform: null,
    stones: [],
    sign: null,
    crossed: false,
  };
}
