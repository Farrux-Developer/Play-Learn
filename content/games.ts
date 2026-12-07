// The words of the islands' games, by language. Only the server reads this: a game's page hands
// its own language's words to the browser.

import type { GameWords } from "@/content/game-schema";
import enAi from "@/content/en/games/ai";
import enBackend from "@/content/en/games/backend";
import enGameDev from "@/content/en/games/game-dev";
import enWeb from "@/content/en/games/web";
import ruAi from "@/content/ru/games/ai";
import ruBackend from "@/content/ru/games/backend";
import ruGameDev from "@/content/ru/games/game-dev";
import ruWeb from "@/content/ru/games/web";
import uzAi from "@/content/uz/games/ai";
import uzBackend from "@/content/uz/games/backend";
import uzGameDev from "@/content/uz/games/game-dev";
import uzWeb from "@/content/uz/games/web";
import type { Locale } from "next-intl";
import type { GameIsland } from "@/lib/games/islands";

const words: Record<Locale, Record<GameIsland, GameWords>> = {
  uz: { web: uzWeb, ai: uzAi, backend: uzBackend, "game-dev": uzGameDev },
  ru: { web: ruWeb, ai: ruAi, backend: ruBackend, "game-dev": ruGameDev },
  en: { web: enWeb, ai: enAi, backend: enBackend, "game-dev": enGameDev },
};

export function gameWordsIn(locale: Locale, island: GameIsland): GameWords {
  return words[locale][island];
}
