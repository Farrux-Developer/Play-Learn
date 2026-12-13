import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DirectionGlyph } from "@/components/direction-glyph";
import { Khatam } from "@/components/khatam";
import { islandOrder } from "@/lib/game/islands";

type Point = [number, number];

// The straight segments of a path written with M, L, H, V and Z, the only commands the marks use.
function segmentsOf(d: string): [Point, Point][] {
  const tokens = d.match(/[MLHVZ]|-?\d*\.?\d+/g) ?? [];
  const segments: [Point, Point][] = [];
  let at: Point = [0, 0];
  let start: Point = [0, 0];
  let command = "";
  let index = 0;
  const number = () => Number(tokens[index++]);

  while (index < tokens.length) {
    const token = tokens[index];
    if (/[MLHVZ]/.test(token)) {
      command = token;
      index += 1;
      if (command === "Z") {
        segments.push([at, start]);
        at = start;
      }
      continue;
    }
    let next: Point;
    if (command === "H") next = [number(), at[1]];
    else if (command === "V") next = [at[0], number()];
    else next = [number(), number()];
    if (command === "M") {
      start = next;
      command = "L";
    } else {
      segments.push([at, next]);
    }
    at = next;
  }

  return segments;
}

const pathsOf = (svg: string) => [...svg.matchAll(/ d="([^"]+)"/g)].map((match) => match[1]);

// The angle of a segment, folded into 0° to 180°.
function angleOf([[x1, y1], [x2, y2]]: [Point, Point]): number {
  return ((Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI + 180) % 180;
}

function offTheGrid(svg: string): string[] {
  return pathsOf(svg).flatMap((d) =>
    segmentsOf(d)
      .filter(([from, to]) => from[0] !== to[0] || from[1] !== to[1])
      .filter((segment) => {
        const angle = angleOf(segment);
        return Math.abs(angle - Math.round(angle / 45) * 45) > 0.2;
      })
      .map(([from, to]) => `${from.join(",")} → ${to.join(",")} in ${d}`),
  );
}

describe("the khatam", () => {
  const line = renderToStaticMarkup(createElement(Khatam, { className: "size-4" }));
  const solid = renderToStaticMarkup(createElement(Khatam, { variant: "solid" }));

  it("is decorative and drawn in the colour of the text around it", () => {
    for (const svg of [line, solid]) {
      expect(svg).toContain('aria-hidden="true"');
      expect(svg).toContain('focusable="false"');
      expect(svg).toContain("currentColor");
      expect(svg).toContain('viewBox="0 0 24 24"');
    }
    expect(line).toContain('class="size-4"');
  });

  it("cannot be made visible to assistive technology", () => {
    const svg = renderToStaticMarkup(createElement(Khatam, { "aria-hidden": false }));

    expect(svg).toContain('aria-hidden="true"');
  });

  it("is two squares at 45° to each other, with their corners on one circle", () => {
    const squares = pathsOf(line).map(segmentsOf);

    expect(squares).toHaveLength(2);
    expect(
      squares.map((sides) =>
        sides
          .map(angleOf)
          .map(Math.round)
          .sort((a, b) => a - b),
      ),
    ).toEqual([
      [0, 0, 90, 90],
      [45, 45, 135, 135],
    ]);
    for (const [[x, y]] of squares.flat()) {
      expect(Math.hypot(x - 12, y - 12)).toBeCloseTo(10, 2);
    }
  });

  it("fills an eight-pointed star whose every side lies on one of the squares", () => {
    const [d] = pathsOf(solid);
    const [outline] = d.split("Z");
    const corners = segmentsOf(`${outline}Z`).map(([from]) =>
      Math.hypot(from[0] - 12, from[1] - 12),
    );

    expect(corners).toHaveLength(16);
    expect(
      corners.filter((_, index) => index % 2 === 0).every((r) => Math.abs(r - 10) < 0.01),
    ).toBe(true);
    expect(offTheGrid(solid)).toEqual([]);
    expect(solid).toContain('fill-rule="evenodd"');
  });
});

describe("the direction glyphs", () => {
  const glyphs = islandOrder.map((direction) => ({
    direction,
    svg: renderToStaticMarkup(createElement(DirectionGlyph, { direction })),
  }));

  it("draws a different glyph for each of the four directions", () => {
    expect(new Set(glyphs.map(({ svg }) => svg)).size).toBe(4);
    for (const { direction, svg } of glyphs) {
      expect(svg, direction).toContain(`data-direction-glyph="${direction}"`);
    }
  });

  it("is decorative, in currentColor, with the stroke of the icons beside it", () => {
    for (const { direction, svg } of glyphs) {
      expect(svg, direction).toContain('aria-hidden="true"');
      expect(svg, direction).toContain('focusable="false"');
      expect(svg, direction).toContain('stroke="currentColor"');
      expect(svg, direction).toContain('stroke-width="1.5"');
      expect(svg, direction).toContain('stroke-linecap="square"');
    }
  });

  it("runs every straight line at 0°, 45° or 90°", () => {
    for (const { direction, svg } of glyphs) {
      expect(offTheGrid(svg), direction).toEqual([]);
    }
  });

  // A ring with a vertical axis and two spokes falling from its centre at 45° is the peace sign.
  // The AI glyph's tree branches upward, above its bands, and nothing of it is a full circle.
  it("draws the AI glyph as a tree that branches upward, never as a ring with spokes", () => {
    const ai = glyphs.find(({ direction }) => direction === "ai")?.svg ?? "";
    const diagonals = pathsOf(ai)
      .flatMap(segmentsOf)
      .filter((segment) => Math.round(angleOf(segment)) % 90 !== 0);

    expect(diagonals.length).toBeGreaterThanOrEqual(2);
    for (const [[, fromY], [, toY]] of diagonals) {
      expect(toY).toBeLessThan(fromY);
    }
    expect(ai).not.toMatch(/<circle(?![^>]*r="1.75")/);
  });

  it("keeps every line inside the 24 unit box, its square caps included", () => {
    for (const { direction, svg } of glyphs) {
      const points = pathsOf(svg).flatMap((d) => segmentsOf(d).flat());
      expect(points.length, direction).toBeGreaterThan(0);
      for (const [x, y] of points) {
        expect(Math.min(x, y), direction).toBeGreaterThanOrEqual(0.75);
        expect(Math.max(x, y), direction).toBeLessThanOrEqual(23.25);
      }
    }
  });
});
