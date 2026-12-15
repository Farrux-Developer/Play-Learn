import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// Four Worlds (docs/superpowers/specs/2026-12-15-four-realms-design.md): one radius scale with the
// pill, two shadows, one surface (glass), the world's gradient only on the key and one fragment of
// a headline, and two widths. This reads the source of every file that sets the look of a page,
// components/ui/ included: a shadcn component added later comes with `rounded-md` and
// `shadow-xs`, which the cleared scales would draw square and flat without a word.
const files = ["app", "components"]
  .flatMap((root) =>
    readdirSync(root, { recursive: true, encoding: "utf8" }).map((file) => path.join(root, file)),
  )
  .concat("mdx-components.tsx")
  .map((file) => file.split(path.sep).join("/"))
  .filter((file) => /\.tsx?$/.test(file));

const css = readFileSync("app/globals.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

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
const filesWith = (name: string) =>
  [...new Set(uses.filter((use) => use.name === name).map((use) => use.file))].sort();

describe("the design system", () => {
  it("is what the files of the app are checked against", () => {
    expect(files).toContain("app/[locale]/page.tsx");
    expect(files).toContain("components/card.ts");
    expect(files).toContain("components/ui/button.tsx");
    expect(uses.length).toBeGreaterThan(500);
  });

  it("rounds corners on one scale: inline code, chips, panes, pills, and square rules", () => {
    // `rounded-xs` inline code; `rounded-sm` chips, fields and swatches (12 px); `rounded-tile`
    // (26 px) cards, panels, editors and HUDs; `rounded-full` pills (buttons, the worlds' labels)
    // and round swatches; `rounded-none` rules and bands. A side or a corner may take one of them.
    const scale = new Set(["-xs", "-sm", "-tile", "-full", "-none"]);
    const off = where((name) => {
      const match = /^rounded(?:-(?:t|b|l|r|s|e|x|y|tl|tr|bl|br|ss|se|es|ee)(?=-|$))?(.*)$/.exec(
        name,
      );

      return match !== null && !scale.has(match[1]);
    });

    expect(off).toEqual([]);
  });

  it("makes every button a pill", () => {
    // Every variant of components/ui/button.tsx is round-ended, but the bare link.
    const ui = readFileSync("components/ui/button.tsx", "utf8");
    expect(ui).not.toMatch(/rounded-tile/);
    expect(ui.match(/rounded-full/g)?.length).toBeGreaterThanOrEqual(5);
  });

  it("clears Tailwind's own radius and shadow scales, so no other step can creep back", () => {
    expect(css).toMatch(/--radius-\*:\s*initial;/);
    expect(css).toMatch(/--shadow-\*:\s*initial;/);
    const radii = [...css.matchAll(/--radius-([\w-]+):/g)].map((match) => match[1]).sort();
    expect(radii).toEqual(["sm", "xs"]);
    const shadows = [...css.matchAll(/--shadow-([\w-]+):/g)].map((match) => match[1]).sort();
    expect(shadows).toEqual(["glass", "lifted"]);
  });

  it("gives depth with the two shadows of the tokens, and nothing else", () => {
    // `shadow-glass`, a resting pane; `shadow-lifted`, a popover or a callout.
    // `shadow-camera` is not a class: it is where Three.js keeps the camera of a light's shadow.
    const allowed = new Set(["shadow-glass", "shadow-lifted", "shadow-none", "shadow-camera"]);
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

  it("builds every card with cardVariants, out of glass", () => {
    // Glass and the world's band are the surfaces of cardVariants. Two other surfaces exist: the
    // scrim (dark glass under text over a sharp picture) and the bars of the header and footer.
    for (const surface of ["glass", "tile-band"]) {
      const users = filesWith(surface).filter((file) => !file.startsWith("components/ui/"));
      expect(users, surface).toEqual(["components/card.ts"]);
    }
    expect(css).toMatch(/@utility glass\b[^}]*backdrop-filter: blur\(18px\)/);
  });

  it("keeps the world's gradient for the key and one fragment of a headline", () => {
    // `realm-key` is the primary button; `text-realm` the one fragment of a headline. Neither is
    // written by hand elsewhere.
    // app/global-error.tsx writes its buttons out, as it imports no component.
    expect(filesWith("realm-key")).toEqual(["app/global-error.tsx", "components/ui/button.tsx"]);
    // Nor drawn through text: `text-realm` is the one gradient text, and only the home page's
    // headline and a world's name take it.
    expect(filesWith("text-realm").sort()).toEqual(["app/[locale]/tracks/[slug]/page.tsx"]);
    expect(where((name) => /^bg-clip-text$/.test(name))).toEqual([]);
  });

  it("lays the grain over the worlds' pictures at 6%, and nowhere else", () => {
    expect(css).toMatch(/\.realm-grain\s*\{[^}]*opacity:\s*0\.06;/);
    expect(css).not.toMatch(/body::before/);
  });

  it("gives the header and every page one width", () => {
    // app/global-error.tsx stands alone: it is built from no component of the app.
    expect(where((name) => name === "max-w-page").sort()).toEqual([
      "app/global-error.tsx: max-w-page",
      "components/home/home-hero.tsx: max-w-page",
      "components/home/try-section.tsx: max-w-page",
      "components/home/world-panels.tsx: max-w-page",
      "components/page.tsx: max-w-page",
      "components/page.tsx: max-w-page",
      "components/site-footer.tsx: max-w-page",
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
