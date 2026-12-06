import type { Locale } from "next-intl";
import { worldsIn } from "@/content/worlds";
import type { World } from "@/content/world-schema";
import { routing } from "@/i18n/routing";

// The learning worlds in one language, as the tests of the course material read them.
export type WorldCourse = { locale: Locale; worlds: readonly World[] };

export const worldCourses: readonly WorldCourse[] = routing.locales.map((locale) => ({
  locale,
  worlds: worldsIn(locale),
}));
