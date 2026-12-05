// Lighthouse CI's results, page by page: a table for the job summary, and one annotation that names
// every shortfall. Node runs this file as it is (type stripping), so it imports only `node:`
// modules and uses only TypeScript that erases:
//
//   node scripts/lighthouse/summary.ts lighthouse-results lighthouse-urls.txt
//
// It reads the filesystem upload of `lhci upload` and the URL list of scripts/lighthouse/pages.ts,
// and exits with 1 when a page misses a threshold or has no result at all: `lhci assert` only
// judges the pages it measured, so a page that crashed Lighthouse would otherwise go unseen.
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export type CategoryId = "performance" | "accessibility" | "best-practices" | "seo";

export type Thresholds = Record<CategoryId, number>;

export type PageResult = {
  path: string;
  scores: Record<CategoryId, number>;
  lcpMs: number;
  tbtMs: number;
  benchmarkIndex: number;
};

const categories: readonly { id: CategoryId; name: string }[] = [
  { id: "performance", name: "Performance" },
  { id: "accessibility", name: "Accessibility" },
  { id: "best-practices", name: "Best Practices" },
  { id: "seo", name: "SEO" },
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

// The value at a path of keys and array indexes, or undefined.
function at(value: unknown, ...keys: (string | number)[]): unknown {
  let current = value;
  for (const key of keys) {
    if (typeof key === "number")
      current = Array.isArray(current) ? (current as unknown[])[key] : undefined;
    else current = isRecord(current) ? current[key] : undefined;
  }

  return current;
}

function numberAt(value: unknown, ...keys: string[]): number {
  const found = at(value, ...keys);

  return typeof found === "number" ? found : Number.NaN;
}

export function thresholdsFrom(config: unknown): Thresholds {
  const read = (id: CategoryId) => {
    const key = `categories:${id}`;
    const minScore = at(config, "ci", "assert", "assertions", key, 1, "minScore");
    if (typeof minScore !== "number")
      throw new Error(`lighthouserc.json sets no minScore for ${key}.`);

    return minScore;
  };

  return {
    performance: read("performance"),
    accessibility: read("accessibility"),
    "best-practices": read("best-practices"),
    seo: read("seo"),
  };
}

const byPath = (one: PageResult, other: PageResult) =>
  one.path < other.path ? -1 : one.path > other.path ? 1 : 0;

export function pageResults(
  manifest: unknown,
  readReport: (jsonPath: string) => unknown,
): PageResult[] {
  const runs = Array.isArray(manifest) ? (manifest as unknown[]) : [];

  return runs
    .filter((run) => at(run, "isRepresentativeRun") === true)
    .map((run) => {
      const url = at(run, "url");
      const jsonPath = at(run, "jsonPath");
      const report = typeof jsonPath === "string" ? readReport(jsonPath) : undefined;

      return {
        path: typeof url === "string" ? new URL(url).pathname : "(no URL)",
        scores: {
          performance: numberAt(run, "summary", "performance"),
          accessibility: numberAt(run, "summary", "accessibility"),
          "best-practices": numberAt(run, "summary", "best-practices"),
          seo: numberAt(run, "summary", "seo"),
        },
        lcpMs: numberAt(report, "audits", "largest-contentful-paint", "numericValue"),
        tbtMs: numberAt(report, "audits", "total-blocking-time", "numericValue"),
        benchmarkIndex: numberAt(report, "environment", "benchmarkIndex"),
      };
    })
    .sort(byPath);
}

const percent = (score: number) => (Number.isFinite(score) ? String(Math.round(score * 100)) : "?");

// NaN, a score that is missing from the report, never passes.
const passes = (score: number, threshold: number) => score >= threshold;

export function shortfalls(
  results: readonly PageResult[],
  expectedPaths: readonly string[],
  thresholds: Thresholds,
): string[] {
  const measured = new Set(results.map((result) => result.path));
  if (expectedPaths.length === 0 && results.length === 0) {
    return ["The page list is empty: no page was measured."];
  }

  return [
    ...results.flatMap((result) =>
      categories
        .filter(({ id }) => !passes(result.scores[id], thresholds[id]))
        .map(
          ({ id, name }) =>
            `${result.path}: ${name} ${percent(result.scores[id])}, needs ${percent(thresholds[id])}.`,
        ),
    ),
    ...expectedPaths
      .filter((page) => !measured.has(page))
      .map((page) => `${page}: no Lighthouse result.`),
  ];
}

export function summaryTable(results: readonly PageResult[], thresholds: Thresholds): string {
  const seconds = (ms: number) =>
    Number.isFinite(ms) ? `${(Math.round(ms / 100) / 10).toFixed(1)} s` : "?";
  const milliseconds = (ms: number) => (Number.isFinite(ms) ? `${String(Math.round(ms))} ms` : "?");
  const rows = results.map((result) => {
    const scores = categories.map(
      ({ id }) =>
        `${passes(result.scores[id], thresholds[id]) ? "" : "✗ "}${percent(result.scores[id])}`,
    );
    const index = Number.isFinite(result.benchmarkIndex)
      ? String(Math.round(result.benchmarkIndex))
      : "?";

    return `| ${[result.path, ...scores, seconds(result.lcpMs), milliseconds(result.tbtMs), index].join(" | ")} |`;
  });

  return [
    "| Page | Performance | Accessibility | Best Practices | SEO | LCP | TBT | benchmarkIndex |",
    "| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |",
    ...rows,
  ].join("\n");
}

// A workflow command carries one line: newlines and percent signs are escaped.
const asCommand = (text: string) =>
  text.replaceAll("%", "%25").replaceAll("\r", "%0D").replaceAll("\n", "%0A");

function readJson(file: string): unknown {
  const parsed: unknown = JSON.parse(readFileSync(file, "utf8"));

  return parsed;
}

function main(argv: readonly string[]): number {
  const [resultsDir = "lighthouse-results", urlsFile = "lighthouse-urls.txt"] = argv;
  const thresholds = thresholdsFrom(readJson("lighthouserc.json"));
  const expected = readFileSync(urlsFile, "utf8")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((url) => new URL(url).pathname);
  const manifestFile = path.join(resultsDir, "manifest.json");
  const manifest = existsSync(manifestFile) ? readJson(manifestFile) : [];
  const results = pageResults(manifest, (jsonPath) => readJson(path.resolve(resultsDir, jsonPath)));

  const table = summaryTable(results, thresholds);
  const summaryFile = process.env.GITHUB_STEP_SUMMARY;
  if (summaryFile) appendFileSync(summaryFile, `### Lighthouse\n\n${table}\n\n`);
  console.log(`::notice title=Lighthouse scores::${asCommand(table)}`);

  const problems = shortfalls(results, expected, thresholds);
  if (problems.length === 0) return 0;
  console.log(`::error title=Lighthouse::${asCommand(problems.join("\n"))}`);

  return 1;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
