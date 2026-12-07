// How to load each island's game. A game is a chunk of its own, fetched only on its island's page
// (app/[locale]/game/[island]/page.tsx), or a moment before, when "Play" is reached for in the
// lobby; never with another game.

import type { GameIsland } from "@/lib/games/islands";
import type { CreateGame } from "@/lib/games/module";

const loaders: Record<GameIsland, () => Promise<CreateGame>> = {
  web: () => import("@/components/games/web/game").then((module) => module.createWebGame),
  ai: () => import("@/components/games/ai/game").then((module) => module.createAiGame),
  backend: () =>
    import("@/components/games/backend/game").then((module) => module.createBackendGame),
  "game-dev": () =>
    import("@/components/games/game-dev/game").then((module) => module.createPhysicsGame),
};

export function loadGame(island: GameIsland): Promise<CreateGame> {
  return loaders[island]();
}
