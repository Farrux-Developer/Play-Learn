import { describe, expect, it } from "vitest";
import { hexToRgb, mix, oklch, rgbToHex, shade, toLinear } from "@/lib/landmarks/colour";

describe("hex colours", () => {
  it("reads and writes six-digit hex", () => {
    expect(hexToRgb("#ff8000")).toEqual([1, 128 / 255, 0]);
    expect(rgbToHex(hexToRgb("#2563eb"))).toBe("#2563eb");
  });

  it("refuses anything else", () => {
    expect(() => hexToRgb("#fff")).toThrow();
  });
});

describe("oklch", () => {
  it("turns the design document's notation into sRGB", () => {
    expect(rgbToHex(oklch(1, 0, 0))).toBe("#ffffff");
    expect(rgbToHex(oklch(0, 0, 0))).toBe("#000000");
    // CSS Color 4's sRGB red.
    const red = oklch(0.62796, 0.25768, 29.2339);
    expect(red[0]).toBeCloseTo(1, 2);
    expect(red[1]).toBeCloseTo(0, 2);
    expect(red[2]).toBeCloseTo(0, 2);
  });

  it("stays inside the gamut", () => {
    for (const value of oklch(0.9, 0.4, 140)) {
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThanOrEqual(1);
    }
  });
});

describe("mixing", () => {
  it("lightens toward white and darkens toward black", () => {
    expect(shade([0.5, 0.5, 0.5], 1)).toEqual([1, 1, 1]);
    expect(shade([0.5, 0.5, 0.5], -1)).toEqual([0, 0, 0]);
    expect(mix([0, 0, 0], [1, 1, 1], 0.25)).toEqual([0.25, 0.25, 0.25]);
  });

  it("converts to linear light for Three.js", () => {
    const [r, g, b] = toLinear([1, 0.5, 0]);
    expect(r).toBeCloseTo(1);
    expect(g).toBeCloseTo(0.214, 3);
    expect(b).toBe(0);
  });
});
