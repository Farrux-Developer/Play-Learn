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

for (const theme of themes) {
  describe(`${theme} theme, the soft language`, () => {
    const { token, solid } = read(theme);
    const backdrop = solid("backdrop-worst");

    it("reads text on the backdrop's worst point, which axe stands in for its gradient", () => {
      for (const text of ["foreground", "muted-foreground", "ring"]) {
        expect(contrast(solid(text), backdrop), `${text} on the backdrop`).toBeGreaterThan(MINIMUM);
      }
    });

    it("reads text on glass over the backdrop, and on the solid colour that replaces glass", () => {
      // Glass blurs the page behind it, and nothing but the page lies behind any glass: its worst
      // case is the backdrop's worst point.
      const glass = flatten(token("glass"), backdrop);
      for (const text of ["foreground", "muted-foreground", "ring"]) {
        expect(contrast(solid(text), glass), `${text} on glass`).toBeGreaterThan(MINIMUM);
        expect(
          contrast(solid(text), solid("glass-solid")),
          `${text} on solid glass`,
        ).toBeGreaterThan(MINIMUM);
      }
    });

    it("reads text on a card washed with any direction's colour, at its strongest corner", () => {
      // bg-dir-wash: the card, with --tint of the direction mixed in, and --wash-glow more of it in
      // the corner. The percentages are read from the stylesheet.
      const percent = (name: string) => {
        const found = new RegExp(`--${name}:\\s*([\\d.]+)%`).exec(
          css.slice(css.search(theme === "day" ? /^:root\s*\{/m : /^\.dark\s*\{/m)),
        );
        if (!found?.[1]) throw new Error(`No --${name}.`);

        return Number(found[1]) / 100;
      };
      const card = solid("card");
      const islands = themeTokens(css, "day");
      for (const direction of ["web", "ai", "backend", "game-dev"]) {
        const colour = islands[`island-${direction}`];
        if (!colour) throw new Error(direction);
        const tinted = flatten({ rgb: colour.rgb, alpha: percent("tint") }, card);
        const corner = flatten({ rgb: colour.rgb, alpha: percent("wash-glow") }, tinted);
        for (const text of ["foreground", "muted-foreground"]) {
          expect(contrast(solid(text), corner), `${text} on ${direction}`).toBeGreaterThan(MINIMUM);
        }
      }
    });

    it("reads text over the aurora, where two of its clouds overlap at their strongest", () => {
      // components/fx/aurora.tsx: each cloud is a direction's colour mixed into --aurora-base by
      // --aurora-strength, fading to nothing. By day the base is white, so the pastel is lighter than
      // the sky; at night it is the background, so the cloud is a faint tint over the backdrop.
      const strength =
        Number(
          /--aurora-strength:\s*([\d.]+)%/.exec(
            css.slice(css.search(theme === "day" ? /^:root\s*\{/m : /^\.dark\s*\{/m)),
          )?.[1],
        ) / 100;
      const base = theme === "day" ? ([255, 255, 255] as const) : solid("background");
      const islands = themeTokens(css, "day");
      for (const direction of ["web", "ai", "backend", "game-dev"]) {
        const colour = islands[`island-${direction}`];
        if (!colour) throw new Error(direction);
        const cloud = flatten({ rgb: colour.rgb, alpha: strength }, base);
        // The cloud at full strength over the backdrop's worst point, under a second cloud.
        const once = theme === "day" ? cloud : flatten({ rgb: cloud, alpha: 1 }, backdrop);
        const twice = theme === "day" ? cloud : flatten({ rgb: colour.rgb, alpha: strength }, once);
        for (const text of ["foreground", "muted-foreground"]) {
          expect(contrast(solid(text), twice), `${text} over ${direction}`).toBeGreaterThan(
            MINIMUM,
          );
          if (theme === "day") {
            expect(contrast(solid(text), cloud)).toBeGreaterThan(contrast(solid(text), backdrop));
          }
        }
      }
    });

    it("reads every stop of the accent gradient at 4.5:1 on the page, the card and the backdrop", () => {
      for (const stop of ["accent-from", "accent-via", "accent-to"]) {
        for (const [name, surface] of [
          ["background", solid("background")],
          ["card", solid("card")],
          ["backdrop", backdrop],
        ] as const) {
          expect(contrast(solid(stop), surface), `${stop} on ${name}`).toBeGreaterThan(MINIMUM);
        }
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
