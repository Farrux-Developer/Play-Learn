import type { MetadataRoute } from "next";
import { tracks } from "@/content";
import { siteOrigin } from "@/lib/site-url";
import { sitePaths } from "@/lib/tracks";

// /sitemap.xml: every page of the site, from the same content as the pages themselves. Search
// engines read it, and so does the Lighthouse gate in CI (scripts/lighthouse/pages.ts). No
// `lastModified`: reading the clock during prerendering is something Cache Components rejects.
export default function sitemap(): MetadataRoute.Sitemap {
  const origin = siteOrigin();

  return sitePaths(tracks).map((path) => ({ url: new URL(path, origin).href }));
}
