import path from "node:path";
import type { Page } from "@playwright/test";
import type { AxeResults, NodeResult, RunOptions } from "axe-core";

// axe-core, the engine behind Lighthouse's accessibility audits, run inside the page.
const axeSource = path.join(process.cwd(), "node_modules", "axe-core", "axe.min.js");

const wcagTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

// axe cannot judge the contrast of text over a gradient, an image or another element: it files
// such text as "incomplete". The page itself is one solid colour, with no glow, grain or
// sky behind it, so nearly all text is judged as it is. What is left is decoration that axe takes
// for a layer over the text: a rail behind a list of modules or levels (`data-decoration`), whose
// container clips it and which lies beside the text, never under it, and the still picture of a
// game's world, whose ground runs on past the box that clips it. They are hidden for the scan.
//
// The bar with a game's "Check" stays at the bottom of the window (`data-sticky-bar`) and covers the
// work that is scrolled under it, as any sticky bar does. For the scan it stands in its own place in
// the page, so that everything under it is judged as well.
const decorationHidden = `
  [data-decoration] { display: none !important; }
  [data-sticky-bar] { position: static !important; }
`;

// Text that axe still cannot judge, checked by hand instead: one selector per case, with the worst
// case worked out.
const checkedByHand = [
  // The hero's four names, over its still and, once it has taken over, its 3D canvas: the islands
  // and the ring pass behind them, and axe may take the picture for a layer. Each name stands on a
  // plate of --background, opaque, so nothing the picture or the scene shows reaches its letters:
  // the worst case is --foreground on the plate itself, which tests/app/theme-contrast.test.ts holds
  // above 4.5:1 in both themes.
  "[data-hero-name]",
];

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
// AA; 4.5:1 contrast for large text as well, which the WCAG AA rule holds only to 3:1; and text
// whose contrast axe could not judge, unless it is checked by hand above.
export async function findAccessibilityProblems(page: Page): Promise<string[]> {
  if (!(await page.evaluate(() => (window as AxeWindow).axe !== undefined))) {
    await page.addScriptTag({ path: axeSource });
  }
  const hidden = await page.addStyleTag({ content: decorationHidden });
  // Colours that are still changing are judged once they settle, as a person ends up seeing them.
  // An endless animation is not waited for, and nothing longer than two seconds.
  await page.evaluate(async () => {
    const running = document
      .getAnimations()
      .filter((animation) => animation.effect?.getTiming().iterations !== Infinity);
    await Promise.race([
      Promise.all(running.map((animation) => animation.finished.catch(() => undefined))),
      new Promise((resolve) => setTimeout(resolve, 2000)),
    ]);
  });

  const { standard, enhanced, unjudged } = await page.evaluate(
    async ({ tags, handChecked }) => {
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
      const notJudged = wcag.incomplete.find((rule) => rule.id === "color-contrast")?.nodes ?? [];

      return {
        standard: wcag,
        enhanced: contrast,
        unjudged: notJudged.filter((node) => {
          const [selector] = node.target;
          const element = typeof selector === "string" ? document.querySelector(selector) : null;
          return !element?.closest(handChecked);
        }),
      };
    },
    { tags: wcagTags, handChecked: checkedByHand.join(", ") },
  );
  await hidden.evaluate((element) => {
    if (element instanceof Element) element.remove();
  });

  return [
    ...standard.violations.flatMap((rule) => rule.nodes.map((node) => describe(rule.id, node))),
    ...enhanced.violations.flatMap((rule) =>
      rule.nodes.filter(isLargeText).map((node) => describe(rule.id, node)),
    ),
    ...unjudged.map((node) => {
      // The elements that stood in axe's way, such as one that covers part of the text.
      const related = node.any.flatMap((check) => check.relatedNodes ?? []);
      const blockers = related.map((other) => other.target.join(" ")).join(", ");
      return `${describe("color-contrast (unjudged)", node)}${blockers ? ` (${blockers})` : ""}`;
    }),
  ];
}
