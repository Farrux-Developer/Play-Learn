import type { Island } from "@/content/island-schema";
import { aiIsland } from "@/content/en/islands/ai";
import { backendIsland } from "@/content/en/islands/backend";
import { gameDevIsland } from "@/content/en/islands/game-dev";
import { webIsland } from "@/content/en/islands/web";

// In the order of the tracks.
export const islands: readonly Island[] = [webIsland, aiIsland, backendIsland, gameDevIsland];
