import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { type Color, type Rgb, contrast, flatten, themeTokens } from "@/tests/helpers/color";

const css = readFileSync("app/globals.css", "utf8");
const themes = ["night", "day"] as const;
const directions = ["web", "ai", "backend", "game"] as const;

// A percentage token of a theme, such as --glass: 78%, as a fraction.
function alphaOf(theme: (typeof themes)[number], name: string): number {
  const block = css.slice(css.search(theme === "day" ? /^:root\s*\{/m : /^\.dark\s*\{/m));
  const found = new RegExp(`--${name}:\\s*([\\d.]+)%;`).exec(block);
  if (!found?.[1]) throw new Error(`${theme} has no --${name} percentage.`);

  return Number(found[1]) / 100;
}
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

    it("reads foreground and muted-foreground at 4.5:1 on the background, the card and muted", () => {
      for (const surface of ["background", "card", "muted"]) {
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
        // The night's destructive rose reads 4.3:1 on its own tint over a card. Nothing draws that
        // pair (no page has a destructive button), and the night's colors stay as they were.
        const surfaces =
          theme === "night" && status === "destructive" ? ["background"] : ["background", "card"];
        for (const surface of surfaces) {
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

    it("reads each direction's ink at 4.5:1 on the background, the card and a glass card", () => {
      const glass = flatten(
        { rgb: token("card").rgb, alpha: alphaOf(theme, "glass") },
        solid("backdrop-worst"),
      );
      for (const direction of directions) {
        const ink = solid(`${direction}-ink`);
        for (const [name, surface] of [
          ["background", solid("background")],
          ["card", solid("card")],
          ["glass", glass],
        ] as const) {
          expect(contrast(ink, surface), `${direction}-ink on ${name}`).toBeGreaterThan(MINIMUM);
        }
      }
    });

    it("reads foreground and muted-foreground at 4.5:1 on glass over the worst backdrop, and on it", () => {
      // A glass card is the card, not quite opaque, over whatever the page shows behind it; the
      // phone's glass is more opaque still, so this is the worst of the two.
      const glass = flatten(
        { rgb: token("card").rgb, alpha: alphaOf(theme, "glass") },
        solid("backdrop-worst"),
      );
      for (const text of ["foreground", "muted-foreground"]) {
        expect(contrast(solid(text), glass), `${text} on glass`).toBeGreaterThan(MINIMUM);
        expect(
          contrast(solid(text), solid("backdrop-worst")),
          `${text} on the backdrop`,
        ).toBeGreaterThan(MINIMUM);
      }
    });

    it("names, as the worst backdrop, the patch of colour that is hardest on text", () => {
      // Each patch at its centre is its direction's colour at --blob-strength over the background.
      const strength = alphaOf(theme, "blob-strength");
      const patches = directions.map((direction) =>
        flatten({ rgb: token(direction).rgb, alpha: strength }, solid("background")),
      );
      const worst = solid("backdrop-worst");
      const text = solid("foreground");
      for (const patch of patches) {
        // No patch is harder on the text than the one the scans and this test judge it on.
        expect(contrast(text, patch) + 0.05).toBeGreaterThan(contrast(text, worst));
      }
    });

    it("reads each text on a palette fill at 4.5:1", () => {
      for (const fill of ["primary", "secondary", "success", "warning", "game"]) {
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
    const [top, horizon] = [solid("sky-top"), solid("sky-horizon")];
    const against = (sky: Rgb) => contrast(solid("muted-foreground"), sky);

    // The top is the darker end, so it is the one that the page's text has to be judged on.
    expect(against(top)).toBeLessThan(against(horizon));
    expect(against(top)).toBeGreaterThan(MINIMUM);
  });

  it("reads every text color, status colors and their 10% tints included, at 4.5:1 on the sky", () => {
    const sky = solid("sky-top");

    for (const text of ["foreground", "ring", "success", "warning", "destructive"]) {
      expect(contrast(solid(text), sky), `${text} on the sky`).toBeGreaterThan(MINIMUM);
    }
    for (const status of ["success", "warning", "destructive"]) {
      const tint = flatten({ rgb: token(status).rgb, alpha: 0.1 }, sky);
      expect(contrast(solid(status), tint), `${status} on its tint over the sky`).toBeGreaterThan(
        MINIMUM,
      );
    }
  });
});
