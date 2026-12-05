// The course, once for each language of the site: content/<language>/ holds every track, module
// and lesson, with the same ids, the same tasks and the same answers (tests/content/ compares
// them). Register a new track in each language's index.ts.

import type { Locale } from "next-intl";
import { tracks as ru } from "@/content/ru";
import type { Track } from "@/content/schema";

// TEMPORARY, while the course is being translated: every language shows the Russian course.
const courses: Record<Locale, readonly Track[]> = { uz: ru, ru, en: ru };

export function tracksIn(locale: Locale): readonly Track[] {
  return courses[locale];
}
