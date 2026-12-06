import path from "node:path";
import type { Page } from "@playwright/test";
import type { AxeResults, NodeResult, RunOptions } from "axe-core";

// axe-core, the engine behind Lighthouse's accessibility audits, run inside the page.
const axeSource = path.join(process.cwd(), "node_modules", "axe-core", "axe.min.js");

const wcagTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

// axe cannot judge the contrast of text over a gradient, an image or another element: it files
// such text as "incomplete". Behind every page are gradients: the night's glow or the day's sky at
// the top, and the soft patches of the directions' colours (components/backdrop.tsx). For the scan
// the patches are hidden and the body takes the colour that is worst for text, --backdrop-worst:
// the brightest the page can get at night, the darkest by day. tests/app/theme-contrast.test.ts
// proves that no patch is worse.
// Sections that rise into view as they scroll (components/reveal.tsx) are judged as they end up,
// wherever they are on the page. The gradient borders of cards are hidden too, for the reason
// given at their rule.
const backdropAsSolid = [
  "[data-backdrop] { display: none !important; }",
  "body { background: var(--backdrop-worst) !important; }",
  "[data-reveal] { opacity: 1 !important; transform: none !important; }",
  // The gradient border of a card (`.edge` in app/globals.css) is a layer masked to its 1px edge:
  // it lies under no text, but a pseudo element on the card makes axe give up on all of its text.
  ".edge::before { display: none !important; }",
].join(" ");

// Text that axe still cannot judge, checked by hand instead: one selector per case, with the worst
// case worked out.
const checkedByHand = [
  // The names on the cards of the hero's CSS carousel. The cards stand behind one another, and
  // axe gives up on text that another element covers. Every card is opaque --card under
  // --card-foreground, the pair of every card on the site, which tests/app/theme-contrast.test.ts
  // holds above 4.5:1 in both themes; what a card in front covers cannot be seen at all.
  '[data-testid="hero-cards"] [data-direction] > span',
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
  const glow = await page.addStyleTag({ content: backdropAsSolid });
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
  await glow.evaluate((element) => {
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
