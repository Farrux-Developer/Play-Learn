// The course, once for each language of the site: content/<language>/ holds every track, module
// and lesson, with the same ids, the same tasks and the same answers (tests/content/ compares
// them). Register a new track in each language's index.ts.

import type { Locale } from "next-intl";
import { tracks as en } from "@/content/en";
import { tracks as ru } from "@/content/ru";
import type { Track } from "@/content/schema";
import { tracks as uz } from "@/content/uz";

const courses: Record<Locale, readonly Track[]> = { uz, ru, en };

export function tracksIn(locale: Locale): readonly Track[] {
  return courses[locale];
}
