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

// The string literals of a file, each as its list of Tailwind classes without their variants
// (`sm:`, `hover:`, `has-checked:`).
function literalsOf(file: string): { file: string; names: string[] }[] {
  const source = readFileSync(file, "utf8");
  const literals = source.match(/"[^"\n]*"|'[^'\n]*'|`[^`]*`/g) ?? [];

  return literals.map((literal) => ({
    file,
    names: literal
      .slice(1, -1)
      .split(/\s+/)
      .map((word) => word.slice(word.lastIndexOf(":") + 1)),
  }));
}

const literals = files.flatMap(literalsOf);
const uses: Use[] = literals.flatMap(({ file, names }) => names.map((name) => ({ file, name })));
const where = (matches: (name: string) => boolean) =>
  uses.filter(({ name }) => matches(name)).map(({ file, name }) => `${file}: ${name}`);

describe("the design system", () => {
  it("is what the files of the app are checked against", () => {
    expect(files).toContain("app/[locale]/page.tsx");
    expect(files).toContain("components/card.ts");
    expect(uses.length).toBeGreaterThan(500);
  });

  it("rounds corners in four ways: cards, controls and insets, pills, inline code", () => {
    const allowed = new Set(["rounded-xl", "rounded-lg", "rounded-full", "rounded"]);

    expect(where((name) => /^rounded(-|$)/.test(name) && !allowed.has(name))).toEqual([]);
  });

  it("lifts surfaces with the elevation tokens only, and the hero's call to action with its glow", () => {
    const elevations = new Set(["shadow-rest", "shadow-raised", "shadow-float", "shadow-glow"]);
    const shadows = where((name) => /^(drop-)?shadow(-|$)/.test(name) && !elevations.has(name));

    expect(where((name) => elevations.has(name)).length).toBeGreaterThan(0);
    expect(
      shadows.filter((use) => !use.startsWith("components/hero/start-learning-button.tsx")),
    ).toEqual([]);
  });

  it("builds every card with cardVariants", () => {
    // Outside it, the card's colour fills only the small parts that sit on a card: a chip, a
    // tile, a ring round a number, each with the radius of a control or a pill.
    const surfaces = literals.filter(
      ({ file, names }) =>
        file !== "components/card.ts" &&
        names.some((name) => /^bg-card(\/\d+)?$/.test(name)) &&
        !names.some((name) => name === "rounded-lg" || name === "rounded-full"),
    );

    expect(where((name) => name === "bg-card")).toContain("components/card.ts: bg-card");
    expect(surfaces.map(({ file, names }) => `${file}: ${names.join(" ")}`)).toEqual([]);
    // A bordered box with a card's radius is a card too.
    expect(
      literals
        .filter(
          ({ file, names }) =>
            file !== "components/card.ts" &&
            names.includes("rounded-xl") &&
            names.includes("border") &&
            names.some((name) => /^bg-(card|background)/.test(name)),
        )
        .map(({ file }) => file),
    ).toEqual([]);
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
