import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { type Color, type Rgb, contrast, flatten, themeTokens } from "@/tests/helpers/color";

// Four Worlds' palette (docs/superpowers/specs/2026-12-15-four-realms-design.md), measured exactly
// in sRGB: every text pair at 4.5:1 and the focus ring at 3:1, in both themes. Glass tokens are
// translucent and are judged as they look over the page's colour.
const css = readFileSync("app/globals.css", "utf8");
const themes = ["night", "day"] as const;
type Theme = (typeof themes)[number];
const TEXT = 4.5;
const NON_TEXT = 3;
const directions = ["web", "ai", "backend", "game-dev"] as const;
const statuses = ["success", "warning", "destructive"] as const;

// The body of a theme's block, comments left out, for the tokens that are not colours.
function blockOf(theme: Theme): string {
  const source = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const start = source.search(theme === "day" ? /^:root\s*\{/m : /^\.dark\s*\{/m);

  return source.slice(start, source.indexOf("\n}", start));
}

function read(theme: Theme) {
  // The islands' colours are the same in both themes and live in `:root` alone.
  const tokens = { ...themeTokens(css, "day"), ...themeTokens(css, theme) };
  const token = (name: string): Color => {
    const found = tokens[name];
    if (!found) throw new Error(`${theme} has no --${name}.`);

    return found;
  };
  // The colour of a token as it looks on the page: translucent ones over the background.
  const solid = (name: string): Rgb => flatten(token(name), token("background").rgb);
  const ratio = (text: string, surface: string | Rgb) =>
    contrast(solid(text), typeof surface === "string" ? solid(surface) : surface);
  const number = (name: string) => {
    const found = new RegExp(`--${name}:\\s*([\\d.]+)(%?);`).exec(blockOf(theme));
    if (!found?.[1]) throw new Error(`${theme} has no --${name}.`);

    return Number(found[1]) / (found[2] ? 100 : 1);
  };

  return { token, solid, ratio, number };
}

describe("the colour helper", () => {
  it("measures black on white as 21:1", () => {
    expect(contrast([0, 0, 0], [255, 255, 255])).toBeCloseTo(21, 5);
  });
});

for (const theme of themes) {
  describe(`${theme} theme`, () => {
    const { token, solid, ratio, number } = read(theme);

    it("reads foreground and muted-foreground at 4.5:1 on every neutral surface", () => {
      for (const surface of ["background", "card", "muted", "accent", "secondary"]) {
        for (const text of ["foreground", "muted-foreground"]) {
          expect(ratio(text, surface), `${text} on ${surface}`).toBeGreaterThan(TEXT);
        }
      }
    });

    it("reads the text on the glazed key and on the second button at 4.5:1", () => {
      expect(ratio("primary-foreground", "primary")).toBeGreaterThan(TEXT);
      expect(ratio("secondary-foreground", "secondary")).toBeGreaterThan(TEXT);
    });

    it("reads the key's night ink at 4.5:1 on both ends of every world's gradient", () => {
      // The key (`realm-key`) is a gradient from --realm-1 to --realm-2: the site's own coral to
      // amber, or a world's two colours. tests/e2e/helpers/axe.ts hands its label to this test.
      const ends = ["realm-1", "realm-2"];
      for (const direction of directions) ends.push(`island-${direction}`, `island-${direction}-2`);
      for (const end of ends) {
        expect(ratio("primary-foreground", end), `the key's ink on ${end}`).toBeGreaterThan(TEXT);
      }
    });

    it("reads wood as text at 4.5:1 on the background, the card and muted", () => {
      for (const surface of ["background", "card", "muted"]) {
        expect(ratio("wood", surface), `wood on ${surface}`).toBeGreaterThan(TEXT);
      }
    });

    it("draws the focus ring in wood, at 3:1 or more on every surface it can lie on", () => {
      expect(token("ring")).toEqual(token("wood"));
      for (const surface of ["background", "card", "muted", "accent", "secondary"]) {
        expect(ratio("ring", surface), `ring on ${surface}`).toBeGreaterThan(NON_TEXT);
      }
    });

    it("reads the status colours at 4.5:1 on the background, the card and their 10% tints", () => {
      for (const status of statuses) {
        for (const surface of ["background", "card"]) {
          const base = solid(surface);
          const tint = flatten({ rgb: token(status).rgb, alpha: 0.1 }, base);
          expect(ratio(status, base), `${status} on ${surface}`).toBeGreaterThan(TEXT);
          expect(ratio(status, tint), `${status} on its tint over ${surface}`).toBeGreaterThan(
            TEXT,
          );
        }
      }
    });

    it("reads the text on a status fill at 4.5:1", () => {
      for (const fill of ["success", "warning"]) {
        expect(ratio(`${fill}-foreground`, fill), `${fill}-foreground on ${fill}`).toBeGreaterThan(
          TEXT,
        );
      }
    });

    it("reads each direction's ink at 4.5:1 on the background, the card and muted", () => {
      for (const direction of directions) {
        for (const surface of ["background", "card", "muted"]) {
          expect(
            ratio(`island-${direction}-ink`, surface),
            `${direction}'s ink on ${surface}`,
          ).toBeGreaterThan(TEXT);
        }
      }
    });

    it("reads text on a glass card over the veiled backdrop, at its brightest", () => {
      // The backdrop is a world's picture, softened but neither dimmed nor brightened, under a veil
      // of --veil at --veil-top or more (app/globals.css, `.realm-veil-ambient`). The worst pixel
      // is white by night and black by day; a glass card lies over it.
      const veil = number("veil-top");
      const worst: Rgb = theme === "night" ? [255, 255, 255] : [0, 0, 0];
      const veiled = flatten({ rgb: token("veil").rgb, alpha: veil }, worst);
      const card = flatten(token("card"), veiled);
      const inks = directions.map((direction) => `island-${direction}-ink`);
      for (const surface of [veiled, card]) {
        for (const text of ["foreground", "muted-foreground", "wood", ...inks]) {
          const ink = flatten(token(text), surface);
          expect(contrast(ink, surface), `${text} over the backdrop`).toBeGreaterThan(TEXT);
        }
      }
    });

    it("reads the night's text on the scrim over the brightest picture", () => {
      // Text over a sharp picture stands on the scrim, with the night's colours in both themes.
      const { token: nightToken } = read("night");
      const scrim = flatten(token("scrim"), [255, 255, 255]);
      for (const text of ["foreground", "muted-foreground"]) {
        const ink = flatten(nightToken(text), scrim);
        expect(contrast(ink, scrim), `${text} on the scrim`).toBeGreaterThan(TEXT);
      }
    });

    it("reads every text colour on both ends of the worlds' sky", () => {
      // The worlds' pictures draw the sky behind their text; the horizon is the page itself.
      expect(token("sky-horizon")).toEqual(token("background"));
      for (const end of ["sky-top", "sky-horizon"]) {
        for (const text of ["foreground", "muted-foreground", "wood", ...statuses]) {
          expect(ratio(text, end), `${text} on ${end}`).toBeGreaterThan(TEXT);
        }
      }
    });
  });
}

// The destructive button (components/ui/button.tsx) is its colour on a tint of itself: 10% at rest
// and 20% under the pointer, in both themes. (The night's old 30% hover fell to 4.1:1 on a card.)
for (const [theme, strengths] of [
  ["day", [0.1, 0.2]],
  ["night", [0.1, 0.2]],
] as const) {
  describe(`${theme} theme, the destructive button`, () => {
    const { token, solid, ratio } = read(theme);

    it("reads its colour on its own tints at 4.5:1", () => {
      for (const strength of strengths) {
        for (const surface of ["background", "card"]) {
          const tint = flatten({ rgb: token("destructive").rgb, alpha: strength }, solid(surface));
          expect(ratio("destructive", tint), `${strength} over ${surface}`).toBeGreaterThan(TEXT);
        }
      }
    });
  });
}
