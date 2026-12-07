// The words of the islands' games, by language. Only the server reads this: a game's page hands
// its own language's words to the browser.

import type { GameWords } from "@/content/game-schema";
import enWeb from "@/content/en/games/web";
import ruWeb from "@/content/ru/games/web";
import uzWeb from "@/content/uz/games/web";
import type { Locale } from "next-intl";
import type { GameIsland } from "@/lib/games/islands";

const words: Record<Locale, Record<GameIsland, GameWords>> = {
  uz: { web: uzWeb },
  ru: { web: ruWeb },
  en: { web: enWeb },
};

export function gameWordsIn(locale: Locale, island: GameIsland): GameWords {
  return words[locale][island];
}
