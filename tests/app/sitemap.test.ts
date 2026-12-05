import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { tracks } from "@/content";
import { siteOrigin } from "@/lib/site-url";
import { sitePaths } from "@/lib/tracks";

describe("sitemap", () => {
  it("lists every page of the site at the site's origin", () => {
    const entries = sitemap();

    expect(entries.map((entry) => new URL(entry.url).pathname)).toEqual(sitePaths(tracks));
    expect(entries.every((entry) => entry.url.startsWith(siteOrigin()))).toBe(true);
  });
});
