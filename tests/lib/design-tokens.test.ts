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

// The names whose token and hex differ, so that a failure says which.
function drifted(
  tokens: typeof night,
  names: readonly string[],
  hexes: Partial<Record<string, string>>,
) {
  return names.filter((name) => {
    const token = tokens[name];
    const hex = hexes[name];

    return token === undefined || hex === undefined || !sameColor(toHex(token.rgb), hex);
  });
}

describe("the colour helper", () => {
  it("reads an oklch token as the hex it was converted from", () => {
    expect(toHex(parseColor("oklch(0.1802 0.0325 266.62)").rgb)).toBe("#0b1120");
  });
});

describe("the mirror of app/globals.css", () => {
  it("has the night's palette: the glazed key, the second button, gilt and the status colours", () => {
    expect(Object.keys(palette).sort()).toEqual(
      ["destructive", "gilt", "primary", "secondary", "success", "warning"].sort(),
    );
    expect(drifted(night, Object.keys(palette), palette)).toEqual([]);
  });

  it("has the night's neutrals that the scenes shade and tint with", () => {
    expect(drifted(night, Object.keys(neutrals), neutrals)).toEqual([]);
  });

  it("has the sky of both themes, whose horizon is the page's own background", () => {
    for (const [theme, tokens] of [
      ["night", night],
      ["day", day],
    ] as const) {
      expect(
        drifted(tokens, ["sky-top", "sky-horizon", "background"], {
          "sky-top": sky[theme].top,
          "sky-horizon": sky[theme].horizon,
          background: sky[theme].horizon,
        }),
        theme,
      ).toEqual([]);
    }
  });

  it("has the islands' colours, which both themes share", () => {
    const hexes = Object.fromEntries(
      Object.entries(islandColors).flatMap(([slug, { top, side, rock }]) => [
        [`island-${slug}`, top],
        [`island-${slug}-side`, side],
        [`island-${slug}-rock`, rock],
      ]),
    );
    expect(Object.keys(hexes)).toHaveLength(12);
    expect(drifted(day, Object.keys(hexes), hexes)).toEqual([]);
    // Only `:root` declares them, so the night cannot give them other values.
    expect(Object.keys(hexes).filter((name) => name in night)).toEqual([]);
  });
});
