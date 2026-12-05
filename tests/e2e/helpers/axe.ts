import path from "node:path";
import type { Page } from "@playwright/test";
import type { AxeResults, NodeResult, RunOptions } from "axe-core";

// axe-core, the engine behind Lighthouse's accessibility audits, run inside the page.
const axeSource = path.join(process.cwd(), "node_modules", "axe-core", "axe.min.js");

const wcagTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

// The page's window once axe-core's script has run in it.
type AxeWindow = Window & {
  axe?: { run: (context: Document, options: RunOptions) => Promise<AxeResults> };
};

function describe(rule: string, node: NodeResult): string {
  const summary = (node.failureSummary ?? "").split("\n").slice(1).join(" ").trim();

  return `${rule}: ${node.target.join(" ")} — ${summary}`;
}

// Large text, for which axe's enhanced contrast rule asks 4.5:1 (it asks 7:1 of normal text).
function isLargeText(node: NodeResult): boolean {
  return node.any.some((check) => {
    const data: unknown = check.data;

    return (
      typeof data === "object" &&
      data !== null &&
      "expectedContrastRatio" in data &&
      data.expectedContrastRatio === "4.5:1"
    );
  });
}

// Every problem axe finds on the page as it is now, one line per element: the rules of WCAG A and
// AA, and 4.5:1 contrast for large text as well, which the WCAG AA rule holds only to 3:1.
export async function findAccessibilityProblems(page: Page): Promise<string[]> {
  if (!(await page.evaluate(() => (window as AxeWindow).axe !== undefined))) {
    await page.addScriptTag({ path: axeSource });
  }

  const [standard, enhanced] = await page.evaluate(async (tags) => {
    const axe = (window as AxeWindow).axe;
    if (!axe) throw new Error("axe-core did not load.");
    // One run at a time: axe refuses to start while another run is going.
    const wcag = await axe.run(document, {
      iframes: false,
      runOnly: { type: "tag", values: tags },
    });
    const contrast = await axe.run(document, {
      iframes: false,
      runOnly: { type: "rule", values: ["color-contrast-enhanced"] },
    });

    return [wcag, contrast];
  }, wcagTags);

  return [
    ...standard.violations.flatMap((rule) => rule.nodes.map((node) => describe(rule.id, node))),
    ...enhanced.violations.flatMap((rule) =>
      rule.nodes.filter(isLargeText).map((node) => describe(rule.id, node)),
    ),
  ];
}
