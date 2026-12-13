// The hero's light as plain numbers (lib/hero/view.ts): what the scene sets its hemisphere and key
// lights from, and what the still can shade a face with to match the scene.
import { describe, expect, it } from "vitest";
import { islandColors } from "@/lib/design-tokens";
import {
  HERO_LANTERN,
  HERO_LIGHT,
  heroIrradiance,
  heroLights,
  heroShade,
  toonStep,
} from "@/lib/hero/view";
import { hexToRgb, type RGB } from "@/lib/landmarks/colour";
import { TOON_STEPS } from "@/lib/scene-kit/look";
import { normalize, type Vec3 } from "@/lib/landmarks/vec";

const up: Vec3 = [0, 1, 0];
const down: Vec3 = [0, -1, 0];
const luminance = ([r, g, b]: RGB) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

describe("toonStep", () => {
  it("reads the three-step ramp as three's toon shader does, nearest texel", () => {
    expect(toonStep(1)).toBe(TOON_STEPS[2]);
    expect(toonStep(0.5)).toBe(TOON_STEPS[2]);
    expect(toonStep(0)).toBe(TOON_STEPS[1]);
    expect(toonStep(-0.5)).toBe(TOON_STEPS[0]);
    expect(toonStep(-1)).toBe(TOON_STEPS[0]);
  });
});

describe.each([0, 1])("the hero's light at day %d", (day) => {
  it("shows a top face toward both lights at about its own colour", () => {
    const light = heroIrradiance(up, day);

    expect(luminance(light)).toBeGreaterThan(0.85);
    expect(luminance(light)).toBeLessThan(1.25);
  });

  it("shades the faces turned from the key light, and the undersides most", () => {
    const toward = normalize(heroLights(day).from);
    const away: Vec3 = [-toward[0], 0, -toward[2]];
    const top = luminance(heroIrradiance(up, day));
    const side = luminance(heroIrradiance(normalize(away), day));
    const under = luminance(heroIrradiance(down, day));

    expect(side).toBeLessThan(top * 0.75);
    expect(under).toBeLessThan(side);
  });

  it("lights a lantern above an unlit one, and darkens the unlit one", () => {
    const saffron = hexToRgb(islandColors["game-dev"].top);
    const lit = luminance(heroShade(saffron, up, day, 1));
    const unlit = luminance(heroShade(saffron, up, day, 0));
    const plain = luminance(heroShade(saffron, up, day));

    expect(lit).toBeGreaterThan(unlit);
    expect(unlit).toBeLessThan(plain);
  });
});

describe("heroLights", () => {
  it("moves the key light from the night's place to the day's", () => {
    expect(heroLights(0).from).toEqual(HERO_LIGHT.from.night);
    expect(heroLights(1).from).toEqual(HERO_LIGHT.from.day);
  });

  it("bounces lapis under the islands at night and warmth by day", () => {
    const [nightRed, , nightBlue] = heroLights(0).ground;
    const [dayRed, , dayBlue] = heroLights(1).ground;

    expect(nightBlue).toBeGreaterThan(nightRed);
    expect(dayRed).toBeGreaterThan(dayBlue);
  });

  it("keeps the lanterns' numbers sensible", () => {
    expect(HERO_LANTERN.unlit).toBeGreaterThan(0);
    expect(HERO_LANTERN.unlit).toBeLessThan(1);
    expect(HERO_LANTERN.strength).toBeGreaterThan(0);
  });
});
