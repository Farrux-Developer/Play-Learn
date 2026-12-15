import path from "node:path";
import type { Page } from "@playwright/test";
import type { AxeResults, NodeResult, RunOptions } from "axe-core";

// axe-core, the engine behind Lighthouse's accessibility audits, run inside the page.
const axeSource = path.join(process.cwd(), "node_modules", "axe-core", "axe.min.js");

const wcagTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

// axe cannot judge the contrast of text over a gradient, an image or another element: it files
// such text as "incomplete". Four Worlds puts a world's picture behind every page and under the
// panorama, so every picture is decoration (`data-decoration`, components/realm/), hidden for the
// scan: axe then judges the text on the page's own colour under its glass. The pictures lie under
// veils whose worst case is worked out in app/globals.css and recomputed from the tokens by
// tests/app/theme-contrast.test.ts, which is why that is honest. The rails behind a list of
// modules or levels are decoration as well.
const decorationHidden = "[data-decoration] { display: none !important; }";

// Text that axe still cannot judge, checked by hand instead: one selector per case, with the worst
// case worked out.
const checkedByHand = [
  // The key (`realm-key`): night ink on a gradient of the world's two colours. Its worst case,
  // the ink on the darker end of any world's gradient (#ff6a4d), is 6.8:1, and
  // tests/app/theme-contrast.test.ts holds the ink at 4.5:1 on both ends of every gradient.
  ".realm-key",
  // The one fragment of a headline drawn through the world's gradient (`text-realm`). By night its
  // darkest end, #ff6a4d, reads at 6.1:1 on the lightest sky behind a headline (#151a38); by day it
  // is plain accent ink, which axe judges itself.
  ".text-realm",
  // The labels of Server Dispatcher's room: a server's number, "429", "+12" beside a pile. axe
  // calls them too short to judge. They are --foreground on the room (--muted) or on a box
  // (--card, or --muted for the slow server), and packets never cover them; foreground reaches
  // 4.5:1 on both surfaces in both themes, as tests/app/theme-contrast.test.ts proves.
  '[data-testid="server-room"] text',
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
  // An endless animation is not waited for, nor one that follows the scroll (the backdrop's
  // parallax, a card's reveal), which ends only when the page is scrolled to its end; and nothing
  // longer than two seconds.
  await page.evaluate(async () => {
    const running = document
      .getAnimations()
      .filter(
        (animation) =>
          animation.effect?.getTiming().iterations !== Infinity &&
          animation.timeline instanceof DocumentTimeline,
      );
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
