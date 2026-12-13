import { describe, expect, it } from "vitest";
import { neutrals, sky } from "@/lib/design-tokens";
import { blendLook, dayOf, easeDay, glowAt, looks, mixVec3 } from "@/lib/theme/atmosphere";

// A #rrggbb colour's red, green and blue.
const channels = (hex: string) =>
  [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16)) as [number, number, number];

describe("blendLook", () => {
  it("is the night at 0 and the day at 1", () => {
    expect(blendLook(0)).toEqual(looks.night);
    expect(blendLook(1)).toEqual(looks.day);
  });

  it("clamps what lies outside 0 to 1", () => {
    expect(blendLook(-3)).toEqual(looks.night);
    expect(blendLook(7)).toEqual(looks.day);
  });

  it("lies between the two in every number halfway", () => {
    const half = blendLook(0.5);
    const between = (value: number, one: number, other: number) =>
      value >= Math.min(one, other) && value <= Math.max(one, other);

    expect(half.stars).toBeCloseTo(0.5);
    expect(half.clouds).toBeCloseTo(0.5);
    expect(between(half.glow, looks.night.glow, looks.day.glow)).toBe(true);
    expect(between(half.fog.near, looks.night.fog.near, looks.day.fog.near)).toBe(true);
    expect(between(half.fog.far, looks.night.fog.far, looks.day.fog.far)).toBe(true);
    expect(between(half.ambient.scale, looks.night.ambient.scale, looks.day.ambient.scale)).toBe(
      true,
    );
    expect(between(half.sun.scale, looks.night.sun.scale, looks.day.sun.scale)).toBe(true);
  });

  it("mixes colours channel by channel, as #rrggbb", () => {
    const half = blendLook(0.5).sky.top;
    expect(half).toMatch(/^#[0-9a-f]{6}$/);
    const [nightTop, dayTop] = [channels(looks.night.sky.top), channels(looks.day.sky.top)];

    expect(channels(half)).toEqual(
      nightTop.map((channel, index) => Math.round((channel + (dayTop[index] ?? 0)) / 2)),
    );
  });
});

describe("the looks", () => {
  it("have the skies of the CSS tokens", () => {
    expect(looks.night.sky).toEqual(sky.night);
    expect(looks.day.sky).toEqual(sky.day);
  });

  it("fade far things into the page: the night's horizon is its background", () => {
    expect(looks.night.sky.horizon).toBe(neutrals.background);
  });

  it("leave the night's lights white at scale 1, which the hero's picture is shaded by", () => {
    expect(looks.night.ambient).toEqual({ color: "#ffffff", scale: 1 });
    expect(looks.night.sun).toEqual({ color: "#ffffff", scale: 1 });
  });

  it("light the plaster dawn warm", () => {
    const warmth = (hex: string) => {
      const [red, , blue] = channels(hex);

      return red - blue;
    };

    expect(warmth(looks.day.ambient.color)).toBeGreaterThan(0);
    expect(warmth(looks.day.sun.color)).toBeGreaterThan(warmth(looks.day.ambient.color));
  });

  it("show the stars at night and the clouds by day", () => {
    expect([looks.night.stars, looks.night.clouds]).toEqual([1, 0]);
    expect([looks.day.stars, looks.day.clouds]).toEqual([0, 1]);
  });

  it("let the lanterns glow most at night", () => {
    expect(looks.night.glow).toBe(1);
    expect(looks.day.glow).toBeGreaterThan(0);
    expect(looks.day.glow).toBeLessThan(looks.night.glow);
  });
});

describe("dayOf", () => {
  it("maps dark to 0 and light to 1", () => {
    expect(dayOf("dark")).toBe(0);
    expect(dayOf("light")).toBe(1);
  });
});

describe("easeDay", () => {
  it("approaches the target without passing it", () => {
    let day = 0;
    for (let frame = 0; frame < 120; frame += 1) {
      const next = easeDay(day, 1, 1 / 60);

      expect(next).toBeGreaterThanOrEqual(day);
      expect(next).toBeLessThanOrEqual(1);
      day = next;
    }
  });

  it("is there within a second: under 1% of the way is left", () => {
    expect(1 - easeDay(0, 1, 1)).toBeLessThan(0.01);
  });

  it("goes the other way as well, and stays where it is when it is there", () => {
    expect(easeDay(1, 0, 0.1)).toBeLessThan(1);
    expect(easeDay(1, 0, 0.1)).toBeGreaterThan(0);
    expect(easeDay(0.5, 0.5, 0.1)).toBe(0.5);
  });

  it("snaps to the target when asked, and when it is closer than 0.002", () => {
    expect(easeDay(0, 1, 0.01, true)).toBe(1);
    expect(easeDay(0.9985, 1, 0.01)).toBe(1);
  });
});

describe("mixVec3", () => {
  it("is each end at 0 and 1 and the middle halfway", () => {
    expect(mixVec3([0, 0, 0], [2, 4, 8], 0)).toEqual([0, 0, 0]);
    expect(mixVec3([0, 0, 0], [2, 4, 8], 1)).toEqual([2, 4, 8]);
    expect(mixVec3([0, 0, 0], [2, 4, 8], 0.5)).toEqual([1, 2, 4]);
  });
});

describe("glowAt", () => {
  it("is the glow of the blended look, at every step", () => {
    for (const day of [0, 0.25, 0.5, 0.8, 1]) {
      expect(glowAt(day)).toBeCloseTo(blendLook(day).glow, 10);
    }
  });
});
