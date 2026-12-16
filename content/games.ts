// The words of the islands' games, by language. Only the server reads this: a game's page hands
// its own language's words to the browser.

import type { CityWords } from "@/content/city-schema";
import enCity from "@/content/en/games/city";
import ruCity from "@/content/ru/games/city";
import uzCity from "@/content/uz/games/city";
import type { ForestWords } from "@/content/forest-schema";
import enForest from "@/content/en/games/forest";
import ruForest from "@/content/ru/games/forest";
import uzForest from "@/content/uz/games/forest";
import type { WarehouseWords } from "@/content/warehouse-schema";
import enWarehouse from "@/content/en/games/warehouse";
import ruWarehouse from "@/content/ru/games/warehouse";
import uzWarehouse from "@/content/uz/games/warehouse";
import type { WorkshopWords } from "@/content/workshop-schema";
import enWorkshop from "@/content/en/games/workshop";
import ruWorkshop from "@/content/ru/games/workshop";
import uzWorkshop from "@/content/uz/games/workshop";
import type { Locale } from "next-intl";

const cityWords: Record<Locale, CityWords> = { uz: uzCity, ru: ruCity, en: enCity };

// Coder City, the Web island's game.
export function cityWordsIn(locale: Locale): CityWords {
  return cityWords[locale];
}

const forestWords: Record<Locale, ForestWords> = { uz: uzForest, ru: ruForest, en: enForest };

// Neuro-Forest, the AI island's game: its missions' words and the Oracle Tree's phrases.
export function forestWordsIn(locale: Locale): ForestWords {
  return forestWords[locale];
}

const warehouseWords: Record<Locale, WarehouseWords> = {
  uz: uzWarehouse,
  ru: ruWarehouse,
  en: enWarehouse,
};

// Warehouse-Server, the Backend island's game: its missions' words and the labels of their floors.
export function warehouseWordsIn(locale: Locale): WarehouseWords {
  return warehouseWords[locale];
}

const workshopWords: Record<Locale, WorkshopWords> = {
  uz: uzWorkshop,
  ru: ruWorkshop,
  en: enWorkshop,
};

// World Workshop, the Game Dev island's game: its stations' names and its missions' words.
export function workshopWordsIn(locale: Locale): WorkshopWords {
  return workshopWords[locale];
}
