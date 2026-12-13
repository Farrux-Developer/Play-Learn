import { describe, expect, it } from "vitest";
import { groupsOf, PHYSICS, zoneGroups } from "@/lib/play/physics";
import {
  colourSchemes,
  defaultSettings,
  nextTier,
  parseSettings,
  renderPlan,
  SIGNALS,
  steadyRates,
} from "@/lib/play/settings";

describe("saved settings", () => {
  it("come back as they were", () => {
    const changed = {
      ...defaultSettings,
      quality: "low",
      uiScale: 1.15,
      reducedMotion: false,
      tuning: { gravity: 10, jumpHeight: 3, bounce: 0.5 },
    } as const;

    expect(parseSettings(JSON.parse(JSON.stringify(changed)))).toEqual(changed);
  });

  it("fall back to the defaults where they make no sense", () => {
    expect(parseSettings(null)).toEqual(defaultSettings);
    expect(
      parseSettings({ quality: "ultra", dprLimit: 9, invertY: "yes", tuning: { gravity: "x" } }),
    ).toEqual(defaultSettings);
    expect(parseSettings({ mouseSensitivity: 99 }).mouseSensitivity).toBe(3);
  });
});

describe("what a quality draws", () => {
  it("costs more from low to high, and never passes the learner's limits", () => {
    const [low, medium, high] = (["low", "medium", "high"] as const).map((tier) =>
      renderPlan(defaultSettings, tier),
    );
    expect(low.occlusion).toBe("none");
    expect(medium.shadowMap).toBeLessThan(high.shadowMap);
    expect(high.dpr).toBe(2);

    const bare = { ...defaultSettings, shadows: false, effects: false, dprLimit: 1 } as const;
    expect(renderPlan(bare, "high")).toMatchObject({
      dpr: 1,
      shadowMap: 0,
      contact: 0,
      occlusion: "none",
      lens: false,
    });
  });

  it("moves one step at a time and stops at the ends", () => {
    expect(nextTier("medium", -1)).toBe("low");
    expect(nextTier("low", -1)).toBe("low");
    expect(nextTier("high", 1)).toBe("high");
  });

  it("steps down on a machine that is slow from its first frame, and never up", () => {
    const [down, up] = steadyRates(26);
    expect(26).toBeLessThan(down);
    expect(26).toBeLessThan(up);
    // At the screen's full rate there is room to step up, at 60 Hz and at 120.
    expect(60).toBeGreaterThan(steadyRates(60)[1]);
    expect(80).toBeLessThan(steadyRates(120)[1]);
  });

  it("has three signal colours that differ in every scheme", () => {
    for (const scheme of colourSchemes) {
      expect(new Set(Object.values(SIGNALS[scheme])).size).toBe(3);
    }
  });
});

describe("the physics config", () => {
  it("steps sixty times a second and packs the groups as Rapier reads them", () => {
    expect(PHYSICS.step).toBeCloseTo(1 / 60);
    const meets = (a: number, b: number) =>
      ((a >>> 16) & (b & 0xffff)) !== 0 && ((b >>> 16) & (a & 0xffff)) !== 0;
    expect(meets(groupsOf("character"), groupsOf("world"))).toBe(true);
    expect(meets(groupsOf("crate"), groupsOf("crate"))).toBe(true);
    expect(meets(zoneGroups(["crate"]), groupsOf("crate"))).toBe(true);
    expect(meets(zoneGroups(["crate"]), groupsOf("character"))).toBe(false);
    expect(meets(zoneGroups(["crate", "character"]), groupsOf("world"))).toBe(false);
  });
});
