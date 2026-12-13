// The engine's games and how each is loaded: a chunk of its own, with its scene and its words. A new
// game is one line here.
import type { GameModule } from "@/lib/play/module";

const modules = {
  lab: () => import("@/components/play/lab-module"),
} satisfies Record<string, () => Promise<{ default: GameModule }>>;

export type PlayGameId = keyof typeof modules;

export async function loadGame(id: PlayGameId): Promise<GameModule> {
  return (await modules[id]()).default;
}
