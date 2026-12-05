# Performance and Accessibility Audit Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development
> (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use
> checkbox (`- [ ]`) syntax for tracking.

**Goal:** A GitHub Actions gate that runs every check and Lighthouse on every page for each pull
request, plus the fixes, accessibility tests and critical-path test that make every page pass it.

**Architecture:** One workflow, `.github/workflows/ci.yml`, has jobs for the checks, the browser
tests, the critical path against a local Supabase, and four Lighthouse shards. Lighthouse CI
measures the pages of a sitemap generated from the content, on a production build served by
`next start`. Two small TypeScript scripts, run by Node's type stripping, turn the build into a page
list and the results into a summary. The fixes land in stacked pull requests, chosen by the numbers
the gate reports.

**Tech Stack:** GitHub Actions, Node 26, Lighthouse CI (`@lhci/cli` through `npx`), Playwright,
axe-core, the Supabase CLI (local stack in Docker), Next.js 16, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-05-performance-audit-design.md`

## Global Constraints

- Lighthouse thresholds, per page: Performance 0.9, Accessibility 0.95, Best Practices 0.95, SEO
  0.9, judged on the median run of three (`aggregationMethod: "median-run"`).
- Lighthouse keeps its default mobile settings, with nothing overridden. Only flags that Chrome
  needs in order to start on the runner are allowed.
- The pages: every page the build prerenders except the 404 page (66 today), listed from the
  content.
- Never change Lighthouse's settings or thresholds, leave a page out, or rerun a failed run on its
  own to pass. If a page cannot reach a threshold, stop and bring the numbers to the user.
- Flakiness: if a page's median swings across a threshold between runs of unchanged code, raise
  `numberOfRuns` to 5 for every page. Never retry a failed run on its own.
- Never remove the 3D hero, its illustration, the deferred start of the scene, or lesson content to
  win points. The server keeps drawing the illustration in the first paint, and the 1.5 MB
  scene-script budget and the fallbacks stay tested.
- Contrast: 4.5:1 for all text, large text included. A focus indicator has at least 3:1 contrast
  with the page background.
- CI: GitHub Actions on `ubuntu-latest`, Node 26. It runs on every pull request, whatever its base
  branch, and on pushes to `main`, with `permissions: contents: read`.
- No new code in the client bundle for the gate. The only new dependency is the dev dependency
  `axe-core` (Task 9). Lighthouse CI runs through `npx` at a pinned version and the Supabase CLI
  through its GitHub Action, so neither enters `package.json`.
- CLAUDE.md holds:
  - no `any`;
  - Prettier at 100 columns;
  - kebab-case file names and `@/` imports;
  - ESLint's type-checked presets;
  - every new dependency explained in its pull request;
  - the matching guide in `node_modules/next/dist/docs/` read before a Next.js API is used.
- `npm run test:e2e` keeps working on a machine without Docker.
- Merges and required checks need the user's OK.

## How this plan runs in this cloud session

- The repository is the clone at `/home/claude/play-learn`. The session cannot install packages,
  so the toolchain runs on CI, and a `Run:` line names the command that CI runs. The session
  commits with `git -c core.hooksPath=/dev/null commit` (husky needs `node_modules`), pushes, and
  reads the run with `.superpowers/sdd/2026-12-05-performance-audit/ci.py <branch> [--jobs …]`.
- `ci.py` is written at setup and is not committed. It waits for the workflow run of the branch's
  head commit, then prints each job's conclusion, its failed steps and its annotations, and the
  job logs where the API serves them. It exits 0 only when the named jobs succeeded.
- Pure unit tests may also run in the session with the vitest stand-in in `/tmp/tdd`, for a quicker
  first look. CI is the authority.
- Before each commit, format the changed files with
  `node /tmp/fmt/node_modules/prettier/bin/prettier.cjs --write --print-width 100 <files>`. That
  copy has no Tailwind plugin, so CI's `format:check` settles the class order in TSX.
- Pull requests are opened and read through the GitHub API (`curl` to `api.github.com`). Each one
  ends with the attribution lines of the session.

## Review Focus

1. A page list that is empty or shorter than the site, so that the gate measures nothing and
   passes. The job must fail. (Task 2: `comparePages` and the empty sitemap.)
2. A page that Lighthouse gives no result for, after a Chrome crash or a timeout. It must count as a
   failure, not vanish from the summary. (Task 3: `shortfalls` and the CLI's exit code.)
3. A learner who signed in on this browser before and comes back. Sync must start without a new
   sign-in. (Task 6 unit tests; the reload step of Task 13.)
4. A sign-in link that cannot be sent. The form must say so in a status that screen readers
   announce, and the page must keep working. (Task 12.)
5. A widget that keeps the keyboard focus, such as the editor or a preview frame. Tab must come back
   around the page. (Task 10's Tab walk.)

---

## Pull request 1: CI and the Lighthouse gate

Branch `performance-audit`, which already holds the spec and this plan. Base: `nextjs-app`.

### Task 1: Every page of the site, listed from the content

**Files:**

- Modify: `lib/tracks.ts` (add `sitePaths`)
- Create: `lib/site-url.ts`, `app/sitemap.ts`
- Test: `tests/lib/tracks.test.ts`, `tests/lib/site-url.test.ts`, `tests/app/sitemap.test.ts`

**Interfaces:**

- Produces `sitePaths(tracks: readonly Track[]): string[]`. It returns `"/"`, then `"/tracks"`,
  then for each track in order `"/tracks/<track.slug>"`, followed by
  `"/tracks/<track.slug>/<lesson.slug>"` for each of its lessons in order.
- Produces
  `siteOrigin(productionHost: string | undefined = process.env.VERCEL_PROJECT_PRODUCTION_URL): string`.
  It returns `"https://<host>"`, or `"http://localhost:3000"` when the host is empty or missing.
- Produces `GET /sitemap.xml`, with one `<loc>` per entry of `sitePaths(tracks)`, at `siteOrigin()`.

- [ ] **Step 1: Write the failing tests**

In `tests/lib/tracks.test.ts`, import the course as `import { tracks as course } from "@/content"`.
`tracks` and `lesson()` are the file's own fixtures.

```ts
describe("sitePaths", () => {
  it("lists the home page, the catalog, every track and every lesson of the course", () => {
    const paths = sitePaths(course);
    expect(paths).toHaveLength(2 + course.length + course.flatMap(trackLessons).length);
    expect(paths.slice(0, 3)).toEqual(["/", "/tracks", "/tracks/web"]);
    expect(paths).toContain("/tracks/web/first-page");
    expect(paths).toContain("/tracks/game-dev");
    expect(new Set(paths).size).toBe(paths.length);
  });

  it("follows the tracks it is given, in order", () => {
    const [first] = tracks;
    const track: Track = {
      ...first,
      slug: "x",
      modules: [{ ...first.modules[0], lessons: [lesson("a"), lesson("b")] }],
    };
    expect(sitePaths([track])).toEqual([
      "/",
      "/tracks",
      "/tracks/x",
      "/tracks/x/a-slug",
      "/tracks/x/b-slug",
    ]);
  });
});
```

`tests/lib/site-url.test.ts`:

```ts
it("uses the production host that Vercel provides", () => {
  expect(siteOrigin("play-learn-farrux2.vercel.app")).toBe("https://play-learn-farrux2.vercel.app");
});
it("falls back to the local server without one", () => {
  expect(siteOrigin("")).toBe("http://localhost:3000");
});
```

`tests/app/sitemap.test.ts`:

```ts
it("lists every page of the site at the site's origin", () => {
  const entries = sitemap();
  expect(entries.map((entry) => new URL(entry.url).pathname)).toEqual(sitePaths(tracks));
  expect(entries.every((entry) => entry.url.startsWith(siteOrigin()))).toBe(true);
});
```

- [ ] **Step 2: Run the tests to see them fail**

Run: `npm run test -- tests/lib/tracks.test.ts tests/lib/site-url.test.ts tests/app/sitemap.test.ts`
Expected: FAIL. `sitePaths`, `siteOrigin` and `app/sitemap` do not exist.

- [ ] **Step 3: Implement `sitePaths` in `lib/tracks.ts`, `siteOrigin` in `lib/site-url.ts`, and
      `export default function sitemap(): MetadataRoute.Sitemap` in `app/sitemap.ts`**

Read `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/01-metadata/sitemap.md`
first. Each entry is `{ url: new URL(path, siteOrigin()).href }` and nothing more. A
`lastModified` of `new Date()` would read the clock during prerendering, which Cache Components
rejects.

- [ ] **Step 4: Run the tests to see them pass**

Run: the command of Step 2. Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add lib/tracks.ts lib/site-url.ts app/sitemap.ts tests/lib/tracks.test.ts tests/lib/site-url.test.ts tests/app/sitemap.test.ts
git commit -m "List every page of the site in a sitemap built from the content"
```

### Task 2: The Lighthouse page list

**Files:**

- Create: `scripts/lighthouse/pages.ts`
- Test: `tests/scripts/lighthouse-pages.test.ts`

**Interfaces:**

- Consumes: `GET /sitemap.xml` (Task 1), and the pages the build prerendered, as `.html` files
  under `.next/server/app`.
- Produces these pure exports:
  - `builtPagePaths(htmlFiles: readonly string[]): string[]`. The input is paths relative to
    `.next/server/app`, with `/` separators. It keeps only `.html` files and skips
    `_not-found.html`, `_global-error.html` and every name that contains `[`. `index.html` maps to
    `/`, and the result is sorted.
  - `sitemapPaths(xml: string): string[]`: the pathname of every `<loc>`, sorted.
  - `comparePages(fromSitemap: readonly string[], built: readonly string[]): string[]`: one
    sentence per problem, and an empty array when the two lists agree.
  - `shard(paths: readonly string[], index: number, count: number): string[]`: every `count`-th
    path of the sorted list, starting at position `index - 1`. It throws a `RangeError` when
    `index` is outside 1 to `count`.
- Produces the CLI `node scripts/lighthouse/pages.ts --shard <i>/<n> --origin <origin>`:
  - it fetches `<origin>/sitemap.xml` and walks `.next/server/app` in the working directory;
  - it prints the shard's URLs (`<origin><path>`), one per line;
  - on any problem, or when the shard is empty, it prints `::error title=Lighthouse pages::<problem>`
    and exits 1.
- The script imports only `node:` modules and uses only erasable TypeScript, so Node runs it as it
  is. The CLI part runs only when the file is the entry point:
  `process.argv[1] === fileURLToPath(import.meta.url)`.

- [ ] **Step 1: Write the failing tests**

```ts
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
      "<url><loc>https://example.com/tracks/web</loc></url><url><loc>https://example.com/</loc></url>" +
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
```

- [ ] **Step 2: Run the tests to see them fail**

Run: `npm run test -- tests/scripts/lighthouse-pages.test.ts`
Expected: FAIL, because `scripts/lighthouse/pages.ts` does not exist.

- [ ] **Step 3: Implement the four functions and the CLI in `scripts/lighthouse/pages.ts`**

- [ ] **Step 4: Run the tests to see them pass**

Run: the command of Step 2. Expected: PASS. On CI, `npm run typecheck` and `npm run lint` also
accept the script.

- [ ] **Step 5: Commit**

```bash
git add scripts/lighthouse/pages.ts tests/scripts/lighthouse-pages.test.ts
git commit -m "Turn the sitemap and the build into Lighthouse's page list"
```

### Task 3: The thresholds and the results summary

**Files:**

- Create: `lighthouserc.json`, `scripts/lighthouse/summary.ts`
- Modify: `.gitignore`, `.prettierignore` and the global ignores of `eslint.config.mjs`. Each gains
  `.lighthouseci/`, `lighthouse-results/` and `lighthouse-urls.txt`.
- Test: `tests/scripts/lighthouse-summary.test.ts`

**Interfaces:**

- Consumes:
  - the URL file that Task 2's CLI prints;
  - the filesystem upload of Lighthouse CI: a `manifest.json` array of
    `{ url, isRepresentativeRun, jsonPath, htmlPath, summary: { performance, accessibility, "best-practices", seo } }`,
    in which `jsonPath` points at the Lighthouse report of each run.
- Produces `lighthouserc.json`, exactly:

```json
{
  "ci": {
    "collect": { "numberOfRuns": 3 },
    "assert": {
      "assertions": {
        "categories:performance": ["error", { "minScore": 0.9, "aggregationMethod": "median-run" }],
        "categories:accessibility": [
          "error",
          { "minScore": 0.95, "aggregationMethod": "median-run" }
        ],
        "categories:best-practices": [
          "error",
          { "minScore": 0.95, "aggregationMethod": "median-run" }
        ],
        "categories:seo": ["error", { "minScore": 0.9, "aggregationMethod": "median-run" }]
      }
    },
    "upload": { "target": "filesystem", "outputDir": "lighthouse-results" }
  }
}
```

- Produces these types:
  - `type CategoryId = "performance" | "accessibility" | "best-practices" | "seo"`;
  - `type Thresholds = Record<CategoryId, number>`;
  - `type PageResult = { path: string; scores: Record<CategoryId, number>; lcpMs: number; tbtMs: number; benchmarkIndex: number }`.
- Produces `thresholdsFrom(config: unknown): Thresholds`. It reads the four `minScore` values of
  `ci.assert.assertions["categories:<id>"]`, and throws an `Error` that names the first one missing.
- Produces `pageResults(manifest: unknown, readReport: (jsonPath: string) => unknown): PageResult[]`.
  It returns one result per representative run, sorted by path:
  - the scores come from `summary`;
  - `lcpMs` comes from the report's `audits["largest-contentful-paint"].numericValue`;
  - `tbtMs` comes from `audits["total-blocking-time"].numericValue`;
  - `benchmarkIndex` comes from `environment.benchmarkIndex`.
- Produces
  `shortfalls(results: readonly PageResult[], expectedPaths: readonly string[], thresholds: Thresholds): string[]`.
  It returns:
  - `"<path>: <Category> <score>, needs <threshold>."` for each score under its threshold, with
    scores ×100 and rounded, and the categories named Performance, Accessibility, Best Practices and
    SEO;
  - `"<path>: no Lighthouse result."` for each expected path that has no result.
- Produces `summaryTable(results: readonly PageResult[], thresholds: Thresholds): string`, a
  Markdown table:
  - its columns are `Page | Performance | Accessibility | Best Practices | SEO | LCP | TBT | benchmarkIndex`;
  - scores are ×100 and rounded, with `✗ ` before a score under its threshold;
  - LCP is in seconds with one decimal (`1.0 s`), TBT in whole milliseconds (`410 ms`), and
    benchmarkIndex rounded.
- Produces the CLI `node scripts/lighthouse/summary.ts <resultsDir> <urlsFile>`:
  - it appends `summaryTable` to the file in `GITHUB_STEP_SUMMARY`, when that is set;
  - it prints one `::notice title=Lighthouse scores::` line with the table's rows;
  - when there are shortfalls, it prints one `::error title=Lighthouse::` line that lists all of
    them, with newlines written as `%0A`, and exits 1;
  - a missing manifest means that no expected page has a result.

- [ ] **Step 1: Write the failing tests**

```ts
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
    const manifest = [
      {
        url: "http://localhost:3200/tracks",
        isRepresentativeRun: false,
        jsonPath: "a.json",
        htmlPath: "a.html",
        summary: scores(0.5),
      },
      {
        url: "http://localhost:3200/tracks",
        isRepresentativeRun: true,
        jsonPath: "b.json",
        htmlPath: "b.html",
        summary: scores(0.92),
      },
      {
        url: "http://localhost:3200/",
        isRepresentativeRun: true,
        jsonPath: "c.json",
        htmlPath: "c.html",
        summary: scores(0.88, 0.96),
      },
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
```

(Prettier will rewrap the long manifest lines.)

- [ ] **Step 2: Run the tests to see them fail**

Run: `npm run test -- tests/scripts/lighthouse-summary.test.ts`
Expected: FAIL, because `lighthouserc.json` and `scripts/lighthouse/summary.ts` do not exist.

- [ ] **Step 3: Add `lighthouserc.json`, implement `scripts/lighthouse/summary.ts`, and add the
      three ignore entries to each of the three files**

- [ ] **Step 4: Run the tests to see them pass**

Run: the command of Step 2. Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add lighthouserc.json scripts/lighthouse/summary.ts tests/scripts/lighthouse-summary.test.ts .gitignore .prettierignore eslint.config.mjs
git commit -m "Set the Lighthouse thresholds and summarise the results page by page"
```

### Task 4: The CI workflow

**Files:**

- Create: `.github/workflows/ci.yml`
- Modify: `CLAUDE.md`:
  - a "Continuous integration" section: the jobs, the gate and its rules, and how to read a run;
  - `.github/workflows/` and `scripts/lighthouse/` in "Directory Structure";
  - "Quality Rules" names the gate.
- Modify, only if the first run calls for it: `playwright.config.ts`

**Interfaces:**

- Consumes: the CLIs of Task 2 and Task 3, and `lighthouserc.json`.
- Produces the jobs `checks`, `e2e` and `lighthouse`. `lighthouse` has the matrix
  `shard: [1, 2, 3, 4]`, so its checks are named `lighthouse (1)` to `lighthouse (4)`. Task 12 adds
  `critical-path`.
- Every job runs on `ubuntu-latest` with `actions/setup-node` (`node-version: 26`, `cache: npm`)
  and `npm ci`.

- [ ] **Step 1: Pin the versions**

Pin the latest major tag of `actions/checkout`, `actions/setup-node`, `actions/cache` and
`actions/upload-artifact`, from each action's README. Pin the latest exact version of `@lhci/cli`,
from its npm page, as `env.LHCI_VERSION`. Record all of them in the ledger.

- [ ] **Step 2: Write `.github/workflows/ci.yml`**

Workflow settings:

- triggers: `on: pull_request` with no branch filter, and `push: { branches: [main] }`;
- permissions: `{ contents: read }`;
- concurrency:
  `{ group: "ci-${{ github.event.pull_request.number || github.ref }}", cancel-in-progress: true }`.

Failure records:

- Each command whose failure needs explaining runs as `<command> 2>&1 | tee ci-logs/<name>.log`.
- A last step with `if: failure()` prints the last 60 lines of each log as one
  `::error title=<name>::` annotation, with `%` written as `%25` and newlines as `%0A`. The API
  serves annotations even where it does not serve logs.

The jobs:

- `checks` (15 minutes): `npm run typecheck`, `npm run lint`, `npm run format:check`,
  `npm run test`.
- `e2e` (30 minutes): `npx playwright install --with-deps chromium`, then `npm run test:e2e`. On
  failure, upload `playwright-report/` and `test-results/`, kept 7 days.
- `lighthouse` (40 minutes, `fail-fast: false`), in this order:
  1. Cache `.next/cache` with `actions/cache`, before `npm ci`, so that the hash does not walk
     `node_modules`. The key covers `package-lock.json` and the hash of `**/*.ts`, `**/*.tsx`,
     `**/*.mdx` and `**/*.css`; restore on the lockfile alone.
  2. `npm run build`, with `NEXT_PUBLIC_SUPABASE_URL: http://127.0.0.1:54321` and
     `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: ci-placeholder`. This is the configured, heavier build
     the spec asks for. Nothing listens at that address, so an anonymous visit must not send it a
     request.
  3. `npm run start -- --port 3200 &`, then wait up to 60 s for `curl -sf http://localhost:3200/`.
  4. `node scripts/lighthouse/pages.ts --shard ${{ matrix.shard }}/4 --origin http://localhost:3200 > lighthouse-urls.txt`.
  5. `npx --yes @lhci/cli@$LHCI_VERSION collect`, with one `--url=` per line of that file.
  6. `npx --yes @lhci/cli@$LHCI_VERSION upload`.
  7. `node scripts/lighthouse/summary.ts lighthouse-results lighthouse-urls.txt`, with `if: always()`.
  8. `npx --yes @lhci/cli@$LHCI_VERSION assert`.
  9. Upload `lighthouse-results/` as `lighthouse-shard-<n>`, with `if: always()`, kept 14 days.

- [ ] **Step 3: Commit, push and open pull request 1**

Format the YAML with Prettier, then:

```bash
git add .github/workflows/ci.yml
git commit -m "Run every check and Lighthouse on all pages in GitHub Actions"
git push origin performance-audit
```

Open pull request 1, `performance-audit` into `nextjs-app`, through the API. Its description says
what the gate checks and why, and that no dependency is added (Lighthouse CI runs through `npx`).

- [ ] **Step 4: Read the first run**

Run: `ci.py performance-audit`
Expected:

- `checks` passes.
- `e2e` passes, or fails only for CI reasons, since this is the first run of these tests on Linux.
  Two likely ones:
  - no WebGL 2 in headless Chromium: add `--enable-unsafe-swiftshader` (and
    `--use-angle=swiftshader` if that is not enough) to `launchOptions.args` of the Chromium project
    in `playwright.config.ts`;
  - a build that needs more than the web server's 180 s: raise its `timeout`.

  Use superpowers:systematic-debugging, and never weaken an assertion.

- Each `lighthouse (n)` job reports every page of its shard. Red is expected at this point.

- [ ] **Step 5: Check whether the run can be read**

Fetch one job's logs through the API. Record in the ledger whether that works; if it does not, the
annotations are the record.

- [ ] **Step 6: Record the baseline**

From the four summaries, write each page's scores, LCP, TBT and benchmarkIndex into the ledger.
Write the pages under a threshold into the description of pull request 1.

- [ ] **Step 7: Document the CI, then commit and push**

Update CLAUDE.md as listed under Files.

```bash
git add CLAUDE.md playwright.config.ts
git commit -m "Document the CI and the Lighthouse gate"
git push origin performance-audit
```

Run: `ci.py performance-audit --jobs checks,e2e`
Expected: PASS. The four Lighthouse summaries list 66 pages between them, each page exactly once.

---

## Pull request 2: Performance

Branch `audit-performance`, from `performance-audit`. Base: `performance-audit`.

Each task below reads the latest Lighthouse summaries first. If a task's condition does not hold,
skip it and record `Ruling: not needed — <the numbers>` in the ledger.

The order differs from the spec's list of candidates, which says where to look first. Tasks 5 and 6
cut script from every page, the home page included, so the home page's own cost is measured after
them. Record this as a ruling.

### Task 5: TanStack Query out of the root

There is no condition: the spec makes this call.

**Files:**

- Modify: `components/providers.tsx`. Remove `QueryClientProvider` and the `getQueryClient` import,
  and keep `StoreHydration` before `SyncManager`.
- Modify: `CLAUDE.md`:
  - TanStack Query is set up but mounted where the first query appears;
  - the providers paragraph loses the query client.
- Test: `tests/components/providers.test.ts`

**Interfaces:**

- `lib/query-client.ts` and its test stay as they are.

- [ ] **Step 1: Write the failing test**

```ts
it("keeps TanStack Query out of the providers that every page loads", () => {
  const source = readFileSync("components/providers.tsx", "utf8");
  expect(source).not.toContain("@tanstack/react-query");
  expect(source).not.toContain("@/lib/query-client");
});
```

- [ ] **Step 2: Run the test to see it fail**

Run: `npm run test -- tests/components/providers.test.ts`
Expected: FAIL, because the file imports both.

- [ ] **Step 3: Remove the provider and update CLAUDE.md**

- [ ] **Step 4: Run the test to see it pass**

Run: the command of Step 2. Expected: PASS. Then run `ci.py audit-performance` and record each
page's change in Performance and TBT in the ledger.

- [ ] **Step 5: Commit**

```bash
git add components/providers.tsx CLAUDE.md tests/components/providers.test.ts
git commit -m "Stop loading TanStack Query on every page while nothing queries"
```

### Task 6: supabase-js only for learners who sign in

**Condition:** some page is still under a threshold after Task 5.

**Files:**

- Create: `lib/sync/start-policy.ts`
- Modify: `components/progress/sync-manager.tsx`
- Modify: `CLAUDE.md`. The Sync paragraph says when supabase-js loads.
- Test: `tests/lib/sync/start-policy.test.ts`

**Interfaces:**

- Produces `shouldStartSync(input: { ownerId: string | null; url: string }): boolean`. It is true
  when `ownerId` is not null, when the URL's query has `code`, or when its hash has
  `access_token`.
- Consumes `useProgressStore`: its `ownerId` and `persist.rehydrate()`.
- Consumes `useSyncStore.setState({ status })`, with `SyncStatus` from `store/sync-store.ts`.
- In `SyncManager`'s effect, with Supabase configured:
  1. `await useProgressStore.persist.rehydrate()`.
  2. If `shouldStartSync({ ownerId: useProgressStore.getState().ownerId, url: window.location.href })`
     is true, start sync as today.
  3. Otherwise, set the status to `{ state: "signed-out" }` without importing supabase-js. The
     sign-in form shows at once, and it loads supabase-js itself when it is used.

- [ ] **Step 1: Write the failing tests**

```ts
describe("shouldStartSync", () => {
  it("starts for a browser that synced with an account before", () => {
    expect(shouldStartSync({ ownerId: "u1", url: "https://example.com/tracks" })).toBe(true);
  });
  it("starts when the page comes back from a magic link", () => {
    expect(shouldStartSync({ ownerId: null, url: "https://example.com/tracks?code=abc" })).toBe(
      true,
    );
  });
  it("starts after a magic link of the implicit flow", () => {
    expect(
      shouldStartSync({
        ownerId: null,
        url: "https://example.com/tracks#access_token=t&type=magiclink",
      }),
    ).toBe(true);
  });
  it("waits for a learner who has never signed in", () => {
    expect(shouldStartSync({ ownerId: null, url: "https://example.com/tracks" })).toBe(false);
  });
  it("ignores query parameters that only look alike", () => {
    expect(shouldStartSync({ ownerId: null, url: "https://example.com/tracks?coder=1" })).toBe(
      false,
    );
  });
});
```

- [ ] **Step 2: Run the tests to see them fail**

Run: `npm run test -- tests/lib/sync/start-policy.test.ts`
Expected: FAIL, because the module does not exist.

- [ ] **Step 3: Implement `shouldStartSync`, change `SyncManager`, and update CLAUDE.md**

- [ ] **Step 4: Run the tests to see them pass**

Run: the command of Step 2. Expected: PASS.

Then run `ci.py audit-performance`. Expected:

- no Lighthouse report shows a request for a supabase-js chunk on any page;
- TBT has dropped, and the ledger records by how much.

Task 13 proves the sign-in flows: registration through `?code=`, and the reload as a returning
learner.

- [ ] **Step 5: Commit**

```bash
git add lib/sync/start-policy.ts components/progress/sync-manager.tsx CLAUDE.md tests/lib/sync/start-policy.test.ts
git commit -m "Load supabase-js only for learners who sign in"
```

### Task 7: Pages still under a threshold: diagnose, fix, or stop

**Condition:** some page is under a threshold after Tasks 5 and 6.

- [ ] **Step 1: Diagnose**

For each failing page, compare its representative report with that of a page that passes. Look at
`bootup-time`, `mainthread-work-breakdown`, `dom-size-insight`, `network-requests` and the largest
scripts. For the home page, compare with `/tracks`. Its known own cost is the inline illustration:
718 of the page's 864 elements, and about 150 KB of HTML and RSC payload. The illustration already
joins neighbouring faces of one color (`joinNeighbours`) and rounds coordinates to 0.1. Record the
findings in the ledger.

- [ ] **Step 2: Fix within the constraints, or stop**

Each fix that the findings justify gets its own commit, in the shape of the tasks above:

- a test that fails first, in the file of the code it changes;
- the change;
- the test passing;
- a CI run whose numbers go into the ledger.

A fix must keep everything the Global Constraints protect. For the home page:

- the illustration stays drawn by the server in the first paint;
- it looks the same;
- its pose matches the scene;
- it never becomes the LCP element: the home page's LCP stays within 0.1 s of the baseline.

If no such fix remains, stop. Bring the user the failing pages, their numbers and the findings.

- [ ] **Step 3: Confirm the gate**

Run: `ci.py audit-performance --jobs lighthouse`
Expected: all four Lighthouse jobs pass, or the user has the numbers (Step 2).

### Task 8: Guards for the request's practices

**Files:**

- Modify: `app/layout.tsx`. Add `display: "swap"` to `Inter` and `Space_Grotesk`; it is the
  default, and writing it records the decision.
- Create: `lib/links.ts`
- Modify: `mdx-components.tsx`. An internal `a` renders as `next/link`'s `Link`.
- Test: `tests/lib/links.test.ts`, `tests/content/images.test.ts`, `tests/e2e/practices.spec.ts`

**Interfaces:**

- Produces `isInternalHref(href: string | undefined): boolean`. It is true for a path that starts
  with `/` but not `//`.

- [ ] **Step 1: Write the tests**

`tests/lib/links.test.ts` must fail first:

```ts
it("treats paths of this site as internal", () => {
  expect(isInternalHref("/tracks")).toBe(true);
  expect(isInternalHref("/")).toBe(true);
});
it("treats everything else as external", () => {
  for (const href of [
    "//evil.example",
    "https://developer.mozilla.org",
    "#section",
    "",
    undefined,
  ]) {
    expect(isInternalHref(href)).toBe(false);
  }
});
```

`tests/content/images.test.ts` pins what already holds, so it passes at once:

```ts
it("shows images in theory only inside code", () => {
  for (const file of mdxFiles("content/tracks")) {
    const prose = withoutCode(readFileSync(file, "utf8"));
    expect(prose, file).not.toContain("<img");
    expect(prose, file).not.toContain("![");
  }
});
```

Here `mdxFiles` walks the directory, and `withoutCode` drops fenced code blocks and inline code
spans. Both helpers are local to the test.

`tests/e2e/practices.spec.ts` pins what already holds as well:

- `"loads its fonts with font-display swap"`: on `/`, at least one `CSSFontFaceRule` exists, and
  every one has `style.fontDisplay === "swap"`.
- `"a lesson starts its checkers only when a learner first checks"`:
  - open the first lesson that has a `code` task, found through the content;
  - after `networkidle`, `page.workers()` is empty;
  - press that task's "Проверить";
  - within 30 s, a worker exists.

- [ ] **Step 2: Run the tests**

Run: `npm run test -- tests/lib/links.test.ts tests/content/images.test.ts`, and on CI the `e2e`
job.
Expected: `links.test.ts` FAILS, because the module does not exist. The two guards PASS at once:
they pin existing behavior. Record that in the ledger.

- [ ] **Step 3: Implement `isInternalHref`, the `a` mapping and the font option**

- [ ] **Step 4: Run all three**

Expected: PASS.

- [ ] **Step 5: Commit, push, and open pull request 2**

```bash
git add app/layout.tsx lib/links.ts mdx-components.tsx tests/lib/links.test.ts tests/content/images.test.ts tests/e2e/practices.spec.ts
git commit -m "Pin the request's practices: images, links, fonts and lazy checkers"
git push origin audit-performance
```

Open pull request 2, `audit-performance` into `performance-audit`. Its description holds each
page's numbers before and after.

---

## Pull request 3: Accessibility

Branch `audit-accessibility`, from `audit-performance`. Base: `audit-performance`.

### Task 9: axe on every page

The spec names `@axe-core/playwright`. This session cannot add packages to the lockfile, so the
scan runs `axe-core` directly through a short helper. `axe-core` 4.14.1 is already in
`package-lock.json` as a dev dependency of `eslint-plugin-jsx-a11y`, so declaring it downloads
nothing new. Record this as a ruling. The pull request explains the dependency: dev only, not in
the client bundle, already in the tree.

**Files:**

- Modify: `package.json`. Add `"axe-core": "4.14.1"` to `devDependencies`.
- Modify: `package-lock.json`. Add the same entry to `packages[""].devDependencies`, and nothing
  else. CI's `npm ci` proves that the two files agree.
- Create: `tests/e2e/helpers/axe.ts`, `tests/e2e/accessibility.spec.ts`
- Modify: whatever component, token or content the problems point at.

**Interfaces:**

- Produces `findAccessibilityProblems(page: Page): Promise<string[]>`:
  1. It injects `node_modules/axe-core/axe.min.js` with `page.addScriptTag({ path })`.
  2. It runs `axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] }, iframes: false })`.
  3. It runs
     `axe.run(document, { runOnly: { type: "rule", values: ["color-contrast-enhanced"] }, iframes: false })`,
     and keeps only the nodes whose check data has `expectedContrastRatio === "4.5:1"`, which is
     large text.
  4. It returns one line per node: `<rule id>: <target> — <failure summary>`.

- [ ] **Step 1: Write the test**

```ts
for (const path of sitePaths(tracks)) {
  test(`${path} has no accessibility problems`, async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    expect(await findAccessibilityProblems(page)).toEqual([]);
  });
}
```

- [ ] **Step 2: Run it**

Run: `npm run test:e2e -- accessibility` (on CI: the `e2e` job)
Expected: FAIL, listing the problems. If there are none, it passes at once; record that in the
ledger.

- [ ] **Step 3: Fix each problem at its source**

Never disable a rule or exclude an element without a ledgered ruling that shows a false positive.

- [ ] **Step 4: Run it again**

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add package.json package-lock.json tests/e2e/helpers/axe.ts tests/e2e/accessibility.spec.ts <fixed files>
git commit -m "Scan every page with axe and fix what it finds"
```

### Task 10: A visible focus indicator everywhere

**Files:**

- Modify: `app/globals.css`. In the base layer, `*` keeps `border-border` but drops
  `outline-ring/50`. Add `:focus-visible { outline: 2px solid var(--ring); outline-offset: 2px; }`.
- Create: `tests/e2e/helpers/focus.ts`, `tests/e2e/keyboard.spec.ts`

**Interfaces:**

- Produces `tabWalk(page: Page, maxPresses = 400): Promise<FocusStop[]>`, with
  `type FocusStop = { element: string; contrast: number }`:
  - It presses Tab. When focus is in an editor `textarea`, it presses Escape first.
  - At each new stop, it records a short description of the element and the contrast of its focus
    indicator with `--background`.
  - An indicator is either a `solid` outline at least 2px wide, measured by its color, or a
    `box-shadow` other than `none`, measured by its first color. Anything else counts as contrast 0.
  - Colors are turned into sRGB by painting them on a 1×1 canvas in the page, then blended over
    the background before the WCAG ratio is taken.
  - The walk ends when focus comes back to the first stop. It throws
    `Error("Tab did not come back around: …")` after `maxPresses` presses, or when a Tab leaves the
    focus where it was (Review Focus 5).

- [ ] **Step 1: Write the failing test**

The pages are `/`, `/tracks`, `/tracks/web`, `/tracks/web/first-page`, and the first lesson with an
answer task, found through the content.

```ts
for (const path of pages) {
  test(`${path}: every stop of the Tab order shows a focus indicator with 3:1 contrast`, async ({
    page,
  }) => {
    await page.goto(path);
    for (const stop of await tabWalk(page)) {
      expect(stop.contrast, stop.element).toBeGreaterThanOrEqual(3);
    }
  });
}
```

- [ ] **Step 2: Run it to see it fail**

Run: `npm run test:e2e -- keyboard` (on CI: the `e2e` job)
Expected: FAIL. The browser's own `auto` outline, colored at 50% opacity, does not count as an
indicator.

- [ ] **Step 3: Write the global `:focus-visible` style**

- [ ] **Step 4: Run it to see it pass**

Expected: PASS. Fix any component that still has no indicator at its source.

- [ ] **Step 5: Commit**

```bash
git add app/globals.css tests/e2e/helpers/focus.ts tests/e2e/keyboard.spec.ts
git commit -m "Show a solid focus indicator on everything that takes focus"
```

### Task 11: Every widget from the keyboard, and the states axe has not seen

**Files:**

- Modify: `tests/e2e/keyboard.spec.ts`, `tests/e2e/accessibility.spec.ts`
- Modify: whatever component the failures point at.

**Interfaces:**

- Consumes `tabWalk` and `findAccessibilityProblems`.

- [ ] **Step 1: Write the tests**

In `keyboard.spec.ts`, after `goto`, each test uses only `page.keyboard`:

- `"the header leads to the catalog"`: Tab to the header link "Треки", press Enter, and the URL is
  `/tracks`.
- `"a track and its first lesson open with Enter"`: on `/tracks`, reach the link to `/tracks/web`
  and press Enter; then reach the link to `/tracks/web/first-page` and press Enter.
- `"the editor indents with Tab, leaves with Escape then Tab, and checks with Ctrl+Enter"`, on the
  first task of `/tracks/web/first-page`:
  - Tab inside the HTML editor inserts the indent;
  - Escape then Tab moves focus out of the `textarea`;
  - Ctrl+Enter in the editor shows the check's results.
- `"choice, input, number and order tasks are answered from the keyboard"`:
  - for each kind, use the first lesson that has one, found through the content;
  - answer with Space, typing, or Enter on "Выше: …" and "Ниже: …";
  - submit with Enter;
  - the task's `role="status"` region shows a result.
- `"the quiz is answered from the keyboard"`, on `first-page`:
  - pick each question's `correct` option with the arrow keys inside its `radiogroup`;
  - submit with Enter;
  - the status contains "Без единой ошибки".
- `"help opens from the keyboard"`: Enter on the help toggle sets `aria-expanded="true"`.

In `accessibility.spec.ts`, each of these states must return no problems:

- an answered quiz;
- a checked task, first answered wrong and then right;
- help opened;
- the hero after the 3D scene has taken over: move the mouse over the hero, then wait for its
  `canvas`.

- [ ] **Step 2: Run them**

Run: the `e2e` job.
Expected: each failure names a widget or a state to fix. Tests that pass at once are recorded in
the ledger as pinning existing behavior.

- [ ] **Step 3: Fix each failure at its source**

- [ ] **Step 4: Run them again**

Expected: PASS.

- [ ] **Step 5: Commit, push, and open pull request 3**

```bash
git add tests/e2e/keyboard.spec.ts tests/e2e/accessibility.spec.ts <fixed files>
git commit -m "Test every widget from the keyboard, and scan the states that need an action"
git push origin audit-accessibility
```

Open pull request 3, `audit-accessibility` into `audit-performance`. Its description explains the
`axe-core` dependency.

---

## Pull request 4: The critical path

Branch `audit-critical-path`, from `audit-accessibility`. Base: `audit-accessibility`.

### Task 12: A local Supabase for browser tests

**Files:**

- Create: `supabase/config.toml`
- Modify: `playwright.config.ts`
- Modify: `package.json`. Add the script `"test:e2e:supabase": "playwright test --project=supabase"`.
- Modify: `.github/workflows/ci.yml`. Add the job `critical-path`.
- Create: `tests/e2e/helpers/mailbox.ts`, `tests/e2e/supabase/sign-in.spec.ts`
- Modify: `CLAUDE.md`. Add the command to the table, and say how to run it locally: Docker,
  `npx supabase start`, and the variables from `npx supabase status -o env`.

**Interfaces:**

- Supabase mode is set by the environment: `E2E_SUPABASE=1`, `NEXT_PUBLIC_SUPABASE_URL`,
  `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `E2E_MAILBOX_URL` (the local mailbox's HTTP address).
- `playwright.config.ts` has two projects:
  - `chromium`, with `testIgnore: "supabase/**"`;
  - `supabase`, with `testMatch: "supabase/**/*.spec.ts"`.

  The web server stays as it is. It builds with whatever `NEXT_PUBLIC_*` variables the environment
  holds.

- Every spec in `tests/e2e/supabase/` begins with:

  ```ts
  test.skip(
    !process.env.E2E_SUPABASE,
    "Needs a local Supabase: start Docker, run `npx supabase start`, set the variables from " +
      "`npx supabase status -o env`, then run `npm run test:e2e:supabase` (see CLAUDE.md).",
  );
  ```

- Produces `magicLink(email: string, timeoutMs = 15_000): Promise<string>`:
  - every 500 ms, it searches `${E2E_MAILBOX_URL}/api/v1/search?query=to:"<email>"`;
  - it reads the newest message from `/api/v1/message/<ID>`;
  - it returns the message's first link that contains `/auth/v1/verify`;
  - after the timeout, it throws an `Error` that names the address.
- `supabase/config.toml` holds the following, and everything else stays at the CLI's defaults:
  - `project_id = "play-learn"`;
  - under `[auth]`: `site_url = "http://localhost:3100"` and
    `additional_redirect_urls = ["http://localhost:3100/tracks"]`;
  - under `[auth.rate_limit]`: `email_sent = 1000`;
  - under `[auth.email]`: `enable_signup = true`;
  - the local mailbox, enabled.
- The job `critical-path` (30 minutes):
  1. `supabase/setup-cli`, at a version pinned in the ledger.
  2. `supabase start -x studio,imgproxy,edge-runtime,logflare,vector,supavisor,realtime,storage-api,postgres-meta`.
     Check these names against `supabase start --help` of that version.
  3. Copy the API URL, the publishable key and the mailbox address from `supabase status -o env`
     into `$GITHUB_ENV`, together with `E2E_SUPABASE=1`.
  4. `npx playwright install --with-deps chromium`, then `npm run test:e2e:supabase`.
  5. On failure, upload the Playwright report.

- [ ] **Step 1: Add the configuration, the mode, the job and these tests**

In `sign-in.spec.ts`:

- `"a magic link signs the learner in"`:
  - on `/tracks`, Tab to "Электронная почта", type a new address such as
    `learner-<timestamp>@example.com`, and press Enter;
  - the status reads "Письмо отправлено на <email>.";
  - `page.goto(await magicLink(email))` lands on `/tracks`, which shows
    "Прогресс сохранён в аккаунте <email>.".
- `"a link that cannot be sent is reported, and the page keeps working"` (Review Focus 4):
  - `page.route("**/auth/v1/otp**", (route) => route.abort())`, then submit the form;
  - the `role="status"` region contains "Не получилось отправить письмо";
  - `findAccessibilityProblems(page)` returns `[]`;
  - the header link "Треки" still navigates.
- `"the sign-in form and the signed-in card have no accessibility problems"`.

- [ ] **Step 2: Run them**

Run: locally `npm run test:e2e`, where the `supabase` tests skip with the message; on CI, the
`critical-path` job.
Expected:

- Locally, the tests skip and show the message.
- On CI, any failure in the setup is fixed first.
- The sign-in tests either pass, pinning existing behavior (record that in the ledger), or fail and
  name a defect of the sign-in. Fix such a defect with a test.

- [ ] **Step 3: Commit and push**

```bash
git add supabase/config.toml playwright.config.ts package.json .github/workflows/ci.yml tests/e2e/helpers/mailbox.ts tests/e2e/supabase/sign-in.spec.ts CLAUDE.md
git commit -m "Run sign-in tests against a local Supabase on CI"
git push origin audit-critical-path
```

### Task 13: The critical path

**Files:**

- Create: `tests/e2e/helpers/lesson.ts`, `tests/e2e/supabase/critical-path.spec.ts`

**Interfaces:**

- Consumes `magicLink`, and `LESSON_XP`, `TASK_XP` and `PERFECT_QUIZ_BONUS` from
  `lib/progress/xp.ts`.
- Produces `solveTasks(page: Page, lesson: Lesson): Promise<void>`. For each task, in order, inside
  `page.getByRole("region", { name: task.title })`:
  - a `web` task: fill the "HTML" editor with `solution.html`, and the "CSS" editor when the
    solution has CSS;
  - any other kind: answer with the content's answer;
  - then press "Проверить" and wait for "Решено".
- Produces `passQuiz(page: Page, lesson: Lesson): Promise<void>`. In the `radiogroup` of each
  question, it checks the option `options[correct]`, presses "Проверить ответы (5 из 5)", and waits
  for "Без единой ошибки".

- [ ] **Step 1: Write the test**

`"a new learner registers, picks a track, completes a lesson and keeps the XP"`:

1. Go to `/` and click "Начать обучение". The URL is `/tracks`.
2. Register: fill in a new address, press "Получить ссылку", and go to `magicLink(address)`. The
   page shows "Прогресс сохранён в аккаунте <address>.".
3. Follow the link to the Web track, then the link to its first lesson. The URL is
   `/tracks/web/first-page`.
4. Run `solveTasks` and `passQuiz` with the content's `first-page` lesson.
5. "Урок пройден! +50 XP" is visible, and `page.getByRole("banner")` contains `${xp} XP`, where
   `xp = LESSON_XP + lesson.tasks.length * TASK_XP + PERFECT_QUIZ_BONUS`, and `expect(xp).toBe(140)`.
6. Reload, as a returning learner (Review Focus 3). The page again shows
   "Прогресс сохранён в аккаунте <address>." and the header shows `140 XP`.
7. In a new browser context, open `/tracks`, sign in with the same address, and the header shows
   `140 XP`.

- [ ] **Step 2: Run it**

Run: the `critical-path` job.
Expected: PASS, or a failure that names a defect on the path. Fix such a defect with a test of its
own, and record it in the ledger.

- [ ] **Step 3: Commit, push, and open pull request 4**

```bash
git add tests/e2e/helpers/lesson.ts tests/e2e/supabase/critical-path.spec.ts
git commit -m "Walk the critical path: register, pick a track, complete a lesson, keep the XP"
git push origin audit-critical-path
```

Open pull request 4, `audit-critical-path` into `audit-accessibility`.

Run: `ci.py audit-critical-path`
Expected: every job passes. This is the spec's definition of done.

---

## Finish

### Task 14: The gate bites, the final review, and the user's OK

- [ ] **Step 1: Show that the gate bites**

1. On a temporary branch `gate-check` from `audit-critical-path`, commit a Client Component on
   `/tracks` that keeps the main thread busy for 1.5 s after hydration.
2. Open a draft pull request into `audit-critical-path`.
3. Expected: the Lighthouse job whose shard holds `/tracks` fails with
   "/tracks: Performance <n>, needs 90.", and every other job passes.
4. Close the pull request, delete the branch, and record the run's address in the ledger.

- [ ] **Step 2: Review the whole stack**

Do the final review of superpowers:executing-plans over the whole stack, from `nextjs-app` to the
head of `audit-critical-path`.

- [ ] **Step 3: Ask the user**

Ask the user two things:

- whether to merge the four pull requests in order;
- whether to make `checks`, `e2e`, `critical-path` and `lighthouse (1)` to `lighthouse (4)` required
  on `main`.

Only after their OK, do each through the API.
