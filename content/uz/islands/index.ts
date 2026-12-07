import type { Island } from "@/content/island-schema";
import { aiIsland } from "@/content/uz/islands/ai";
import { backendIsland } from "@/content/uz/islands/backend";
import { gameDevIsland } from "@/content/uz/islands/game-dev";
import { webIsland } from "@/content/uz/islands/web";

// In the order of the tracks.
export const islands: readonly Island[] = [webIsland, aiIsland, backendIsland, gameDevIsland];
