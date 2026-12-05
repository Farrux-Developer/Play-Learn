import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  pageResults,
  shortfalls,
  summaryTable,
  thresholdsFrom,
} from "@/scripts/lighthouse/summary";

const thresholds = { performance: 0.9, accessibility: 0.95, "best-practices": 0.95, seo: 0.9 };

const scores = (performance: number, bestPractices = 1) => ({
  performance,
  accessibility: 1,
  "best-practices": bestPractices,
  seo: 1,
});

const report = (lcp: number, tbt: number) => ({
  audits: {
    "largest-contentful-paint": { numericValue: lcp },
    "total-blocking-time": { numericValue: tbt },
  },
  environment: { benchmarkIndex: 1800 },
});

const home = {
  path: "/",
  scores: scores(0.88, 0.96),
  lcpMs: 1040,
  tbtMs: 410,
  benchmarkIndex: 1800,
};
const catalog = {
  path: "/tracks",
  scores: scores(0.92),
  lcpMs: 900,
  tbtMs: 120,
  benchmarkIndex: 1800,
};

describe("thresholdsFrom", () => {
  it("reads the four thresholds of lighthouserc.json", () => {
    const config: unknown = JSON.parse(readFileSync("lighthouserc.json", "utf8"));

    expect(thresholdsFrom(config)).toEqual(thresholds);
  });

  it("refuses a configuration without them", () => {
    expect(() => thresholdsFrom({ ci: { assert: { assertions: {} } } })).toThrow(
      "categories:performance",
    );
  });
});

describe("pageResults", () => {
  it("keeps the representative run of each page", () => {
    const run = (url: string, representative: boolean, name: string, summary: unknown) => ({
      url: `http://localhost:3200${url}`,
      isRepresentativeRun: representative,
      jsonPath: `${name}.json`,
      htmlPath: `${name}.html`,
      summary,
    });
    const manifest = [
      run("/tracks", false, "a", scores(0.5)),
      run("/tracks", true, "b", scores(0.92)),
      run("/", true, "c", scores(0.88, 0.96)),
    ];
    const reports: Record<string, unknown> = {
      "b.json": report(900, 120),
      "c.json": report(1040, 410),
    };

    expect(pageResults(manifest, (path) => reports[path])).toEqual([home, catalog]);
  });
});

describe("shortfalls", () => {
  it("names every score under its threshold", () => {
    expect(shortfalls([home, catalog], ["/", "/tracks"], thresholds)).toEqual([
      "/: Performance 88, needs 90.",
    ]);
  });

  it("counts a page without a result as a failure", () => {
    expect(shortfalls([catalog], ["/tracks", "/tracks/web"], thresholds)).toEqual([
      "/tracks/web: no Lighthouse result.",
    ]);
  });

  it("finds nothing when every page passes", () => {
    expect(shortfalls([catalog], ["/tracks"], thresholds)).toEqual([]);
  });

  // The page-list step failed and wrote nothing: an empty table must not pass.
  it("counts an empty page list as a failure", () => {
    expect(shortfalls([], [], thresholds)).toEqual([
      "The page list is empty: no page was measured.",
    ]);
  });
});

describe("summaryTable", () => {
  it("shows each page's scores and timings, and marks a miss", () => {
    const lines = summaryTable([home, catalog], thresholds).split("\n");

    expect(lines[0]).toBe(
      "| Page | Performance | Accessibility | Best Practices | SEO | LCP | TBT | benchmarkIndex |",
    );
    expect(lines).toContain("| / | ✗ 88 | 100 | 96 | 100 | 1.0 s | 410 ms | 1800 |");
    expect(lines).toContain("| /tracks | 92 | 100 | 100 | 100 | 0.9 s | 120 ms | 1800 |");
  });
});
