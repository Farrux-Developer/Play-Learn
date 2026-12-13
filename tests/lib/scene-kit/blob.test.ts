import { describe, expect, it } from "vitest";
import { blobPixels, liftedBlob } from "@/lib/scene-kit/blob";

const SIZE = 32;
const alphaAt = (pixels: Uint8Array, column: number, row: number) =>
  pixels[(row * SIZE + column) * 4 + 3] ?? -1;

describe("blobPixels", () => {
  const pixels = blobPixels(SIZE);

  it("is white, so the material's colour tints it", () => {
    for (let offset = 0; offset < pixels.length; offset += 4) {
      expect([pixels[offset], pixels[offset + 1], pixels[offset + 2]]).toEqual([255, 255, 255]);
    }
  });

  it("is dark in the middle and clear at the corners and the edges", () => {
    expect(alphaAt(pixels, 15, 15)).toBeGreaterThan(240);
    expect(alphaAt(pixels, 0, 0)).toBe(0);
    expect(alphaAt(pixels, SIZE - 1, SIZE - 1)).toBe(0);
    expect(alphaAt(pixels, 0, 15)).toBeLessThan(10);
  });

  it("fades without a step from the middle outward", () => {
    let last = 256;
    for (let column = 16; column < SIZE; column += 1) {
      const alpha = alphaAt(pixels, column, 16);
      expect(alpha).toBeLessThanOrEqual(last);
      last = alpha;
    }
  });

  it("is round", () => {
    expect(alphaAt(pixels, 4, 16)).toBe(alphaAt(pixels, 16, 4));
    expect(alphaAt(pixels, 27, 16)).toBe(alphaAt(pixels, 4, 15));
  });
});

describe("liftedBlob", () => {
  it("is the thing's own size and full strength on the ground", () => {
    expect(liftedBlob(0.5, 0)).toEqual({ radius: 0.5, strength: 1 });
    expect(liftedBlob(0.5, -2)).toEqual({ radius: 0.5, strength: 1 });
  });

  it("grows wider and fainter the higher the thing floats", () => {
    const low = liftedBlob(1, 0.5);
    const high = liftedBlob(1, 3);

    expect(high.radius).toBeGreaterThan(low.radius);
    expect(high.strength).toBeLessThan(low.strength);
    expect(high.strength).toBeGreaterThan(0);
  });
});
