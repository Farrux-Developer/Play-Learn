import path from "node:path";
import type { Page } from "@playwright/test";
import type { AxeResults, NodeResult, RunOptions } from "axe-core";

// axe-core, the engine behind Lighthouse's accessibility audits, run inside the page.
const axeSource = path.join(process.cwd(), "node_modules", "axe-core", "axe.min.js");

const wcagTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

// axe cannot judge the contrast of text over a gradient, an image or another element: it files
// such text as "incomplete". Behind the top of every page is a gradient, the night's glows or the
// day's sky with its pastel clouds, so for the scan the body takes the colour of it that is worst
// for text, which app/globals.css names --backdrop-worst: the glows' brightest overlap at night
// (light text on it), the sky's darker end by day (dark text on it). The grain over the page is
// 4% noise and is hidden for the scan, and so are the soft clouds and dots behind a heading
// (`data-decoration`): axe does not see that their container clips them, takes them for a layer over
// the header, and judges nothing there. The text over them is checked by hand below
// ([data-aurora-copy]), and tests/app/theme-contrast.test.ts works out their brightest overlap.
//
// A card washed with a direction's colour (`bg-dir-wash`) is two gradients, which axe cannot judge;
// for the scan it is filled whole with its strongest corner (its tint with the corner's glow over
// it), the worst case for the text on it. Its gradient edge (`border-gradient::after`, 1 px wide
// and masked to the border) and its hover glow (`lift::before`, a shadow behind the card) never lie
// under text, and are hidden too, so that axe does not stop at them; so is the light that runs round
// the hero's button, which lies behind the button.
const glowAsSolid = [
  "body { background: var(--backdrop-worst) !important; }",
  "body::before, [data-decoration], .border-gradient::after, .lift::before { display: none !important; }",
  // A section that rises into view as it is scrolled to is half faded until then; a person sees
  // it whole, so the scan does too.
  ".reveal, .reveal-word { animation: none !important; }",
  ".bg-dir-wash { background: color-mix(in oklab, var(--dir) var(--wash-glow), var(--dir-soft)) !important; }",
].join(" ");
const skyAsSolid = glowAsSolid;

// Text that axe still cannot judge, checked by hand instead: one selector per case, with the worst
// case worked out.
const checkedByHand = [
  // The hero's labels: --foreground on --card at 80% over the scene. At night, over pure white, the
  // brightest thing the scene could show, that is 8.4:1. By day the card is white and the worst
  // case is the darkest thing the scene could show: over pure black, 80% white is #ccc, under
  // --foreground at 10:1.
  "[data-direction] > span",
  // The hero's heading and subtitle, over its 3D canvas. The canvas is clear where it draws
  // nothing; its islands and paths stay in the stage, beside or above the copy, and only a few
  // small sparkles drift past. Behind the copy is the page with its glow: at the glow's brightest,
  // 15:1 for the heading (--foreground) and 6.4:1 for the subtitle (--muted-foreground). By day,
  // behind it is the sky, whose darker end --sky-top is the worst case (and the clouds only
  // lighten it): both colours reach 4.5:1 on it, as tests/app/theme-contrast.test.ts proves.
  "#hero-title, #hero-title ~ p",
  // A page header with the aurora behind it (components/page.tsx, `aurora`): by day each cloud is a
  // pastel lighter than the sky, so the sky stays the worst case; at night a cloud is 12% of a
  // direction's colour, and where two overlap at their strongest over the backdrop's brightest
  // point --muted-foreground still reads above 4.5:1. tests/app/theme-contrast.test.ts proves both.
  "[data-aurora-copy]",
  // Key words in the accent's gradient (`text-gradient`): axe cannot read a colour clipped to text.
  // Every stop of the gradient reads at 4.5:1 on the page, the card and the backdrop, in both
  // themes (tests/app/theme-contrast.test.ts).
  ".text-gradient",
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
  // The day is the page without the `dark` class that has the sky's colours; a page that has
  // neither (a test's own markup) takes the night's glow, which is nothing there.
  const isDay = await page.evaluate(
    () =>
      !document.documentElement.classList.contains("dark") &&
      getComputedStyle(document.documentElement).getPropertyValue("--sky-top").trim() !== "",
  );
  const glow = await page.addStyleTag({ content: isDay ? skyAsSolid : glowAsSolid });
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
