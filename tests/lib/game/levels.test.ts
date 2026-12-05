import { describe, expect, it } from "vitest";
import { GAME_LEVELS } from "@/lib/game/ids";
import { levelAt, levels } from "@/lib/game/levels";
import {
  CHARACTER_HALF_HEIGHT,
  STEP_SECONDS,
  gapBetween,
  groundUnder,
  jumpHeight,
  jumpReach,
  platformTop,
  platformVelocity,
} from "@/lib/game/motion";
import { levelRules } from "@/lib/game/session";

// How much of a jump's reach a level may ask for: a fifth is left to spare.
const SPARE = 0.8;

describe("the jump", () => {
  it("rises 1.6 metres and carries 4 metres on the flat", () => {
    expect(jumpHeight()).toBe(1.6);
    expect(jumpReach(0)).toBe(4);
  });

  it("carries less far onto a higher floor, and nowhere onto one out of reach", () => {
    expect(jumpReach(1)).toBeLessThan(jumpReach(0));
    expect(jumpReach(1)).toBeGreaterThan(3);
    expect(jumpReach(1.7)).toBe(0);
  });
});

describe("moving platforms", () => {
  const mover = {
    x: 1,
    z: 2,
    top: 3,
    width: 2,
    depth: 2,
    move: { axis: "x", distance: 4, period: 8 },
  } as const;

  it("swing around their resting place, half the distance each way", () => {
    expect(platformTop(mover, 0)).toEqual({ x: 1, y: 3, z: 2 });
    expect(platformTop(mover, 2).x).toBe(3);
    expect(platformTop(mover, 6).x).toBe(-1);
  });

  it("report the velocity that matches how they move", () => {
    const before = platformTop(mover, 1).x;
    const after = platformTop(mover, 1 + STEP_SECONDS).x;
    const measured = (after - before) / STEP_SECONDS;

    expect(Math.abs(platformVelocity(mover, 1).x - measured)).toBeLessThan(0.05);
    expect(platformVelocity(mover, 1).y).toBe(0);
  });

  it("stay still when they do not move", () => {
    const still = { x: 0, z: 0, top: 0, width: 2, depth: 2 };

    expect(platformTop(still, 7)).toEqual({ x: 0, y: 0, z: 0 });
    expect(platformVelocity(still, 7)).toEqual({ x: 0, y: 0, z: 0 });
  });
});

describe("the ground under the character", () => {
  const level = levelAt(2);
  const standingAt = (x: number, feet: number, z: number) => ({
    x,
    y: feet + CHARACTER_HALF_HEIGHT,
    z,
  });

  it("is the platform it stands on", () => {
    expect(groundUnder(level, 0, standingAt(0, 0, 0))?.platform).toBe(level.platforms[0]);
  });

  it("is nothing in the air or beside a platform", () => {
    expect(groundUnder(level, 0, standingAt(0, 1, 0))).toBeUndefined();
    expect(groundUnder(level, 0, standingAt(20, 0, 0))).toBeUndefined();
  });

  it("carries the velocity of a moving platform", () => {
    const mover = level.platforms[1];
    const top = platformTop(mover, 0);

    expect(groundUnder(level, 0, standingAt(top.x, top.y, top.z))?.velocity.z).toBeGreaterThan(1);
  });
});

describe("levels", () => {
  it("are three, with one fragment for every question the rules ask", () => {
    expect(levels).toHaveLength(GAME_LEVELS);
    expect(levels.map((level) => level.fragments.length)).toEqual(
      levelRules.map((rules) => rules.fragments),
    );
  });

  it("grow harder: more moving platforms each time", () => {
    const movers = levels.map(
      (level) => level.platforms.filter((platform) => platform.move).length,
    );

    expect(movers).toEqual([0, 2, 4]);
  });

  it("start the character on the first platform and end at the portal on the last", () => {
    for (const level of levels) {
      const centre = { ...level.start, y: level.start.y + CHARACTER_HALF_HEIGHT };

      expect(groundUnder(level, 0, centre)?.platform).toBe(level.platforms[0]);
      expect(level.route[0]).toBe(0);
      expect(level.route.at(-1)).toBe(level.platforms.length - 1);
      expect(level.fallLine).toBeLessThan(Math.min(...level.platforms.map((p) => p.top)) - 2);
    }
  });

  it("keep every fragment and the portal above a platform that does not move", () => {
    for (const level of levels) {
      for (const spot of [...level.fragments, level.portal]) {
        const under = level.platforms.find(
          (platform) =>
            !platform.move &&
            Math.abs(spot.x - platform.x) < platform.width / 2 &&
            Math.abs(spot.z - platform.z) < platform.depth / 2 &&
            spot.y > platform.top &&
            spot.y < platform.top + 1.5,
        );

        expect(under).toBeDefined();
      }
    }
  });

  it("can be finished: every jump of the route is within reach, with a fifth to spare", () => {
    for (const [number, level] of levels.entries()) {
      for (const [step, from] of level.route.slice(0, -1).entries()) {
        const to = level.route[step + 1];
        // Moving platforms come within reach at some moment: look through a minute of them.
        let isReachable = false;
        for (let seconds = 0; seconds < 60 && !isReachable; seconds += 0.1) {
          const gap = gapBetween(level.platforms[from], level.platforms[to], seconds);
          isReachable =
            gap.rise <= jumpHeight() * SPARE && gap.distance <= jumpReach(gap.rise) * SPARE;
        }

        expect(isReachable, `level ${number + 1}: platform ${from} to ${to}`).toBe(true);
      }
    }
  });
});
