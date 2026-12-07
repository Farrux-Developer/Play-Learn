import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// Every file that sets the look of a page. components/ui/ is left out: the shadcn CLI writes it,
// with shadcn's own scale.
const files = ["app", "components"]
  .flatMap((root) =>
    readdirSync(root, { recursive: true, encoding: "utf8" }).map((file) => path.join(root, file)),
  )
  .concat("mdx-components.tsx")
  .map((file) => file.split(path.sep).join("/"))
  .filter((file) => /\.tsx?$/.test(file) && !file.startsWith("components/ui/"));

type Use = { file: string; name: string };

// The Tailwind classes of a file: the words of its string literals, without their variants
// (`sm:`, `hover:`, `has-checked:`).
function classesOf(file: string): Use[] {
  const source = readFileSync(file, "utf8");
  const literals = source.match(/"[^"\n]*"|'[^'\n]*'|`[^`]*`/g) ?? [];

  return literals
    .flatMap((literal) => literal.slice(1, -1).split(/\s+/))
    .map((word) => ({ file, name: word.slice(word.lastIndexOf(":") + 1) }));
}

const uses = files.flatMap(classesOf);
const where = (matches: (name: string) => boolean) =>
  uses.filter(({ name }) => matches(name)).map(({ file, name }) => `${file}: ${name}`);

describe("the design system", () => {
  it("is what the files of the app are checked against", () => {
    expect(files).toContain("app/[locale]/page.tsx");
    expect(files).toContain("components/card.ts");
    expect(uses.length).toBeGreaterThan(500);
  });

  it("rounds corners on one scale: inline code, chips, controls, cards, pills", () => {
    // `rounded` inline code; `rounded-lg` chips and small insets; `rounded-2xl` controls, insets and
    // editors; `rounded-3xl` cards and panels; `rounded-full` pills, buttons and dots.
    const scale = new Set(["", "-lg", "-2xl", "-3xl", "-full", "-none"]);
    const off = where((name) => {
      const match = /^rounded(?:-(?:t|b|l|r|s|e|tl|tr|bl|br|ss|se|es|ee)(?=-|$))?(.*)$/.exec(name);

      return match !== null && !scale.has(match[1]);
    });

    expect(off).toEqual([]);
  });

  it("gives depth with the three layered shadows of the tokens, and nothing else", () => {
    const allowed = new Set(["shadow-soft", "shadow-lifted", "shadow-glow", "shadow-none"]);
    const shadows = where((name) => /^(drop-|inset-|text-)?shadow(-|$)/.test(name));

    expect(shadows.length).toBeGreaterThan(5);
    expect(shadows.filter((use) => !allowed.has(use.slice(use.indexOf(": ") + 2)))).toEqual([]);
  });

  it("takes colours, radii and shadows from the tokens: no ad-hoc values in a class", () => {
    // `bg-[#123456]`, `text-[oklch(...)]`, `rounded-[14px]`, `shadow-[0_0_4px_red]`: a value of its
    // own instead of a token. Lengths in brackets stay possible (`min-h-[60vh]`).
    const colour = /^\[(#|oklch|rgb|hsl|color-mix|var\(--)/;
    const adHoc = where((name) => {
      const match =
        /^(bg|text|border|from|via|to|fill|stroke|ring|outline|decoration|caret|accent|rounded|shadow)-(\[.*)$/.exec(
          name,
        );
      if (!match) return false;
      const [, kind = "", value = ""] = match;

      return kind === "rounded" || kind === "shadow" || colour.test(value);
    });

    expect(adHoc).toEqual([]);
  });

  it("builds every card with cardVariants", () => {
    // The card colour, the pastel wash and the gradient edge are the surfaces of cardVariants.
    for (const surface of ["bg-card", "bg-dir-wash", "border-gradient"]) {
      expect(
        where((name) => name === surface),
        surface,
      ).toEqual([`components/card.ts: ${surface}`]);
    }
  });

  it("puts glass only where nothing but the page lies behind it", () => {
    // Each of these has a solid fallback in the utility, and tests/e2e/visual.spec.ts checks the
    // contrast of its text. A canvas never lies behind one: the game's HUD stays opaque.
    expect(
      [...new Set(where((name) => name === "glass").map((use) => use.split(":")[0]))].sort(),
    ).toEqual(["components/card.ts", "components/site-header.tsx"]);
  });

  it("gives the header and every page one width", () => {
    // app/global-error.tsx stands alone: it is built from no component of the app.
    expect(where((name) => name === "max-w-page").sort()).toEqual([
      "app/global-error.tsx: max-w-page",
      "components/page.tsx: max-w-page",
      "components/site-header.tsx: max-w-page",
    ]);
    // Anything as wide as a page goes through the two tokens of app/globals.css.
    expect(where((name) => /^max-w-([3-7]xl|screen)/.test(name))).toEqual([]);
  });

  it("frames every page with PageShell, which holds the only <main>", () => {
    // Two files show no page of their own. app/global-error.tsx replaces the whole document and is
    // built from plain elements, and the page of app/[locale]/[...rest] only sends an address
    // that leads nowhere to the 404 page.
    const others = new Set(["app/global-error.tsx", "app/[locale]/[...rest]/page.tsx"]);
    const pages = files.filter(
      (file) => /^app\/.*(page|not-found|error)\.tsx$/.test(file) && !others.has(file),
    );
    expect(pages.length).toBeGreaterThan(6);

    for (const page of pages) {
      const source = readFileSync(page, "utf8");
      expect(source, page).toMatch(/PageShell|ProblemPage/);
      expect(source, page).not.toContain("<main");
    }
  });
});
