// The words of the islands' games, by language. Only the server reads this: a game's page hands
// its own language's words to the browser.

import type { GameWords } from "@/content/game-schema";
import enAi from "@/content/en/games/ai";
import enBackend from "@/content/en/games/backend";
import enWeb from "@/content/en/games/web";
import ruAi from "@/content/ru/games/ai";
import ruBackend from "@/content/ru/games/backend";
import ruWeb from "@/content/ru/games/web";
import uzAi from "@/content/uz/games/ai";
import uzBackend from "@/content/uz/games/backend";
import uzWeb from "@/content/uz/games/web";
import type { Locale } from "next-intl";
import type { GameIsland } from "@/lib/games/islands";

const words: Record<Locale, Record<GameIsland, GameWords>> = {
  uz: { web: uzWeb, ai: uzAi, backend: uzBackend },
  ru: { web: ruWeb, ai: ruAi, backend: ruBackend },
  en: { web: enWeb, ai: enAi, backend: enBackend },
};

export function gameWordsIn(locale: Locale, island: GameIsland): GameWords {
  return words[locale][island];
}
