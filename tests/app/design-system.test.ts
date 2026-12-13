import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// The warm diorama (docs/superpowers/specs/2026-12-13-diorama-design-system.md): one radius scale,
// two shadows, one card, no glass, and two widths. This reads the source of every file that sets
// the look of a page, components/ui/ included: a shadcn component added later comes with
// `rounded-md` and `shadow-xs`, which the cleared scales would draw square and flat without a
// word. Its one exception is the theme button's round hit area in components/ui/button.tsx.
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

  it("rounds corners on one scale: inline code, chips, tiles, and square rules", () => {
    // `rounded-xs` inline code; `rounded-sm` chips, fields and swatches; `rounded-tile` (12 px cut
    // straight where the browser can) cards, panels, editors, buttons and HUDs; `rounded-none`
    // rules and bands. A side or a corner may take one of them (`rounded-tl-none`).
    const scale = new Set(["-xs", "-sm", "-tile", "-none"]);
    const off = where((name) => {
      const match = /^rounded(?:-(?:t|b|l|r|s|e|x|y|tl|tr|bl|br|ss|se|es|ee)(?=-|$))?(.*)$/.exec(
        name,
      );

      return match !== null && !scale.has(match[1]);
    });

    // The theme button's round hit area, which the next test pins to its one place.
    expect(off.filter((use) => use !== "components/ui/button.tsx: rounded-full")).toEqual([]);
  });

  it("keeps the pill out: a round hit area is the theme button's alone", () => {
    // Pills leave with the soft language. The one round shape left is the hit area of an icon
    // button in the ghost style (components/ui/button.tsx), which the theme button is.
    const ui = readFileSync("components/ui/button.tsx", "utf8");
    expect(ui.match(/rounded-full/g)).toHaveLength(1);
    expect(ui).toMatch(
      /variant: "ghost",\s*size: \[[^\]]*"icon-touch"[^\]]*\],\s*className: "rounded-full/,
    );
  });

  it("clears Tailwind's own radius and shadow scales, so no other step can creep back", () => {
    expect(css).toMatch(/--radius-\*:\s*initial;/);
    expect(css).toMatch(/--shadow-\*:\s*initial;/);
    const radii = [...css.matchAll(/--radius-([\w-]+):/g)].map((match) => match[1]).sort();
    expect(radii).toEqual(["sm", "xs"]);
    const shadows = [...css.matchAll(/--shadow-([\w-]+):/g)].map((match) => match[1]).sort();
    expect(shadows).toEqual(["clay", "lifted"]);
  });

  it("gives depth with the two shadows of the tokens, and nothing else", () => {
    // `shadow-clay`, a resting tile; `shadow-lifted`, a popover or a callout.
    // `shadow-camera` is not a class: it is where Three.js keeps the camera of a light's shadow.
    const allowed = new Set(["shadow-clay", "shadow-lifted", "shadow-none", "shadow-camera"]);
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
    // The card colour and the tile band are the surfaces of cardVariants. The keys of
    // components/ui/ may take the card's colour: the outline button is a key, not a surface.
    for (const surface of ["bg-card", "tile-band"]) {
      const users = filesWith(surface).filter((file) => !file.startsWith("components/ui/"));
      expect(users, surface).toEqual(["components/card.ts"]);
    }
  });

  it("has no glass, no washed card, no gradient edge and no gradient text", () => {
    // The soft language's surfaces are gone, utilities and users alike.
    for (const name of ["glass", "bg-dir-wash", "border-gradient", "text-gradient", "lift"]) {
      expect(filesWith(name), name).toEqual([]);
      expect(css, name).not.toMatch(new RegExp(`@utility ${name}\\b`));
    }
  });

  it("has no grain and no glowing backdrop behind the page", () => {
    expect(css).not.toMatch(/body::before/);
    expect(css).not.toMatch(/--(backdrop|grain-opacity|glow|aurora-[\w-]+|glass[\w-]*):/);
  });

  it("gives the header and every page one width", () => {
    // app/global-error.tsx stands alone: it is built from no component of the app.
    expect(where((name) => name === "max-w-page").sort()).toEqual([
      "app/global-error.tsx: max-w-page",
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
