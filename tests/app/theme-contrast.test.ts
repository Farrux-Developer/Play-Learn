import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { type Color, type Rgb, contrast, flatten, themeTokens } from "@/tests/helpers/color";

const css = readFileSync("app/globals.css", "utf8");
const themes = ["night", "day"] as const;
const MINIMUM = 4.5;

function read(theme: (typeof themes)[number]) {
  const tokens = themeTokens(css, theme);
  const token = (name: string): Color => {
    const found = tokens[name];
    if (!found) throw new Error(`${theme} has no --${name}.`);

    return found;
  };
  // The colour of a token as it looks on the page: translucent ones over the background.
  const solid = (name: string): Rgb => flatten(token(name), token("background").rgb);

  return { token, solid };
}

describe("the colour helper", () => {
  it("measures black on white as 21:1", () => {
    expect(contrast([0, 0, 0], [255, 255, 255])).toBeCloseTo(21, 5);
  });
});

for (const theme of themes) {
  describe(`${theme} theme`, () => {
    const { token, solid } = read(theme);
    const surfaces = ["background", "card", "muted"] as const;

    it("reads foreground and muted-foreground at 4.5:1 on the background, the card and muted", () => {
      for (const surface of surfaces) {
        for (const text of ["foreground", "muted-foreground"]) {
          expect(contrast(solid(text), solid(surface)), `${text} on ${surface}`).toBeGreaterThan(
            MINIMUM,
          );
        }
      }
    });

    it("reads the status colors at 4.5:1 on the background, the card and their own 10% tints", () => {
      for (const status of ["success", "warning", "destructive"]) {
        const text = solid(status);
        for (const surface of ["background", "card"]) {
          const base = solid(surface);
          const tint = flatten({ rgb: token(status).rgb, alpha: 0.1 }, base);
          expect(contrast(text, base), `${status} on ${surface}`).toBeGreaterThan(MINIMUM);
          expect(contrast(text, tint), `${status} on its tint over ${surface}`).toBeGreaterThan(
            MINIMUM,
          );
        }
      }
    });

    it("reads ring, which colours links and icons, at 4.5:1 on the background and the card", () => {
      for (const surface of ["background", "card"]) {
        expect(contrast(solid("ring"), solid(surface)), `ring on ${surface}`).toBeGreaterThan(
          MINIMUM,
        );
      }
    });

    it("reads each text on a palette fill at 4.5:1", () => {
      for (const fill of ["primary", "secondary", "success", "warning"]) {
        expect(
          contrast(solid(`${fill}-foreground`), solid(fill)),
          `${fill}-foreground on ${fill}`,
        ).toBeGreaterThan(MINIMUM);
      }
    });
  });
}

describe("day theme", () => {
  const { token, solid } = read("day");

  it("reads the destructive color on its 20% hover tint at 4.5:1", () => {
    const tint = flatten({ rgb: token("destructive").rgb, alpha: 0.2 }, solid("background"));

    expect(contrast(solid("destructive"), tint)).toBeGreaterThan(MINIMUM);
  });

  it("reads muted-foreground at 4.5:1 on the darkest sky color, the worst the page can put behind text", () => {
    const top = solid("sky-top");
    const horizon = solid("sky-horizon");
    const darkest = contrast(solid("foreground"), top) < contrast(solid("foreground"), horizon) ? top : horizon;

    expect(darkest).toEqual(top);
    expect(contrast(solid("muted-foreground"), darkest)).toBeGreaterThan(MINIMUM);
  });
});
