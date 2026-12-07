import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { tracksIn } from "@/content";
import { worldsIn } from "@/content/worlds";
import { routing } from "@/i18n/routing";
import { siteOrigin } from "@/lib/site-url";
import { sitePaths } from "@/lib/tracks";

describe("sitemap", () => {
  const entries = sitemap();

  it("lists every page of the site in every language, at the site's origin", () => {
    const expected = routing.locales.flatMap((locale) =>
      sitePaths(tracksIn(locale), worldsIn(locale)).map((path) =>
        path === "/" ? `/${locale}` : `/${locale}${path}`,
      ),
    );

    expect(entries.map((entry) => new URL(entry.url).pathname)).toEqual(expected);
    expect(entries.every((entry) => entry.url.startsWith(siteOrigin()))).toBe(true);
  });

  it("names each page's other languages, and the default one for everyone else", () => {
    const lesson = entries.find((entry) => entry.url.endsWith("/ru/tracks/web/first-page"));
    const origin = siteOrigin();

    expect(lesson?.alternates?.languages).toEqual({
      uz: `${origin}/uz/tracks/web/first-page`,
      ru: `${origin}/ru/tracks/web/first-page`,
      en: `${origin}/en/tracks/web/first-page`,
      "x-default": `${origin}/uz/tracks/web/first-page`,
    });
  });
});
