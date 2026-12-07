// The learning worlds, once for each language: content/<language>/worlds/ holds them, with the
// same ids, challenges and solutions (tests/content/ compares them).

import type { Locale } from "next-intl";
import { worlds as en } from "@/content/en/worlds";
import { worlds as ru } from "@/content/ru/worlds";
import { worlds as uz } from "@/content/uz/worlds";
import type { World } from "@/content/world-schema";

const worlds: Record<Locale, readonly World[]> = { uz, ru, en };

export function worldsIn(locale: Locale): readonly World[] {
  return worlds[locale];
}
