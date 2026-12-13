// How to load each island's game that runs in GameHost. A game is a chunk of its own, fetched only
// on its island's page (app/[locale]/game/[island]/page.tsx), or a moment before, when "Play" is
// reached for in the lobby; never with another game. Web's game, Coder City, is the page's own.

import type { HostedIsland } from "@/lib/games/islands";
import type { CreateGame } from "@/lib/games/module";

const loaders: Record<HostedIsland, () => Promise<CreateGame>> = {
  ai: () => import("@/components/games/ai/game").then((module) => module.createAiGame),
  backend: () =>
    import("@/components/games/backend/game").then((module) => module.createBackendGame),
  "game-dev": () =>
    import("@/components/games/game-dev/game").then((module) => module.createPhysicsGame),
};

export function loadGame(island: HostedIsland): Promise<CreateGame> {
  return loaders[island]();
}
