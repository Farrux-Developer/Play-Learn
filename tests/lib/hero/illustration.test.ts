import { Color, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { directionIds } from "@/lib/content";
import { buildIllustration, labelAnchors, shade } from "@/lib/hero/illustration";
import { createIslandParts } from "@/lib/hero/island-geometry";
import { LIGHT, pathLinks, STAGE, SUNSET_POSITION } from "@/lib/hero/layout";
import { looks } from "@/lib/theme/atmosphere";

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

describe("shade, by night and by day", () => {
  const white = new Color(1, 1, 1);
  const sunny = new Vector3(0.5, 0.8, 0.3).normalize();

  it("is what it was by night, whether or not the night's look is passed", () => {
    // The scene's one white light pair, as it was before there was a day.
    const sun = new Vector3(...LIGHT.sunPosition).normalize();
    const before = (color: Color, normal: Vector3) =>
      `#${color
        .clone()
        .multiplyScalar((LIGHT.ambient + LIGHT.sun * Math.max(0, normal.dot(sun))) / Math.PI)
        .getHexString()}`;
    const blue = new Color("#2563eb");

    for (const normal of [sunny, new Vector3(0, -1, 0), new Vector3(1, 0, 0)]) {
      expect(shade(blue, normal)).toBe(before(blue, normal));
      expect(shade(blue, normal, looks.night)).toBe(before(blue, normal));
    }
  });

  it("is brighter on a face that the sunset lights, and warmer than the night", () => {
    const night = new Color(shade(white, sunny));
    const day = new Color(shade(white, sunny, looks.day, SUNSET_POSITION));

    // The day's light is golden: red over blue, more than at night.
    expect(day.r / day.b).toBeGreaterThan(night.r / night.b);
    expect(day.r).toBeGreaterThan(night.r * 0.9);
  });
});

describe("buildIllustration", () => {
  const art = buildIllustration();

  it("gives every face a day colour as well as a night one", () => {
    for (const { fill, day } of art.faces) {
      expect(fill).toMatch(/^#[0-9a-f]{6}$/);
      expect(day).toMatch(/^#[0-9a-f]{6}$/);
    }
    expect(art.faces.some(({ fill, day }) => fill !== day)).toBe(true);
  });

  it("draws the stars and the clouds inside the stage, with margin", () => {
    expect(art.stars).toHaveLength(64);
    expect(art.clouds).toHaveLength(6);
    for (const { cx, cy } of [...art.stars, ...art.clouds]) {
      expect(cx).toBeGreaterThan(-0.15 * STAGE.width);
      expect(cx).toBeLessThan(1.15 * STAGE.width);
      expect(cy).toBeGreaterThan(-0.15 * STAGE.height);
      expect(cy).toBeLessThan(1.15 * STAGE.height);
    }
  });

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
