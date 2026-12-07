// The islands of the game, once for each language: content/<language>/islands/ holds them, with
// the same ids, kinds and answers (tests/content/islands.test.ts compares them). The game page
// reads only their names from here; a game loads its island's challenges through
// lib/game/load-island.ts.

import type { Locale } from "next-intl";
import { islands as en } from "@/content/en/islands";
import type { Island } from "@/content/island-schema";
import { islands as ru } from "@/content/ru/islands";
import { islands as uz } from "@/content/uz/islands";

const islands: Record<Locale, readonly Island[]> = { uz, ru, en };

export function islandsIn(locale: Locale): readonly Island[] {
  return islands[locale];
}
