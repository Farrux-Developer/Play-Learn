import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// The rules of motion in the soft language (docs/superpowers/specs/2026-12-07-soft-visual-language-design.md):
// only transform and opacity animate, and nothing moves under prefers-reduced-motion.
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

  it("has keyframes to check", () => {
    expect(frames.size).toBeGreaterThan(8);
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
    // Page transitions are the browser's own, and a reduced-motion rule turns them off.
    const everyone = withoutMotionBlocks(css)
      .split("\n")
      .filter((line) => /^\s*(animation|transition)\s*:/.test(line));
    const pageTransitions = everyone.filter((line) => /page-(in|out)|animation: none/.test(line));

    expect(everyone).toEqual(pageTransitions);
    expect(css).toMatch(/prefers-reduced-motion: reduce\)[\s\S]*::view-transition-new\(\*\)/);
  });
});

describe("the motion of the components", () => {
  const files = ["components", "app"]
    .flatMap((root) =>
      readdirSync(root, { recursive: true, encoding: "utf8" }).map((file) => path.join(root, file)),
    )
    .filter((file) => file.endsWith(".tsx"));

  it("wraps Motion in MotionConfig, which follows the visitor's reduced-motion setting", () => {
    // A component that animates with Motion (`m.` or `motion.` elements, `animate(`) sits under a
    // MotionConfig with reducedMotion="user", in the same file or in components/fx/motion.tsx.
    const animated = files.filter((file) => {
      const source = readFileSync(file, "utf8");

      return /from "motion\/react(-m)?"/.test(source) && /<m\.|<motion\.|animate\(/.test(source);
    });

    expect(animated.length).toBeGreaterThan(0);
    for (const file of animated) {
      const source = readFileSync(file, "utf8");
      expect(source, file).toMatch(/reducedMotion="user"|MotionRoot|useReducedMotion/);
    }
  });
});
