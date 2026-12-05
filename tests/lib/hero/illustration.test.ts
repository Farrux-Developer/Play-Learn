import { Color, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { directionIds } from "@/lib/content";
import { buildIllustration, labelAnchors, shade } from "@/lib/hero/illustration";
import { createIslandParts } from "@/lib/hero/island-geometry";
import { LIGHT, pathLinks, STAGE } from "@/lib/hero/layout";

// The [x, y] points of an SVG path that uses only M, L and Z.
function points(d: string) {
  const numbers = (d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);

  return Array.from({ length: numbers.length / 2 }, (_, index) => ({
    x: numbers[index * 2] ?? Number.NaN,
    y: numbers[index * 2 + 1] ?? Number.NaN,
  }));
}

const brightness = (hex: string) => {
  const { r, g, b } = new Color(hex);

  return r + g + b;
};

describe("shade", () => {
  const white = new Color(1, 1, 1);

  it("lights a face that looks up more than one that looks down", () => {
    const up = brightness(shade(white, new Vector3(0, 1, 0)));
    const down = brightness(shade(white, new Vector3(0, -1, 0)));

    expect(up).toBeGreaterThan(down);
  });

  it("gives a face turned away from the sun only the ambient light", () => {
    const ambientOnly = white.clone().multiplyScalar(LIGHT.ambient / Math.PI);

    expect(shade(white, new Vector3(0, -1, 0))).toBe(`#${ambientOnly.getHexString()}`);
  });
});

describe("buildIllustration", () => {
  const art = buildIllustration();

  it("keeps every island and path inside the stage", () => {
    const drawn = [...art.faces, ...art.links].flatMap(({ d }) => points(d));

    expect(drawn.length).toBeGreaterThan(500);
    for (const { x, y } of drawn) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(STAGE.width);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(STAGE.height);
    }
  });

  it("leaves out the faces that look away from the camera", () => {
    const drawn = art.faces.reduce((sum, { d }) => sum + d.split("M").length - 1, 0);
    const modelled = directionIds
      .flatMap(createIslandParts)
      .reduce((sum, { geometry }) => sum + geometry.getAttribute("position").count / 3, 0);

    expect(drawn).toBeGreaterThan(100);
    expect(drawn).toBeLessThan(modelled * 0.75);
  });

  it("draws every path and a glow under every island", () => {
    expect(art.links).toHaveLength(pathLinks.length);
    expect(art.glows.map(({ id }) => id).sort()).toEqual([...directionIds].sort());
  });
});

describe("labelAnchors", () => {
  it("puts every label inside the stage, above its island's glow", () => {
    const anchors = labelAnchors();
    const { glows } = buildIllustration();

    for (const id of directionIds) {
      const { x, y } = anchors[id];
      const glow = glows.find((candidate) => candidate.id === id);

      expect(x, id).toBeGreaterThan(0);
      expect(x, id).toBeLessThan(1);
      expect(y, id).toBeGreaterThan(0);
      expect(y * STAGE.height, id).toBeLessThan(glow?.cy ?? 0);
    }
  });
});
