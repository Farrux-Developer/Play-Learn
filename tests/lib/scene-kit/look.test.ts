import { describe, expect, it } from "vitest";
import {
  BLOOM_THRESHOLD,
  LANTERN,
  TOON_STEPS,
  lanternGlowAt,
  linearLuminance,
  toonRampPixels,
  toonTintAt,
} from "@/lib/scene-kit/look";

describe("the toon ramp", () => {
  it("has three steps, from shade to full light", () => {
    const pixels = toonRampPixels();

    expect(pixels).toHaveLength(3);
    expect(pixels[0]).toBeLessThan(pixels[1]);
    expect(pixels[1]).toBeLessThan(pixels[2]);
    expect(pixels[2]).toBe(255);
    expect(TOON_STEPS).toHaveLength(3);
  });
});

describe("toonTintAt", () => {
  it("leaves the night's colours as they are and lightens the day's, within 0 to 1", () => {
    expect(toonTintAt(0)).toBe(0);
    expect(toonTintAt(1)).toBeGreaterThan(0);
    expect(toonTintAt(1)).toBeLessThan(0.5);
    expect(toonTintAt(-1)).toBe(0);
    expect(toonTintAt(3)).toBe(toonTintAt(1));
  });
});

describe("the lanterns", () => {
  it("bloom at night, at their heart only, and not by day", () => {
    const paper = linearLuminance(LANTERN.paper);
    const heart = (day: number) => paper * lanternGlowAt(day);

    expect(heart(0)).toBeGreaterThan(BLOOM_THRESHOLD);
    expect(heart(0) * LANTERN.edge).toBeLessThan(BLOOM_THRESHOLD);
    expect(heart(1)).toBeLessThan(BLOOM_THRESHOLD);
  });

  it("are dimmer by day than at night", () => {
    expect(lanternGlowAt(1)).toBeLessThan(lanternGlowAt(0));
    expect(lanternGlowAt(0)).toBe(LANTERN.strength);
  });
});

describe("linearLuminance", () => {
  it("is 0 for black and 1 for white", () => {
    expect(linearLuminance("#000000")).toBe(0);
    expect(linearLuminance("#ffffff")).toBeCloseTo(1, 10);
  });

  it("decodes sRGB: mid grey is about a fifth of white", () => {
    expect(linearLuminance("#808080")).toBeCloseTo(0.216, 3);
  });
});

describe("the bloom", () => {
  it("never catches less than 0.9, as the art direction asks", () => {
    expect(BLOOM_THRESHOLD).toBeGreaterThanOrEqual(0.9);
  });
});
