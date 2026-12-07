import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { islandColors, neutrals, palette, sky } from "@/lib/design-tokens";
import { parseColor, themeTokens, toHex } from "@/tests/helpers/color";

const css = readFileSync("app/globals.css", "utf8");
const night = themeTokens(css, "night");
const day = themeTokens(css, "day");

// Whether two hex colours are the same to the eye: one step of 8-bit rounding is allowed, because
// the stylesheet writes oklch and the scenes write hex.
function sameColor(one: string, other: string) {
  const [a, b] = [parseColor(one).rgb, parseColor(other).rgb];

  return a.every((channel, index) => Math.abs(channel - (b[index] ?? 0)) <= 1);
}

function mirrored(
  tokens: typeof night,
  names: readonly string[],
  hexes: Partial<Record<string, string>>,
) {
  return names.every((name) => {
    const token = tokens[name];
    const hex = hexes[name];

    return token !== undefined && hex !== undefined && sameColor(toHex(token.rgb), hex);
  });
}

describe("the colour helper", () => {
  it("reads an oklch token as the hex it was converted from", () => {
    expect(toHex(parseColor("oklch(0.1802 0.0325 266.62)").rgb)).toBe("#0b1120");
  });
});

describe("palette", () => {
  it("matches the palette tokens of the night block, so 3D scenes use the colors of the UI", () => {
    expect(mirrored(night, Object.keys(palette), palette)).toBe(true);
  });

  it("mirrors the neutral background and foreground that the scenes blend with", () => {
    expect(mirrored(night, Object.keys(neutrals), neutrals)).toBe(true);
  });

  it("mirrors the sky of both themes", () => {
    expect(
      mirrored(night, ["sky-top", "sky-horizon"], {
        "sky-top": sky.night.top,
        "sky-horizon": sky.night.horizon,
      }),
    ).toBe(true);
    expect(
      mirrored(day, ["sky-top", "sky-horizon"], {
        "sky-top": sky.day.top,
        "sky-horizon": sky.day.horizon,
      }),
    ).toBe(true);
  });

  it("mirrors the islands' colours, which both themes share", () => {
    const hexes = Object.fromEntries(
      Object.entries(islandColors).flatMap(([slug, { top, side, rock }]) => [
        [`island-${slug}`, top],
        [`island-${slug}-side`, side],
        [`island-${slug}-rock`, rock],
      ]),
    );
    expect(Object.keys(hexes)).toHaveLength(12);
    expect(mirrored(day, Object.keys(hexes), hexes)).toBe(true);
  });
});
