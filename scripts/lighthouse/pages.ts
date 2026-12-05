// The pages that Lighthouse measures in CI: the site's sitemap, checked against the pages the build
// prerendered, and split into shards that run side by side. Node runs this file as it is (type
// stripping), so it imports only `node:` modules and uses only TypeScript that erases:
//
//   node scripts/lighthouse/pages.ts --shard 2/4 --origin http://localhost:3200
//
// It prints the shard's URLs, one per line. A problem goes to stderr as a GitHub annotation and
// makes it exit with 1, so the gate can never measure fewer pages than the site has.
import { readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Pages that the build makes for itself rather than for visitors.
const internalPages = new Set(["_not-found.html", "_global-error.html"]);

// `htmlFiles` are relative to `.next/server/app`, with `/` separators. A name with `[` is the shell
// of a dynamic segment, not a page.
export function builtPagePaths(htmlFiles: readonly string[]): string[] {
  return htmlFiles
    .filter((file) => file.endsWith(".html") && !internalPages.has(file) && !file.includes("["))
    .map((file) => {
      const page = file.slice(0, -".html".length);

      return page === "index" ? "/" : `/${page}`;
    })
    .sort();
}

export function sitemapPaths(xml: string): string[] {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map((match) => new URL(match[1].trim()).pathname)
    .sort();
}

export function comparePages(fromSitemap: readonly string[], built: readonly string[]): string[] {
  if (fromSitemap.length === 0) return ["The sitemap lists no pages."];

  const listed = new Set(fromSitemap);
  const prerendered = new Set(built);

  return [
    ...fromSitemap
      .filter((page) => !prerendered.has(page))
      .map((page) => `The sitemap lists ${page}, which the build did not prerender.`),
    ...built
      .filter((page) => !listed.has(page))
      .map((page) => `The build prerendered ${page}, which the sitemap does not list.`),
  ];
}

// Round robin over the sorted list, so that every shard gets a mix of page types.
export function shard(paths: readonly string[], index: number, count: number): string[] {
  if (!Number.isInteger(count) || !Number.isInteger(index) || index < 1 || index > count) {
    throw new RangeError(`There is no shard ${String(index)} of ${String(count)}.`);
  }

  return [...paths].sort().filter((_, position) => position % count === index - 1);
}

function report(problem: string) {
  console.error(`::error title=Lighthouse pages::${problem}`);
}

function htmlFilesUnder(directory: string): string[] {
  return readdirSync(directory, { recursive: true, encoding: "utf8" }).map((file) =>
    file.split(path.sep).join("/"),
  );
}

async function main(argv: readonly string[]): Promise<number> {
  const option = (name: string) => {
    const at = argv.indexOf(name);

    return at === -1 ? undefined : argv[at + 1];
  };
  const origin = option("--origin");
  const [index, count] = (option("--shard") ?? "1/1").split("/").map(Number);
  if (!origin) {
    report("Pass the server's address, for example --origin http://localhost:3200.");
    return 1;
  }

  const response = await fetch(new URL("/sitemap.xml", origin));
  if (!response.ok) {
    report(`The sitemap answered with status ${String(response.status)}.`);
    return 1;
  }
  const fromSitemap = sitemapPaths(await response.text());
  const built = builtPagePaths(htmlFilesUnder(path.join(".next", "server", "app")));
  const problems = comparePages(fromSitemap, built);

  let pages: string[] = [];
  try {
    pages = shard(fromSitemap, index, count);
  } catch (error) {
    problems.push(error instanceof Error ? error.message : String(error));
  }
  if (problems.length === 0 && pages.length === 0) {
    problems.push(`Shard ${String(index)} of ${String(count)} holds no pages.`);
  }

  for (const problem of problems) report(problem);
  if (problems.length > 0) return 1;

  for (const page of pages) console.log(new URL(page, origin).href);
  return 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exitCode = await main(process.argv.slice(2));
}
