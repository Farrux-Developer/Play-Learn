import type { Island } from "@/content/island-schema";
import { aiIsland } from "@/content/ru/islands/ai";
import { backendIsland } from "@/content/ru/islands/backend";
import { gameDevIsland } from "@/content/ru/islands/game-dev";
import { webIsland } from "@/content/ru/islands/web";

// In the order of the tracks.
export const islands: readonly Island[] = [webIsland, aiIsland, backendIsland, gameDevIsland];
