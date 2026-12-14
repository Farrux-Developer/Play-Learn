import { useTranslations } from "next-intl";

// The games whose missions run in the shared host (mission-game.tsx). Each has its own namespace
// under `Game`, and the keys that the host reads are in all of them.
export type MissionGameId = "city" | "forest" | "warehouse" | "workshop";

export const useGameWords = (game: MissionGameId) => useTranslations(`Game.${game}`);
