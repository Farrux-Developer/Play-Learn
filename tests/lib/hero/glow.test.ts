import { describe, expect, it } from "vitest";
import { createGlowPixels } from "@/lib/hero/glow";

describe("createGlowPixels", () => {
  const size = 33;
  const pixels = createGlowPixels(size);
  const alpha = (x: number, y: number) => pixels[(y * size + x) * 4 + 3];

  it("makes one RGBA pixel per cell", () => {
    expect(pixels).toHaveLength(size * size * 4);
  });

  it("is opaque in the centre and fades to nothing in the corners", () => {
    expect(alpha(16, 16)).toBe(255);
    expect(alpha(8, 16)).toBeGreaterThan(0);
    expect(alpha(8, 16)).toBeLessThan(255);
    expect(alpha(0, 0)).toBe(0);
    expect(alpha(32, 32)).toBe(0);
  });
});
