// Colours for the tests that read app/globals.css: oklch to sRGB, WCAG contrast, and the tokens
// of each theme's block.

// Red, green and blue from 0 to 255, not rounded.
export type Rgb = readonly [number, number, number];
export type Color = { rgb: Rgb; alpha: number };

const byte = (value: number) => Math.min(255, Math.max(0, value * 255));

function encode(linear: number): number {
  const clamped = Math.min(1, Math.max(0, linear));

  return clamped <= 0.0031308 ? 12.92 * clamped : 1.055 * clamped ** (1 / 2.4) - 0.055;
}

function decode(channel: number): number {
  const value = channel / 255;

  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function fromOklch(lightness: number, chroma: number, hue: number): Rgb {
  const a = chroma * Math.cos((hue * Math.PI) / 180);
  const b = chroma * Math.sin((hue * Math.PI) / 180);
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.2914855480 * b) ** 3;

  return [
    byte(encode(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s)),
    byte(encode(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s)),
    byte(encode(-0.0041960863 * l + -0.7034186147 * m + 1.707614701 * s)),
  ];
}

// `#rrggbb`, `white`, `black` and `oklch(L C H [/ alpha])`, the forms the tokens are written in.
export function parseColor(value: string): Color {
  const text = value.trim();
  if (text === "white") return { rgb: [255, 255, 255], alpha: 1 };
  if (text === "black") return { rgb: [0, 0, 0], alpha: 1 };

  const hex = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(text);
  if (hex) {
    const [red = "0", green = "0", blue = "0"] = hex.slice(1);

    return { rgb: [parseInt(red, 16), parseInt(green, 16), parseInt(blue, 16)], alpha: 1 };
  }

  const oklch = /^oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*(?:\/\s*([\d.]+)(%?)\s*)?\)$/.exec(text);
  if (oklch) {
    const [, lightness = "0", chroma = "0", hue = "0", alpha, percent] = oklch;
    const opacity = alpha === undefined ? 1 : Number(alpha) / (percent ? 100 : 1);

    return { rgb: fromOklch(Number(lightness), Number(chroma), Number(hue)), alpha: opacity };
  }

  throw new Error(`Not a colour the tests read: ${value}`);
}

export function toHex([red, green, blue]: Rgb): string {
  const part = (channel: number) => Math.round(channel).toString(16).padStart(2, "0");

  return `#${part(red)}${part(green)}${part(blue)}`;
}

function luminance([red, green, blue]: Rgb): number {
  return 0.2126 * decode(red) + 0.7152 * decode(green) + 0.0722 * decode(blue);
}

// The WCAG contrast ratio of two opaque colours.
export function contrast(one: Rgb, other: Rgb): number {
  const [light, dark] = [luminance(one), luminance(other)].sort((a, b) => b - a);

  return ((light ?? 0) + 0.05) / ((dark ?? 0) + 0.05);
}

// What `top` looks like over an opaque `bottom`.
export function flatten({ rgb, alpha }: Color, bottom: Rgb): Rgb {
  const mix = (index: 0 | 1 | 2) => rgb[index] * alpha + bottom[index] * (1 - alpha);

  return [mix(0), mix(1), mix(2)];
}

// The body of the rule that starts with `selector` at the beginning of a line.
function blockOf(css: string, selector: string): string {
  const start = css.search(new RegExp(`^${selector.replace(".", "\\.")}\\s*\\{`, "m"));
  if (start < 0) throw new Error(`No ${selector} block in the stylesheet.`);
  const open = css.indexOf("{", start);

  return css.slice(open + 1, css.indexOf("\n}", open));
}

// The colour tokens of the day (`:root`) or the night (`.dark`). A value that is another token
// (`var(--background)`) is that token's colour; a value that is not a plain colour is left out.
export function themeTokens(css: string, theme: "day" | "night"): Record<string, Color> {
  const block = blockOf(css.replace(/\/\*[\s\S]*?\*\//g, ""), theme === "day" ? ":root" : ".dark");
  const raw = new Map<string, string>();
  for (const [, name, value] of block.matchAll(/--([\w-]+):\s*([^;]+);/g)) {
    if (name && value) raw.set(name, value.trim());
  }

  const tokens: Record<string, Color> = {};
  for (const [name, written] of raw) {
    let value = written;
    for (let hops = 0; hops < 4; hops += 1) {
      const alias = /^var\(--([\w-]+)\)$/.exec(value);
      if (!alias?.[1]) break;
      value = raw.get(alias[1]) ?? value;
    }
    try {
      tokens[name] = parseColor(value);
    } catch {
      // A gradient, a length: not a colour.
    }
  }

  return tokens;
}
