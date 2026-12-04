import { describe, expect, it } from "vitest";
import { builtPagePaths, comparePages, shard, sitemapPaths } from "@/scripts/lighthouse/pages";

describe("builtPagePaths", () => {
  it("turns prerendered HTML files into the paths of the site's pages", () => {
    const files = [
      "index.html",
      "tracks.html",
      "tracks/web.html",
      "tracks/web/first-page.html",
      "tracks/web/[lesson].html",
      "_not-found.html",
      "_global-error.html",
      "icon.svg.body",
      "index.rsc",
    ];

    expect(builtPagePaths(files)).toEqual([
      "/",
      "/tracks",
      "/tracks/web",
      "/tracks/web/first-page",
    ]);
  });
});

describe("sitemapPaths", () => {
  it("reads the path of every location", () => {
    const xml =
      '<?xml version="1.0" encoding="UTF-8"?><urlset>' +
      "<url><loc>https://example.com/tracks/web</loc></url>" +
      "<url><loc>https://example.com/</loc></url>" +
      "</urlset>";

    expect(sitemapPaths(xml)).toEqual(["/", "/tracks/web"]);
  });
});

describe("comparePages", () => {
  it("finds nothing wrong when the sitemap and the build agree", () => {
    expect(comparePages(["/", "/a"], ["/a", "/"])).toEqual([]);
  });

  it("names a page that the build did not prerender", () => {
    expect(comparePages(["/", "/x"], ["/"])).toEqual([
      "The sitemap lists /x, which the build did not prerender.",
    ]);
  });

  it("names a page that the sitemap leaves out", () => {
    expect(comparePages(["/"], ["/", "/y"])).toEqual([
      "The build prerendered /y, which the sitemap does not list.",
    ]);
  });

  it("refuses an empty sitemap", () => {
    expect(comparePages([], [])).toEqual(["The sitemap lists no pages."]);
  });
});

describe("shard", () => {
  const paths = ["/a", "/b", "/c", "/d", "/e", "/f", "/g", "/h", "/i", "/j"];

  it("gives every page to exactly one shard", () => {
    const parts = [1, 2, 3, 4].map((index) => shard(paths, index, 4));

    expect(parts.map((part) => part.length)).toEqual([3, 3, 2, 2]);
    expect(parts.flat().sort()).toEqual(paths);
  });

  it("refuses a shard outside the count", () => {
    expect(() => shard(paths, 0, 4)).toThrow(RangeError);
    expect(() => shard(paths, 5, 4)).toThrow(RangeError);
  });
});
