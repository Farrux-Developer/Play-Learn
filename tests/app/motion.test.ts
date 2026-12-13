import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// The rules of motion in Koshin (docs/superpowers/specs/2026-12-11-redesign-design.md, section 2,
// "Motion"): a turning astrolabe, measured and constant. Only transform and opacity animate, and
// nothing moves under prefers-reduced-motion.
const css = readFileSync("app/globals.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

// The body of each `@keyframes name { ... }`, braces balanced.
function keyframes(source: string): Map<string, string> {
  const found = new Map<string, string>();
  for (const match of source.matchAll(/@keyframes\s+([\w-]+)\s*\{/g)) {
    let depth = 1;
    let index = match.index + match[0].length;
    const start = index;
    while (depth > 0 && index < source.length) {
      if (source[index] === "{") depth += 1;
      if (source[index] === "}") depth -= 1;
      index += 1;
    }
    found.set(match[1], source.slice(start, index - 1));
  }

  return found;
}

// The source with every `@media (prefers-reduced-motion: no-preference) { ... }` block removed:
// what is left runs for everyone.
function withoutMotionBlocks(source: string): string {
  let result = source;
  for (;;) {
    const start = result.search(/@media\s*\(prefers-reduced-motion:\s*no-preference\)\s*\{/);
    if (start < 0) return result;
    let depth = 0;
    let index = result.indexOf("{", start);
    do {
      if (result[index] === "{") depth += 1;
      if (result[index] === "}") depth -= 1;
      index += 1;
    } while (depth > 0 && index < result.length);
    result = result.slice(0, start) + result.slice(index);
  }
}

describe("the motion of the stylesheet", () => {
  const frames = keyframes(css);

  it("has keyframes to check: the skeleton's light, the tile laid, the star closing, an entrance", () => {
    expect(frames.size).toBeGreaterThanOrEqual(4);
    for (const name of ["shimmer", "tile-lay", "star-segment", "fade-in"]) {
      expect(frames.has(name), name).toBe(true);
    }
  });

  it("has none of the soft language's bounce, float, drift or spin", () => {
    for (const name of [
      "wiggle",
      "nudge",
      "pop",
      "pop-in",
      "rise",
      "float",
      "drift",
      "marquee",
      "spin",
    ]) {
      expect(frames.has(name), name).toBe(false);
    }
    // No overshoot: an easing whose control points leave 0 to 1 springs past its end.
    for (const match of css.matchAll(/cubic-bezier\(([^)]*)\)/g)) {
      const [, y1 = 0, , y2 = 0] = match[1].split(",").map(Number);
      expect(
        [y1, y2].every((y) => y >= 0 && y <= 1),
        match[0],
      ).toBe(true);
    }
  });

  it("animates only transform and opacity", () => {
    for (const [name, body] of frames) {
      const properties = [...body.matchAll(/([\w-]+)\s*:/g)].map((match) => match[1]);
      const other = properties.filter(
        (property) => !["transform", "opacity", "translate", "scale", "rotate"].includes(property),
      );
      expect(other, name).toEqual([]);
    }
  });

  it("starts an animation or a transition only for a visitor who has not asked for less motion", () => {
    // Outside the no-preference blocks, the one rule left is the one that stops: the browser's
    // own cross-fade between pages, which a reduced-motion rule turns off.
    const everyone = withoutMotionBlocks(css)
      .split("\n")
      .filter((line) => /^\s*(animation|transition)\s*:/.test(line));

    expect(everyone.map((line) => line.trim())).toEqual(["animation: none !important;"]);
    expect(css).toMatch(/prefers-reduced-motion: reduce\)[\s\S]*::view-transition-new\(\*\)/);
  });
});

describe("the motion of the components", () => {
  const files = ["components", "app"]
    .flatMap((root) =>
      readdirSync(root, { recursive: true, encoding: "utf8" }).map((file) => path.join(root, file)),
    )
    .filter((file) => file.endsWith(".tsx"));

  // Every Tailwind class that starts an animation or a transition (`animate-*`, `transition*`),
  // with the file it is in and whether it is guarded: by its own `motion-safe:` variant, or by a
  // `motion-reduce:` override in the same class string. Class strings are the string literals of
  // the source, comments left out.
  const motionClasses = files.flatMap((file) => {
    const source = readFileSync(file, "utf8")
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/^\s*\/\/.*$/gm, "");

    const literals = source.match(/"[^"\n]*"|'[^'\n]*'|`[^`]*`/g) ?? [];

    return literals.flatMap((literal) => {
      const tokens = literal.slice(1, -1).split(/\s+/);
      const hasOverride = tokens.some((token) => token.startsWith("motion-reduce:"));

      return tokens.flatMap((token) => {
        const variants = token.split(":");
        const utility = variants.pop() ?? "";
        if (!/^(animate-[a-z[]|transition($|-))/.test(utility)) return [];
        const isGuarded =
          variants.includes("motion-safe") || variants.includes("motion-reduce") || hasOverride;

        return [{ file, token, utility, isGuarded }];
      });
    });
  });

  it("finds the motion classes it checks", () => {
    expect(motionClasses.length).toBeGreaterThan(0);
  });

  it("starts a Tailwind animation or transition only for a visitor who has not asked for less", () => {
    const unguarded = motionClasses
      .filter(({ isGuarded }) => !isGuarded)
      .map(({ file, token }) => `${file}: ${token}`);

    expect(unguarded).toEqual([]);
  });

  it("never spins, bounces or pings: the astrolabe turns only in 3D", () => {
    const banned = motionClasses
      .filter(({ utility }) => /^animate-(spin|bounce|ping)$/.test(utility))
      .map(({ file, token }) => `${file}: ${token}`);

    expect(banned).toEqual([]);
  });

  it("wraps Motion in MotionConfig, which follows the visitor's reduced-motion setting", () => {
    // A component that animates with Motion (`m.` or `motion.` elements, `animate(`) follows the
    // visitor's setting: a MotionConfig with reducedMotion="user", or useReducedMotion.
    const animated = files.filter((file) => {
      const source = readFileSync(file, "utf8");

      return /from "motion\/react(-m)?"/.test(source) && /<m\.|<motion\.|animate\(/.test(source);
    });

    expect(animated.length).toBeGreaterThan(0);
    for (const file of animated) {
      const source = readFileSync(file, "utf8");
      expect(source, file).toMatch(/reducedMotion="user"|useReducedMotion/);
    }
  });
});
