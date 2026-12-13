// Colours as sRGB triples in [0, 1]. A vertex carries one; the still writes it as hex, and the
// scene converts it to linear light (`toLinear`) before it fills a BufferAttribute.

export type RGB = readonly [number, number, number];

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

export function hexToRgb(hex: string): RGB {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!match?.[1]) throw new Error(`Not a six-digit hex colour: ${hex}`);
  const value = Number.parseInt(match[1], 16);

  return [((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255];
}

export function rgbToHex(rgb: RGB): string {
  return `#${rgb
    .map((channel) =>
      Math.round(clamp01(channel) * 255)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

const encode = (linear: number) =>
  linear <= 0.0031308 ? 12.92 * linear : 1.055 * Math.pow(linear, 1 / 2.4) - 0.055;

const decode = (encoded: number) =>
  encoded <= 0.04045 ? encoded / 12.92 : Math.pow((encoded + 0.055) / 1.055, 2.4);

// The colour as linear light, which is what Three.js expects in a vertex colour attribute.
export const toLinear = (rgb: RGB): RGB => [decode(rgb[0]), decode(rgb[1]), decode(rgb[2])];

// oklch (lightness 0 to 1, chroma, hue in degrees) to sRGB, clipped to the gamut. The design
// document writes its colours this way; this reads them without a library.
export function oklch(lightness: number, chroma: number, hue: number): RGB {
  const angle = (hue * Math.PI) / 180;
  const [a, b] = [chroma * Math.cos(angle), chroma * Math.sin(angle)];
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const linear = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ] as const;

  return [clamp01(encode(linear[0])), clamp01(encode(linear[1])), clamp01(encode(linear[2]))];
}

export const mix = (from: RGB, to: RGB, amount: number): RGB => [
  from[0] + (to[0] - from[0]) * amount,
  from[1] + (to[1] - from[1]) * amount,
  from[2] + (to[2] - from[2]) * amount,
];

// Lighter (positive) or darker (negative) by `amount` of the way to white or black.
export const shade = (rgb: RGB, amount: number): RGB =>
  amount >= 0 ? mix(rgb, [1, 1, 1], amount) : mix(rgb, [0, 0, 0], -amount);
