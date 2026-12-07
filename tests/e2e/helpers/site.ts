import type { Locale } from "next-intl";
import { tracksIn } from "@/content";
import { worldsIn } from "@/content/worlds";
import { sitePaths } from "@/lib/tracks";

// The languages of the site, the default one first (i18n/routing.ts).
export const languages = ["uz", "ru", "en"] as const satisfies readonly Locale[];

// The flows are tested in Russian: the course was written in it, and the tests name what they
// press by its Russian words. tests/e2e/languages.spec.ts covers the other languages.
export const tracks = tracksIn("ru");

// A page's address in a language: ("ru", "/tracks") is "/ru/tracks", and ("ru", "/") is "/ru".
export function inLanguage(locale: Locale, path: string): string {
  return path === "/" ? `/${locale}` : `/${locale}${path}`;
}

// The same in Russian, for the flows.
export const ru = (path: string) => inLanguage("ru", path);

// Every page of the site, in every language.
export const sitePages = languages.flatMap((locale) =>
  sitePaths(tracksIn(locale), worldsIn(locale)).map((path) => inLanguage(locale, path)),
);
