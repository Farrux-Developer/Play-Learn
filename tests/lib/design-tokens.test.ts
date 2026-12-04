import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { neutrals, palette } from "@/lib/design-tokens";

// The hex values of the named CSS variables in app/globals.css.
function cssColors(names: readonly string[]) {
  const css = readFileSync("app/globals.css", "utf8");
  const declarations = css.matchAll(new RegExp(`--(${names.join("|")}):\\s*(#[0-9a-f]{6});`, "g"));

  return Object.fromEntries([...declarations].map(([, name, color]) => [name, color]));
}

describe("palette", () => {
  it("matches the palette tokens in globals.css, so 3D scenes use the colors of the UI", () => {
    expect(cssColors(Object.keys(palette))).toEqual(palette);
  });

  it("mirrors the neutral background and foreground that the scenes blend with", () => {
    expect(cssColors(Object.keys(neutrals))).toEqual(neutrals);
  });
});
