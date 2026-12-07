import type { MetadataRoute } from "next";
import { tracksIn } from "@/content";
import { worldsIn } from "@/content/worlds";
import { getPathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { languageAddresses } from "@/lib/alternates";
import { siteOrigin } from "@/lib/site-url";
import { sitePaths } from "@/lib/tracks";

// /sitemap.xml: every page of the site in every language, from the same content as the pages
// themselves, each with the addresses of its other languages. Search engines read it, and so does
// the Lighthouse gate in CI (scripts/lighthouse/pages.ts). No `lastModified`: reading the clock
// during prerendering is something Cache Components rejects.
export default function sitemap(): MetadataRoute.Sitemap {
  const origin = siteOrigin();
  const absolute = (pathname: string) => new URL(pathname, origin).href;

  return routing.locales.flatMap((locale) =>
    sitePaths(tracksIn(locale), worldsIn(locale)).map((href) => ({
      url: absolute(getPathname({ locale, href })),
      alternates: {
        languages: Object.fromEntries(
          Object.entries(languageAddresses(href)).map(([language, pathname]) => [
            language,
            absolute(pathname),
          ]),
        ),
      },
    })),
  );
}
